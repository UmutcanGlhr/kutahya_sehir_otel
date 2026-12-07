import express from "express";


import cors from "cors";


import dotenv from "dotenv";


import cookieParser from "cookie-parser";


import path from "node:path";


import { db } from "./db.js";


import adminAuthRouter from "./routes/adminAuth.js";


import adminHotelRouter from "./routes/adminHotel.js";


import adminRoomsRouter from "./routes/adminRooms.js";


import adminMessagesRouter from "./routes/adminMessages.js";


import adminDashboardRouter from "./routes/adminDashboard.js";


import bookingsRouter from "./routes/bookings.js";


import adminBookingsRouter from "./routes/adminBookings.js";


import adminGalleryRouter from "./routes/adminGallery.js";


import servicesRouter from "./routes/services.js";


import adminServicesRouter from "./routes/adminServices.js";


import homeContentRouter from "./routes/homeContent.js";


import adminHomeContentRouter from "./routes/adminHomeContent.js";


import reviewsRouter from "./routes/reviews.js";


import adminReviewsRouter from "./routes/adminReviews.js";


import adminTranslationSyncRouter from "./routes/adminTranslationSync.js";

import localizationsRouter from "./routes/localizations.js";

import adminGoogleReviewsRouter from "./routes/adminGoogleReviews.js";

import {

  startNotificationWorker,

} from "./services/notificationWorker.js";


import {

  sendContactNotificationEmail,

} from "./services/contactMailService.js";


dotenv.config();


const app = express();


const PORT = Number(

  process.env.PORT || 4000

);


/*

|--------------------------------------------------------------------------

| GENERAL

|--------------------------------------------------------------------------

*/


app.disable(

  "x-powered-by"

);


/*

|--------------------------------------------------------------------------

| MIDDLEWARE

|--------------------------------------------------------------------------

*/


app.use(

  cors({

    origin:

      process.env.FRONTEND_URL ||

      "http://localhost:5173",


    credentials: true,

  })

);


app.use(

  express.json({

    limit: "1mb",

  })

);


app.use(

  cookieParser()

);


/*

|--------------------------------------------------------------------------

| UPLOADS

|--------------------------------------------------------------------------

|

| Örnek:

|

| http://localhost:4000/uploads/rooms/foto.jpg

| http://localhost:4000/uploads/hotel/foto.jpg

|

|--------------------------------------------------------------------------

*/


const uploadsDirectory =

  path.resolve(

    process.cwd(),

    "uploads"

  );


app.use(

  "/uploads",

  express.static(

    uploadsDirectory

  )

);


/*

|--------------------------------------------------------------------------

| ANA API

|--------------------------------------------------------------------------

*/


app.get(

  "/",

  (_req, res) => {

    return res.json({

      success: true,


      message:

        "Kütahya Şehir Otel API çalışıyor.",

    });

  }

);


/*

|--------------------------------------------------------------------------

| DATABASE HEALTH

|--------------------------------------------------------------------------

*/


app.get(

  "/api/health",

  async (_req, res) => {

    try {

      const result =

        await db.query(

          "SELECT NOW() AS time"

        );


      return res.json({

        success: true,


        database:

          "connected",


        time:

          result.rows[0].time,

      });

    } catch (error) {

      console.error(

        "Health error:",

        error

      );


      return res

        .status(500)

        .json({

          success: false,


          database:

            "disconnected",


          message:

            "Veritabanına bağlanılamadı.",

        });

    }

  }

);


/*

|--------------------------------------------------------------------------

| PUBLIC - TÜM ODALAR

|--------------------------------------------------------------------------

|

| Sadece aktif odalar public sitede gösterilir.

| Oda galerileri de burada döner.

|

|--------------------------------------------------------------------------

*/


app.get(

  "/api/rooms",

  async (_req, res) => {

    try {

      const result =

        await db.query(`

          SELECT

            r.id,

            r.slug,

            r.name,

            r.description,

            r.capacity,

            r.size,

            r.bed,

            r.base_price,

            r.active,


            (

              SELECT

                ri.image_url


              FROM room_images ri


              WHERE

                ri.room_id = r.id


              ORDER BY

                ri.is_cover DESC,

                ri.sort_order ASC,

                ri.id ASC


              LIMIT 1

            ) AS cover_image,


            COALESCE(

              (

                SELECT

                  json_agg(

                    json_build_object(

                      'id',

                      ri.id,


                      'image_url',

                      ri.image_url,


                      'sort_order',

                      ri.sort_order,


                      'is_cover',

                      ri.is_cover

                    )


                    ORDER BY

                      ri.is_cover DESC,

                      ri.sort_order ASC,

                      ri.id ASC

                  )


                FROM room_images ri


                WHERE

                  ri.room_id = r.id

              ),

              '[]'::json

            ) AS images


          FROM rooms r


          WHERE

            r.active = TRUE


          ORDER BY

            r.id ASC

        `);


      return res.json({

        success: true,


        rooms:

          result.rows,

      });

    } catch (error) {

      console.error(

        "Rooms error:",

        error

      );


      return res

        .status(500)

        .json({

          success: false,


          message:

            "Odalar alınamadı.",

        });

    }

  }

);


app.use(

  "/api/home-content",

  homeContentRouter

);


/*

|--------------------------------------------------------------------------

| PUBLIC - TEK ODA

|--------------------------------------------------------------------------

*/


app.get(

  "/api/rooms/:slug",

  async (req, res) => {

    try {

      const {

        slug,

      } = req.params;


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

            r.active,


            (

              SELECT

                ri.image_url


              FROM room_images ri


              WHERE

                ri.room_id = r.id


              ORDER BY

                ri.is_cover DESC,

                ri.sort_order ASC,

                ri.id ASC


              LIMIT 1

            ) AS cover_image,


            COALESCE(

              (

                SELECT

                  json_agg(

                    json_build_object(

                      'id',

                      ri.id,


                      'image_url',

                      ri.image_url,


                      'sort_order',

                      ri.sort_order,


                      'is_cover',

                      ri.is_cover

                    )


                    ORDER BY

                      ri.is_cover DESC,

                      ri.sort_order ASC,

                      ri.id ASC

                  )


                FROM room_images ri


                WHERE

                  ri.room_id = r.id

              ),

              '[]'::json

            ) AS images


          FROM rooms r


          WHERE

            r.slug = $1

            AND r.active = TRUE


          LIMIT 1

          `,

          [

            slug,

          ]

        );


      if (

        !result.rowCount ||

        result.rowCount === 0

      ) {

        return res

          .status(404)

          .json({

            success: false,


            message:

              "Oda bulunamadı.",

          });

      }


      return res.json({

        success: true,


        room:

          result.rows[0],

      });

    } catch (error) {

      console.error(

        "Room detail error:",

        error

      );


      return res

        .status(500)

        .json({

          success: false,


          message:

            "Oda bilgisi alınamadı.",

        });

    }

  }

);


/*

|--------------------------------------------------------------------------

| PUBLIC - OTEL GALERİSİ

|--------------------------------------------------------------------------

|

| GET /api/gallery

| GET /api/gallery?category=lobi

|

| Kategoriler:

|

| lobi

| restoran

| kahvalti

| genel

|

|--------------------------------------------------------------------------

*/


app.get(

  "/api/gallery",

  async (req, res) => {

    try {

      const rawCategory =

        req.query.category;


      const category =

        typeof rawCategory ===

        "string"

          ? rawCategory

              .trim()

              .toLowerCase()

          : "";


      const allowedCategories =

        new Set([

          "hero",

          "kutahya",

          "lobi",

          "restoran",

          "kahvalti",

          "genel",

        ]);


      if (

        category &&

        !allowedCategories.has(

          category

        )

      ) {

        return res

          .status(400)

          .json({

            success: false,


            message:

              "Geçersiz galeri kategorisi.",

          });

      }


      if (category) {

        const result =

          await db.query(

            `

            SELECT

              id,

              category,

              title,

              image_url,

              sort_order,

              active,

              created_at


            FROM hotel_gallery


            WHERE

              active = TRUE

              AND category = $1


            ORDER BY

              sort_order ASC,

              id ASC

            `,

            [

              category,

            ]

          );


        return res.json({

          success: true,


          images:

            result.rows,

        });

      }


      const result =

        await db.query(`

          SELECT

            id,

            category,

            title,

            image_url,

            sort_order,

            active,

            created_at


          FROM hotel_gallery


          WHERE

            active = TRUE


          ORDER BY

            category ASC,

            sort_order ASC,

            id ASC

        `);


      return res.json({

        success: true,


        images:

          result.rows,

      });

    } catch (error) {

      console.error(

        "Public gallery error:",

        error

      );


      return res

        .status(500)

        .json({

          success: false,


          message:

            "Galeri görselleri alınamadı.",

        });

    }

  }

);


/*

|--------------------------------------------------------------------------

| PUBLIC - İLETİŞİM MESAJI

|--------------------------------------------------------------------------

*/


app.post(

  "/api/contact",

  async (req, res) => {

    try {

      const {

        fullName,

        phone,

        email,

        subject,

        message,

      } =

        req.body ?? {};


      /*

       * Zorunlu alan kontrolü

       */


      if (

        typeof fullName !==

          "string" ||

        typeof email !==

          "string" ||

        typeof subject !==

          "string" ||

        typeof message !==

          "string" ||

        !fullName.trim() ||

        !email.trim() ||

        !subject.trim() ||

        !message.trim()

      ) {

        return res

          .status(400)

          .json({

            success: false,


            message:

              "Lütfen zorunlu alanları doldurun.",

          });

      }


      /*

       * E-posta kontrolü

       */


      const emailRegex =

        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


      if (

        !emailRegex.test(

          email.trim()

        )

      ) {

        return res

          .status(400)

          .json({

            success: false,


            message:

              "Geçerli bir e-posta adresi girin.",

          });

      }


      const cleanPhone =

        typeof phone ===

        "string"

          ? phone.trim()

          : "";


      const result =

        await db.query(

          `

          INSERT INTO contact_messages

          (

            full_name,

            phone,

            email,

            subject,

            message,

            status

          )


          VALUES

          (

            $1,

            $2,

            $3,

            $4,

            $5,

            'new'

          )


          RETURNING

            id,

            full_name,

            phone,

            email,

            subject,

            message,

            status,

            created_at

          `,

          [

            fullName.trim(),


            cleanPhone ||

              null,


            email

              .trim()

              .toLowerCase(),


            subject.trim(),


            message.trim(),

          ]

        );


      const createdContact =
        result.rows[0];

      void sendContactNotificationEmail({
        fullName:
          createdContact.full_name,

        phone:
          createdContact.phone,

        email:
          createdContact.email,

        subject:
          createdContact.subject,

        message:
          createdContact.message,
      }).catch((error) => {
        console.error(
          "Contact mail error:",
          error
        );
      });

      return res

        .status(201)

        .json({

          success: true,


          message:

            "Mesajınız başarıyla gönderildi.",


          contact:

            createdContact,

        });

    } catch (error) {

      console.error(

        "Contact error:",

        error

      );


      return res

        .status(500)

        .json({

          success: false,


          message:

            "Mesaj gönderilirken bir hata oluştu.",

        });

    }

  }

);


/*

|--------------------------------------------------------------------------

| PUBLIC - OTEL BİLGİLERİ

|--------------------------------------------------------------------------

*/


app.get(

  "/api/hotel",

  async (_req, res) => {

    try {

      const result =

        await db.query(`

          SELECT

            id,

            hotel_name,

            phone,

            email,

            address,

            city,

            country,

            whatsapp,

            instagram,

            maps_url,

            breakfast_start,

            breakfast_end,

            reception_text,

            updated_at


          FROM hotel_settings


          ORDER BY

            id ASC


          LIMIT 1

        `);


      if (

        !result.rowCount ||

        result.rowCount === 0

      ) {

        return res

          .status(404)

          .json({

            success: false,


            message:

              "Otel bilgileri bulunamadı.",

          });

      }


      return res.json({

        success: true,


        hotel:

          result.rows[0],

      });

    } catch (error) {

      console.error(

        "Hotel settings error:",

        error

      );


      return res

        .status(500)

        .json({

          success: false,


          message:

            "Otel bilgileri alınamadı.",

        });

    }

  }

);


/*

|--------------------------------------------------------------------------

| PUBLIC - REZERVASYONLAR

|--------------------------------------------------------------------------

|

| POST /api/bookings/availability

| POST /api/bookings

|

|--------------------------------------------------------------------------

*/


app.use(

  "/api/services",

  servicesRouter

);


app.use(

  "/api/bookings",

  bookingsRouter

);


/*

|--------------------------------------------------------------------------

| ADMIN - REZERVASYONLAR

|--------------------------------------------------------------------------

|

| GET   /api/admin/bookings

| PATCH /api/admin/bookings/:id/status

|

|--------------------------------------------------------------------------

*/


app.use(

  "/api/admin/home-content",

  adminHomeContentRouter

);


app.use(

  "/api/admin/services",

  adminServicesRouter

);


app.use(

  "/api/admin/bookings",

  adminBookingsRouter

);


/*

|--------------------------------------------------------------------------

| ADMIN - DASHBOARD

|--------------------------------------------------------------------------

*/


app.use(

  "/api/admin/dashboard",

  adminDashboardRouter

);


/*

|--------------------------------------------------------------------------

| ADMIN - OTEL BİLGİLERİ

|--------------------------------------------------------------------------

|

| GET /api/admin/hotel

| PUT /api/admin/hotel

|

|--------------------------------------------------------------------------

*/


app.use(

  "/api/admin/hotel",

  adminHotelRouter

);


/*

|--------------------------------------------------------------------------

| ADMIN - ODALAR

|--------------------------------------------------------------------------

|

| GET    /api/admin/rooms

| PUT    /api/admin/rooms/:id

|

| POST   /api/admin/rooms/:id/images

| PATCH  /api/admin/rooms/:id/images/:imageId/cover

| PATCH  /api/admin/rooms/:id/images/reorder

| DELETE /api/admin/rooms/:id/images/:imageId

|

|--------------------------------------------------------------------------

*/


app.use(

  "/api/admin/rooms",

  adminRoomsRouter

);


/*

|--------------------------------------------------------------------------

| ADMIN - OTEL GALERİSİ

|--------------------------------------------------------------------------

|

| GET    /api/admin/gallery

| POST   /api/admin/gallery/upload

| PATCH  /api/admin/gallery/:id/active

| PATCH  /api/admin/gallery/reorder

| DELETE /api/admin/gallery/:id

|

|--------------------------------------------------------------------------

*/


app.use(

  "/api/admin/gallery",

  adminGalleryRouter

);


/*

|--------------------------------------------------------------------------

| ADMIN - MESAJLAR

|--------------------------------------------------------------------------

|

| GET    /api/admin/messages

| PATCH  /api/admin/messages/:id/status

| DELETE /api/admin/messages/:id

|

|--------------------------------------------------------------------------

*/


app.use(

  "/api/admin/messages",

  adminMessagesRouter

);


/*

|--------------------------------------------------------------------------

| ADMIN - AUTH

|--------------------------------------------------------------------------

|

| POST /api/admin/login

| GET  /api/admin/me

| POST /api/admin/logout

| POST /api/admin/change-password

|

|--------------------------------------------------------------------------

*/


app.use(

  "/api/admin",

  adminAuthRouter

);



// GOOGLE PLACES API (NEW)

let placesRequestDay = "";
let placesRequestCount = 0;

app.get("/api/places-reviews", async (req, res) => {
  const supportedLanguages = ["tr", "en", "fa", "ru", "fr"];

  const requestedLanguage = String(
    req.query.lang || "tr"
  ).toLowerCase();

  const language = supportedLanguages.includes(requestedLanguage)
    ? requestedLanguage
    : "tr";

  res.setHeader("Cache-Control", "no-store");

  const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = process.env.GOOGLE_PLACE_ID?.trim();

  if (!key || !placeId) {
    return res.status(503).json({
      success: false,
      message: "Google Places API ayarları eksik.",
    });
  }

  const today = new Date().toISOString().slice(0, 10);

  if (placesRequestDay !== today) {
    placesRequestDay = today;
    placesRequestCount = 0;
  }

  const limit = Number(
    process.env.GOOGLE_PLACES_DAILY_LIMIT || 30
  );

  if (placesRequestCount >= limit) {
    return res.status(429).json({
      success: false,
      message: "Günlük Google sorgu sınırına ulaşıldı.",
    });
  }

  placesRequestCount++;

  try {
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=${language}`,
      {
        headers: {
          "X-Goog-Api-Key": key,
          "X-Goog-FieldMask":
            "displayName,rating,userRatingCount,reviews,googleMapsUri,attributions",
        },
        signal: AbortSignal.timeout(12000),
      }
    );

    if (!response.ok) {
      console.error("Google Places HTTP:", response.status);

      return res.status(502).json({
        success: false,
        message: `Google Places bağlantı hatası (${response.status}).`,
      });
    }

    const data = await response.json();

    return res.json({
      success: true,
      ...data,
    });

  } catch {
    return res.status(502).json({
      success: false,
      message: "Google yorumları şu anda alınamadı.",
    });
  }
});

app.use(

  "/api/reviews",

  reviewsRouter

);


app.use(

  "/api/admin/reviews",

  adminReviewsRouter

);


app.use(

  "/api/localizations",

  localizationsRouter

);


app.use(

  "/api/admin/translations",

  adminTranslationSyncRouter

);


app.use(

  "/api/home-content",

  homeContentRouter

);


app.use(

  "/api/admin/home-content",

  adminHomeContentRouter

);


app.use(

  "/api/admin/google-reviews",

  adminGoogleReviewsRouter

);


/*

|--------------------------------------------------------------------------

| 404

|--------------------------------------------------------------------------

|

| MUTLAKA bütün endpointlerden sonra kalmalı.

|

|--------------------------------------------------------------------------

*/


app.use(

  (_req, res) => {

    return res

      .status(404)

      .json({

        success: false,


        message:

          "API adresi bulunamadı.",

      });

  }

);


/*

|--------------------------------------------------------------------------

| SERVER START

|--------------------------------------------------------------------------

*/


app.listen(

  PORT,

  () => {

    console.log("");


    console.log(

      "======================================"

    );


    console.log(

      "Kütahya Şehir Otel Backend"

    );


    console.log(

      `http://localhost:${PORT}`

    );


    console.log(

      "--------------------------------------"

    );


    console.log(

      `Health:            http://localhost:${PORT}/api/health`

    );


    console.log(

      `Rooms:             http://localhost:${PORT}/api/rooms`

    );


    console.log(

      `Hotel:             http://localhost:${PORT}/api/hotel`

    );


    console.log(

      `Gallery:           http://localhost:${PORT}/api/gallery`

    );


    console.log(

      `Uploads:           http://localhost:${PORT}/uploads`

    );


    console.log(

      `Bookings:          http://localhost:${PORT}/api/bookings`

    );


    console.log(

      `Availability:      http://localhost:${PORT}/api/bookings/availability`

    );


    console.log(

      `Admin Login:       http://localhost:${PORT}/api/admin/login`

    );


    console.log(

      `Admin Hotel:       http://localhost:${PORT}/api/admin/hotel`

    );


    console.log(

      `Admin Rooms:       http://localhost:${PORT}/api/admin/rooms`

    );


    console.log(

      `Admin Gallery:     http://localhost:${PORT}/api/admin/gallery`

    );


    console.log(

      `Admin Messages:    http://localhost:${PORT}/api/admin/messages`

    );


    console.log(

      `Admin Bookings:    http://localhost:${PORT}/api/admin/bookings`

    );


    console.log(

      `Admin Dashboard:   http://localhost:${PORT}/api/admin/dashboard`

    );


    console.log(

      "======================================"

    );


    console.log("");

    startNotificationWorker();

  }

);