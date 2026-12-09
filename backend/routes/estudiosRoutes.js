/**
 * Rutas REST para Estudios de Grabación (/api/estudios).
 * Todas las rutas están protegidas mediante JWT de Supabase.
 */
const express = require("express");
const router = express.Router();
const EstudiosController = require("../controllers/estudiosController");
const { verificarAutenticacion } = require("../middlewares/authMiddleware");

router.use(verificarAutenticacion);

router.get("/", EstudiosController.listar);
router.get("/:id", EstudiosController.obtenerUno);
router.post("/", EstudiosController.crear);
router.put("/:id", EstudiosController.actualizar);
router.delete("/:id", EstudiosController.eliminar);

module.exports = router;