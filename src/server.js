// src/server.js
import cors from "cors";
import express from "express";
import dotenv from "dotenv";
import userRoutes from "./routes/usuarios.js";
import peliculasRoutes from "./routes/peliculas.js";

dotenv.config();

const app = express();
app.use(cors({
  origin: "*"  // Permite que cualquier frontend haga fetch a tu backend
}));
const PORT = process.env.PORT || 4000;

// Middleware para leer JSON en peticiones POST/PUT
app.use(express.json());

// Ruta de prueba principal
app.get("/", (req, res) => {
  res.send("🎬 Servidor CineApp corriendo en puerto 4000 🚀");
});

// Rutas de usuarios

app.use("/api/usuarios", userRoutes);


// Rutas de películas
app.use("/api/peliculas", peliculasRoutes);



app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});
