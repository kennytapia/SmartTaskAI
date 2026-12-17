const express = require('express');
const { body } = require('express-validator');

const authenticate = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    getUsers,
    getAllTasks,
    updateUserRole,
    deleteUser,
    updateAnyTask,
    deleteAnyTask
} = require('../controllers/adminController');

const router = express.Router();

// Proteger las rutas administrativas
router.use(authenticate);
router.use(authorizeRoles('administrador'));

router.get('/users', getUsers);
router.get('/tasks', getAllTasks);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

router.put('/tasks/:id', [
    body('title')
        .isString()
        .bail()
        .trim()
        .isLength({ min: 3, max: 100 })
        .escape(),

    body('description')
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 500 })
        .escape(),

    body('status')
        .isIn(['pendiente', 'en_progreso', 'completada'])

], updateAnyTask);

router.delete('/tasks/:id', deleteAnyTask);

module.exports = router;