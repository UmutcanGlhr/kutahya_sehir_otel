import { Router } from "express";

import { db } from "../db.js";

import {
  requireAdmin,
} from "../middleware/adminAuth.js";

const router = Router();

/*
|--------------------------------------------------------------------------
| ADMIN DASHBOARD
|--------------------------------------------------------------------------
*/

router.get(
  "/",
  requireAdmin,
  async (_req, res) => {
    try {
      const [
        roomResult,
        messageResult,
        bookingResult,
        recentMessagesResult,
        recentBookingsResult,
      ] = await Promise.all([
        /*
        |--------------------------------------------------------------------------
        | ROOM COUNTS
        |--------------------------------------------------------------------------
        */

        db.query(`
          SELECT
            COUNT(*)::int AS total,

            COUNT(*) FILTER (
              WHERE active = TRUE
            )::int AS active,

            COUNT(*) FILTER (
              WHERE active = FALSE
            )::int AS inactive

          FROM rooms
        `),

        /*
        |--------------------------------------------------------------------------
        | MESSAGE COUNTS
        |--------------------------------------------------------------------------
        */

        db.query(`
          SELECT
            COUNT(*)::int AS total,

            COUNT(*) FILTER (
              WHERE status = 'new'
            )::int AS new,

            COUNT(*) FILTER (
              WHERE status = 'read'
            )::int AS read

          FROM contact_messages
        `),

        /*
        |--------------------------------------------------------------------------
        | BOOKING COUNTS
        |--------------------------------------------------------------------------
        */

        db.query(`
          SELECT
            COUNT(*)::int AS total,

            COUNT(*) FILTER (
              WHERE status = 'pending'
            )::int AS pending,

            COUNT(*) FILTER (
              WHERE status = 'confirmed'
            )::int AS confirmed,

            COUNT(*) FILTER (
              WHERE status = 'cancelled'
            )::int AS cancelled,

            COUNT(*) FILTER (
              WHERE
                status IN (
                  'pending',
                  'confirmed'
                )
                AND check_in = (
                  CURRENT_TIMESTAMP
                  AT TIME ZONE
                  'Europe/Istanbul'
                )::date
            )::int AS today_check_ins,

            COUNT(*) FILTER (
              WHERE
                status IN (
                  'pending',
                  'confirmed'
                )
                AND check_out = (
                  CURRENT_TIMESTAMP
                  AT TIME ZONE
                  'Europe/Istanbul'
                )::date
            )::int AS today_check_outs,

            COUNT(*) FILTER (
              WHERE
                status IN (
                  'pending',
                  'confirmed'
                )
                AND check_in > (
                  CURRENT_TIMESTAMP
                  AT TIME ZONE
                  'Europe/Istanbul'
                )::date
            )::int AS upcoming

          FROM bookings
        `),

        /*
        |--------------------------------------------------------------------------
        | RECENT MESSAGES
        |--------------------------------------------------------------------------
        */

        db.query(`
          SELECT
            id,
            full_name,
            email,
            subject,
            status,
            created_at

          FROM contact_messages

          ORDER BY
            created_at DESC,
            id DESC

          LIMIT 5
        `),

        /*
        |--------------------------------------------------------------------------
        | RECENT BOOKINGS
        |--------------------------------------------------------------------------
        */

        db.query(`
          SELECT
            b.id,
            b.booking_code,
            b.full_name,
            b.phone,
            b.email,
            b.check_in,
            b.check_out,
            b.nights,
            b.adults,
            b.children,
            b.total_price,
            b.status,
            b.created_at,

            r.name AS room_name,
            r.slug AS room_slug

          FROM bookings b

          LEFT JOIN rooms r
            ON r.id = b.room_id

          ORDER BY
            b.created_at DESC,
            b.id DESC

          LIMIT 6
        `),
      ]);

      const rooms =
        roomResult.rows[0];

      const messages =
        messageResult.rows[0];

      const bookings =
        bookingResult.rows[0];

      return res.json({
        success: true,

        dashboard: {
          rooms: {
            total:
              Number(
                rooms.total
              ) || 0,

            active:
              Number(
                rooms.active
              ) || 0,

            inactive:
              Number(
                rooms.inactive
              ) || 0,
          },

          messages: {
            total:
              Number(
                messages.total
              ) || 0,

            new:
              Number(
                messages.new
              ) || 0,

            read:
              Number(
                messages.read
              ) || 0,
          },

          bookings: {
            total:
              Number(
                bookings.total
              ) || 0,

            pending:
              Number(
                bookings.pending
              ) || 0,

            confirmed:
              Number(
                bookings.confirmed
              ) || 0,

            cancelled:
              Number(
                bookings.cancelled
              ) || 0,

            todayCheckIns:
              Number(
                bookings.today_check_ins
              ) || 0,

            todayCheckOuts:
              Number(
                bookings.today_check_outs
              ) || 0,

            upcoming:
              Number(
                bookings.upcoming
              ) || 0,
          },

          recentMessages:
            recentMessagesResult.rows,

          recentBookings:
            recentBookingsResult.rows,
        },
      });
    } catch (error) {
      console.error(
        "Admin dashboard error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Dashboard bilgileri alınamadı.",
        });
    }
  }
);

export default router;