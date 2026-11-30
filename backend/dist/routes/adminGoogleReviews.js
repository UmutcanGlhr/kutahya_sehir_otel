import { Router } from "express";
import { db } from "../db.js";
import { requireAdmin } from "../middleware/adminAuth.js";
import { googleBusinessConfigured, syncGoogleBusinessReviews, } from "../services/googleBusinessReviews.js";
const router = Router();
router.get("/status", requireAdmin, async (_req, res) => {
    try {
        const result = await db.query(`
      SELECT
        google_sync_enabled,
        google_last_sync_at,
        google_sync_error,
        google_rating,
        google_review_count
      FROM review_settings
      WHERE id = 1
      LIMIT 1
    `);
        const row = result.rows[0] || {};
        return res.json({
            success: true,
            configured: googleBusinessConfigured(),
            enabled: Boolean(row.google_sync_enabled),
            lastSyncAt: row.google_last_sync_at || null,
            syncError: row.google_sync_error || null,
            averageRating: Number(row.google_rating || 0),
            totalReviewCount: Number(row.google_review_count || 0),
        });
    }
    catch (error) {
        console.error("Google reviews status error:", error);
        return res.status(500).json({
            success: false,
            message: "Google yorum durumu alınamadı.",
        });
    }
});
router.post("/sync", requireAdmin, async (_req, res) => {
    if (!googleBusinessConfigured()) {
        return res.status(400).json({
            success: false,
            message: "Google Business bağlantı bilgileri henüz tamamlanmamış.",
        });
    }
    try {
        const result = await syncGoogleBusinessReviews();
        return res.json({
            success: true,
            message: `${result.fetched} Google yorumu kontrol edildi. ` +
                `${result.imported} yeni, ${result.updated} güncellenmiş yorum.`,
            result,
        });
    }
    catch (error) {
        console.error("Google review sync error:", error);
        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Google yorumları senkronize edilemedi.",
        });
    }
});
export default router;
