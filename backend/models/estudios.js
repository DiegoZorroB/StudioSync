/**
 * Modelo de acceso a datos para la entidad "estudios".
 * Contiene consultas preparadas en SQLite.
 */
const { db } = require("../config/database");

const EstudioModel = {
  // Obtener todos los estudios ordenados del más reciente al más antiguo
  obtenerTodos({ busqueda = "", estado = "" } = {}) {
    let sql = "SELECT * FROM estudios WHERE 1=1";
    const params = [];

    if (busqueda) {
      sql += " AND (nombre LIKE ? OR ubicacion LIKE ?)";
      const patron = `%${busqueda}%`;
      params.push(patron, patron);
    }

    if (estado) {
      sql += " AND estado = ?";
      params.push(estado);
    }

    sql += " ORDER BY id DESC";
    return db.prepare(sql).all(...params);
  },

  // Buscar un estudio específico por su ID
  obtenerPorId(id) {
    return db.prepare("SELECT * FROM estudios WHERE id = ?").get(id);
  },

  // Buscar un estudio por nombre exacto (útil para evitar duplicados)
  obtenerPorNombre(nombre) {
    return db.prepare("SELECT * FROM estudios WHERE LOWER(nombre) = LOWER(?)").get(nombre);
  },

  // Crear un nuevo estudio de grabación
  crear({ nombre, ubicacion, tarifa_hora, estado = "Disponible" }) {
    const stmt = db.prepare(`
      INSERT INTO estudios (nombre, ubicacion, tarifa_hora, estado)
      VALUES (?, ?, ?, ?)
    `);
    const resultado = stmt.run(nombre, ubicacion, tarifa_hora, estado);
    return this.obtenerPorId(Number(resultado.lastInsertRowid));
  },

  // Actualizar un estudio existente
  actualizar(id, { nombre, ubicacion, tarifa_hora, estado }) {
    const stmt = db.prepare(`
      UPDATE estudios
      SET nombre = ?, ubicacion = ?, tarifa_hora = ?, estado = ?
      WHERE id = ?
    `);
    stmt.run(nombre, ubicacion, tarifa_hora, estado, id);
    return this.obtenerPorId(id);
  },

  // Contar cuántas sesiones tiene asociadas un estudio (integridad antes de borrar)
  contarSesionesAsociadas(estudioId) {
    const fila = db
      .prepare("SELECT COUNT(*) AS total FROM sesiones WHERE estudio_id = ?")
      .get(estudioId);
    return fila.total;
  },

  // Eliminar un estudio por ID
  eliminar(id) {
    const stmt = db.prepare("DELETE FROM estudios WHERE id = ?");
    const resultado = stmt.run(id);
    return resultado.changes > 0;
  },
};

module.exports = EstudioModel;