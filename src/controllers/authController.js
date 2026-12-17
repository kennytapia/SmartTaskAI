const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');
const { validationResult } = require('express-validator');
const { eq } = require('drizzle-orm');
const db = require('../config/orm');
const { users, revokedTokens } = require('../models/schema');

// Registrar usuario
const register = async (req, res, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                mensaje: 'Datos invalidos',
                errores: errors.array().map(error => ({
                    campo: error.path,
                    mensaje: error.msg
                }))
            });
        }

        const { name, email, password } = req.body;

        const existing = db.select()
            .from(users)
            .where(eq(users.email, email))
            .get();

        if (existing) {
            return res.status(409).json({
                mensaje: 'El correo ya esta registrado'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = db.insert(users).values({
            name,
            email,
            password_hash: passwordHash,
            role: 'usuario'
        }).returning({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role
        }).get();

        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario: user
        });

    } catch (error) {
        const cause = error.cause || error;

        if (cause.errcode === 2067) {
            return res.status(409).json({
                mensaje: 'El correo ya esta registrado'
            });
        }

        next(error);
    }
};

// Iniciar sesion
const login = async (req, res, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                mensaje: 'Datos invalidos'
            });
        }

        const { email, password } = req.body;

        const user = db.select()
            .from(users)
            .where(eq(users.email, email))
            .get();

        if (!user || !(await bcrypt.compare(
            password, user.password_hash
        ))) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        const token = jwt.sign({
            id: user.id,
            role: user.role
        }, process.env.JWT_SECRET, {
            algorithm: 'HS256',
            expiresIn: process.env.JWT_EXPIRES_IN || '1h',
            jwtid: randomUUID()
        });

        return res.status(200).json({
            mensaje: 'Inicio de sesion exitoso',
            token,
            usuario: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        next(error);
    }
};

// Consultar perfil
const me = (req, res) => {
    return res.status(200).json({
        mensaje: 'Usuario autenticado correctamente',
        usuario: req.user
    });
};

// Cerrar sesion
const logout = (req, res, next) => {
    try {
        db.insert(revokedTokens).values({
            jti: req.token.jti,
            user_id: req.user.id,
            expires_at: req.token.exp
        }).onConflictDoNothing().run();

        return res.status(200).json({
            mensaje: 'Sesion cerrada correctamente'
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { register, login, me, logout };