

const express = require('express');
const { body } = require('express-validator');
const { register, login, me, logout } = require('../controllers/authController');
const authenticate = require('../middleware/authMiddleware');
const { rateLimit } = require('express-rate-limit');

const router = express.Router();

// Ruta para registrar usuarios
router.post('/register', [

    body('name')
        .isString()
        .bail()
        .trim()
        .isLength({ min: 3, max: 80 })
        .withMessage('El nombre debe tener entre 3 y 80 caracteres')
        .escape(),

    body('email')
        .isString()
        .bail()
        .trim()
        .isEmail()
        .withMessage('Debe ingresar un correo valido')
        .bail()
        .toLowerCase(),

    body('password')
        .isString()
        .bail()
        .isLength({ min: 8, max: 64 })
        .withMessage('La contraseña debe tener entre 8 y 64 caracteres')
        .bail()
        .custom(value => Buffer.byteLength(value, 'utf8') <= 72)
        .withMessage('La contraseña supera el limite permitido')
        .bail()
        .matches(/[A-Z]/)
        .withMessage('Debe contener una letra mayuscula')
        .matches(/[0-9]/)
        .withMessage('Debe contener un numero')

], register);

// Limitar los intentos de inicio de sesion
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        mensaje: 'Demasiados intentos. Intente mas tarde'
    }
});

// Ruta para iniciar sesion
router.post('/login', loginLimiter, [

    body('email')
        .isString()
        .bail()
        .trim()
        .isEmail()
        .withMessage('Debe ingresar un correo valido')
        .bail()
        .toLowerCase(),

    body('password')
        .isString()
        .bail()
        .isLength({ min: 1, max: 64 })
        .withMessage('Debe ingresar una contraseña valida')
        .bail()
        .custom(value => Buffer.byteLength(value, 'utf8') <= 72)
        .withMessage('La contraseña supera el limite permitido')

], login);
// Consultar usuario autenticado
router.get('/me', authenticate, me);

// Cerrar sesion
router.post('/logout', authenticate, logout);

module.exports = router;

