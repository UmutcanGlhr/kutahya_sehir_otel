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

import {
  PUBLIC_LANGUAGES,
  translateTurkishRecord,
} from "../services/translationService.js";

const router =
  Router();

const updateSchema =
  z.object({
    content:
      z.record(
        z.string(),
        z
          .string()
          .max(5000)
      ),
  });

router.get(
  "/",
  requireAdmin,
  async (
    _req,
    res
  ) => {
    try {
      const result =
        await db.query(
          `
          SELECT
            content_key,
            content_value
          FROM homepage_content
          WHERE language = 'tr'
          ORDER BY id ASC
          `
        );

      const content:
        Record<
          string,
          string
        > = {};

      result.rows.forEach(
        (
          row: {
            content_key:
              string;
            content_value:
              string;
          }
        ) => {
          content[
            row.content_key
          ] =
            row.content_value;
        }
      );

      return res.json({
        success: true,
        language: "tr",
        content,
      });
    } catch (error) {
      console.error(
        "Admin home content error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Ana sayfa içerikleri alınamadı.",
        });
    }
  }
);

router.put(
  "/",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const parsed =
      updateSchema.safeParse(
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
            "İçerik bilgileri geçersiz.",
        });
    }

    try {
      /*
       * Admin paneli yalnızca Türkçe.
       * Türkçe içerik burada EN / FA / RU / FR
       * dillerine tek seferde çevrilir.
       */
      const translations =
        await translateTurkishRecord(
          parsed.data
            .content
        );

      const client =
        await db.connect();

      try {
        await client.query(
          "BEGIN"
        );

        for (
          const language of
          PUBLIC_LANGUAGES
        ) {
          for (
            const [
              key,
              value,
            ] of Object.entries(
              translations[
                language
              ]
            )
          ) {
            await client.query(
              `
              INSERT INTO homepage_content (
                content_key,
                language,
                content_value,
                updated_at
              )
              VALUES (
                $1,
                $2,
                $3,
                CURRENT_TIMESTAMP
              )

              ON CONFLICT (
                content_key,
                language
              )

              DO UPDATE SET
                content_value =
                  EXCLUDED.content_value,
                updated_at =
                  CURRENT_TIMESTAMP
              `,
              [
                key,
                language,
                value,
              ]
            );
          }
        }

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
          "Ana sayfa kaydedildi ve 4 dile otomatik çevrildi.",
        translatedLanguages: [
          "en",
          "fa",
          "ru",
          "fr",
        ],
      });
    } catch (error) {
      console.error(
        "Home content translation/update error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            error instanceof
            Error
              ? `İçerik kaydedilemedi: ${error.message}`
              : "İçerik kaydedilemedi.",
        });
    }
  }
);

export default router;
