import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const connectionString =
  process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL .env dosyasında bulunamadı."
  );
}

export const db =
  new Pool({
    connectionString,
  });

db.on(
  "error",
  (error) => {
    console.error(
      "PostgreSQL bağlantı hatası:",
      error
    );
  }
);