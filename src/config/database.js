
// Importar las herramientas necesarias
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

// Configurar la ubicacion de la base de datos
const databaseFolder = path.join(__dirname, '../database');

fs.mkdirSync(databaseFolder, { recursive: true });

const databasePath = path.join(databaseFolder, 'taskmanager.db');

// Crear la conexion con SQLite
const db = new DatabaseSync(databasePath);

// Activar las claves foraneas
db.exec('PRAGMA foreign_keys = ON;');

// Crear las tablas de la aplicacion
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'usuario'
            CHECK (role IN ('administrador', 'usuario')),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pendiente'
            CHECK (status IN (
                'pendiente',
                'en_progreso',
                'completada'
            )),
        user_id INTEGER NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id)
            REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS revoked_tokens (
        jti TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        expires_at INTEGER NOT NULL,
        FOREIGN KEY (user_id)
            REFERENCES users(id) ON DELETE CASCADE
    );
`);

console.log('Base de datos SQLite conectada correctamente.');
console.log('Tablas creadas correctamente.');

// Exportar la conexion
module.exports = db;
