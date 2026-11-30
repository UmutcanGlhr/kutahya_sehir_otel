import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import { db } from "../db.js";

dotenv.config();

async function resetAdminPassword() {
  const email =
    process.env.ADMIN_EMAIL
      ?.trim()
      .toLowerCase();

  const password =
    process.env.ADMIN_PASSWORD;

  if (!email) {
    throw new Error(
      "ADMIN_EMAIL belirtilmedi."
    );
  }

  if (!password) {
    throw new Error(
      "ADMIN_PASSWORD belirtilmedi."
    );
  }

  if (password.length < 10) {
    throw new Error(
      "Yeni şifre en az 10 karakter olmalıdır."
    );
  }

  const passwordHash =
    await bcrypt.hash(
      password,
      12
    );

  const result =
    await db.query(
      `
      UPDATE admins
      SET
        password_hash = $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE LOWER(email) = LOWER($2)
      RETURNING
        id,
        full_name,
        email,
        role
      `,
      [
        passwordHash,
        email,
      ]
    );

  if (
    !result.rowCount ||
    result.rowCount === 0
  ) {
    throw new Error(
      "Bu e-posta adresine ait admin bulunamadı."
    );
  }

  console.log("");
  console.log(
    "================================"
  );

  console.log(
    "ADMIN ŞİFRESİ DEĞİŞTİRİLDİ"
  );

  console.log(
    "================================"
  );

  console.log(
    result.rows[0]
  );

  console.log("");

  await db.end();
}

resetAdminPassword().catch(
  async (error) => {
    console.error(
      error instanceof Error
        ? error.message
        : error
    );

    await db.end();

    process.exit(1);
  }
);