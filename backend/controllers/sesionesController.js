/**
 * Controlador de Sesiones de Grabación (Entidad 2 - Caso 5).
 * Implementa las reglas de negocio: hora_fin > hora_inicio y bloqueo de traslapes activos.
 */
const SesionModel = require("../models/sesiones");
const EstudioModel = require("../models/estudios");

const ESTADOS_SESION_VALIDOS = ["Programada", "En Curso", "Completada", "Cancelada"];

// Valida formato HH:MM (24 horas)
function esHoraValida(hora) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(hora);
}

// Valida formato YYYY-MM-DD
function esFechaValida(fecha) {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha);
}

const SesionesController = {
  // GET /api/sesiones
  listar(req, res) {
    try {
      const { estudio_id, fecha, estado } = req.query;
      const sesiones = SesionModel.obtenerTodas({ estudio_id, fecha, estado });
      return res.status(200).json(sesiones);
    } catch (error) {
      console.error("Error al listar sesiones:", error);
      return res.status(500).json({ error: "Error interno al obtener las sesiones." });
    }
  },

  // GET /api/sesiones/:id
  obtenerUna(req, res) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "El ID de la sesión debe ser numérico." });
      }

      const sesion = SesionModel.obtenerPorId(id);
      if (!sesion) {
        return res.status(404).json({ error: "Sesión de grabación no encontrada." });
      }

      return res.status(200).json(sesion);
    } catch (error) {
      console.error("Error al obtener sesión:", error);
      return res.status(500).json({ error: "Error interno al consultar la sesión." });
    }
  },

  // POST /api/sesiones
  crear(req, res) {
    try {
      const {
        estudio_id,
        artista,
        fecha,
        hora_inicio,
        hora_fin,
        estado = "Programada",
      } = req.body;

      const estudioIdNum = Number(estudio_id);
      if (!estudio_id || Number.isNaN(estudioIdNum)) {
        return res.status(400).json({ error: "Debe seleccionar un estudio válido." });
      }

      if (!artista || !artista.trim()) {
        return res.status(400).json({ error: "El nombre del artista o banda es obligatorio." });
      }

      if (!fecha || !esFechaValida(fecha)) {
        return res.status(400).json({ error: "La fecha debe tener formato válido YYYY-MM-DD." });
      }

      if (!esHoraValida(hora_inicio) || !esHoraValida(hora_fin)) {
        return res.status(400).json({ error: "Las horas deben tener formato válido HH:MM." });
      }

      // Regla de negocio 1: La hora de finalización debe ser posterior a la de inicio
      if (hora_fin <= hora_inicio) {
        return res.status(400).json({
          error: "La hora de finalización debe ser posterior a la hora de inicio.",
        });
      }

      if (!ESTADOS_SESION_VALIDOS.includes(estado)) {
        return res.status(400).json({
          error: `Estado inválido. Valores permitidos: ${ESTADOS_SESION_VALIDOS.join(", ")}.`,
        });
      }

      // Verificar que el estudio exista y esté disponible
      const estudio = EstudioModel.obtenerPorId(estudioIdNum);
      if (!estudio) {
        return res.status(404).json({ error: "El estudio seleccionado no existe." });
      }

      if (estado !== "Cancelada" && estudio.estado !== "Disponible") {
        return res.status(409).json({
          error: `El estudio "${estudio.nombre}" se encuentra "${estudio.estado}" y no admite nuevas sesiones activas.`,
        });
      }

      // Regla de negocio 2: No permitir sesiones activas superpuestas en el mismo estudio
      if (estado !== "Cancelada") {
        const conflicto = SesionModel.verificarSuperposicion({
          estudio_id: estudioIdNum,
          fecha,
          hora_inicio,
          hora_fin,
        });

        if (conflicto) {
          return res.status(409).json({
            error: `Conflicto de horario: Ya existe una sesión activa superpuesta en este estudio (${conflicto.artista} de ${conflicto.hora_inicio} a ${conflicto.hora_fin}).`,
          });
        }
      }

      const nuevaSesion = SesionModel.crear({
        estudio_id: estudioIdNum,
        artista: artista.trim(),
        fecha,
        hora_inicio,
        hora_fin,
        estado,
      });

      return res.status(201).json(nuevaSesion);
    } catch (error) {
      console.error("Error al crear sesión:", error);
      return res.status(500).json({ error: "Error interno al registrar la sesión." });
    }
  },

  // PUT /api/sesiones/:id
  actualizar(req, res) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "El ID de la sesión debe ser numérico." });
      }

      const sesionActual = SesionModel.obtenerPorId(id);
      if (!sesionActual) {
        return res.status(404).json({ error: "Sesión de grabación no encontrada." });
      }

      const { estudio_id, artista, fecha, hora_inicio, hora_fin, estado } = req.body;
      const estudioIdNum = Number(estudio_id);

      if (!estudio_id || Number.isNaN(estudioIdNum)) {
        return res.status(400).json({ error: "Debe seleccionar un estudio válido." });
      }
      if (!artista || !artista.trim()) {
        return res.status(400).json({ error: "El nombre del artista es obligatorio." });
      }
      if (!fecha || !esFechaValida(fecha)) {
        return res.status(400).json({ error: "La fecha debe tener formato YYYY-MM-DD." });
      }
      if (!esHoraValida(hora_inicio) || !esHoraValida(hora_fin)) {
        return res.status(400).json({ error: "Las horas deben tener formato HH:MM." });
      }
      if (hora_fin <= hora_inicio) {
        return res.status(400).json({
          error: "La hora de finalización debe ser posterior a la hora de inicio.",
        });
      }
      if (!ESTADOS_SESION_VALIDOS.includes(estado)) {
        return res.status(400).json({
          error: `Estado inválido. Valores permitidos: ${ESTADOS_SESION_VALIDOS.join(", ")}.`,
        });
      }

      const estudio = EstudioModel.obtenerPorId(estudioIdNum);
      if (!estudio) {
        return res.status(404).json({ error: "El estudio seleccionado no existe." });
      }

      // Verificar superposición excluyendo la misma sesión que se está editando
      if (estado !== "Cancelada") {
        const conflicto = SesionModel.verificarSuperposicion({
          estudio_id: estudioIdNum,
          fecha,
          hora_inicio,
          hora_fin,
          excluirId: id,
        });

        if (conflicto) {
          return res.status(409).json({
            error: `Conflicto de horario: Ya existe una sesión activa superpuesta en este estudio (${conflicto.artista} de ${conflicto.hora_inicio} a ${conflicto.hora_fin}).`,
          });
        }
      }

      const actualizada = SesionModel.actualizar(id, {
        estudio_id: estudioIdNum,
        artista: artista.trim(),
        fecha,
        hora_inicio,
        hora_fin,
        estado,
      });

      return res.status(200).json(actualizada);
    } catch (error) {
      console.error("Error al actualizar sesión:", error);
      return res.status(500).json({ error: "Error interno al actualizar la sesión." });
    }
  },

  // DELETE /api/sesiones/:id
  eliminar(req, res) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "El ID de la sesión debe ser numérico." });
      }

      const sesion = SesionModel.obtenerPorId(id);
      if (!sesion) {
        return res.status(404).json({ error: "Sesión de grabación no encontrada." });
      }

      SesionModel.eliminar(id);
      return res.status(200).json({ mensaje: "Sesión eliminada correctamente." });
    } catch (error) {
      console.error("Error al eliminar sesión:", error);
      return res.status(500).json({ error: "Error interno al eliminar la sesión." });
    }
  },
};

module.exports = SesionesController;