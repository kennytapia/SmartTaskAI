const { sqliteTable, integer, text } = require('drizzle-orm/sqlite-core');
const { sql } = require('drizzle-orm');

// Modelo de usuarios
const users = sqliteTable('users', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    password_hash: text('password_hash').notNull(),
    role: text('role').notNull().default('usuario'),
    created_at: text('created_at').default(sql`CURRENT_TIMESTAMP`)
});

// Modelo de tareas
const tasks = sqliteTable('tasks', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    title: text('title').notNull(),
    description: text('description').default(''),
    status: text('status').notNull().default('pendiente'),
    user_id: integer('user_id').notNull().references(
        () => users.id, { onDelete: 'cascade' }
    ),
    created_at: text('created_at').default(sql`CURRENT_TIMESTAMP`),
    updated_at: text('updated_at').default(sql`CURRENT_TIMESTAMP`)
});

// Modelo de tokens revocados
const revokedTokens = sqliteTable('revoked_tokens', {
    jti: text('jti').primaryKey(),
    user_id: integer('user_id').notNull().references(
        () => users.id, { onDelete: 'cascade' }
    ),
    expires_at: integer('expires_at').notNull()
});

module.exports = {
    users,
    tasks,
    revokedTokens
};