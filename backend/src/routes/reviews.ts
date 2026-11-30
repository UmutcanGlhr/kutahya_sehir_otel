import {
  Router,
} from "express";

import {
  db,
} from "../db.js";

const router =
  Router();

router.get(
  "/",
  async (
    _req,
    res
  ) => {
    try {
      const [
        settingsResult,
        reviewsResult,
      ] =
        await Promise.all([
          db.query(`
            SELECT
              google_rating,
              google_review_count,
              google_maps_url,
              updated_at
            FROM review_settings
            WHERE id = 1
            LIMIT 1
          `),

          db.query(`
            SELECT
              id,
              author_name,
              rating,
              review_text,
              review_date,
              source_label,
              sort_order
            FROM hotel_reviews
            WHERE active = TRUE
            ORDER BY
              sort_order ASC,
              id ASC
          `),
        ]);

      const settingsRow =
        settingsResult.rows[0] || {
          google_rating: 0,
          google_review_count: 0,
          google_maps_url: "",
          updated_at: null,
        };

      return res.json({
        success: true,

        settings: {
          googleRating:
            Number(
              settingsRow.google_rating ||
                0
            ),

          googleReviewCount:
            Number(
              settingsRow.google_review_count ||
                0
            ),

          googleMapsUrl:
            settingsRow.google_maps_url ||
            "",

          updatedAt:
            settingsRow.updated_at ||
            null,
        },

        reviews:
          reviewsResult.rows.map(
            (row) => ({
              id:
                Number(row.id),

              authorName:
                row.author_name,

              rating:
                Number(row.rating),

              reviewText:
                row.review_text,

              reviewDate:
                row.review_date,

              sourceLabel:
                row.source_label,

              sortOrder:
                Number(
                  row.sort_order
                ),
            })
          ),
      });
    } catch (error) {
      console.error(
        "Public reviews error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Yorumlar alınamadı.",
        });
    }
  }
);

export default router;
