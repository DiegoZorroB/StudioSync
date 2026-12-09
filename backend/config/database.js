/**
 * Módulo de conexión a la base de datos SQLite nativa de Node.js.
 * Utiliza DatabaseSync para operaciones síncronas rápidas y seguras.
 */
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

// Ruta absoluta al archivo físico de la base de datos dentro de /backend
const rutaBaseDatos = path.join(__dirname, "..", "studiosync.db");

// Se abre o crea automáticamente el archivo studiosync.db
const db = new DatabaseSync(rutaBaseDatos);

// Activa la validación estricta de llaves foráneas (integridad referencial)
db.exec("PRAGMA foreign_keys = ON;");

module.exports = { db };