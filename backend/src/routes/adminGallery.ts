import {
  Router,
} from "express";

import multer from "multer";

import path from "node:path";

import fs from "node:fs";

import {
  randomUUID,
} from "node:crypto";

import { z } from "zod";

import { db } from "../db.js";

import {
  requireAdmin,
} from "../middleware/adminAuth.js";

const router = Router();

/*
|--------------------------------------------------------------------------
| DIRECTORY
|--------------------------------------------------------------------------
*/

const galleryDirectory =
  path.resolve(
    process.cwd(),
    "uploads",
    "hotel"
  );

fs.mkdirSync(
  galleryDirectory,
  {
    recursive: true,
  }
);

/*
|--------------------------------------------------------------------------
| MULTER
|--------------------------------------------------------------------------
*/

const extensions:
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
          galleryDirectory
        );
      },

    filename:
      (
        _req,
        file,
        callback
      ) => {
        const extension =
          extensions[
            file.mimetype
          ] || ".jpg";

        callback(
          null,

          `${Date.now()}-${randomUUID()}${extension}`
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
        if (
          ![
            "image/jpeg",
            "image/png",
            "image/webp",
          ].includes(
            file.mimetype
          )
        ) {
          callback(
            new Error(
              "Geçersiz görsel türü."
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

const categorySchema =
  z.enum([
    "hero",
    "kutahya",
    "lobi",
    "restoran",
    "kahvalti",
    "genel",
  ]);

const reorderSchema =
  z.object({
    imageIds:
      z.array(
        z
          .coerce
          .number()
          .int()
          .positive()
      ),
  });

/*
|--------------------------------------------------------------------------
| GET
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
            id,
            category,
            title,
            image_url,
            sort_order,
            active,
            created_at

          FROM hotel_gallery

          ORDER BY
            category ASC,
            sort_order ASC,
            id ASC
        `);

      return res.json({
        success: true,

        images:
          result.rows,
      });
    } catch (error) {
      console.error(
        "Admin gallery error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Galeri alınamadı.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| UPLOAD
|--------------------------------------------------------------------------
*/

router.post(
  "/upload",

  requireAdmin,

  upload.array(
    "images",
    20
  ),

  async (req, res) => {
    try {
      const categoryResult =
        categorySchema.safeParse(
          req.body.category
        );

      if (
        !categoryResult.success
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Geçersiz galeri kategorisi.",
          });
      }

      const category =
        categoryResult.data;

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
              "Fotoğraf seçilmedi.",
          });
      }

      const orderResult =
        await db.query(
          `
          SELECT
            COALESCE(
              MAX(sort_order),
              -1
            )::int AS max_order

          FROM hotel_gallery

          WHERE category = $1
          `,
          [
            category,
          ]
        );

      let sortOrder =
        Number(
          orderResult
            .rows[0]
            .max_order
        ) + 1;

      for (
        const file of files
      ) {
        await db.query(
          `
          INSERT INTO hotel_gallery
          (
            category,
            image_url,
            sort_order,
            active
          )

          VALUES
          (
            $1,
            $2,
            $3,
            TRUE
          )
          `,
          [
            category,

            `/uploads/hotel/${file.filename}`,

            sortOrder,
          ]
        );

        sortOrder += 1;
      }

      return res
        .status(201)
        .json({
          success: true,

          message:
            "Galeri görselleri yüklendi.",
        });
    } catch (error) {
      console.error(
        "Gallery upload error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Galeri görselleri yüklenemedi.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| ACTIVE / PASSIVE
|--------------------------------------------------------------------------
*/

router.patch(
  "/:id/active",

  requireAdmin,

  async (req, res) => {
    try {
      const id =
        Number(
          req.params.id
        );

      const active =
        Boolean(
          req.body.active
        );

      const result =
        await db.query(
          `
          UPDATE hotel_gallery

          SET active = $1

          WHERE id = $2

          RETURNING *
          `,
          [
            active,
            id,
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
              "Görsel bulunamadı.",
          });
      }

      return res.json({
        success: true,

        image:
          result.rows[0],
      });
    } catch (error) {
      console.error(
        "Gallery active error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Görsel durumu güncellenemedi.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| REORDER
|--------------------------------------------------------------------------
*/

router.patch(
  "/reorder",

  requireAdmin,

  async (req, res) => {
    try {
      const parsed =
        reorderSchema.safeParse(
          req.body
        );

      if (!parsed.success) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Sıralama bilgisi geçersiz.",
          });
      }

      const {
        imageIds,
      } = parsed.data;

      for (
        let index = 0;
        index <
        imageIds.length;
        index += 1
      ) {
        await db.query(
          `
          UPDATE hotel_gallery

          SET sort_order = $1

          WHERE id = $2
          `,
          [
            index,
            imageIds[
              index
            ],
          ]
        );
      }

      return res.json({
        success: true,

        message:
          "Galeri sırası güncellendi.",
      });
    } catch (error) {
      console.error(
        "Gallery reorder error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Galeri sıralanamadı.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| DELETE
|--------------------------------------------------------------------------
*/

router.delete(
  "/:id",

  requireAdmin,

  async (req, res) => {
    try {
      const id =
        Number(
          req.params.id
        );

      const result =
        await db.query(
          `
          DELETE FROM hotel_gallery

          WHERE id = $1

          RETURNING
            image_url
          `,
          [
            id,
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
              "Görsel bulunamadı.",
          });
      }

      try {
        const fileName =
          path.basename(
            result
              .rows[0]
              .image_url
          );

        const filePath =
          path.join(
            galleryDirectory,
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
          "Gallery physical file delete warning:",
          fileError
        );
      }

      return res.json({
        success: true,

        message:
          "Galeri görseli silindi.",
      });
    } catch (error) {
      console.error(
        "Gallery delete error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Görsel silinemedi.",
        });
    }
  }
);

export default router;