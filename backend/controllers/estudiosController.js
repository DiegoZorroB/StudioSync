/**
 * Controlador de Estudios de Grabación (Entidad 1 - Caso 5).
 */
const EstudioModel = require("../models/estudios");

const ESTADOS_VALIDOS = ["Disponible", "En Mantenimiento", "Inactivo"];

const EstudiosController = {
  // GET /api/estudios
  listar(req, res) {
    try {
      const { busqueda, estado } = req.query;
      const estudios = EstudioModel.obtenerTodos({ busqueda, estado });
      return res.status(200).json(estudios);
    } catch (error) {
      console.error("Error al listar estudios:", error);
      return res.status(500).json({ error: "Error interno al obtener los estudios." });
    }
  },

  // GET /api/estudios/:id
  obtenerUno(req, res) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "El ID del estudio debe ser numérico." });
      }

      const estudio = EstudioModel.obtenerPorId(id);
      if (!estudio) {
        return res.status(404).json({ error: "Estudio de grabación no encontrado." });
      }

      return res.status(200).json(estudio);
    } catch (error) {
      console.error("Error al obtener estudio:", error);
      return res.status(500).json({ error: "Error interno al consultar el estudio." });
    }
  },

  // POST /api/estudios
  crear(req, res) {
    try {
      const { nombre, ubicacion, tarifa_hora, estado = "Disponible" } = req.body;

      // Validaciones de campos obligatorios y reglas de negocio
      if (!nombre || !nombre.trim()) {
        return res.status(400).json({ error: "El nombre del estudio es obligatorio." });
      }
      if (!ubicacion || !ubicacion.trim()) {
        return res.status(400).json({ error: "La ubicación del estudio es obligatoria." });
      }

      const tarifaNumerica = Number(tarifa_hora);
      if (Number.isNaN(tarifaNumerica) || tarifaNumerica <= 0) {
        return res.status(400).json({ error: "La tarifa por hora debe ser un número mayor a 0." });
      }

      if (!ESTADOS_VALIDOS.includes(estado)) {
        return res.status(400).json({
          error: `Estado inválido. Valores permitidos: ${ESTADOS_VALIDOS.join(", ")}.`,
        });
      }

      // Verificar nombre duplicado
      const existente = EstudioModel.obtenerPorNombre(nombre.trim());
      if (existente) {
        return res.status(409).json({ error: "Ya existe un estudio registrado con ese nombre." });
      }

      const nuevoEstudio = EstudioModel.crear({
        nombre: nombre.trim(),
        ubicacion: ubicacion.trim(),
        tarifa_hora: tarifaNumerica,
        estado,
      });

      return res.status(201).json(nuevoEstudio);
    } catch (error) {
      console.error("Error al crear estudio:", error);
      return res.status(500).json({ error: "Error interno al registrar el estudio." });
    }
  },

  // PUT /api/estudios/:id
  actualizar(req, res) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "El ID del estudio debe ser numérico." });
      }

      const estudioActual = EstudioModel.obtenerPorId(id);
      if (!estudioActual) {
        return res.status(404).json({ error: "Estudio de grabación no encontrado." });
      }

      const { nombre, ubicacion, tarifa_hora, estado } = req.body;

      if (!nombre || !nombre.trim() || !ubicacion || !ubicacion.trim()) {
        return res.status(400).json({ error: "Nombre y ubicación son campos obligatorios." });
      }

      const tarifaNumerica = Number(tarifa_hora);
      if (Number.isNaN(tarifaNumerica) || tarifaNumerica <= 0) {
        return res.status(400).json({ error: "La tarifa por hora debe ser un número mayor a 0." });
      }

      if (!ESTADOS_VALIDOS.includes(estado)) {
        return res.status(400).json({
          error: `Estado inválido. Valores permitidos: ${ESTADOS_VALIDOS.join(", ")}.`,
        });
      }

      const duplicado = EstudioModel.obtenerPorNombre(nombre.trim());
      if (duplicado && duplicado.id !== id) {
        return res.status(409).json({ error: "Otro estudio ya utiliza ese nombre." });
      }

      const actualizado = EstudioModel.actualizar(id, {
        nombre: nombre.trim(),
        ubicacion: ubicacion.trim(),
        tarifa_hora: tarifaNumerica,
        estado,
      });

      return res.status(200).json(actualizado);
    } catch (error) {
      console.error("Error al actualizar estudio:", error);
      return res.status(500).json({ error: "Error interno al actualizar el estudio." });
    }
  },

  // DELETE /api/estudios/:id
  eliminar(req, res) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "El ID del estudio debe ser numérico." });
      }

      const estudio = EstudioModel.obtenerPorId(id);
      if (!estudio) {
        return res.status(404).json({ error: "Estudio de grabación no encontrado." });
      }

      const sesionesAsociadas = EstudioModel.contarSesionesAsociadas(id);
      if (sesionesAsociadas > 0) {
        return res.status(409).json({
          error: `No se puede eliminar el estudio porque tiene ${sesionesAsociadas} sesión(es) asociada(s).`,
        });
      }

      EstudioModel.eliminar(id);
      return res.status(200).json({ mensaje: "Estudio eliminado correctamente." });
    } catch (error) {
      console.error("Error al eliminar estudio:", error);
      return res.status(500).json({ error: "Error interno al eliminar el estudio." });
    }
  },
};

module.exports = EstudiosController;