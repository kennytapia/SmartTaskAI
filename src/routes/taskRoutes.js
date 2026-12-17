
const express = require('express');
const { body, param } = require('express-validator');
const authenticate = require('../middleware/authMiddleware');
const { createTask,
     getTasks,
      updateTask,
       deleteTask 
    } = require('../controllers/taskController');

const router = express.Router();

// Crear una nueva tarea
router.post(
    '/',
    authenticate,
    [
        body('title')
            .isString()
            .bail()
            .trim()
            .isLength({ min: 3, max: 100 })
            .withMessage('El titulo debe tener entre 3 y 100 caracteres')
            .escape(),

        body('description')
            .optional()
            .isString()
            .bail()
            .trim()
            .isLength({ max: 500 })
            .withMessage('La descripcion no puede superar los 500 caracteres')
            .escape(),

        body('status')
            .optional()
            .isIn(['pendiente', 'en_progreso', 'completada'])
            .withMessage('Estado de tarea invalido')
    ],
    createTask
);
// Consultar las tareas del usuario autenticado
router.get('/', authenticate, getTasks);
// Modificar una tarea del usuario autenticado
router.put(
    '/:id',
    authenticate,
    [
        param('id')
            .isInt({ min: 1 })
            .withMessage('Identificador de tarea invalido'),

        body('title')
            .isString()
            .bail()
            .trim()
            .isLength({ min: 3, max: 100 })
            .withMessage('El titulo debe tener entre 3 y 100 caracteres')
            .escape(),

        body('description')
            .optional()
            .isString()
            .bail()
            .trim()
            .isLength({ max: 500 })
            .withMessage('La descripcion no puede superar los 500 caracteres')
            .escape(),

        body('status')
            .optional()
            .isIn(['pendiente', 'en_progreso', 'completada'])
            .withMessage('Estado de tarea invalido')
    ],
    updateTask
);
// Eliminar una tarea
router.delete('/:id', authenticate, deleteTask);

module.exports = router;
