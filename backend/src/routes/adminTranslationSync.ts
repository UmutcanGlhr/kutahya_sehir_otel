import {
  Router,
} from "express";

import {
  db,
} from "../db.js";

import {
  requireAdmin,
} from "../middleware/adminAuth.js";

import {
  translateTurkishRecord,
} from "../services/translationService.js";

import {
  upsertEntityTranslations,
} from "../services/translationStore.js";

const router =
  Router();

function parseId(
  value:
    | string
    | string[]
    | undefined
) {
  const raw =
    Array.isArray(value)
      ? value[0]
      : value;

  const id =
    Number(raw);

  return Number.isInteger(
    id
  ) &&
    id > 0
    ? id
    : null;
}

router.post(
  "/room/:id",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const id =
      parseId(
        req.params.id
      );

    if (!id) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Geçersiz oda ID.",
        });
    }

    try {
      const result =
        await db.query(
          `
          SELECT
            id,
            name,
            description,
            bed
          FROM rooms
          WHERE id = $1
          LIMIT 1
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
              "Oda bulunamadı.",
          });
      }

      const room =
        result.rows[0];

      const translations =
        await translateTurkishRecord(
          {
            name:
              room.name ||
              "",
            description:
              room.description ||
              "",
            bed:
              room.bed ||
              "",
          }
        );

      const client =
        await db.connect();

      try {
        await client.query(
          "BEGIN"
        );

        await upsertEntityTranslations(
          client,
          "room",
          id,
          translations
        );

        await client.query(
          "COMMIT"
        );
      } catch (error) {
        await client.query(
          "ROLLBACK"
        );

        throw error;
      } finally {
        client.release();
      }

      return res.json({
        success: true,
        message:
          "Oda 4 dile otomatik çevrildi.",
      });
    } catch (error) {
      console.error(
        "Room translation sync error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            error instanceof
            Error
              ? error.message
              : "Oda çevirisi yapılamadı.",
        });
    }
  }
);

router.post(
  "/service/:id",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const id =
      parseId(
        req.params.id
      );

    if (!id) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Geçersiz hizmet ID.",
        });
    }

    try {
      const result =
        await db.query(
          `
          SELECT
            id,
            title,
            description
          FROM hotel_services
          WHERE id = $1
          LIMIT 1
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
              "Hizmet bulunamadı.",
          });
      }

      const service =
        result.rows[0];

      const translations =
        await translateTurkishRecord(
          {
            title:
              service.title ||
              "",
            description:
              service.description ||
              "",
          }
        );

      const client =
        await db.connect();

      try {
        await client.query(
          "BEGIN"
        );

        await upsertEntityTranslations(
          client,
          "service",
          id,
          translations
        );

        await client.query(
          "COMMIT"
        );
      } catch (error) {
        await client.query(
          "ROLLBACK"
        );

        throw error;
      } finally {
        client.release();
      }

      return res.json({
        success: true,
        message:
          "Hizmet 4 dile otomatik çevrildi.",
      });
    } catch (error) {
      console.error(
        "Service translation sync error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            error instanceof
            Error
              ? error.message
              : "Hizmet çevirisi yapılamadı.",
        });
    }
  }
);

export default router;
