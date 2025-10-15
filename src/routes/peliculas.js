  // src/routes/peliculas.js
  import express from "express";
  import pool from "../db.js";
  import { verificarToken, soloAdmin } from "../middleware/auth.js";

  const router = express.Router();

  // ====== Ruta para importar películas de Marvel (SOLO ADMIN) ======
  router.get("/importarMarvel", verificarToken, soloAdmin, async (req, res) => {
    try {
      const limit = parseInt(req.query.cantidad) || 50;

      const response = await fetch(
        "https://api.themoviedb.org/3/discover/movie?with_companies=420&language=es-ES&page=1",
        {
          headers: {
            Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
            "Content-Type": "application/json"
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Error en TMDB: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log(`🎬 Películas recibidas de TMDB: ${data.results.length}`);

      for (let movie of data.results.slice(0, limit)) {
        await pool.query(
          `INSERT INTO peliculas (id_tmdb, titulo, anio, poster_url, sinopsis, genero)
          VALUES (?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE 
              titulo = VALUES(titulo),
              anio = VALUES(anio),
              poster_url = VALUES(poster_url),
              sinopsis = VALUES(sinopsis),
              genero = VALUES(genero)`,
          [
            movie.id,
            movie.title,
            movie.release_date ? parseInt(movie.release_date.split("-")[0]) : null,
            `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
            movie.overview,
            movie.genre_ids ? movie.genre_ids.join(",") : null,
          ]
        );
      }

      res.send(`Películas de Marvel importadas correctamente 🚀 (se guardaron ${limit})`);
    } catch (err) {
      console.error("❌ Error al importar películas de Marvel:", err.message);
      res.status(500).send("Error al importar películas de Marvel");
    }
  });

  // ====== Ruta para listar películas (ACCESIBLE A TODOS) ======
  router.get("/", async (req, res) => {
    try {
      const [rows] = await pool.query("SELECT * FROM peliculas");
      res.json(rows);
    } catch (err) {
      console.error("❌ Error al obtener películas:", err.message);
      res.status(500).send("Error al obtener películas");
    }
  });

  // ====== Ruta para eliminar todas las películas (SOLO ADMIN) ======
  router.delete("/", verificarToken, soloAdmin, async (req, res) => {
    try {
      await pool.query("DELETE FROM peliculas");
      res.send("✅ Todas las películas han sido eliminadas correctamente");
    } catch (err) {
      console.error("❌ Error al eliminar películas:", err.message);
      res.status(500).send("Error al eliminar películas");
    }
  });

  // ====== Ruta para editar película (SOLO ADMIN) ======
  router.put("/:id", verificarToken, soloAdmin, async (req, res) => {
    try {
      const { id } = req.params; // aquí llega el id_tmdb realmente
      const { titulo, anio, poster_url, sinopsis, genero } = req.body;

      if (!titulo) {
        return res.status(400).json({ message: "El título es obligatorio" });
      }

      const [result] = await pool.query(
        `UPDATE peliculas 
        SET titulo = ?, anio = ?, poster_url = ?, sinopsis = ?, genero = ? 
        WHERE id_tmdb = ?`, // 👈 usar id_tmdb
        [titulo, anio || null, poster_url || null, sinopsis || null, genero || null, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Película no encontrada" });
      }

      res.json({ message: "✅ Película actualizada correctamente" });
    } catch (err) {
      console.error("❌ Error al editar película:", err.message);
      res.status(500).json({ message: "Error al editar película" });
    }
  });

  // ====== Ruta para crear película manualmente (SOLO ADMIN) ======
  router.post("/", verificarToken, soloAdmin, async (req, res) => {
    try {
      const { id_tmdb, titulo, anio, poster_url, sinopsis, genero } = req.body;

      if (!id_tmdb || !titulo) {
        return res.status(400).json({ message: "El id_tmdb y el título son obligatorios" });
      }

      const [result] = await pool.query(
        `INSERT INTO peliculas (id_tmdb, titulo, anio, poster_url, sinopsis, genero)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          id_tmdb,
          titulo,
          anio || null,
          poster_url || null,
          sinopsis || null,
          genero || null
        ]
      );

      res.status(201).json({ 
        message: "✅ Película creada correctamente",
        peliculaId: result.insertId
      });

    } catch (err) {
      console.error("❌ Error al crear película:", err.message);
      res.status(500).json({ message: "Error al crear película" });
    }
  });

  export default router;
