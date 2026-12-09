/**
 * Rutas REST para Sesiones de Grabación (/api/sesiones).
 * Todas las rutas están protegidas mediante JWT de Supabase.
 */
const express = require("express");
const router = express.Router();
const SesionesController = require("../controllers/sesionesController");
const { verificarAutenticacion } = require("../middlewares/authMiddleware");

router.use(verificarAutenticacion);

router.get("/", SesionesController.listar);
router.get("/:id", SesionesController.obtenerUna);
router.post("/", SesionesController.crear);
router.put("/:id", SesionesController.actualizar);
router.delete("/:id", SesionesController.eliminar);

module.exports = router;