  // src/middlewares/auth.js
  import jwt from "jsonwebtoken";

  export function verificarToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // formato: "Bearer token"

    if (!token) {
      return res.status(401).json({ error: "❌ No se proporcionó token" });
    }

    jwt.verify(token, process.env.JWT_SECRET || "secreto", (err, user) => {
      if (err) return res.status(403).json({ error: "❌ Token inválido o expirado" });
      req.user = user; // { id, rol }
      next();
    });
  }

  export function soloAdmin(req, res, next) {
    if (req.user.rol !== "admin") {
      return res.status(403).json({ error: "❌ Acceso denegado, solo admins" });
    }
    next();
  }
