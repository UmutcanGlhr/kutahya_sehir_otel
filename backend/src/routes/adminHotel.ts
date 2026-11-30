import {
  Router,
} from "express";

import { z } from "zod";

import { db } from "../db.js";

import {
  requireAdmin,
} from "../middleware/adminAuth.js";

const router = Router();

/*
|--------------------------------------------------------------------------
| VALIDATION
|--------------------------------------------------------------------------
*/

const hotelSettingsSchema =
  z.object({
    hotelName: z
      .string()
      .trim()
      .min(
        2,
        "Otel adı zorunludur."
      )
      .max(150),

    phone: z
      .string()
      .trim()
      .max(50)
      .optional()
      .default(""),

    email: z
      .string()
      .trim()
      .max(180)
      .optional()
      .default(""),

    address: z
      .string()
      .trim()
      .max(500)
      .optional()
      .default(""),

    city: z
      .string()
      .trim()
      .max(100)
      .optional()
      .default(""),

    country: z
      .string()
      .trim()
      .max(100)
      .optional()
      .default(""),

    whatsapp: z
      .string()
      .trim()
      .max(50)
      .optional()
      .default(""),

    instagram: z
      .string()
      .trim()
      .max(255)
      .optional()
      .default(""),

    mapsUrl: z
      .string()
      .trim()
      .max(2000)
      .optional()
      .default(""),

    breakfastStart: z
      .string()
      .trim()
      .max(10)
      .optional()
      .default(""),

    breakfastEnd: z
      .string()
      .trim()
      .max(10)
      .optional()
      .default(""),

    receptionText: z
      .string()
      .trim()
      .max(100)
      .optional()
      .default(""),
  });

/*
|--------------------------------------------------------------------------
| GET ADMIN HOTEL SETTINGS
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
            hotel_name,
            phone,
            email,
            address,
            city,
            country,
            whatsapp,
            instagram,
            maps_url,
            breakfast_start,
            breakfast_end,
            reception_text,
            updated_at
          FROM hotel_settings
          ORDER BY id ASC
          LIMIT 1
        `);

      if (
        !result.rowCount ||
        result.rowCount === 0
      ) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Otel bilgileri bulunamadı.",
          });
      }

      return res.json({
        success: true,
        hotel: result.rows[0],
      });
    } catch (error) {
      console.error(
        "Admin hotel get error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Otel bilgileri alınamadı.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| UPDATE HOTEL SETTINGS
|--------------------------------------------------------------------------
*/

router.put(
  "/",
  requireAdmin,
  async (req, res) => {
    try {
      const parsed =
        hotelSettingsSchema.safeParse(
          req.body
        );

      if (!parsed.success) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              parsed.error.issues[0]
                ?.message ||
              "Otel bilgilerini kontrol edin.",
          });
      }

      const {
        hotelName,
        phone,
        email,
        address,
        city,
        country,
        whatsapp,
        instagram,
        mapsUrl,
        breakfastStart,
        breakfastEnd,
        receptionText,
      } = parsed.data;

      if (
        email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          email
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Geçerli bir e-posta adresi girin.",
          });
      }

      const current =
        await db.query(`
          SELECT id
          FROM hotel_settings
          ORDER BY id ASC
          LIMIT 1
        `);

      if (
        !current.rowCount ||
        current.rowCount === 0
      ) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Güncellenecek otel kaydı bulunamadı.",
          });
      }

      const id =
        current.rows[0].id;

      const result =
        await db.query(
          `
          UPDATE hotel_settings
          SET
            hotel_name = $1,
            phone = $2,
            email = $3,
            address = $4,
            city = $5,
            country = $6,
            whatsapp = $7,
            instagram = $8,
            maps_url = $9,
            breakfast_start = $10,
            breakfast_end = $11,
            reception_text = $12,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = $13
          RETURNING
            id,
            hotel_name,
            phone,
            email,
            address,
            city,
            country,
            whatsapp,
            instagram,
            maps_url,
            breakfast_start,
            breakfast_end,
            reception_text,
            updated_at
          `,
          [
            hotelName,
            phone || null,
            email || null,
            address || null,
            city || null,
            country || null,
            whatsapp || null,
            instagram || null,
            mapsUrl || null,
            breakfastStart || null,
            breakfastEnd || null,
            receptionText || null,
            id,
          ]
        );

      return res.json({
        success: true,
        message:
          "Otel bilgileri başarıyla güncellendi.",
        hotel: result.rows[0],
      });
    } catch (error) {
      console.error(
        "Admin hotel update error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Otel bilgileri güncellenirken bir hata oluştu.",
        });
    }
  }
);

export default router;