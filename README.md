# CineApp — API Marvel + Frontend

**Autor:** José Humanez  
**Repositorios:**  
- Backend: https://github.com/josejr-humanez/apimarvel  
- Frontend: https://github.com/josejr-humanez/apimarvelfront

---

## 1. Resumen del proyecto
CineApp es una aplicación que consume la API de TMDB (The Movie DB) para importar películas (en este caso se usa como ejemplo importación de películas vinculadas a Marvel) y las guarda en una base de datos MySQL. Incluye:
- Backend en **Node.js + Express** con rutas protegidas por **JWT** (roles: `admin`, `usuario`).
- Frontend (estático) que consume la API del backend.
- Autenticación (registro/login), CRUD sobre películas, ruta para importar desde TMDB (solo admin).
- Documentación, scripts de prueba y recomendaciones para despliegue.

---

## 2. Tecnologías usadas
- Node.js (v22+ recomendado)
- Express
- MySQL (mysql2/promise)
- bcryptjs (hash de contraseñas)
- jsonwebtoken (JWT)
- Cors
- Dotenv
- Frontend: HTML/CSS/JS + Bootstrap (en `apimarvelfront`)

---

## 3. Estructura del backend
src/
server.js
db.js
routes/
usuarios.js
peliculas.js
middlewares/
auth.js
... (otros archivos)

yaml
Copiar código

---

## 4. Requisitos (local)
- Node.js >= 22.13.0
- npm
- MySQL (XAMPP u otro)
- Git

---

## 5. Variables de entorno (.env)
Crea un archivo `.env` en la raíz del backend con las siguientes variables:

PORT=4000
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=cineapp
JWT_SECRET=secreto_super_seguro
TMDB_API_TOKEN=eyJ... # Bearer token de TMDB (si usas ruta importar)

pgsql
Copiar código

> **Importante:** no subas `.env` al repo (debe estar en `.gitignore`).

---

## 6. Esquema de base de datos (SQL)

### Tabla `usuarios`
sql
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  rol ENUM('admin','usuario') DEFAULT 'usuario'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
Tabla peliculas
(estructura que usa el backend)

sql
Copiar código
CREATE TABLE peliculas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_tmdb INT UNIQUE,
  titulo VARCHAR(255) NOT NULL,
  anio INT,
  poster_url VARCHAR(500),
  sinopsis TEXT,
  genero VARCHAR(255),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
7. Cómo ejecutar el proyecto (backend)
Clona el repositorio:

bash
Copiar código
git clone https://github.com/josejr-humanez/apimarvel.git
cd apimarvel
Instala dependencias:

bash
Copiar código
npm install
Configura .env (ver sección 5).

Levanta el servidor:

bash
Copiar código
npm start
# o
node src/server.js
Abre http://localhost:4000 para verificar que corre.

8. Rutas principales (endpoints) — Backend
Todas las rutas base: {{baseUrl}} = http://localhost:4000

Usuarios
POST /api/usuarios/register — Registrar usuario
Body JSON: { "nombre","email","password","rol" }

POST /api/usuarios/login — Login, devuelve JWT
Body JSON: { "email","password" }

Películas
GET /api/peliculas — Listar todas (pública)

GET /api/peliculas/importarMarvel?cantidad=10 — Importar desde TMDB (SOLO ADMIN)

Header: Authorization: Bearer <token-admin>

POST /api/peliculas — Crear película manualmente (SOLO ADMIN)
Body: { id_tmdb, titulo, anio, poster_url, sinopsis, genero }

PUT /api/peliculas/:id — Editar película por id_tmdb (SOLO ADMIN)

DELETE /api/peliculas — Eliminar todas (SOLO ADMIN) — No usar en pruebas de carga.

9. Ejemplos con curl
Registrar:

bash
Copiar código
curl -X POST http://localhost:4000/api/usuarios/register \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Admin","email":"admin@cineapp.com","password":"123456","rol":"admin"}'
Login:

bash
Copiar código
curl -X POST http://localhost:4000/api/usuarios/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@cineapp.com","password":"123456"}'
# Respuesta incluye token
Listar películas:

bash
Copiar código
curl http://localhost:4000/api/peliculas
Importar (requiere token admin):

bash
Copiar código
curl -X GET "http://localhost:4000/api/peliculas/importarMarvel?cantidad=5" \
  -H "Authorization: Bearer <TU_TOKEN>"
10. Flujo de datos (consumo TMDB → BD)
Usuario admin hace GET /api/peliculas/importarMarvel?cantidad=N.

Backend llama a TMDB con Authorization Bearer TMDB_API_TOKEN.

Se reciben data.results y se recorren hasta N películas.

Para cada película se hace INSERT ... ON DUPLICATE KEY UPDATE en peliculas (usa id_tmdb como unique).

Respuesta con mensaje de éxito.

11. Autenticación y permisos
Al hacer login, el backend devuelve un token (JWT) con payload { id, rol }.

Middleware verificarToken valida JWT y añade req.user.

Middleware soloAdmin bloquea rutas si req.user.rol !== 'admin'.

12. Pruebas funcionales (Postman)
Importé y probé todas las rutas básicas (Register, Login, Importar, Listar, Crear, Editar, Borrar).

Recomendación: crea una Collection en Postman con requests:

Register Admin

Login Admin (Test: guardar token en environment)

Importar

Listar

Crear

Editar

Delete
