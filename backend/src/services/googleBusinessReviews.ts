import { db } from "../db.js";

type GoogleStarRating =
  | "STAR_RATING_UNSPECIFIED"
  | "ONE"
  | "TWO"
  | "THREE"
  | "FOUR"
  | "FIVE";

type GoogleReview = {
  reviewId?: string;
  reviewer?: {
    profilePhotoUrl?: string;
    displayName?: string;
    isAnonymous?: boolean;
  };
  starRating?: GoogleStarRating;
  comment?: string;
  createTime?: string;
  updateTime?: string;
  reviewReplyUrl?: string;
};

type GoogleReviewsResponse = {
  reviews?: GoogleReview[];
  averageRating?: number;
  totalReviewCount?: number;
  nextPageToken?: string;
  error?: { message?: string };
};

function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} tanımlı değil.`);
  return value;
}

function starToNumber(value?: GoogleStarRating) {
  return value === "ONE" ? 1
    : value === "TWO" ? 2
    : value === "THREE" ? 3
    : value === "FOUR" ? 4
    : value === "FIVE" ? 5
    : 0;
}

function reviewDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

async function getAccessToken() {
  const body = new URLSearchParams({
    client_id: requiredEnv("GOOGLE_BUSINESS_CLIENT_ID"),
    client_secret: requiredEnv("GOOGLE_BUSINESS_CLIENT_SECRET"),
    refresh_token: requiredEnv("GOOGLE_BUSINESS_REFRESH_TOKEN"),
    grant_type: "refresh_token",
  });

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const data = await response.json() as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (!response.ok || !data.access_token) {
    throw new Error(
      data.error_description ||
      data.error ||
      "Google erişim anahtarı alınamadı."
    );
  }

  return data.access_token;
}

export function googleBusinessConfigured() {
  return Boolean(
    process.env.GOOGLE_BUSINESS_CLIENT_ID?.trim() &&
    process.env.GOOGLE_BUSINESS_CLIENT_SECRET?.trim() &&
    process.env.GOOGLE_BUSINESS_REFRESH_TOKEN?.trim() &&
    process.env.GOOGLE_BUSINESS_ACCOUNT_ID?.trim() &&
    process.env.GOOGLE_BUSINESS_LOCATION_ID?.trim()
  );
}

async function listAllGoogleReviews() {
  const accountId = requiredEnv("GOOGLE_BUSINESS_ACCOUNT_ID");
  const locationId = requiredEnv("GOOGLE_BUSINESS_LOCATION_ID");
  const accessToken = await getAccessToken();

  const reviews: GoogleReview[] = [];
  let pageToken: string | undefined;
  let averageRating = 0;
  let totalReviewCount = 0;

  do {
    const params = new URLSearchParams({
      pageSize: "50",
      orderBy: "updateTime desc",
    });

    if (pageToken) params.set("pageToken", pageToken);

    const url =
      `https://mybusiness.googleapis.com/v4/accounts/${encodeURIComponent(accountId)}` +
      `/locations/${encodeURIComponent(locationId)}/reviews?${params.toString()}`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });

    const data = await response.json() as GoogleReviewsResponse;

    if (!response.ok) {
      throw new Error(data.error?.message || "Google yorumları alınamadı.");
    }

    reviews.push(...(data.reviews || []));
    averageRating = Number(data.averageRating || averageRating || 0);
    totalReviewCount = Number(data.totalReviewCount || totalReviewCount || 0);
    pageToken = data.nextPageToken;
  } while (pageToken);

  return {
    accountId,
    locationId,
    reviews,
    averageRating,
    totalReviewCount,
  };
}

export async function syncGoogleBusinessReviews() {
  const result = await listAllGoogleReviews();

  const autoPublish =
    String(process.env.GOOGLE_REVIEWS_AUTO_PUBLISH || "false")
      .toLowerCase() === "true";

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    let imported = 0;
    let updated = 0;

    for (const review of result.reviews) {
      const reviewId = review.reviewId?.trim();
      if (!reviewId) continue;

      const rating = starToNumber(review.starRating);
      if (rating < 1 || rating > 5) continue;

      const authorName = review.reviewer?.isAnonymous
        ? "Google Kullanıcısı"
        : review.reviewer?.displayName?.trim() || "Google Kullanıcısı";

      const existing = await client.query(
        `SELECT id FROM hotel_reviews WHERE google_review_id = $1 LIMIT 1`,
        [reviewId]
      );

      if (existing.rowCount) {
        await client.query(
          `
          UPDATE hotel_reviews
          SET
            author_name = $1,
            rating = $2,
            review_text = $3,
            review_date = $4,
            source_label = 'Google Yorumu',
            source_type = 'google',
            reviewer_photo_url = $5,
            google_review_url = $6,
            google_updated_at = $7,
            updated_at = CURRENT_TIMESTAMP
          WHERE google_review_id = $8
          `,
          [
            authorName,
            rating,
            review.comment?.trim() || "",
            reviewDate(review.createTime),
            review.reviewer?.profilePhotoUrl || null,
            review.reviewReplyUrl || null,
            review.updateTime || null,
            reviewId,
          ]
        );

        updated++;
      } else {
        const orderResult = await client.query(
          `SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM hotel_reviews`
        );

        await client.query(
          `
          INSERT INTO hotel_reviews (
            author_name,
            rating,
            review_text,
            review_date,
            source_label,
            source_type,
            active,
            sort_order,
            google_review_id,
            reviewer_photo_url,
            google_review_url,
            google_updated_at,
            created_at,
            updated_at
          )
          VALUES (
            $1,$2,$3,$4,'Google Yorumu','google',$5,$6,$7,$8,$9,$10,
            CURRENT_TIMESTAMP,CURRENT_TIMESTAMP
          )
          `,
          [
            authorName,
            rating,
            review.comment?.trim() || "",
            reviewDate(review.createTime),
            autoPublish,
            Number(orderResult.rows[0]?.next_order || 1),
            reviewId,
            review.reviewer?.profilePhotoUrl || null,
            review.reviewReplyUrl || null,
            review.updateTime || null,
          ]
        );

        imported++;
      }
    }

    await client.query(
      `
      UPDATE review_settings
      SET
        google_rating = $1,
        google_review_count = $2,
        google_sync_enabled = TRUE,
        google_last_sync_at = CURRENT_TIMESTAMP,
        google_account_id = $3,
        google_location_id = $4,
        google_sync_error = NULL,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
      `,
      [
        Number(result.averageRating || 0),
        Number(result.totalReviewCount || result.reviews.length),
        result.accountId,
        result.locationId,
      ]
    );

    await client.query("COMMIT");

    return {
      imported,
      updated,
      fetched: result.reviews.length,
      averageRating: result.averageRating,
      totalReviewCount: result.totalReviewCount,
      autoPublish,
    };
  } catch (error) {
    await client.query("ROLLBACK");

    await db.query(
      `
      UPDATE review_settings
      SET
        google_sync_error = $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
      `,
      [
        error instanceof Error
          ? error.message
          : "Bilinmeyen Google senkronizasyon hatası.",
      ]
    );

    throw error;
  } finally {
    client.release();
  }
}
