import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import { db } from "../db.js";

dotenv.config();

async function createAdmin() {
  const name =
    process.env.ADMIN_NAME?.trim() ||
    "Otel Yöneticisi";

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
      "Admin şifresi en az 10 karakter olmalıdır."
    );
  }

  const existing =
    await db.query(
      `
      SELECT id
      FROM admins
      WHERE LOWER(email) = LOWER($1)
      LIMIT 1
      `,
      [email]
    );

  if (
    existing.rowCount &&
    existing.rowCount > 0
  ) {
    throw new Error(
      "Bu e-posta adresiyle zaten bir admin bulunuyor."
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
      INSERT INTO admins
      (
        full_name,
        email,
        password_hash,
        role
      )
      VALUES
      (
        $1,
        $2,
        $3,
        'admin'
      )
      RETURNING
        id,
        full_name,
        email,
        role,
        active,
        created_at
      `,
      [
        name,
        email,
        passwordHash,
      ]
    );

  console.log("");
  console.log(
    "================================"
  );

  console.log(
    "ADMIN OLUŞTURULDU"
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

createAdmin().catch(
  async (error) => {
    console.error("");
    console.error(
      "Admin oluşturulamadı:"
    );

    console.error(
      error instanceof Error
        ? error.message
        : error
    );

    console.error("");

    await db.end();

    process.exit(1);
  }
);