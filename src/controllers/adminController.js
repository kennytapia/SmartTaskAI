const db = require('../config/orm');
const { users, tasks } = require('../models/schema');
const { eq, desc, sql } = require('drizzle-orm');
const { validationResult } = require('express-validator');

// Consultar usuarios
const getUsers = (req, res, next) => {
    try {
        const result = db.select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
            created_at: users.created_at
        }).from(users).orderBy(desc(users.id)).all();

        res.json({
            mensaje: 'Usuarios consultados correctamente',
            total: result.length,
            usuarios: result
        });
    } catch (error) {
        next(error);
    }
};

// Consultar todas las tareas
const getAllTasks = (req, res, next) => {
    try {
        const result = db.select({
            id: tasks.id,
            title: tasks.title,
            description: tasks.description,
            status: tasks.status,
            user_id: tasks.user_id,
            usuario: users.name,
            created_at: tasks.created_at,
            updated_at: tasks.updated_at
        }).from(tasks)
            .innerJoin(users, eq(tasks.user_id, users.id))
            .orderBy(desc(tasks.id))
            .all();

        res.json({
            mensaje: 'Tareas consultadas correctamente',
            total: result.length,
            tareas: result
        });
    } catch (error) {
        next(error);
    }
};

// Modificar rol
const updateUserRole = (req, res, next) => {
    try {
        const id = Number(req.params.id);
        const { role } = req.body || {};

        if (!Number.isSafeInteger(id) || id < 1 ||
            !['administrador', 'usuario'].includes(role)) {
            return res.status(400).json({
                mensaje: 'Datos invalidos'
            });
        }

        if (id === req.user.id) {
            return res.status(400).json({
                mensaje: 'No puedes modificar tu propio rol'
            });
        }

        const result = db.update(users).set({ role })
            .where(eq(users.id, id))
            .returning({ id: users.id }).get();

        if (!result) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({
            mensaje: 'Rol actualizado correctamente'
        });
    } catch (error) {
        next(error);
    }
};

// Eliminar usuario
const deleteUser = (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id < 1 ||
            id === req.user.id) {
            return res.status(400).json({
                mensaje: 'Operacion no permitida'
            });
        }

        const result = db.delete(users)
            .where(eq(users.id, id))
            .returning({ id: users.id }).get();

        if (!result) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({
            mensaje: 'Usuario eliminado correctamente'
        });
    } catch (error) {
        next(error);
    }
};

// Modificar cualquier tarea
const updateAnyTask = (req, res, next) => {
    try {
        const errors = validationResult(req);
        const id = Number(req.params.id);

        if (!errors.isEmpty() ||
            !Number.isSafeInteger(id) || id < 1) {
            return res.status(400).json({
                mensaje: 'Datos invalidos'
            });
        }

        const { title, description = '', status } = req.body;

        const result = db.update(tasks).set({
            title,
            description,
            status,
            updated_at: sql`CURRENT_TIMESTAMP`
        }).where(eq(tasks.id, id)).returning().get();

        if (!result) {
            return res.status(404).json({
                mensaje: 'Tarea no encontrada'
            });
        }

        res.json({
            mensaje: 'Tarea modificada por el administrador',
            tarea: result
        });
    } catch (error) {
        next(error);
    }
};

// Eliminar cualquier tarea
const deleteAnyTask = (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id < 1) {
            return res.status(400).json({
                mensaje: 'Identificador invalido'
            });
        }

        const result = db.delete(tasks)
            .where(eq(tasks.id, id))
            .returning({ id: tasks.id }).get();

        if (!result) {
            return res.status(404).json({
                mensaje: 'Tarea no encontrada'
            });
        }

        res.json({
            mensaje: 'Tarea eliminada por el administrador'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUsers,
    getAllTasks,
    updateUserRole,
    deleteUser,
    updateAnyTask,
    deleteAnyTask
};