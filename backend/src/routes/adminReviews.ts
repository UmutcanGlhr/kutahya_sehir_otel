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

const nullableDateSchema =
  z.union([
    z
      .string()
      .regex(
        /^\d{4}-\d{2}-\d{2}$/,
        "Tarih YYYY-AA-GG biçiminde olmalıdır."
      ),
    z.literal(""),
    z.null(),
  ]);

const settingsSchema =
  z.object({
    googleRating:
      z
        .number()
        .min(0)
        .max(5),

    googleReviewCount:
      z
        .number()
        .int()
        .min(0),

    googleMapsUrl:
      z
        .string()
        .trim()
        .max(2000),
  });

const reviewSchema =
  z.object({
    authorName:
      z
        .string()
        .trim()
        .min(
          1,
          "Kullanıcı adı gereklidir."
        )
        .max(120),

    rating:
      z
        .number()
        .int()
        .min(1)
        .max(5),

    reviewText:
      z
        .string()
        .trim()
        .min(
          1,
          "Yorum metni gereklidir."
        )
        .max(5000),

    reviewDate:
      nullableDateSchema,

    sourceLabel:
      z
        .string()
        .trim()
        .min(1)
        .max(80),

    active:
      z.boolean(),
  });

const activeSchema =
  z.object({
    active:
      z.boolean(),
  });

const reorderSchema =
  z.object({
    reviewIds:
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
            new Set(ids).size ===
            ids.length,
          {
            message:
              "Aynı yorum birden fazla kez gönderilemez.",
          }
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
              active,
              sort_order,
              created_at,
              updated_at
            FROM hotel_reviews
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

              active:
                Boolean(row.active),

              sortOrder:
                Number(
                  row.sort_order
                ),

              createdAt:
                row.created_at,

              updatedAt:
                row.updated_at,
            })
          ),
      });
    } catch (error) {
      console.error(
        "Admin reviews error:",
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

router.put(
  "/settings",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const parsed =
      settingsSchema.safeParse(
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
            "Puan bilgileri geçersiz.",
        });
    }

    const {
      googleRating,
      googleReviewCount,
      googleMapsUrl,
    } = parsed.data;

    try {
      const result =
        await db.query(
          `
          INSERT INTO review_settings (
            id,
            google_rating,
            google_review_count,
            google_maps_url,
            updated_at
          )
          VALUES (
            1,
            $1,
            $2,
            $3,
            CURRENT_TIMESTAMP
          )

          ON CONFLICT (id)

          DO UPDATE SET
            google_rating =
              EXCLUDED.google_rating,
            google_review_count =
              EXCLUDED.google_review_count,
            google_maps_url =
              EXCLUDED.google_maps_url,
            updated_at =
              CURRENT_TIMESTAMP

          RETURNING
            google_rating,
            google_review_count,
            google_maps_url,
            updated_at
          `,
          [
            googleRating,
            googleReviewCount,
            googleMapsUrl,
          ]
        );

      const row =
        result.rows[0];

      return res.json({
        success: true,
        message:
          "Google puan bilgileri güncellendi.",

        settings: {
          googleRating:
            Number(
              row.google_rating
            ),

          googleReviewCount:
            Number(
              row.google_review_count
            ),

          googleMapsUrl:
            row.google_maps_url ||
            "",

          updatedAt:
            row.updated_at,
        },
      });
    } catch (error) {
      console.error(
        "Review settings update error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Puan bilgileri kaydedilemedi.",
        });
    }
  }
);

router.post(
  "/",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const parsed =
      reviewSchema.safeParse(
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
            "Yorum bilgileri geçersiz.",
        });
    }

    try {
      const maxResult =
        await db.query(`
          SELECT
            COALESCE(
              MAX(sort_order),
              0
            ) AS max_order
          FROM hotel_reviews
        `);

      const sortOrder =
        Number(
          maxResult.rows[0]
            ?.max_order ||
            0
        ) + 1;

      const {
        authorName,
        rating,
        reviewText,
        reviewDate,
        sourceLabel,
        active,
      } = parsed.data;

      const result =
        await db.query(
          `
          INSERT INTO hotel_reviews (
            author_name,
            rating,
            review_text,
            review_date,
            source_label,
            active,
            sort_order
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7
          )
          RETURNING *
          `,
          [
            authorName,
            rating,
            reviewText,
            reviewDate ||
              null,
            sourceLabel,
            active,
            sortOrder,
          ]
        );

      const row =
        result.rows[0];

      return res
        .status(201)
        .json({
          success: true,
          message:
            "Yorum eklendi.",

          review: {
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

            active:
              Boolean(row.active),

            sortOrder:
              Number(
                row.sort_order
              ),

            createdAt:
              row.created_at,

            updatedAt:
              row.updated_at,
          },
        });
    } catch (error) {
      console.error(
        "Review create error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Yorum eklenemedi.",
        });
    }
  }
);

router.put(
  "/:id",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const reviewId =
      parsePositiveId(
        req.params.id
      );

    if (!reviewId) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Geçersiz yorum ID.",
        });
    }

    const parsed =
      reviewSchema.safeParse(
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
            "Yorum bilgileri geçersiz.",
        });
    }

    const {
      authorName,
      rating,
      reviewText,
      reviewDate,
      sourceLabel,
      active,
    } = parsed.data;

    try {
      const result =
        await db.query(
          `
          UPDATE hotel_reviews
          SET
            author_name = $1,
            rating = $2,
            review_text = $3,
            review_date = $4,
            source_label = $5,
            active = $6,
            updated_at =
              CURRENT_TIMESTAMP
          WHERE id = $7
          RETURNING *
          `,
          [
            authorName,
            rating,
            reviewText,
            reviewDate ||
              null,
            sourceLabel,
            active,
            reviewId,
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
              "Yorum bulunamadı.",
          });
      }

      const row =
        result.rows[0];

      return res.json({
        success: true,
        message:
          "Yorum güncellendi.",

        review: {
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

          active:
            Boolean(row.active),

          sortOrder:
            Number(
              row.sort_order
            ),

          createdAt:
            row.created_at,

          updatedAt:
            row.updated_at,
        },
      });
    } catch (error) {
      console.error(
        "Review update error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Yorum güncellenemedi.",
        });
    }
  }
);

router.patch(
  "/:id/active",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const reviewId =
      parsePositiveId(
        req.params.id
      );

    if (!reviewId) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Geçersiz yorum ID.",
        });
    }

    const parsed =
      activeSchema.safeParse(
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
            "Geçersiz aktiflik değeri.",
        });
    }

    try {
      const result =
        await db.query(
          `
          UPDATE hotel_reviews
          SET
            active = $1,
            updated_at =
              CURRENT_TIMESTAMP
          WHERE id = $2
          RETURNING *
          `,
          [
            parsed.data.active,
            reviewId,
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
              "Yorum bulunamadı.",
          });
      }

      return res.json({
        success: true,
        message:
          "Yorum görünürlüğü güncellendi.",
      });
    } catch (error) {
      console.error(
        "Review active update error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Yorum görünürlüğü değiştirilemedi.",
        });
    }
  }
);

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

    const client =
      await db.connect();

    try {
      await client.query(
        "BEGIN"
      );

      for (
        let index = 0;
        index <
        parsed.data
          .reviewIds.length;
        index++
      ) {
        await client.query(
          `
          UPDATE hotel_reviews
          SET
            sort_order = $1,
            updated_at =
              CURRENT_TIMESTAMP
          WHERE id = $2
          `,
          [
            index + 1,
            parsed.data
              .reviewIds[
              index
            ],
          ]
        );
      }

      await client.query(
        "COMMIT"
      );

      return res.json({
        success: true,
        message:
          "Yorum sırası güncellendi.",
      });
    } catch (error) {
      await client.query(
        "ROLLBACK"
      );

      console.error(
        "Review reorder error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Yorum sırası değiştirilemedi.",
        });
    } finally {
      client.release();
    }
  }
);

router.delete(
  "/:id",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const reviewId =
      parsePositiveId(
        req.params.id
      );

    if (!reviewId) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Geçersiz yorum ID.",
        });
    }

    try {
      const result =
        await db.query(
          `
          DELETE FROM hotel_reviews
          WHERE id = $1
          RETURNING id
          `,
          [
            reviewId,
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
              "Yorum bulunamadı.",
          });
      }

      return res.json({
        success: true,
        message:
          "Yorum silindi.",
      });
    } catch (error) {
      console.error(
        "Review delete error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Yorum silinemedi.",
        });
    }
  }
);

export default router;
