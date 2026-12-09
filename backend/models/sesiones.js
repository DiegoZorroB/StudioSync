/**
 * Modelo de acceso a datos para la entidad "sesiones".
 * Incluye JOIN con estudios para enriquecer la respuesta y validación de traslape horario.
 */
const { db } = require("../config/database");

const SesionModel = {
  // Listar todas las sesiones con datos del estudio asociado y filtros opcionales
  obtenerTodas({ estudio_id = "", fecha = "", estado = "" } = {}) {
    let sql = `
      SELECT 
        s.id,
        s.estudio_id,
        e.nombre AS estudio_nombre,
        e.ubicacion AS estudio_ubicacion,
        e.tarifa_hora AS estudio_tarifa_hora,
        s.artista,
        s.fecha,
        s.hora_inicio,
        s.hora_fin,
        s.estado,
        s.creado_en
      FROM sesiones s
      INNER JOIN estudios e ON s.estudio_id = e.id
      WHERE 1=1
    `;
    const params = [];

    if (estudio_id) {
      sql += " AND s.estudio_id = ?";
      params.push(Number(estudio_id));
    }

    if (fecha) {
      sql += " AND s.fecha = ?";
      params.push(fecha);
    }

    if (estado) {
      sql += " AND s.estado = ?";
      params.push(estado);
    }

    sql += " ORDER BY s.fecha DESC, s.hora_inicio ASC";
    return db.prepare(sql).all(...params);
  },

  // Obtener una sesión individual por ID con información de su estudio
  obtenerPorId(id) {
    return db
      .prepare(`
        SELECT 
          s.id,
          s.estudio_id,
          e.nombre AS estudio_nombre,
          e.tarifa_hora AS estudio_tarifa_hora,
          s.artista,
          s.fecha,
          s.hora_inicio,
          s.hora_fin,
          s.estado,
          s.creado_en
        FROM sesiones s
        INNER JOIN estudios e ON s.estudio_id = e.id
        WHERE s.id = ?
      `)
      .get(id);
  },

  /**
   * Verifica si existe una sesión ACTIVA (no Cancelada) que se cruce en horario
   * dentro del mismo estudio y fecha.
   * @param {Object} params - Datos de franja horaria y excluirId opcional al editar.
   * @returns {Object|undefined} La sesión en conflicto si existe, o undefined si está libre.
   */
  verificarSuperposicion({ estudio_id, fecha, hora_inicio, hora_fin, excluirId = null }) {
    let sql = `
      SELECT id, artista, hora_inicio, hora_fin, estado
      FROM sesiones
      WHERE estudio_id = ?
        AND fecha = ?
        AND estado != 'Cancelada'
        AND hora_inicio < ?
        AND hora_fin > ?
    `;
    const params = [estudio_id, fecha, hora_fin, hora_inicio];

    if (excluirId) {
      sql += " AND id != ?";
      params.push(excluirId);
    }

    return db.prepare(sql).get(...params);
  },

  // Crear una nueva sesión de grabación
  crear({ estudio_id, artista, fecha, hora_inicio, hora_fin, estado = "Programada" }) {
    const stmt = db.prepare(`
      INSERT INTO sesiones (estudio_id, artista, fecha, hora_inicio, hora_fin, estado)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const resultado = stmt.run(estudio_id, artista, fecha, hora_inicio, hora_fin, estado);
    return this.obtenerPorId(Number(resultado.lastInsertRowid));
  },

  // Actualizar una sesión existente
  actualizar(id, { estudio_id, artista, fecha, hora_inicio, hora_fin, estado }) {
    const stmt = db.prepare(`
      UPDATE sesiones
      SET estudio_id = ?, artista = ?, fecha = ?, hora_inicio = ?, hora_fin = ?, estado = ?
      WHERE id = ?
    `);
    stmt.run(estudio_id, artista, fecha, hora_inicio, hora_fin, estado, id);
    return this.obtenerPorId(id);
  },

  // Eliminar una sesión por ID
  eliminar(id) {
    const stmt = db.prepare("DELETE FROM sesiones WHERE id = ?");
    const resultado = stmt.run(id);
    return resultado.changes > 0;
  },
};

module.exports = SesionModel;