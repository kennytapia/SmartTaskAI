const db = require('../config/orm');
const { tasks } = require('../models/schema');
const { eq, and, desc, sql } = require('drizzle-orm');
const { validationResult } = require('express-validator');

// Crear una tarea
const createTask = (req, res, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                mensaje: 'Datos invalidos',
                errores: errors.array()
            });
        }

        const {
            title,
            description = '',
            status = 'pendiente'
        } = req.body;

        const task = db.insert(tasks).values({
            title,
            description,
            status,
            user_id: req.user.id
        }).returning().get();

        return res.status(201).json({
            mensaje: 'Tarea creada correctamente',
            tarea: task
        });

    } catch (error) {
        next(error);
    }
};

// Consultar las tareas propias
const getTasks = (req, res, next) => {
    try {
        const result = db.select()
            .from(tasks)
            .where(eq(tasks.user_id, req.user.id))
            .orderBy(desc(tasks.id))
            .all();

        return res.status(200).json({
            mensaje: 'Tareas consultadas correctamente',
            total: result.length,
            tareas: result
        });

    } catch (error) {
        next(error);
    }
};

// Modificar una tarea
const updateTask = (req, res, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                mensaje: 'Datos invalidos',
                errores: errors.array()
            });
        }

        const id = Number(req.params.id);
        const { title, description, status } = req.body;

        const changes = {
            title,
            updated_at: sql`CURRENT_TIMESTAMP`
        };

        if (description !== undefined) {
            changes.description = description;
        }

        if (status !== undefined) {
            changes.status = status;
        }

        const task = db.update(tasks)
            .set(changes)
            .where(and(
                eq(tasks.id, id),
                eq(tasks.user_id, req.user.id)
            ))
            .returning()
            .get();

        if (!task) {
            return res.status(404).json({
                mensaje: 'Tarea no encontrada'
            });
        }

        return res.status(200).json({
            mensaje: 'Tarea modificada correctamente',
            tarea: task
        });

    } catch (error) {
        next(error);
    }
};

// Eliminar una tarea
const deleteTask = (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id < 1) {
            return res.status(400).json({
                mensaje: 'Identificador invalido'
            });
        }

        const task = db.delete(tasks)
            .where(and(
                eq(tasks.id, id),
                eq(tasks.user_id, req.user.id)
            ))
            .returning()
            .get();

        if (!task) {
            return res.status(404).json({
                mensaje: 'Tarea no encontrada'
            });
        }

        return res.status(200).json({
            mensaje: 'Tarea eliminada correctamente'
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTask,
    getTasks,
    updateTask,
    deleteTask
};