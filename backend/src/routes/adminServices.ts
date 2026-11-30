import {
  Router,
} from "express";

import {
  z,
} from "zod";

import {
  db,
} from "../db.js";

import {
  requireAdmin,
} from "../middleware/adminAuth.js";

const router =
  Router();

/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

function firstParam(
  value:
    | string
    | string[]
    | undefined
) {
  return Array.isArray(
    value
  )
    ? value[0]
    : value;
}

function parsePositiveId(
  value:
    | string
    | string[]
    | undefined
) {
  const raw =
    firstParam(
      value
    );

  if (!raw) {
    return null;
  }

  const id =
    Number(raw);

  if (
    !Number.isInteger(
      id
    ) ||
    id <= 0
  ) {
    return null;
  }

  return id;
}

/*
|--------------------------------------------------------------------------
| SCHEMAS
|--------------------------------------------------------------------------
*/

const iconSchema =
  z.enum([
    "wifi",
    "coffee",
    "clock",
    "car",
  ]);

const updateServiceSchema =
  z.object({
    title:
      z
        .string()
        .trim()
        .min(
          1,
          "Başlık gereklidir."
        )
        .max(
          120
        ),

    description:
      z
        .string()
        .trim()
        .max(
          1000
        ),

    icon:
      iconSchema,

    active:
      z.boolean(),
  });

const reorderSchema =
  z.object({
    serviceIds:
      z
        .array(
          z
            .number()
            .int()
            .positive()
        )
        .min(1)
        .refine(
          (ids) =>
            new Set(
              ids
            ).size ===
            ids.length,
          {
            message:
              "Aynı hizmet birden fazla kez gönderilemez.",
          }
        ),
  });

/*
|--------------------------------------------------------------------------
| GET ALL SERVICES
|--------------------------------------------------------------------------
|
| GET /api/admin/services
|
*/

router.get(
  "/",
  requireAdmin,
  async (
    _req,
    res
  ) => {
    try {
      const result =
        await db.query(`
          SELECT
            id,
            service_key,
            title,
            description,
            icon,
            active,
            sort_order,
            created_at,
            updated_at
          FROM hotel_services
          ORDER BY
            sort_order ASC,
            id ASC
        `);

      return res.json({
        success: true,
        services:
          result.rows,
      });
    } catch (error) {
      console.error(
        "Admin services error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Hizmetler alınamadı.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| UPDATE SERVICE
|--------------------------------------------------------------------------
|
| PUT /api/admin/services/:id
|
*/

router.put(
  "/:id",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const serviceId =
      parsePositiveId(
        req.params.id
      );

    if (!serviceId) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Geçersiz hizmet ID.",
        });
    }

    const parsed =
      updateServiceSchema.safeParse(
        req.body
      );

    if (
      !parsed.success
    ) {
      return res
        .status(400)
        .json({
          success: false,

          message:
            parsed.error
              .issues[0]
              ?.message ||
            "Gönderilen bilgiler geçersiz.",
        });
    }

    try {
      const {
        title,
        description,
        icon,
        active,
      } = parsed.data;

      const result =
        await db.query(
          `
          UPDATE hotel_services
          SET
            title = $1,
            description = $2,
            icon = $3,
            active = $4,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = $5
          RETURNING
            id,
            service_key,
            title,
            description,
            icon,
            active,
            sort_order,
            created_at,
            updated_at
          `,
          [
            title,
            description,
            icon,
            active,
            serviceId,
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
              "Hizmet bulunamadı.",
          });
      }

      return res.json({
        success: true,

        message:
          "Hizmet güncellendi.",

        service:
          result.rows[0],
      });
    } catch (error) {
      console.error(
        "Service update error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Hizmet güncellenemedi.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| REORDER SERVICES
|--------------------------------------------------------------------------
|
| PATCH /api/admin/services/reorder
|
*/

router.patch(
  "/reorder",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const parsed =
      reorderSchema.safeParse(
        req.body
      );

    if (
      !parsed.success
    ) {
      return res
        .status(400)
        .json({
          success: false,

          message:
            parsed.error
              .issues[0]
              ?.message ||
            "Sıralama bilgisi geçersiz.",
        });
    }

    const {
      serviceIds,
    } = parsed.data;

    const client =
      await db.connect();

    try {
      await client.query(
        "BEGIN"
      );

      for (
        let index = 0;
        index <
        serviceIds.length;
        index++
      ) {
        await client.query(
          `
          UPDATE hotel_services
          SET
            sort_order = $1,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = $2
          `,
          [
            index + 1,
            serviceIds[
              index
            ],
          ]
        );
      }

      await client.query(
        "COMMIT"
      );

      const result =
        await db.query(`
          SELECT
            id,
            service_key,
            title,
            description,
            icon,
            active,
            sort_order,
            created_at,
            updated_at
          FROM hotel_services
          ORDER BY
            sort_order ASC,
            id ASC
        `);

      return res.json({
        success: true,

        message:
          "Hizmet sırası güncellendi.",

        services:
          result.rows,
      });
    } catch (error) {
      await client.query(
        "ROLLBACK"
      );

      console.error(
        "Services reorder error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Hizmet sırası değiştirilemedi.",
        });
    } finally {
      client.release();
    }
  }
);

export default router;