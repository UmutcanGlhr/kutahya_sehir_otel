import { db } from "../db.js";
const env = (name) => process.env[name]?.trim() || "";
function formatDate(value) {
    const raw = String(value || "").slice(0, 10);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (!match)
        return value;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return new Intl.DateTimeFormat("tr-TR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    }).format(date);
}
function formatPrice(value) {
    const n = Number(value);
    return Number.isFinite(n)
        ? n.toLocaleString("tr-TR", { maximumFractionDigits: 2 })
        : String(value);
}
function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
function normalizePhone(phone) {
    let digits = String(phone || "").replace(/\D/g, "");
    if (digits.startsWith("0090"))
        digits = digits.slice(4);
    if (digits.startsWith("90") && digits.length === 12)
        digits = digits.slice(2);
    if (digits.startsWith("0") && digits.length === 11)
        digits = digits.slice(1);
    if (/^5\d{9}$/.test(digits))
        return digits;
    throw new Error(`Geçersiz GSM numarası: ${phone}`);
}
function eventLabel(event) {
    if (event === "confirmed")
        return "Onaylandı";
    if (event === "cancelled")
        return "İptal Edildi";
    return "Onay Bekliyor";
}
function customerIntro(event) {
    if (event === "confirmed")
        return "Rezervasyonunuz onaylandı.";
    if (event === "cancelled")
        return "Rezervasyonunuz iptal edildi.";
    return "Rezervasyon talebiniz alındı.";
}
function hotelIntro(event) {
    if (event === "confirmed")
        return "Rezervasyon durumu ONAYLANDI.";
    if (event === "cancelled")
        return "Rezervasyon durumu İPTAL EDİLDİ.";
    return "Yeni rezervasyon talebi geldi.";
}
function buildEmailHtml(booking, recipientType) {
    const intro = recipientType === "hotel"
        ? hotelIntro(booking.status)
        : customerIntro(booking.status);
    const note = recipientType === "hotel"
        ? "Bu bildirim web sitesindeki rezervasyon sistemi tarafından otomatik oluşturuldu."
        : booking.status === "pending"
            ? "Talebiniz otel onayını beklemektedir. Onay durumu ayrıca bildirilecektir."
            : "Bu bildirim rezervasyon durumunuz hakkında otomatik olarak gönderilmiştir.";
    return `<!doctype html><html lang="tr"><body style="margin:0;background:#f4f0e8;font-family:Arial,Helvetica,sans-serif;color:#222"><table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="padding:32px 16px;background:#f4f0e8"><tr><td align="center"><table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:680px;background:#fff;border-radius:18px;overflow:hidden"><tr><td style="padding:34px 36px;background:#1d1e1b;color:#fff"><div style="font-size:11px;letter-spacing:2px;font-weight:700;color:#c5a36d">KÜTAHYA ŞEHİR OTEL</div><h1 style="margin:14px 0 0;font-size:27px;line-height:1.25">${escapeHtml(intro)}</h1></td></tr><tr><td style="padding:34px 36px"><div style="font-size:10px;letter-spacing:1.7px;color:#9d7b4e;font-weight:700">REZERVASYON KODU</div><div style="margin-top:8px;font-size:27px;font-weight:700">${escapeHtml(booking.bookingCode)}</div><table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:28px;border-top:1px solid #ece7df"><tr><td style="padding:14px 0;color:#777">Misafir</td><td align="right" style="font-weight:600">${escapeHtml(booking.fullName)}</td></tr><tr><td style="padding:14px 0;border-top:1px solid #ece7df;color:#777">Telefon</td><td align="right" style="border-top:1px solid #ece7df;font-weight:600">${escapeHtml(booking.phone)}</td></tr><tr><td style="padding:14px 0;border-top:1px solid #ece7df;color:#777">E-posta</td><td align="right" style="border-top:1px solid #ece7df;font-weight:600">${escapeHtml(booking.email)}</td></tr><tr><td style="padding:14px 0;border-top:1px solid #ece7df;color:#777">Oda</td><td align="right" style="border-top:1px solid #ece7df;font-weight:600">${escapeHtml(booking.roomName)}</td></tr><tr><td style="padding:14px 0;border-top:1px solid #ece7df;color:#777">Giriş</td><td align="right" style="border-top:1px solid #ece7df;font-weight:600">${escapeHtml(formatDate(booking.checkIn))}</td></tr><tr><td style="padding:14px 0;border-top:1px solid #ece7df;color:#777">Çıkış</td><td align="right" style="border-top:1px solid #ece7df;font-weight:600">${escapeHtml(formatDate(booking.checkOut))}</td></tr><tr><td style="padding:14px 0;border-top:1px solid #ece7df;color:#777">Gece</td><td align="right" style="border-top:1px solid #ece7df;font-weight:600">${booking.nights}</td></tr><tr><td style="padding:14px 0;border-top:1px solid #ece7df;color:#777">Toplam</td><td align="right" style="border-top:1px solid #ece7df;font-weight:700">${escapeHtml(formatPrice(booking.totalPrice))} ₺</td></tr><tr><td style="padding:14px 0;border-top:1px solid #ece7df;color:#777">Durum</td><td align="right" style="border-top:1px solid #ece7df;font-weight:700;color:#9d7b4e">${eventLabel(booking.status)}</td></tr></table>${booking.specialRequest ? `<div style="margin-top:22px;padding:16px;background:#f7f3ec;border-radius:10px"><strong>Özel talep:</strong><br>${escapeHtml(booking.specialRequest)}</div>` : ""}<p style="margin:26px 0 0;color:#777;font-size:12px;line-height:1.7">${escapeHtml(note)}</p></td></tr></table></td></tr></table></body></html>`;
}
function buildEmailText(booking, recipientType) {
    const intro = recipientType === "hotel"
        ? hotelIntro(booking.status)
        : customerIntro(booking.status);
    return [
        "Kütahya Şehir Otel",
        intro,
        "",
        `Rezervasyon Kodu: ${booking.bookingCode}`,
        `Misafir: ${booking.fullName}`,
        `Telefon: ${booking.phone}`,
        `E-posta: ${booking.email}`,
        `Oda: ${booking.roomName}`,
        `Giriş: ${formatDate(booking.checkIn)}`,
        `Çıkış: ${formatDate(booking.checkOut)}`,
        `Gece: ${booking.nights}`,
        `Toplam: ${formatPrice(booking.totalPrice)} TL`,
        `Durum: ${eventLabel(booking.status)}`,
        booking.specialRequest ? `Özel Talep: ${booking.specialRequest}` : "",
    ].filter(Boolean).join("\n");
}
function buildSmsText(booking, recipientType) {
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
async function sendWithResend(job) {
    const apiKey = env("RESEND_API_KEY");
    const from = env("RESEND_FROM_EMAIL");
    if (!apiKey || !from) {
        throw new Error("RESEND_API_KEY veya RESEND_FROM_EMAIL tanımlı değil.");
    }
    const booking = job.payload;
    const subject = job.recipient_type === "hotel"
        ? booking.status === "pending"
            ? `Yeni Rezervasyon | ${booking.bookingCode}`
            : `Rezervasyon Durumu | ${booking.bookingCode}`
        : booking.status === "confirmed"
            ? `Rezervasyonunuz Onaylandı | ${booking.bookingCode}`
            : booking.status === "cancelled"
                ? `Rezervasyon Durumu | ${booking.bookingCode}`
                : `Rezervasyon Talebiniz Alındı | ${booking.bookingCode}`;
    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "Idempotency-Key": job.idempotency_key,
        },
        body: JSON.stringify({
            from,
            to: [job.recipient_address],
            subject,
            html: buildEmailHtml(booking, job.recipient_type),
            text: buildEmailText(booking, job.recipient_type),
        }),
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || data.error || `Resend HTTP ${response.status}`);
    }
    return data.id || null;
}
async function sendWithNetgsm(job) {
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
    const data = await response.json();
    if (!response.ok || data.code !== "00") {
        throw new Error(`Netgsm: ${data.code || response.status} ${data.description || ""}`.trim());
    }
    return data.jobid || null;
}
function retryDelaySeconds(attempts) {
    const delays = [10, 30, 120, 300, 900, 3600];
    return delays[Math.min(attempts, delays.length - 1)] || 3600;
}
export async function queueBookingNotifications(client, booking) {
    const jobs = [];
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
        await client.query(`INSERT INTO notification_jobs (
        booking_id,event_type,channel,recipient_type,
        recipient_address,payload,idempotency_key
      ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7)
      ON CONFLICT (idempotency_key) DO NOTHING`, [
            booking.bookingId || null,
            booking.status,
            job.channel,
            job.recipientType,
            job.recipientAddress,
            JSON.stringify(booking),
            idempotencyKey,
        ]);
    }
}
export async function processPendingNotifications(limit = 20) {
    const client = await db.connect();
    try {
        await client.query("BEGIN");
        const locked = await client.query(`SELECT * FROM notification_jobs
       WHERE status IN ('pending','failed')
         AND next_attempt_at <= CURRENT_TIMESTAMP
         AND attempts < max_attempts
       ORDER BY created_at ASC
       LIMIT $1
       FOR UPDATE SKIP LOCKED`, [limit]);
        const jobs = locked.rows;
        for (const job of jobs) {
            await client.query(`UPDATE notification_jobs
         SET status='processing', updated_at=CURRENT_TIMESTAMP
         WHERE id=$1`, [job.id]);
        }
        await client.query("COMMIT");
        for (const job of jobs) {
            try {
                const providerId = job.channel === "email"
                    ? await sendWithResend(job)
                    : await sendWithNetgsm(job);
                await db.query(`UPDATE notification_jobs
           SET status='sent', attempts=attempts+1,
               provider_message_id=$2, last_error=NULL,
               sent_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP
           WHERE id=$1`, [job.id, providerId]);
            }
            catch (error) {
                const nextAttempts = Number(job.attempts || 0) + 1;
                const delay = retryDelaySeconds(nextAttempts - 1);
                const finalFailure = nextAttempts >= Number(job.max_attempts || 6);
                await db.query(`UPDATE notification_jobs
           SET status=$2, attempts=$3, last_error=$4,
               next_attempt_at=CURRENT_TIMESTAMP + ($5 || ' seconds')::interval,
               updated_at=CURRENT_TIMESTAMP
           WHERE id=$1`, [
                    job.id,
                    finalFailure ? "failed" : "pending",
                    nextAttempts,
                    error instanceof Error ? error.message : "Bilinmeyen bildirim hatası.",
                    String(delay),
                ]);
                console.error(`Notification job ${job.id} failed:`, error);
            }
        }
        return jobs.length;
    }
    catch (error) {
        try {
            await client.query("ROLLBACK");
        }
        catch { /* ignore */ }
        throw error;
    }
    finally {
        client.release();
    }
}
export async function triggerNotificationProcessing() {
    try {
        await processPendingNotifications(20);
    }
    catch (error) {
        console.error("Immediate notification processing error:", error);
    }
}
