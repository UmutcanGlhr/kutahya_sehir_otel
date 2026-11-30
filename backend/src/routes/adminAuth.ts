import {
  Router,
} from "express";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { db } from "../db.js";

import {
  requireAdmin,
  type AdminTokenPayload,
} from "../middleware/adminAuth.js";

const router = Router();

/*
|--------------------------------------------------------------------------
| LOGIN VALIDATION
|--------------------------------------------------------------------------
*/

const loginSchema =
  z.object({
    email: z
      .string()
      .trim()
      .email(
        "Geçerli bir e-posta adresi girin."
      ),

    password: z
      .string()
      .min(
        8,
        "Şifre en az 8 karakter olmalıdır."
      )
      .max(200),
  });

/*
|--------------------------------------------------------------------------
| ADMIN LOGIN
|--------------------------------------------------------------------------
*/

router.post(
  "/login",
  async (req, res) => {
    try {
      const parsed =
        loginSchema.safeParse(
          req.body
        );

      if (!parsed.success) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              parsed.error.issues[0]
                ?.message ||
              "Giriş bilgilerini kontrol edin.",
          });
      }

      const email =
        parsed.data.email
          .trim()
          .toLowerCase();

      const password =
        parsed.data.password;

      const result =
        await db.query(
          `
          SELECT
            id,
            full_name,
            email,
            password_hash,
            role,
            active
          FROM admins
          WHERE LOWER(email) = LOWER($1)
          LIMIT 1
          `,
          [email]
        );

      if (
        !result.rowCount ||
        result.rowCount === 0
      ) {
        return res
          .status(401)
          .json({
            success: false,
            message:
              "E-posta veya şifre hatalı.",
          });
      }

      const admin =
        result.rows[0];

      if (!admin.active) {
        return res
          .status(403)
          .json({
            success: false,
            message:
              "Bu admin hesabı pasif durumda.",
          });
      }

      const passwordValid =
        await bcrypt.compare(
          password,
          admin.password_hash
        );

      if (!passwordValid) {
        return res
          .status(401)
          .json({
            success: false,
            message:
              "E-posta veya şifre hatalı.",
          });
      }

      const secret =
        process.env.JWT_SECRET;

      if (!secret) {
        throw new Error(
          "JWT_SECRET tanımlı değil."
        );
      }

      const payload: AdminTokenPayload =
        {
          adminId:
            Number(admin.id),
          email:
            admin.email,
          role:
            admin.role,
        };

      const token =
        jwt.sign(
          payload,
          secret,
          {
            expiresIn: "8h",
          }
        );

      /*
       * HttpOnly cookie:
       * JavaScript tarafından okunamaz.
       */
      res.cookie(
        "admin_token",
        token,
        {
          httpOnly: true,

          secure:
            process.env
              .NODE_ENV ===
            "production",

          sameSite: "lax",

          maxAge:
            8 *
            60 *
            60 *
            1000,

          path: "/",
        }
      );

      await db.query(
        `
        UPDATE admins
        SET
          last_login_at =
            CURRENT_TIMESTAMP,
          updated_at =
            CURRENT_TIMESTAMP
        WHERE id = $1
        `,
        [admin.id]
      );

      return res.json({
        success: true,

        message:
          "Giriş başarılı.",

        admin: {
          id:
            Number(admin.id),

          fullName:
            admin.full_name,

          email:
            admin.email,

          role:
            admin.role,
        },
      });
    } catch (error) {
      console.error(
        "Admin login error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Admin girişi sırasında bir hata oluştu.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| CURRENT ADMIN
|--------------------------------------------------------------------------
*/

router.get(
  "/me",
  requireAdmin,
  async (_req, res) => {
    try {
      const adminToken =
        res.locals
          .admin as AdminTokenPayload;

      const result =
        await db.query(
          `
          SELECT
            id,
            full_name,
            email,
            role,
            active,
            last_login_at,
            created_at
          FROM admins
          WHERE id = $1
          LIMIT 1
          `,
          [
            adminToken.adminId,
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
              "Admin bulunamadı.",
          });
      }

      const admin =
        result.rows[0];

      if (!admin.active) {
        res.clearCookie(
          "admin_token",
          {
            path: "/",
          }
        );

        return res
          .status(403)
          .json({
            success: false,
            message:
              "Admin hesabı pasif durumda.",
          });
      }

      return res.json({
        success: true,

        admin: {
          id:
            Number(admin.id),

          fullName:
            admin.full_name,

          email:
            admin.email,

          role:
            admin.role,

          lastLoginAt:
            admin.last_login_at,

          createdAt:
            admin.created_at,
        },
      });
    } catch (error) {
      console.error(
        "Admin me error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Admin bilgileri alınamadı.",
        });
    }
  }
);

/*
|--------------------------------------------------------------------------
| LOGOUT
|--------------------------------------------------------------------------
*/

router.post(
  "/logout",
  (_req, res) => {
    res.clearCookie(
      "admin_token",
      {
        httpOnly: true,

        secure:
          process.env
            .NODE_ENV ===
          "production",

        sameSite: "lax",

        path: "/",
      }
    );

    return res.json({
      success: true,
      message:
        "Çıkış yapıldı.",
    });
  }
);

/*
|--------------------------------------------------------------------------
| CHANGE PASSWORD
|--------------------------------------------------------------------------
*/

const changePasswordSchema =
  z.object({
    currentPassword: z
      .string()
      .min(
        1,
        "Mevcut şifrenizi girin."
      ),

    newPassword: z
      .string()
      .min(
        10,
        "Yeni şifre en az 10 karakter olmalıdır."
      )
      .max(200),
  });

router.post(
  "/change-password",
  requireAdmin,
  async (_req, res) => {
    try {
      const parsed =
        changePasswordSchema.safeParse(
          _req.body
        );

      if (!parsed.success) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              parsed.error.issues[0]
                ?.message ||
              "Şifre bilgilerini kontrol edin.",
          });
      }

      const adminToken =
        res.locals
          .admin as AdminTokenPayload;

      const {
        currentPassword,
        newPassword,
      } = parsed.data;

      const result =
        await db.query(
          `
          SELECT
            id,
            password_hash,
            active
          FROM admins
          WHERE id = $1
          LIMIT 1
          `,
          [
            adminToken.adminId,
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
              "Admin hesabı bulunamadı.",
          });
      }

      const admin =
        result.rows[0];

      if (!admin.active) {
        return res
          .status(403)
          .json({
            success: false,
            message:
              "Admin hesabı pasif durumda.",
          });
      }

      const currentPasswordValid =
        await bcrypt.compare(
          currentPassword,
          admin.password_hash
        );

      if (
        !currentPasswordValid
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Mevcut şifreniz hatalı.",
          });
      }

      const samePassword =
        await bcrypt.compare(
          newPassword,
          admin.password_hash
        );

      if (samePassword) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Yeni şifre mevcut şifrenizle aynı olamaz.",
          });
      }

      const newPasswordHash =
        await bcrypt.hash(
          newPassword,
          12
        );

      await db.query(
        `
        UPDATE admins
        SET
          password_hash = $1,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        `,
        [
          newPasswordHash,
          adminToken.adminId,
        ]
      );

      /*
       * Şifre değiştikten sonra
       * mevcut oturumu kapatıyoruz.
       */
      res.clearCookie(
        "admin_token",
        {
          httpOnly: true,

          secure:
            process.env
              .NODE_ENV ===
            "production",

          sameSite: "lax",

          path: "/",
        }
      );

      return res.json({
        success: true,
        message:
          "Şifreniz başarıyla değiştirildi. Lütfen yeniden giriş yapın.",
      });
    } catch (error) {
      console.error(
        "Admin change password error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Şifre değiştirilirken bir hata oluştu.",
        });
    }
  }
);

export default router;