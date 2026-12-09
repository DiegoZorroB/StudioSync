/**
 * Inicializador del esquema de base de datos y datos semilla (seeding).
 * Garantiza que las tablas existan y tengan registros de prueba iniciales.
 */
const { db } = require("./database");

const VERSION_ESQUEMA = 1;

function inicializarBaseDatos() {
  // 1. Creación de la tabla maestra: estudios
  db.exec(`
    CREATE TABLE IF NOT EXISTS estudios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL UNIQUE,
      ubicacion TEXT NOT NULL,
      tarifa_hora REAL NOT NULL CHECK (tarifa_hora > 0),
      estado TEXT NOT NULL DEFAULT 'Disponible'
        CHECK (estado IN ('Disponible', 'En Mantenimiento', 'Inactivo')),
      creado_en TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);

  // 2. Creación de la tabla dependiente: sesiones (relacionada con estudios)
  db.exec(`
    CREATE TABLE IF NOT EXISTS sesiones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      estudio_id INTEGER NOT NULL,
      artista TEXT NOT NULL,
      fecha TEXT NOT NULL,
      hora_inicio TEXT NOT NULL,
      hora_fin TEXT NOT NULL,
      estado TEXT NOT NULL DEFAULT 'Programada'
        CHECK (estado IN ('Programada', 'En Curso', 'Completada', 'Cancelada')),
      creado_en TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (estudio_id) REFERENCES estudios(id) ON DELETE RESTRICT
    );
  `);

  // 3. Sembrar datos iniciales solo si la base de datos está en versión 0
  const { user_version: versionActual } = db.prepare("PRAGMA user_version;").get();

  if (versionActual < VERSION_ESQUEMA) {
    const insertarEstudio = db.prepare(`
      INSERT OR IGNORE INTO estudios (nombre, ubicacion, tarifa_hora, estado)
      VALUES (?, ?, ?, ?)
    `);

    insertarEstudio.run("Sala A - Abbey", "Piso 2 - Ala Norte, Bogotá", 120000, "Disponible");
    insertarEstudio.run("Búnker Acústico Norte", "Sótano 1 - Chapinero, Bogotá", 95000, "Disponible");
    insertarEstudio.run("Estudio Mastering Pro", "Piso 3 - Zona T, Bogotá", 180000, "Disponible");
    insertarEstudio.run("Cabina Vocal Beats", "Piso 1 - Teusaquillo, Bogotá", 65000, "En Mantenimiento");
    insertarEstudio.run("Sala Ensayo Live", "Local 104 - Usaquén, Bogotá", 80000, "Inactivo");

    const insertarSesion = db.prepare(`
      INSERT INTO sesiones (estudio_id, artista, fecha, hora_inicio, hora_fin, estado)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertarSesion.run(1, "Los Rumberos", "2026-12-10", "10:00", "13:00", "Programada");
    insertarSesion.run(1, "Valentina Vega", "2026-12-10", "14:00", "17:00", "Programada");
    insertarSesion.run(2, "DJ Kairo", "2026-12-10", "11:00", "15:00", "En Curso");
    insertarSesion.run(3, "Orquesta Son Capital", "2026-12-09", "09:00", "12:00", "Completada");
    insertarSesion.run(2, "Mateo & Los del Sur", "2026-12-11", "16:00", "19:00", "Cancelada");

    // Actualiza la versión de la BD para no repetir la inserción en futuros reinicios
    db.exec(`PRAGMA user_version = ${VERSION_ESQUEMA};`);
    console.log("Base de datos SQLite inicializada con datos semilla del Caso 5.");
  }
}

module.exports = { inicializarBaseDatos };