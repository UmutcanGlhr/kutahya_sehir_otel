import nodemailer from "nodemailer";
import type { PoolClient } from "pg";
import { db } from "../db.js";

export type BookingNotificationEvent =
  | "pending"
  | "confirmed"
  | "cancelled";

export type BookingNotificationPayload = {
  bookingId?: number | string | null;
  bookingCode: string;
  fullName: string;
  phone: string;
  email: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults?: number;
  children?: number;
  totalPrice: string | number;
  specialRequest?: string | null;
  status: BookingNotificationEvent;
};

type NotificationJob = {
  id: string;
  booking_id: string | null;
  event_type: BookingNotificationEvent;
  channel: "email" | "sms";
  recipient_type: "hotel" | "customer";
  recipient_address: string;
  payload: BookingNotificationPayload;
  idempotency_key: string;
  attempts: number;
  max_attempts: number;
};

const env = (name: string) => process.env[name]?.trim() || "";

function formatDate(value: string) {
  const raw = String(value || "").slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) return value;

  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3])
  );

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatPrice(value: string | number) {
  const n = Number(value);
  return Number.isFinite(n)
    ? n.toLocaleString("tr-TR", { maximumFractionDigits: 2 })
    : String(value);
}

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function normalizePhone(phone: string) {
  let digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("0090")) digits = digits.slice(4);
  if (digits.startsWith("90") && digits.length === 12) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  if (/^5\d{9}$/.test(digits)) return digits;
  throw new Error(`Geçersiz GSM numarası: ${phone}`);
}

function eventLabel(event: BookingNotificationEvent) {
  if (event === "confirmed") return "Onaylandı";
  if (event === "cancelled") return "İptal Edildi";
  return "Onay Bekliyor";
}

function customerIntro(event: BookingNotificationEvent) {
  if (event === "confirmed") return "Rezervasyonunuz onaylandı.";
  if (event === "cancelled") return "Rezervasyonunuz iptal edildi.";
  return "Rezervasyon talebiniz alındı.";
}

function hotelIntro(event: BookingNotificationEvent) {
  if (event === "confirmed") return "Rezervasyon durumu ONAYLANDI.";
  if (event === "cancelled") return "Rezervasyon durumu İPTAL EDİLDİ.";
  return "Yeni rezervasyon talebi geldi.";
}

function buildEmailHtml(
  booking: BookingNotificationPayload,
  recipientType: "hotel" | "customer"
) {
  const intro = recipientType === "hotel"
    ? hotelIntro(booking.status)
    : customerIntro(booking.status);

  const note = recipientType === "hotel"
    ? "Bu bildirim web sitesindeki rezervasyon sistemi tarafından otomatik oluşturuldu."
    : booking.status === "pending"
      ? "Talebiniz otel onayını beklemektedir. Onay durumu ayrıca bildirilecektir."
      : "Bu bildirim rezervasyon durumunuz hakkında otomatik olarak gönderilmiştir.";

  const status = eventLabel(
    booking.status
  );

  return `
<!doctype html>
<html lang="tr">
  <body style="margin:0;padding:0;background:#f3efe7;font-family:Arial,Helvetica,sans-serif;color:#242522;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f3efe7;padding:32px 14px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:720px;background:#ffffff;border-radius:24px;overflow:hidden;box-shadow:0 18px 50px rgba(35,28,20,.10);">

            <tr>
              <td style="background:#20211e;padding:34px 36px 30px;color:#ffffff;">
                <div style="font-size:10px;letter-spacing:2.2px;font-weight:700;color:#c7a46d;">
                  KÜTAHYA ŞEHİR OTEL
                </div>

                <h1 style="margin:12px 0 0;font-size:30px;line-height:1.2;font-weight:700;">
                  ${escapeHtml(intro)}
                </h1>

                <p style="margin:10px 0 0;font-size:13px;line-height:1.7;color:rgba(255,255,255,.58);">
                  Yeni rezervasyon bilgileri aşağıdadır.
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:28px 32px 10px;">
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f8f4ed;border:1px solid #eee5d8;border-radius:18px;">
                  <tr>
                    <td style="padding:20px 22px;">
                      <div style="font-size:9px;letter-spacing:1.8px;font-weight:700;color:#9d7b4e;">
                        REZERVASYON KODU
                      </div>
                      <div style="margin-top:7px;font-size:26px;line-height:1.25;font-weight:800;color:#222;">
                        ${escapeHtml(booking.bookingCode)}
                      </div>
                    </td>
                    <td align="right" style="padding:20px 22px;">
                      <span style="display:inline-block;padding:9px 13px;border-radius:999px;background:#efe5d7;color:#8e693d;font-size:11px;font-weight:700;">
                        ${escapeHtml(status)}
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <tr>
              <td style="padding:14px 32px 4px;">
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border-collapse:separate;border-spacing:0 10px;">

                  <tr>
                    <td width="50%" style="padding:17px 18px;background:#faf8f4;border:1px solid #eee8df;border-radius:14px;">
                      <div style="font-size:9px;letter-spacing:1.4px;color:#8b8379;font-weight:700;">MİSAFİR ADI SOYADI</div>
                      <div style="margin-top:7px;font-size:15px;font-weight:700;color:#252622;">${escapeHtml(booking.fullName)}</div>
                    </td>
                    <td width="50%" style="padding:17px 18px;background:#faf8f4;border:1px solid #eee8df;border-radius:14px;">
                      <div style="font-size:9px;letter-spacing:1.4px;color:#8b8379;font-weight:700;">MİSAFİR TELEFONU</div>
                      <div style="margin-top:7px;font-size:15px;font-weight:700;color:#252622;">${escapeHtml(booking.phone)}</div>
                    </td>
                  </tr>

                  <tr>
                    <td width="50%" style="padding:17px 18px;background:#faf8f4;border:1px solid #eee8df;border-radius:14px;">
                      <div style="font-size:9px;letter-spacing:1.4px;color:#8b8379;font-weight:700;">MİSAFİR E-POSTA</div>
                      <div style="margin-top:7px;font-size:15px;font-weight:700;color:#252622;word-break:break-word;">${escapeHtml(booking.email)}</div>
                    </td>
                    <td width="50%" style="padding:17px 18px;background:#faf8f4;border:1px solid #eee8df;border-radius:14px;">
                      <div style="font-size:9px;letter-spacing:1.4px;color:#8b8379;font-weight:700;">ODA TİPİ</div>
                      <div style="margin-top:7px;font-size:15px;font-weight:700;color:#252622;">${escapeHtml(booking.roomName)}</div>
                    </td>
                  </tr>

                  <tr>
                    <td width="50%" style="padding:17px 18px;background:#faf8f4;border:1px solid #eee8df;border-radius:14px;">
                      <div style="font-size:9px;letter-spacing:1.4px;color:#8b8379;font-weight:700;">GİRİŞ TARİHİ</div>
                      <div style="margin-top:7px;font-size:15px;font-weight:700;color:#252622;">${escapeHtml(formatDate(booking.checkIn))}</div>
                    </td>
                    <td width="50%" style="padding:17px 18px;background:#faf8f4;border:1px solid #eee8df;border-radius:14px;">
                      <div style="font-size:9px;letter-spacing:1.4px;color:#8b8379;font-weight:700;">ÇIKIŞ TARİHİ</div>
                      <div style="margin-top:7px;font-size:15px;font-weight:700;color:#252622;">${escapeHtml(formatDate(booking.checkOut))}</div>
                    </td>
                  </tr>

                  <tr>
                    <td width="50%" style="padding:17px 18px;background:#faf8f4;border:1px solid #eee8df;border-radius:14px;">
                      <div style="font-size:9px;letter-spacing:1.4px;color:#8b8379;font-weight:700;">TOPLAM GECE</div>
                      <div style="margin-top:7px;font-size:15px;font-weight:700;color:#252622;">${booking.nights} gece</div>
                    </td>
                    <td width="50%" style="padding:17px 18px;background:#f3eadf;border:1px solid #e5d3bb;border-radius:14px;">
                      <div style="font-size:9px;letter-spacing:1.4px;color:#9d7b4e;font-weight:700;">TOPLAM TUTAR</div>
                      <div style="margin-top:7px;font-size:20px;font-weight:800;color:#8e6738;">${escapeHtml(formatPrice(booking.totalPrice))} ₺</div>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>

            ${
              booking.specialRequest
                ? `
                <tr>
                  <td style="padding:10px 32px 0;">
                    <div style="padding:18px 20px;background:#f3eee6;border:1px solid #e8dfd3;border-radius:14px;">
                      <div style="font-size:9px;letter-spacing:1.5px;color:#9d7b4e;font-weight:700;">ÖZEL TALEP</div>
                      <div style="margin-top:8px;font-size:13px;line-height:1.7;color:#514d46;">${escapeHtml(booking.specialRequest)}</div>
                    </div>
                  </td>
                </tr>
                `
                : ""
            }

            <tr>
              <td style="padding:24px 32px 30px;">
                <p style="margin:0;font-size:11px;line-height:1.7;color:#898178;">
                  ${escapeHtml(note)}
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;
}

function buildEmailText(
  booking: BookingNotificationPayload,
  recipientType: "hotel" | "customer"
) {
  const intro = recipientType === "hotel"
    ? hotelIntro(booking.status)
    : customerIntro(booking.status);

  return [
    "Kütahya Şehir Otel",
    intro,
    "",
    `Rezervasyon Kodu: ${booking.bookingCode}`,
    `Misafir Adı Soyadı: ${booking.fullName}`,
    `Misafir Telefonu: ${booking.phone}`,
    `Misafir E-posta: ${booking.email}`,
    `Oda Tipi: ${booking.roomName}`,
    `Giriş Tarihi: ${formatDate(booking.checkIn)}`,
    `Çıkış Tarihi: ${formatDate(booking.checkOut)}`,
    `Toplam Gece: ${booking.nights}`,
    `Toplam Tutar: ${formatPrice(booking.totalPrice)} TL`,
    `Durum: ${eventLabel(booking.status)}`,
    booking.specialRequest ? `Özel Talep: ${booking.specialRequest}` : "",
  ].filter(Boolean).join("\n");
}

function buildSmsText(
  booking: BookingNotificationPayload,
  recipientType: "hotel" | "customer"
) {
  if (recipientType === "hotel") {
    if (booking.status === "pending") {
      return `YENI REZERVASYON - ${booking.bookingCode}. ${booking.fullName}, ${booking.roomName}, ${formatDate(booking.checkIn)} - ${formatDate(booking.checkOut)}, ${booking.nights} gece, ${formatPrice(booking.totalPrice)} TL. Tel: ${booking.phone}`;
    }

    return `REZERVASYON ${booking.status === "confirmed" ? "ONAYLANDI" : "IPTAL"} - ${booking.bookingCode}, ${booking.fullName}, ${booking.roomName}.`;
  }

  if (booking.status === "confirmed") {
    return `Kutahya Sehir Otel: ${booking.bookingCode} kodlu rezervasyonunuz ONAYLANDI. Giris ${formatDate(booking.checkIn)}, cikis ${formatDate(booking.checkOut)}.`;
  }

  if (booking.status === "cancelled") {
    return `Kutahya Sehir Otel: ${booking.bookingCode} kodlu rezervasyonunuz IPTAL EDILDI. Detayli bilgi icin otelimizle iletisime gecebilirsiniz.`;
  }

  return `Kutahya Sehir Otel: Rezervasyon talebiniz alindi. Kod ${booking.bookingCode}. Giris ${formatDate(booking.checkIn)}, cikis ${formatDate(booking.checkOut)}. Otel onayi bekleniyor.`;
}

async function sendWithSmtp(job: NotificationJob) {
  const host = env("SMTP_HOST");
  const port = Number(env("SMTP_PORT") || "465");
  const secure = (env("SMTP_SECURE") || "true").toLowerCase() === "true";
  const user = env("SMTP_USER");
  const pass = env("SMTP_PASS");
  const fromEmail = env("SMTP_FROM_EMAIL") || user;
  const fromName = env("SMTP_FROM_NAME") || "Kütahya Şehir Otel";

  if (!host || !user || !pass || !fromEmail) {
    throw new Error(
      "SMTP_HOST, SMTP_USER, SMTP_PASS veya SMTP_FROM_EMAIL tanımlı değil."
    );
  }

  if (!Number.isFinite(port) || port <= 0) {
    throw new Error("SMTP_PORT geçersiz.");
  }

  const booking = job.payload;

  const subject =
    booking.status === "pending"
      ? `Yeni Rezervasyon | ${booking.bookingCode}`
      : booking.status === "confirmed"
        ? `Rezervasyon Onaylandı | ${booking.bookingCode}`
        : `Rezervasyon İptal Edildi | ${booking.bookingCode}`;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });

  const info = await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: job.recipient_address,
    subject,
    html: buildEmailHtml(booking, job.recipient_type),
    text: buildEmailText(booking, job.recipient_type),
    headers: {
      "X-KSO-Notification-Key": job.idempotency_key,
    },
  });

  return info.messageId || null;
}

async function sendWithNetgsm(job: NotificationJob) {
  const usercode = env("NETGSM_USERCODE");
  const password = env("NETGSM_PASSWORD");
  const msgheader = env("NETGSM_MSGHEADER");

  if (!usercode || !password || !msgheader) {
    throw new Error("Netgsm API bilgileri eksik.");
  }

  const number = normalizePhone(job.recipient_address);
  const auth = Buffer.from(`${usercode}:${password}`).toString("base64");

  const response = await fetch("https://api.netgsm.com.tr/sms/rest/v2/send", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      msgheader,
      messages: [{
        msg: buildSmsText(job.payload, job.recipient_type),
        no: number,
      }],
      encoding: "TR",
      iysfilter: "0",
      appname: env("NETGSM_APPNAME") || "KutahyaSehirOtel",
    }),
  });

  const data = await response.json() as {
    code?: string;
    jobid?: string;
    description?: string;
  };

  if (!response.ok || data.code !== "00") {
    throw new Error(`Netgsm: ${data.code || response.status} ${data.description || ""}`.trim());
  }

  return data.jobid || null;
}

function retryDelaySeconds(attempts: number) {
  const delays = [10, 30, 120, 300, 900, 3600];
  return delays[Math.min(attempts, delays.length - 1)] || 3600;
}

export async function queueBookingNotifications(
  client: PoolClient,
  booking: BookingNotificationPayload
) {
  const jobs: Array<{
    channel: "email" | "sms";
    recipientType: "hotel" | "customer";
    recipientAddress: string;
  }> = [];

  const hotelEmail = env("HOTEL_NOTIFICATION_EMAIL");

  // Bildirim politikası:
  // - Otele SADECE e-posta
  // - Müşteriye SADECE SMS
  if (hotelEmail) {
    jobs.push({
      channel: "email",
      recipientType: "hotel",
      recipientAddress: hotelEmail,
    });
  }

  if (booking.phone?.trim()) {
    jobs.push({
      channel: "sms",
      recipientType: "customer",
      recipientAddress: booking.phone.trim(),
    });
  }

  for (const job of jobs) {
    const idempotencyKey = [
      "booking",
      booking.bookingCode,
      booking.status,
      job.channel,
      job.recipientType,
    ].join(":");

    await client.query(
      `INSERT INTO notification_jobs (
        booking_id,event_type,channel,recipient_type,
        recipient_address,payload,idempotency_key
      ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7)
      ON CONFLICT (idempotency_key) DO NOTHING`,
      [
        booking.bookingId || null,
        booking.status,
        job.channel,
        job.recipientType,
        job.recipientAddress,
        JSON.stringify(booking),
        idempotencyKey,
      ]
    );
  }
}

export async function processPendingNotifications(limit = 20) {
  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const locked = await client.query(
      `SELECT * FROM notification_jobs
       WHERE status IN ('pending','failed')
         AND next_attempt_at <= CURRENT_TIMESTAMP
         AND attempts < max_attempts
       ORDER BY created_at ASC
       LIMIT $1
       FOR UPDATE SKIP LOCKED`,
      [limit]
    );

    const jobs = locked.rows as NotificationJob[];

    for (const job of jobs) {
      await client.query(
        `UPDATE notification_jobs
         SET status='processing', updated_at=CURRENT_TIMESTAMP
         WHERE id=$1`,
        [job.id]
      );
    }

    await client.query("COMMIT");

    for (const job of jobs) {
      try {
        const providerId = job.channel === "email"
          ? await sendWithSmtp(job)
          : await sendWithNetgsm(job);

        await db.query(
          `UPDATE notification_jobs
           SET status='sent', attempts=attempts+1,
               provider_message_id=$2, last_error=NULL,
               sent_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP
           WHERE id=$1`,
          [job.id, providerId]
        );
      } catch (error) {
        const nextAttempts = Number(job.attempts || 0) + 1;
        const delay = retryDelaySeconds(nextAttempts - 1);
        const finalFailure = nextAttempts >= Number(job.max_attempts || 6);

        await db.query(
          `UPDATE notification_jobs
           SET status=$2, attempts=$3, last_error=$4,
               next_attempt_at=CURRENT_TIMESTAMP + ($5 || ' seconds')::interval,
               updated_at=CURRENT_TIMESTAMP
           WHERE id=$1`,
          [
            job.id,
            finalFailure ? "failed" : "pending",
            nextAttempts,
            error instanceof Error ? error.message : "Bilinmeyen bildirim hatası.",
            String(delay),
          ]
        );

        console.error(`Notification job ${job.id} failed:`, error);
      }
    }

    return jobs.length;
  } catch (error) {
    try { await client.query("ROLLBACK"); } catch { /* ignore */ }
    throw error;
  } finally {
    client.release();
  }
}

export async function triggerNotificationProcessing() {
  try {
    await processPendingNotifications(20);
  } catch (error) {
    console.error("Immediate notification processing error:", error);
  }
}
