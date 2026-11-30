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
  queueBookingNotifications,
  triggerNotificationProcessing,
} from "../services/notificationService.js";

const router =
  Router();

type BookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled";

const statusSchema =
  z.object({
    status:
      z.enum([
        "pending",
        "confirmed",
        "cancelled",
      ]),
  });

function firstParam(
  value: unknown
) {
  if (
    Array.isArray(
      value
    )
  ) {
    const first =
      value[0];

    return typeof first ===
      "string"
      ? first
      : undefined;
  }

  return typeof value ===
    "string"
    ? value
    : undefined;
}

function parsePositiveId(
  value:
    | string
    | string[]
    | undefined
) {
  const raw =
    firstParam(value);

  if (!raw) {
    return null;
  }

  const id =
    Number(raw);

  return Number.isInteger(
    id
  ) &&
    id > 0
    ? id
    : null;
}

function bookingSelect() {
  return `
    SELECT
      b.id,
      b.booking_code,
      b.room_id,

      r.name AS room_name,
      r.slug AS room_slug,

      b.full_name,
      b.phone,
      b.email,

      b.adults,
      b.children,

      b.check_in,
      b.check_out,
      b.nights,

      b.special_request,
      b.total_price,
      b.status,

      b.created_at,
      b.updated_at

    FROM bookings b

    LEFT JOIN rooms r
      ON r.id =
        b.room_id
  `;
}

/*
|--------------------------------------------------------------------------
| REZERVASYON LİSTESİ
|--------------------------------------------------------------------------
*/

router.get(
  "/",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const rawStatus =
      firstParam(
        req.query.status
      );

    const status:
      | BookingStatus
      | "all" =
      rawStatus ===
        "pending" ||
      rawStatus ===
        "confirmed" ||
      rawStatus ===
        "cancelled"
        ? rawStatus
        : "all";

    try {
      const params:
        unknown[] = [];

      let where = "";

      if (
        status !==
        "all"
      ) {
        params.push(
          status
        );

        where =
          `WHERE b.status = $${params.length}`;
      }

      const [
        bookingResult,
        countResult,
      ] =
        await Promise.all([
          db.query(
            `
            ${bookingSelect()}
            ${where}
            ORDER BY
              b.created_at DESC,
              b.id DESC
            `,
            params
          ),

          db.query(
            `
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
              )::int AS cancelled

            FROM bookings
            `
          ),
        ]);

      return res.json({
        success: true,

        bookings:
          bookingResult.rows,

        counts:
          countResult
            .rows[0],
      });
    } catch (error) {
      console.error(
        "Admin bookings list error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Rezervasyonlar alınamadı.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| TEK REZERVASYON DETAYI
|--------------------------------------------------------------------------
*/

router.get(
  "/:id",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const bookingId =
      parsePositiveId(
        req.params.id
      );

    if (!bookingId) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Geçersiz rezervasyon ID.",
        });
    }

    try {
      const result =
        await db.query(
          `
          ${bookingSelect()}
          WHERE b.id = $1
          LIMIT 1
          `,
          [
            bookingId,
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
              "Rezervasyon bulunamadı.",
          });
      }

      return res.json({
        success: true,
        booking:
          result.rows[0],
      });
    } catch (error) {
      console.error(
        "Admin booking detail error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Rezervasyon detayı alınamadı.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| DURUM DEĞİŞTİR
|--------------------------------------------------------------------------
|
| confirmed/cancelled durumlarında bildirim işleri transaction içinde
| notification_jobs tablosuna eklenir. COMMIT sonrasında hemen gönderim
| tetiklenir; servis geçici hata verirse worker tekrar dener.
|
*/

router.patch(
  "/:id/status",
  requireAdmin,
  async (
    req,
    res
  ) => {
    const bookingId =
      parsePositiveId(
        req.params.id
      );

    if (!bookingId) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Geçersiz rezervasyon ID.",
        });
    }

    const parsed =
      statusSchema.safeParse(
        req.body
      );

    if (!parsed.success) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Geçersiz rezervasyon durumu.",
        });
    }

    const client =
      await db.connect();

    try {
      await client.query(
        "BEGIN"
      );

      const current =
        await client.query(
          `
          SELECT
            id,
            status

          FROM bookings

          WHERE id = $1

          FOR UPDATE
          `,
          [
            bookingId,
          ]
        );

      if (
        !current.rowCount
      ) {
        await client.query(
          "ROLLBACK"
        );

        return res
          .status(404)
          .json({
            success: false,
            message:
              "Rezervasyon bulunamadı.",
          });
      }

      const previousStatus =
        current.rows[0]
          .status as BookingStatus;

      await client.query(
        `
        UPDATE bookings
        SET
          status = $1,
          updated_at =
            CURRENT_TIMESTAMP

        WHERE id = $2
        `,
        [
          parsed.data.status,
          bookingId,
        ]
      );

      const detail =
        await client.query(
          `
          ${bookingSelect()}
          WHERE b.id = $1
          LIMIT 1
          `,
          [
            bookingId,
          ]
        );

      const updatedBooking =
        detail.rows[0];

      const shouldNotify =
        previousStatus !==
          parsed.data.status &&
        (
          parsed.data.status ===
            "confirmed" ||
          parsed.data.status ===
            "cancelled"
        );

      if (
        shouldNotify
      ) {
        await queueBookingNotifications(
          client,
          {
            bookingId:
              updatedBooking.id,

            bookingCode:
              updatedBooking.booking_code,

            fullName:
              updatedBooking.full_name,

            phone:
              updatedBooking.phone,

            email:
              updatedBooking.email,

            roomName:
              updatedBooking.room_name ||
              "Oda",

            checkIn:
              updatedBooking.check_in,

            checkOut:
              updatedBooking.check_out,

            nights:
              Number(
                updatedBooking.nights
              ),

            adults:
              Number(
                updatedBooking.adults ||
                0
              ),

            children:
              Number(
                updatedBooking.children ||
                0
              ),

            totalPrice:
              updatedBooking.total_price,

            specialRequest:
              updatedBooking.special_request ||
              null,

            status:
              parsed.data.status,
          }
        );
      }

      await client.query(
        "COMMIT"
      );

      if (
        shouldNotify
      ) {
        void triggerNotificationProcessing();
      }

      return res.json({
        success: true,

        message:
          parsed.data.status ===
          "confirmed"
            ? "Rezervasyon onaylandı."
            : parsed.data.status ===
              "cancelled"
            ? "Rezervasyon iptal edildi. Oda tekrar müsait hale geldi."
            : "Rezervasyon onay bekliyor durumuna alındı.",

        booking:
          updatedBooking,
      });
    } catch (error) {
      try {
        await client.query(
          "ROLLBACK"
        );
      } catch {
        // Transaction zaten kapanmış olabilir.
      }

      if (
        typeof error ===
          "object" &&
        error !== null &&
        "code" in error &&
        (
          error as {
            code?: string;
          }
        ).code ===
          "23P01"
      ) {
        return res
          .status(409)
          .json({
            success: false,
            code:
              "ROOM_NOT_AVAILABLE",
            message:
              "Bu rezervasyonu aktifleştiremezsiniz. Oda bu tarihlerde başka bir aktif rezervasyona ait.",
          });
      }

      console.error(
        "Admin booking status error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Rezervasyon durumu değiştirilemedi.",
        });
    } finally {
      client.release();
    }
  }
);

export default router;
