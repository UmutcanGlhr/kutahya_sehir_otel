import nodemailer from "nodemailer";

export type ContactMailPayload = {
  fullName: string;
  phone: string | null;
  email: string;
  subject: string;
  message: string;
};

function requiredEnv(
  name: string
) {
  const value =
    process.env[name]
      ?.trim();

  if (!value) {
    throw new Error(
      `${name} tanımlı değil.`
    );
  }

  return value;
}

function escapeHtml(
  value: string
) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getTransporter() {
  const host =
    requiredEnv(
      "SMTP_HOST"
    );

  const user =
    requiredEnv(
      "SMTP_USER"
    );

  const pass =
    requiredEnv(
      "SMTP_PASS"
    );

  const port =
    Number(
      process.env
        .SMTP_PORT ||
        "465"
    );

  const secure =
    (
      process.env
        .SMTP_SECURE ||
      "true"
    ).toLowerCase() ===
    "true";

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });
}

export async function sendContactNotificationEmail(
  contact: ContactMailPayload
) {
  const transporter =
    getTransporter();

  const fromEmail =
    process.env
      .SMTP_FROM_EMAIL
      ?.trim() ||
    requiredEnv(
      "SMTP_USER"
    );

  const fromName =
    process.env
      .SMTP_FROM_NAME
      ?.trim() ||
    "Kütahya Şehir Otel";

  const targetEmail =
    process.env
      .HOTEL_NOTIFICATION_EMAIL
      ?.trim() ||
    "info@kutahyasehirotel.com";

  const safeName =
    escapeHtml(
      contact.fullName
    );

  const safePhone =
    escapeHtml(
      contact.phone ||
        "-"
    );

  const safeEmail =
    escapeHtml(
      contact.email
    );

  const safeSubject =
    escapeHtml(
      contact.subject
    );

  const safeMessage =
    escapeHtml(
      contact.message
    ).replaceAll(
      "\n",
      "<br />"
    );

  const info =
    await transporter.sendMail({
      from:
        `"${fromName}" <${fromEmail}>`,

      to:
        targetEmail,

      replyTo:
        contact.email,

      subject:
        `Yeni İletişim Mesajı - ${contact.subject}`,

      text: [
        "Kütahya Şehir Otel",
        "",
        "Web sitesinden yeni bir iletişim mesajı geldi.",
        "",
        `Ad Soyad: ${contact.fullName}`,
        `Telefon: ${contact.phone || "-"}`,
        `E-posta: ${contact.email}`,
        `Konu: ${contact.subject}`,
        "",
        "Mesaj:",
        contact.message,
      ].join("\n"),

      html: `
        <!doctype html>
        <html lang="tr">
          <body
            style="
              margin:0;
              padding:0;
              background:#f4f0e8;
              font-family:Arial,Helvetica,sans-serif;
              color:#252621;
            "
          >
            <table
              width="100%"
              cellpadding="0"
              cellspacing="0"
              role="presentation"
            >
              <tr>
                <td
                  align="center"
                  style="padding:32px 16px;"
                >
                  <table
                    width="100%"
                    cellpadding="0"
                    cellspacing="0"
                    role="presentation"
                    style="
                      max-width:680px;
                      background:#ffffff;
                      border:1px solid #e7dfd2;
                      border-radius:18px;
                      overflow:hidden;
                    "
                  >
                    <tr>
                      <td
                        style="
                          background:#1d1e1b;
                          padding:28px 32px;
                        "
                      >
                        <div
                          style="
                            color:#c5a36d;
                            font-size:11px;
                            letter-spacing:2px;
                            font-weight:700;
                          "
                        >
                          KÜTAHYA ŞEHİR OTEL
                        </div>

                        <div
                          style="
                            margin-top:8px;
                            color:#ffffff;
                            font-size:26px;
                            line-height:1.3;
                            font-weight:700;
                          "
                        >
                          Yeni iletişim mesajı
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td
                        style="padding:30px 32px;"
                      >
                        <table
                          width="100%"
                          cellpadding="0"
                          cellspacing="0"
                          role="presentation"
                        >
                          <tr>
                            <td
                              style="
                                padding:12px 0;
                                border-bottom:1px solid #eee7dc;
                                color:#77736b;
                                width:160px;
                                font-size:13px;
                              "
                            >
                              Ad Soyad
                            </td>

                            <td
                              style="
                                padding:12px 0;
                                border-bottom:1px solid #eee7dc;
                                font-size:14px;
                                font-weight:700;
                              "
                            >
                              ${safeName}
                            </td>
                          </tr>

                          <tr>
                            <td
                              style="
                                padding:12px 0;
                                border-bottom:1px solid #eee7dc;
                                color:#77736b;
                                font-size:13px;
                              "
                            >
                              Telefon
                            </td>

                            <td
                              style="
                                padding:12px 0;
                                border-bottom:1px solid #eee7dc;
                                font-size:14px;
                              "
                            >
                              ${safePhone}
                            </td>
                          </tr>

                          <tr>
                            <td
                              style="
                                padding:12px 0;
                                border-bottom:1px solid #eee7dc;
                                color:#77736b;
                                font-size:13px;
                              "
                            >
                              E-posta
                            </td>

                            <td
                              style="
                                padding:12px 0;
                                border-bottom:1px solid #eee7dc;
                                font-size:14px;
                              "
                            >
                              ${safeEmail}
                            </td>
                          </tr>

                          <tr>
                            <td
                              style="
                                padding:12px 0;
                                color:#77736b;
                                font-size:13px;
                              "
                            >
                              Konu
                            </td>

                            <td
                              style="
                                padding:12px 0;
                                font-size:14px;
                                font-weight:700;
                              "
                            >
                              ${safeSubject}
                            </td>
                          </tr>
                        </table>

                        <div
                          style="
                            margin-top:24px;
                            padding:20px;
                            background:#f7f3ec;
                            border-radius:14px;
                          "
                        >
                          <div
                            style="
                              color:#9d7b4e;
                              font-size:10px;
                              font-weight:700;
                              letter-spacing:1.5px;
                            "
                          >
                            MESAJ
                          </div>

                          <div
                            style="
                              margin-top:10px;
                              font-size:14px;
                              line-height:1.8;
                              color:#45423d;
                            "
                          >
                            ${safeMessage}
                          </div>
                        </div>

                        <p
                          style="
                            margin:22px 0 0;
                            color:#8a857d;
                            font-size:12px;
                            line-height:1.6;
                          "
                        >
                          Bu e-posta Kütahya Şehir Otel web sitesi iletişim formundan otomatik oluşturulmuştur.
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
    });

  return (
    info.messageId ||
    null
  );
}
