import {
  Router,
} from "express";

import { z } from "zod";

import multer from "multer";

import path from "node:path";

import fs from "node:fs";

import {
  randomUUID,
} from "node:crypto";

import { db } from "../db.js";

import {
  requireAdmin,
} from "../middleware/adminAuth.js";

const router = Router();

/*
|--------------------------------------------------------------------------
| UPLOAD DIRECTORY
|--------------------------------------------------------------------------
*/

const roomUploadDirectory =
  path.resolve(
    process.cwd(),
    "uploads",
    "rooms"
  );

fs.mkdirSync(
  roomUploadDirectory,
  {
    recursive: true,
  }
);

/*
|--------------------------------------------------------------------------
| MULTER
|--------------------------------------------------------------------------
*/

const imageExtensions:
  Record<
    string,
    string
  > = {
    "image/jpeg":
      ".jpg",

    "image/png":
      ".png",

    "image/webp":
      ".webp",
  };

const storage =
  multer.diskStorage({
    destination:
      (
        _req,
        _file,
        callback
      ) => {
        callback(
          null,
          roomUploadDirectory
        );
      },

    filename:
      (
        _req,
        file,
        callback
      ) => {
        const extension =
          imageExtensions[
            file.mimetype
          ] || ".jpg";

        const fileName =
          `${Date.now()}-${randomUUID()}${extension}`;

        callback(
          null,
          fileName
        );
      },
  });

const upload =
  multer({
    storage,

    limits: {
      fileSize:
        10 *
        1024 *
        1024,

      files: 20,
    },

    fileFilter:
      (
        _req,
        file,
        callback
      ) => {
        const allowed =
          [
            "image/jpeg",
            "image/png",
            "image/webp",
          ].includes(
            file.mimetype
          );

        if (!allowed) {
          callback(
            new Error(
              "Sadece JPG, PNG veya WEBP görsel yükleyebilirsiniz."
            )
          );

          return;
        }

        callback(
          null,
          true
        );
      },
  });

/*
|--------------------------------------------------------------------------
| VALIDATION
|--------------------------------------------------------------------------
*/

const updateRoomSchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(
        2,
        "Oda adı zorunludur."
      )
      .max(150),

    description: z
      .string()
      .trim()
      .max(3000)
      .optional()
      .default(""),

    capacity: z
      .coerce
      .number()
      .int()
      .min(1)
      .max(20),

    size: z
      .coerce
      .number()
      .int()
      .min(1)
      .max(1000),

    bed: z
      .string()
      .trim()
      .max(150)
      .optional()
      .default(""),

    basePrice: z
      .coerce
      .number()
      .min(
        0,
        "Fiyat negatif olamaz."
      ),

    active:
      z.boolean(),
  });

const reorderImagesSchema =
  z.object({
    imageIds:
      z
        .array(
          z
            .coerce
            .number()
            .int()
            .positive()
        )
        .min(1),
  });

/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

function parseRoomId(
  value:
    | string
    | string[]
    | undefined
) {
  const rawValue =
    Array.isArray(value)
      ? value[0]
      : value;

  if (!rawValue) {
    return null;
  }

  const roomId =
    Number(rawValue);

  if (
    !Number.isInteger(
      roomId
    ) ||
    roomId <= 0
  ) {
    return null;
  }

  return roomId;
}

async function getRoomImages(
  roomId: number
) {
  const result =
    await db.query(
      `
      SELECT
        id,
        room_id,
        image_url,
        sort_order,
        is_cover,
        created_at

      FROM room_images

      WHERE room_id = $1

      ORDER BY
        is_cover DESC,
        sort_order ASC,
        id ASC
      `,
      [
        roomId,
      ]
    );

  return result.rows;
}

async function roomExists(
  roomId: number
) {
  const result =
    await db.query(
      `
      SELECT id
      FROM rooms
      WHERE id = $1
      LIMIT 1
      `,
      [
        roomId,
      ]
    );

  return Boolean(
    result.rowCount
  );
}

/*
|--------------------------------------------------------------------------
| TÜM ODALAR - ADMIN
|--------------------------------------------------------------------------
*/

router.get(
  "/",
  requireAdmin,
  async (_req, res) => {
    try {
      const result =
        await db.query(`
          SELECT
            r.id,
            r.slug,
            r.name,
            r.description,
            r.capacity,
            r.size,
            r.bed,
            r.base_price,
            r.active,

            COALESCE(
              (
                SELECT
                  json_agg(
                    json_build_object(
                      'id',
                      ri.id,

                      'room_id',
                      ri.room_id,

                      'image_url',
                      ri.image_url,

                      'sort_order',
                      ri.sort_order,

                      'is_cover',
                      ri.is_cover,

                      'created_at',
                      ri.created_at
                    )

                    ORDER BY
                      ri.is_cover DESC,
                      ri.sort_order ASC,
                      ri.id ASC
                  )

                FROM room_images ri

                WHERE
                  ri.room_id =
                  r.id
              ),
              '[]'::json
            ) AS images

          FROM rooms r

          ORDER BY
            r.id ASC
        `);

      return res.json({
        success: true,

        rooms:
          result.rows,
      });
    } catch (error) {
      console.error(
        "Admin rooms error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Odalar alınamadı.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| TEK ODA GÜNCELLE
|--------------------------------------------------------------------------
*/

router.put(
  "/:id",
  requireAdmin,
  async (req, res) => {
    try {
      const roomId =
        parseRoomId(
          req.params.id
        );

      if (!roomId) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Geçersiz oda ID.",
          });
      }

      const parsed =
        updateRoomSchema.safeParse(
          req.body
        );

      if (!parsed.success) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              parsed.error
                .issues[0]
                ?.message ||
              "Oda bilgilerini kontrol edin.",
          });
      }

      const {
        name,
        description,
        capacity,
        size,
        bed,
        basePrice,
        active,
      } = parsed.data;

      const result =
        await db.query(
          `
          UPDATE rooms

          SET
            name = $1,
            description = $2,
            capacity = $3,
            size = $4,
            bed = $5,
            base_price = $6,
            active = $7

          WHERE id = $8

          RETURNING
            id,
            slug,
            name,
            description,
            capacity,
            size,
            bed,
            base_price,
            active
          `,
          [
            name,

            description ||
              null,

            capacity,

            size,

            bed ||
              null,

            basePrice,

            active,

            roomId,
          ]
        );

      if (
        !result.rowCount
      ) {
        return res
          .status(404)
          .json({
            success: false,

            message:
              "Oda bulunamadı.",
          });
      }

      const images =
        await getRoomImages(
          roomId
        );

      return res.json({
        success: true,

        message:
          "Oda başarıyla güncellendi.",

        room: {
          ...result.rows[0],

          images,
        },
      });
    } catch (error) {
      console.error(
        "Admin room update error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Oda güncellenirken bir hata oluştu.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| ODA FOTOĞRAFI YÜKLE
|--------------------------------------------------------------------------
|
| FormData:
| images = File[]
|
|--------------------------------------------------------------------------
*/

router.post(
  "/:id/images",

  requireAdmin,

  upload.array(
    "images",
    20
  ),

  async (req, res) => {
    try {
      const roomId =
        parseRoomId(
          req.params.id
        );

      if (!roomId) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Geçersiz oda ID.",
          });
      }

      const exists =
        await roomExists(
          roomId
        );

      if (!exists) {
        return res
          .status(404)
          .json({
            success: false,

            message:
              "Oda bulunamadı.",
          });
      }

      const files =
        (
          req.files ||
          []
        ) as Express.Multer.File[];

      if (
        files.length === 0
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "En az bir fotoğraf seçmelisiniz.",
          });
      }

      const existingResult =
        await db.query(
          `
          SELECT
            COUNT(*)::int AS total,

            COALESCE(
              MAX(sort_order),
              -1
            )::int AS max_order,

            COUNT(*) FILTER (
              WHERE
                is_cover = TRUE
            )::int AS cover_count

          FROM room_images

          WHERE room_id = $1
          `,
          [
            roomId,
          ]
        );

      const existing =
        existingResult
          .rows[0];

      let sortOrder =
        Number(
          existing.max_order
        ) + 1;

      let hasCover =
        Number(
          existing.cover_count
        ) > 0;

      for (
        let index = 0;
        index <
        files.length;
        index += 1
      ) {
        const file =
          files[index];

        const imageUrl =
          `/uploads/rooms/${file.filename}`;

        const isCover =
          !hasCover &&
          index === 0;

        await db.query(
          `
          INSERT INTO room_images
          (
            room_id,
            image_url,
            sort_order,
            is_cover
          )

          VALUES
          (
            $1,
            $2,
            $3,
            $4
          )
          `,
          [
            roomId,

            imageUrl,

            sortOrder,

            isCover,
          ]
        );

        if (isCover) {
          hasCover = true;
        }

        sortOrder += 1;
      }

      const images =
        await getRoomImages(
          roomId
        );

      return res
        .status(201)
        .json({
          success: true,

          message:
            `${files.length} fotoğraf başarıyla yüklendi.`,

          images,
        });
    } catch (error) {
      console.error(
        "Room image upload error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Fotoğraflar yüklenirken bir hata oluştu.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| KAPAK FOTOĞRAFI YAP
|--------------------------------------------------------------------------
*/

router.patch(
  "/:id/images/:imageId/cover",

  requireAdmin,

  async (req, res) => {
    try {
      const roomId =
        parseRoomId(
          req.params.id
        );

      const imageId =
        Number(
          req.params.imageId
        );

      if (
        !roomId ||
        !Number.isInteger(
          imageId
        ) ||
        imageId <= 0
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Geçersiz fotoğraf bilgisi.",
          });
      }

      const imageResult =
        await db.query(
          `
          SELECT id

          FROM room_images

          WHERE
            id = $1
            AND room_id = $2

          LIMIT 1
          `,
          [
            imageId,
            roomId,
          ]
        );

      if (
        !imageResult.rowCount
      ) {
        return res
          .status(404)
          .json({
            success: false,

            message:
              "Fotoğraf bulunamadı.",
          });
      }

      await db.query(
        `
        UPDATE room_images

        SET is_cover = FALSE

        WHERE room_id = $1
        `,
        [
          roomId,
        ]
      );

      await db.query(
        `
        UPDATE room_images

        SET is_cover = TRUE

        WHERE
          id = $1
          AND room_id = $2
        `,
        [
          imageId,
          roomId,
        ]
      );

      const images =
        await getRoomImages(
          roomId
        );

      return res.json({
        success: true,

        message:
          "Kapak fotoğrafı değiştirildi.",

        images,
      });
    } catch (error) {
      console.error(
        "Room cover image error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Kapak fotoğrafı değiştirilemedi.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| FOTOĞRAFLARI SIRALA
|--------------------------------------------------------------------------
|
| Body:
|
| {
|   "imageIds": [4, 2, 8, 1]
| }
|
|--------------------------------------------------------------------------
*/

router.patch(
  "/:id/images/reorder",

  requireAdmin,

  async (req, res) => {
    try {
      const roomId =
        parseRoomId(
          req.params.id
        );

      if (!roomId) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Geçersiz oda ID.",
          });
      }

      const parsed =
        reorderImagesSchema.safeParse(
          req.body
        );

      if (!parsed.success) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Fotoğraf sıralaması geçersiz.",
          });
      }

      const {
        imageIds,
      } = parsed.data;

      const imageResult =
        await db.query(
          `
          SELECT id

          FROM room_images

          WHERE room_id = $1

          ORDER BY
            sort_order ASC,
            id ASC
          `,
          [
            roomId,
          ]
        );

      const existingIds =
        imageResult.rows.map(
          (
            item
          ) =>
            Number(
              item.id
            )
        );

      const requestedIds =
        [
          ...new Set(
            imageIds
          ),
        ];

      if (
        existingIds.length !==
          requestedIds.length ||
        existingIds.some(
          (
            id
          ) =>
            !requestedIds.includes(
              id
            )
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Tüm fotoğrafları sıralamaya dahil etmelisiniz.",
          });
      }

      for (
        let index = 0;
        index <
        requestedIds.length;
        index += 1
      ) {
        await db.query(
          `
          UPDATE room_images

          SET sort_order = $1

          WHERE
            id = $2
            AND room_id = $3
          `,
          [
            index,
            requestedIds[
              index
            ],
            roomId,
          ]
        );
      }

      const images =
        await getRoomImages(
          roomId
        );

      return res.json({
        success: true,

        message:
          "Fotoğraf sıralaması güncellendi.",

        images,
      });
    } catch (error) {
      console.error(
        "Room image reorder error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Fotoğraflar sıralanamadı.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| FOTOĞRAF SİL
|--------------------------------------------------------------------------
*/

router.delete(
  "/:id/images/:imageId",

  requireAdmin,

  async (req, res) => {
    try {
      const roomId =
        parseRoomId(
          req.params.id
        );

      const imageId =
        Number(
          req.params.imageId
        );

      if (
        !roomId ||
        !Number.isInteger(
          imageId
        ) ||
        imageId <= 0
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Geçersiz fotoğraf bilgisi.",
          });
      }

      const result =
        await db.query(
          `
          DELETE FROM room_images

          WHERE
            id = $1
            AND room_id = $2

          RETURNING
            id,
            image_url,
            is_cover
          `,
          [
            imageId,
            roomId,
          ]
        );

      if (
        !result.rowCount
      ) {
        return res
          .status(404)
          .json({
            success: false,

            message:
              "Fotoğraf bulunamadı.",
          });
      }

      const deletedImage =
        result.rows[0];

      /*
      |--------------------------------------------------------------------------
      | DOSYAYI DİSKTEN SİL
      |--------------------------------------------------------------------------
      */

      try {
        const fileName =
          path.basename(
            deletedImage.image_url
          );

        const filePath =
          path.join(
            roomUploadDirectory,
            fileName
          );

        if (
          fs.existsSync(
            filePath
          )
        ) {
          fs.unlinkSync(
            filePath
          );
        }
      } catch (
        fileError
      ) {
        console.warn(
          "Room image physical file delete warning:",
          fileError
        );
      }

      /*
      |--------------------------------------------------------------------------
      | KAPAK SİLİNDİYSE YENİ KAPAK BELİRLE
      |--------------------------------------------------------------------------
      */

      if (
        deletedImage.is_cover
      ) {
        const nextResult =
          await db.query(
            `
            SELECT id

            FROM room_images

            WHERE room_id = $1

            ORDER BY
              sort_order ASC,
              id ASC

            LIMIT 1
            `,
            [
              roomId,
            ]
          );

        if (
          nextResult.rowCount
        ) {
          await db.query(
            `
            UPDATE room_images

            SET is_cover = TRUE

            WHERE id = $1
            `,
            [
              nextResult
                .rows[0]
                .id,
            ]
          );
        }
      }

      const images =
        await getRoomImages(
          roomId
        );

      return res.json({
        success: true,

        message:
          "Fotoğraf silindi.",

        images,
      });
    } catch (error) {
      console.error(
        "Room image delete error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Fotoğraf silinemedi.",
        });
    }
  }
);

export default router;