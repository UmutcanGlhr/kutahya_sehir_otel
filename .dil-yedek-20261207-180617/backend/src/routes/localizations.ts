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
                MAX(et.content_value)
                  FILTER (
                    WHERE et.field_key = 'name'
                  ),
                r.name
              ) AS name,

              COALESCE(
                MAX(et.content_value)
                  FILTER (
                    WHERE et.field_key = 'description'
                  ),
                r.description,
                ''
              ) AS description,

              COALESCE(
                MAX(et.content_value)
                  FILTER (
                    WHERE et.field_key = 'bed'
                  ),
                r.bed,
                ''
              ) AS bed

            FROM rooms r

            LEFT JOIN entity_translations et
              ON et.entity_type = 'room'
             AND et.entity_id = r.id
             AND et.language = $1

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
                MAX(et.content_value)
                  FILTER (
                    WHERE et.field_key = 'title'
                  ),
                hs.title
              ) AS title,

              COALESCE(
                MAX(et.content_value)
                  FILTER (
                    WHERE et.field_key = 'description'
                  ),
                hs.description,
                ''
              ) AS description

            FROM hotel_services hs

            LEFT JOIN entity_translations et
              ON et.entity_type = 'service'
             AND et.entity_id = hs.id
             AND et.language = $1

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
