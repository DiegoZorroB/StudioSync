/**
 * Punto de entrada principal del servidor Express - StudioSync Backend.
 */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const { inicializarBaseDatos } = require("./config/inicializar");
const { swaggerDocument } = require("./config/swagger");
const estudiosRoutes = require("./routes/estudiosRoutes");
const sesionesRoutes = require("./routes/sesionesRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Inicializar tablas y datos semilla en SQLite antes de recibir tráfico
inicializarBaseDatos();

// 2. Middlewares globales
app.use(cors());
app.use(express.json());

// 3. Ruta pública de salud y documentación Swagger
app.get("/api/health", (req, res) => {
  res.status(200).json({
    estado: "OK",
    servicio: "StudioSync API REST - Caso 5",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// 4. Rutas protegidas de negocio
app.use("/api/estudios", estudiosRoutes);
app.use("/api/sesiones", sesionesRoutes);

// 5. Manejo de rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint no encontrado." });
});

// 6. Arrancar servidor
app.listen(PORT, () => {
  console.log(`Servidor StudioSync corriendo en http://localhost:${PORT}`);
  console.log(`Documentación Swagger disponible en http://localhost:${PORT}/api-docs`);
});