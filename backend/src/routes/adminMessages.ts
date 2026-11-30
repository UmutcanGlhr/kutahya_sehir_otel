import { Router } from "express";
import { z } from "zod";

import { db } from "../db.js";
import { requireAdmin } from "../middleware/adminAuth.js";

const router = Router();

const statusSchema = z.enum([
  "new",
  "read",
]);

/*
|--------------------------------------------------------------------------
| TÜM MESAJLAR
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
            full_name,
            phone,
            email,
            subject,
            message,
            status,
            created_at
          FROM contact_messages
          ORDER BY created_at DESC, id DESC
        `);

      const newCount =
        result.rows.filter(
          (message) =>
            message.status ===
            "new"
        ).length;

      return res.json({
        success: true,
        messages:
          result.rows,
        counts: {
          total:
            result.rows.length,
          new: newCount,
          read:
            result.rows.length -
            newCount,
        },
      });
    } catch (error) {
      console.error(
        "Admin messages error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Mesajlar alınamadı.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| MESAJ DURUMU
|--------------------------------------------------------------------------
*/

router.patch(
  "/:id/status",
  requireAdmin,
  async (req, res) => {
    try {
      const messageId =
        Number(req.params.id);

      if (
        !Number.isInteger(
          messageId
        ) ||
        messageId <= 0
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Geçersiz mesaj ID.",
          });
      }

      const parsed =
        statusSchema.safeParse(
          req.body?.status
        );

      if (!parsed.success) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Geçersiz mesaj durumu.",
          });
      }

      const result =
        await db.query(
          `
          UPDATE contact_messages
          SET status = $1
          WHERE id = $2
          RETURNING
            id,
            full_name,
            phone,
            email,
            subject,
            message,
            status,
            created_at
          `,
          [
            parsed.data,
            messageId,
          ]
        );

      if (
        !result.rowCount ||
        result.rowCount === 0
      ) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Mesaj bulunamadı.",
          });
      }

      return res.json({
        success: true,
        message:
          parsed.data ===
          "read"
            ? "Mesaj okundu olarak işaretlendi."
            : "Mesaj yeni olarak işaretlendi.",
        contactMessage:
          result.rows[0],
      });
    } catch (error) {
      console.error(
        "Message status error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Mesaj durumu değiştirilemedi.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| MESAJ SİL
|--------------------------------------------------------------------------
*/

router.delete(
  "/:id",
  requireAdmin,
  async (req, res) => {
    try {
      const messageId =
        Number(req.params.id);

      if (
        !Number.isInteger(
          messageId
        ) ||
        messageId <= 0
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Geçersiz mesaj ID.",
          });
      }

      const result =
        await db.query(
          `
          DELETE FROM contact_messages
          WHERE id = $1
          RETURNING id
          `,
          [messageId]
        );

      if (
        !result.rowCount ||
        result.rowCount === 0
      ) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Mesaj bulunamadı.",
          });
      }

      return res.json({
        success: true,
        message:
          "Mesaj başarıyla silindi.",
      });
    } catch (error) {
      console.error(
        "Message delete error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Mesaj silinemedi.",
        });
    }
  }
);

export default router;