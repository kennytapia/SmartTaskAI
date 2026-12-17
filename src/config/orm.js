const { drizzle } = require('drizzle-orm/node-sqlite');
const sqlite = require('./database');

// Conectar Drizzle ORM con SQLite
const db = drizzle({ client: sqlite });

module.exports = db;