  // src/routes/usuarios.js
  import express from "express";
  import pool from "../db.js";
  import bcrypt from "bcryptjs";
  import jwt from "jsonwebtoken";

  const router = express.Router();

  // ===== Registro =====
  router.post("/register", async (req, res) => {
    try {
      const { nombre, email, password, rol } = req.body;

      // Verificar si ya existe el usuario
      const [rows] = await pool.query("SELECT * FROM usuarios WHERE email = ?", [email]);
      if (rows.length > 0) {
        return res.status(400).json({ error: "❌ El email ya está registrado" });
      }

      // Encriptar la contraseña
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insertar nuevo usuario
      await pool.query(
        "INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)",
        [nombre, email, hashedPassword, rol || "usuario"]
      );

      res.json({ message: "✅ Usuario registrado correctamente" });
    } catch (err) {
      console.error("Error en registro:", err.message);
      res.status(500).json({ error: "Error en el registro" });
    }
  });

  // ===== Login =====
  router.post("/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      // Buscar usuario
      const [rows] = await pool.query("SELECT * FROM usuarios WHERE email = ?", [email]);
      if (rows.length === 0) {
        return res.status(400).json({ error: "❌ Usuario no encontrado" });
      }

      const usuario = rows[0];

      // Comparar contraseña
      const esValido = await bcrypt.compare(password, usuario.password);
      if (!esValido) {
        return res.status(400).json({ error: "❌ Contraseña incorrecta" });
      }

      // Generar token JWT
      const token = jwt.sign(
        { id: usuario.id, rol: usuario.rol },
        process.env.JWT_SECRET || "secreto",
        { expiresIn: "2h" }
      );

      res.json({
        message: "✅ Login exitoso",
        token,
        usuario: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol }
      });
    } catch (err) {
      console.error("Error en login:", err.message);
      res.status(500).json({ error: "Error en el login" });
    }
  });

  export default router;
    