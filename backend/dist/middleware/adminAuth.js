import jwt from "jsonwebtoken";
export function requireAdmin(req, res, next) {
    const token = req.cookies?.admin_token;
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Admin oturumu bulunamadı.",
        });
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        console.error("JWT_SECRET tanımlı değil.");
        return res.status(500).json({
            success: false,
            message: "Sunucu yapılandırma hatası.",
        });
    }
    try {
        const decoded = jwt.verify(token, secret);
        res.locals.admin =
            decoded;
        next();
    }
    catch {
        return res.status(401).json({
            success: false,
            message: "Admin oturumunun süresi dolmuş veya geçersiz.",
        });
    }
}
