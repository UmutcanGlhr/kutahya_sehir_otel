import {
  Router,
} from "express";

import {
  db,
} from "../db.js";

import {
  normalizeLanguage,
} from "../services/translationService.js";

const router =
  Router();

router.get(
  "/",
  async (
    req,
    res
  ) => {
    const language =
      normalizeLanguage(
        req.query.language
      );

    try {
      /*
       * İstenen dilde değer varsa onu,
       * yoksa Türkçe kaydı döndür.
       */
      const result =
        await db.query(
          `
          SELECT
            tr.content_key,

            COALESCE(
              requested.content_value,
              tr.content_value
            ) AS content_value

          FROM homepage_content tr

          LEFT JOIN homepage_content requested
            ON requested.content_key =
              tr.content_key
           AND requested.language =
              $1

          WHERE
            tr.language = 'tr'

          ORDER BY
            tr.id ASC
          `,
          [
            language,
          ]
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
        language,
        content,
      });
    } catch (error) {
      console.error(
        "Home content error:",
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

export default router;
