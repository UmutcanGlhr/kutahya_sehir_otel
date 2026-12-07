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
      const [
        roomRows,
        serviceRows,
      ] =
        await Promise.all([
          db.query(
            `
            SELECT
              r.id,
              r.slug,
              COALESCE(
                MAX(NULLIF(et.content_value, ''))
                  FILTER (
                    WHERE et.field_key = 'name'
                  ),
                CASE WHEN $1 = 'tr' THEN r.name ELSE '' END
              ) AS name,

              COALESCE(
                MAX(NULLIF(et.content_value, ''))
                  FILTER (
                    WHERE et.field_key = 'description'
                  ),
                CASE WHEN $1 = 'tr' THEN r.description ELSE '' END,
                ''
              ) AS description,

              COALESCE(
                MAX(NULLIF(et.content_value, ''))
                  FILTER (
                    WHERE et.field_key = 'bed'
                  ),
                CASE WHEN $1 = 'tr' THEN r.bed ELSE '' END,
                ''
              ) AS bed

            FROM rooms r

            LEFT JOIN entity_translations et
              ON et.entity_type = 'room'
             AND et.entity_id = r.id
             AND et.language = $1
             AND $1 <> 'tr'

            GROUP BY
              r.id,
              r.slug,
              r.name,
              r.description,
              r.bed

            ORDER BY r.id
            `,
            [
              language,
            ]
          ),

          db.query(
            `
            SELECT
              hs.id,
              hs.service_key,

              COALESCE(
                MAX(NULLIF(et.content_value, ''))
                  FILTER (
                    WHERE et.field_key = 'title'
                  ),
                CASE WHEN $1 = 'tr' THEN hs.title ELSE '' END
              ) AS title,

              COALESCE(
                MAX(NULLIF(et.content_value, ''))
                  FILTER (
                    WHERE et.field_key = 'description'
                  ),
                CASE WHEN $1 = 'tr' THEN hs.description ELSE '' END,
                ''
              ) AS description

            FROM hotel_services hs

            LEFT JOIN entity_translations et
              ON et.entity_type = 'service'
             AND et.entity_id = hs.id
             AND et.language = $1
             AND $1 <> 'tr'

            GROUP BY
              hs.id,
              hs.service_key,
              hs.title,
              hs.description

            ORDER BY
              hs.sort_order ASC,
              hs.id ASC
            `,
            [
              language,
            ]
          ),
        ]);

      return res.json({
        success: true,
        language,

        rooms:
          roomRows.rows,

        services:
          serviceRows.rows,
      });
    } catch (error) {
      console.error(
        "Localizations error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Çeviri içerikleri alınamadı.",
        });
    }
  }
);

export default router;
