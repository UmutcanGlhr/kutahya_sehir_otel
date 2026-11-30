import {
  Router,
} from "express";

import {
  db,
} from "../db.js";

const router =
  Router();

/*
|--------------------------------------------------------------------------
| PUBLIC SERVICES
|--------------------------------------------------------------------------
|
| GET /api/services
|
*/

router.get(
  "/",
  async (
    _req,
    res
  ) => {
    try {
      const result =
        await db.query(`
          SELECT
            id,
            service_key,
            title,
            description,
            icon,
            sort_order
          FROM hotel_services
          WHERE active = TRUE
          ORDER BY
            sort_order ASC,
            id ASC
        `);

      return res.json({
        success: true,
        services:
          result.rows,
      });
    } catch (error) {
      console.error(
        "Public services error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Hizmetler alınamadı.",
        });
    }
  }
);

export default router;