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
  queueBookingNotifications,
  triggerNotificationProcessing,
} from "../services/notificationService.js";

const router =
  Router();

const availabilitySchema =
  z.object({
    checkIn:
      z
        .string()
        .regex(
          /^\d{4}-\d{2}-\d{2}$/,
          "Giriş tarihi geçersiz."
        ),
    checkOut:
      z
        .string()
        .regex(
          /^\d{4}-\d{2}-\d{2}$/,
          "Çıkış tarihi geçersiz."
        ),
    adults:
      z.coerce
        .number()
        .int()
        .min(1)
        .max(20),
    children:
      z.coerce
        .number()
        .int()
        .min(0)
        .max(20),
  });

const bookingSchema =
  availabilitySchema.extend({
    roomId:
      z.coerce
        .number()
        .int()
        .positive(),

    fullName:
      z
        .string()
        .trim()
        .min(
          2,
          "Ad soyad zorunludur."
        )
        .max(120),

    phone:
      z
        .string()
        .trim()
        .min(
          5,
          "Telefon zorunludur."
        )
        .max(40),

    email:
      z
        .string()
        .trim()
        .email(
          "Geçerli bir e-posta adresi girin."
        )
        .max(180),

    specialRequest:
      z
        .string()
        .trim()
        .max(2000)
        .optional()
        .default(""),
  });

function dateOnly(
  value: string
) {
  return new Date(
    `${value}T00:00:00Z`
  );
}

function calculateNights(
  checkIn: string,
  checkOut: string
) {
  const start =
    dateOnly(checkIn);

  const end =
    dateOnly(checkOut);

  const milliseconds =
    end.getTime() -
    start.getTime();

  return Math.round(
    milliseconds /
      (1000 * 60 * 60 * 24)
  );
}

function validateDates(
  checkIn: string,
  checkOut: string
) {
  const nights =
    calculateNights(
      checkIn,
      checkOut
    );

  if (nights <= 0) {
    return {
      valid: false,
      nights: 0,
      message:
        "Çıkış tarihi giriş tarihinden sonra olmalıdır.",
    };
  }

  return {
    valid: true,
    nights,
    message: "",
  };
}

function generateBookingCode() {
  const now =
    new Date();

  const datePart =
    [
      now
        .getFullYear()
        .toString()
        .slice(-2),
      String(
        now.getMonth() +
          1
      ).padStart(2, "0"),
      String(
        now.getDate()
      ).padStart(2, "0"),
    ].join("");

  const randomPart =
    Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase();

  return `KSO-${datePart}-${randomPart}`;
}

/*
|--------------------------------------------------------------------------
| MÜSAİTLİK
|--------------------------------------------------------------------------
*/

router.post(
  "/availability",
  async (
    req,
    res
  ) => {
    const parsed =
      availabilitySchema.safeParse(
        req.body
      );

    if (!parsed.success) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            parsed.error
              .issues[0]
              ?.message ||
            "Müsaitlik bilgileri geçersiz.",
        });
    }

    const {
      checkIn,
      checkOut,
      adults,
      children,
    } = parsed.data;

    const dates =
      validateDates(
        checkIn,
        checkOut
      );

    if (!dates.valid) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            dates.message,
        });
    }

    const guests =
      adults +
      children;

    try {
      const result =
        await db.query(
          `
          SELECT
            r.id,
            r.slug,
            r.name,
            r.description,
            r.capacity,
            r.size,
            r.bed,
            r.base_price,
            r.active

          FROM rooms r

          WHERE
            r.active = TRUE

            AND r.capacity >= $3

            AND NOT EXISTS (
              SELECT 1
              FROM bookings b

              WHERE
                b.room_id = r.id

                AND b.status IN (
                  'pending',
                  'confirmed'
                )

                AND
                  daterange(
                    b.check_in,
                    b.check_out,
                    '[)'
                  )
                  &&
                  daterange(
                    $1::date,
                    $2::date,
                    '[)'
                  )
            )

          ORDER BY
            r.base_price ASC,
            r.id ASC
          `,
          [
            checkIn,
            checkOut,
            guests,
          ]
        );

      return res.json({
        success: true,

        search: {
          checkIn,
          checkOut,
          adults,
          children,
          guests,
          nights:
            dates.nights,
        },

        rooms:
          result.rows,
      });
    } catch (error) {
      console.error(
        "Availability error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Müsaitlik kontrolü yapılamadı.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| REZERVASYON OLUŞTUR
|--------------------------------------------------------------------------
*/

router.post(
  "/",
  async (
    req,
    res
  ) => {
    const parsed =
      bookingSchema.safeParse(
        req.body
      );

    if (!parsed.success) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            parsed.error
              .issues[0]
              ?.message ||
            "Rezervasyon bilgileri geçersiz.",
        });
    }

    const {
      roomId,
      checkIn,
      checkOut,
      adults,
      children,
      fullName,
      phone,
      email,
      specialRequest,
    } = parsed.data;

    const dates =
      validateDates(
        checkIn,
        checkOut
      );

    if (!dates.valid) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            dates.message,
        });
    }

    const guests =
      adults +
      children;

    const client =
      await db.connect();

    try {
      await client.query(
        "BEGIN"
      );

      const roomResult =
        await client.query(
          `
          SELECT
            id,
            slug,
            name,
            description,
            capacity,
            size,
            bed,
            base_price,
            active

          FROM rooms

          WHERE id = $1

          FOR UPDATE
          `,
          [
            roomId,
          ]
        );

      if (
        !roomResult.rowCount
      ) {
        await client.query(
          "ROLLBACK"
        );

        return res
          .status(404)
          .json({
            success: false,
            message:
              "Oda bulunamadı.",
          });
      }

      const room =
        roomResult.rows[0];

      if (
        room.active !==
        true
      ) {
        await client.query(
          "ROLLBACK"
        );

        return res
          .status(409)
          .json({
            success: false,
            message:
              "Seçtiğiniz oda şu anda rezervasyona kapalı.",
          });
      }

      if (
        guests >
        Number(
          room.capacity
        )
      ) {
        await client.query(
          "ROLLBACK"
        );

        return res
          .status(400)
          .json({
            success: false,
            message:
              "Misafir sayısı seçilen odanın kapasitesini aşıyor.",
          });
      }

      const conflictResult =
        await client.query(
          `
          SELECT
            id,
            booking_code

          FROM bookings

          WHERE
            room_id = $1

            AND status IN (
              'pending',
              'confirmed'
            )

            AND
              daterange(
                check_in,
                check_out,
                '[)'
              )
              &&
              daterange(
                $2::date,
                $3::date,
                '[)'
              )

          LIMIT 1
          `,
          [
            roomId,
            checkIn,
            checkOut,
          ]
        );

      if (
        conflictResult.rowCount
      ) {
        await client.query(
          "ROLLBACK"
        );

        return res
          .status(409)
          .json({
            success: false,
            code:
              "ROOM_NOT_AVAILABLE",
            message:
              "Bu oda seçtiğiniz tarihler için artık müsait değil. Lütfen başka bir oda seçin.",
          });
      }

      const nightlyPrice =
        Number(
          room.base_price
        );

      const totalPrice =
        nightlyPrice *
        dates.nights;

      let bookingCode =
        generateBookingCode();

      for (
        let attempt = 0;
        attempt < 5;
        attempt++
      ) {
        const codeCheck =
          await client.query(
            `
            SELECT 1
            FROM bookings
            WHERE booking_code = $1
            LIMIT 1
            `,
            [
              bookingCode,
            ]
          );

        if (
          !codeCheck.rowCount
        ) {
          break;
        }

        bookingCode =
          generateBookingCode();
      }

      const bookingResult =
        await client.query(
          `
          INSERT INTO bookings (
            booking_code,
            room_id,
            full_name,
            phone,
            email,
            adults,
            children,
            check_in,
            check_out,
            nights,
            special_request,
            total_price,
            status,
            created_at,
            updated_at
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            $8,
            $9,
            $10,
            $11,
            $12,
            'pending',
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
          )

          RETURNING
            id,
            booking_code,
            room_id,
            full_name,
            phone,
            email,
            adults,
            children,
            check_in,
            check_out,
            nights,
            special_request,
            total_price,
            status,
            created_at,
            updated_at
          `,
          [
            bookingCode,
            roomId,
            fullName,
            phone,
            email,
            adults,
            children,
            checkIn,
            checkOut,
            dates.nights,
            specialRequest ||
              null,
            totalPrice,
          ]
        );

      const createdBooking =
        bookingResult.rows[0];

      await queueBookingNotifications(
        client,
        {
          bookingId:
            createdBooking.id,

          bookingCode:
            createdBooking.booking_code,

          fullName:
            createdBooking.full_name,

          phone:
            createdBooking.phone,

          email:
            createdBooking.email,

          roomName:
            room.name,

          checkIn:
            createdBooking.check_in,

          checkOut:
            createdBooking.check_out,

          nights:
            Number(
              createdBooking.nights
            ),

          adults:
            Number(
              createdBooking.adults
            ),

          children:
            Number(
              createdBooking.children
            ),

          totalPrice:
            createdBooking.total_price,

          specialRequest:
            createdBooking.special_request ||
            null,

          status:
            "pending",
        }
      );

      await client.query(
        "COMMIT"
      );

      void triggerNotificationProcessing();

      return res
        .status(201)
        .json({
          success: true,
          message:
            "Rezervasyon talebiniz alındı.",

          booking: {
            ...createdBooking,

            room: {
              id:
                Number(
                  room.id
                ),
              slug:
                room.slug,
              name:
                room.name,
              base_price:
                room.base_price,
            },
          },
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
              "Bu oda seçtiğiniz tarihler için artık müsait değil. Lütfen başka bir oda seçin.",
          });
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
          "23505"
      ) {
        return res
          .status(409)
          .json({
            success: false,
            message:
              "Rezervasyon kodu oluşturulamadı. Lütfen tekrar deneyin.",
          });
      }

      console.error(
        "Booking create error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Rezervasyon oluşturulamadı.",
        });
    } finally {
      client.release();
    }
  }
);

/*
|--------------------------------------------------------------------------
| REZERVASYON KODUYLA GETİR
|--------------------------------------------------------------------------
*/

router.get(
  "/:bookingCode",
  async (
    req,
    res
  ) => {
    const raw =
      Array.isArray(
        req.params.bookingCode
      )
        ? req.params
            .bookingCode[0]
        : req.params
            .bookingCode;

    const bookingCode =
      String(
        raw || ""
      )
        .trim()
        .toUpperCase();

    if (!bookingCode) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Rezervasyon kodu geçersiz.",
        });
    }

    try {
      const result =
        await db.query(
          `
          SELECT
            b.id,
            b.booking_code,
            b.room_id,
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
            b.updated_at,

            r.slug AS room_slug,
            r.name AS room_name,
            r.base_price AS room_base_price

          FROM bookings b

          LEFT JOIN rooms r
            ON r.id =
              b.room_id

          WHERE
            UPPER(
              b.booking_code
            ) = $1

          LIMIT 1
          `,
          [
            bookingCode,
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

      const row =
        result.rows[0];

      return res.json({
        success: true,

        booking: {
          id:
            row.id,
          booking_code:
            row.booking_code,
          room_id:
            row.room_id,
          full_name:
            row.full_name,
          phone:
            row.phone,
          email:
            row.email,
          adults:
            row.adults,
          children:
            row.children,
          check_in:
            row.check_in,
          check_out:
            row.check_out,
          nights:
            row.nights,
          special_request:
            row.special_request,
          total_price:
            row.total_price,
          status:
            row.status,
          created_at:
            row.created_at,
          updated_at:
            row.updated_at,

          room: {
            id:
              row.room_id,
            slug:
              row.room_slug,
            name:
              row.room_name,
            base_price:
              row.room_base_price,
          },
        },
      });
    } catch (error) {
      console.error(
        "Booking lookup error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Rezervasyon bilgileri alınamadı.",
        });
    }
  }
);

export default router;
