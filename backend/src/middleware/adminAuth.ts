import type {
  NextFunction,
  Request,
  Response,
} from "express";

import jwt from "jsonwebtoken";

export type AdminTokenPayload = {
  adminId: number;
  email: string;
  role: string;
};

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token =
    req.cookies?.admin_token;

  if (!token) {
    return res.status(401).json({
      success: false,
      message:
        "Admin oturumu bulunamadı.",
    });
  }

  const secret =
    process.env.JWT_SECRET;

  if (!secret) {
    console.error(
      "JWT_SECRET tanımlı değil."
    );

    return res.status(500).json({
      success: false,
      message:
        "Sunucu yapılandırma hatası.",
    });
  }

  try {
    const decoded =
      jwt.verify(
        token,
        secret
      ) as AdminTokenPayload;

    res.locals.admin =
      decoded;

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message:
        "Admin oturumunun süresi dolmuş veya geçersiz.",
    });
  }
}