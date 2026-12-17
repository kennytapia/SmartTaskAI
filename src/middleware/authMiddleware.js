const jwt = require('jsonwebtoken');
const { eq } = require('drizzle-orm');
const db = require('../config/orm');
const { users, revokedTokens } = require('../models/schema');

const authenticate = (req, res, next) => {

    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({
            mensaje: 'Token de autenticacion requerido'
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(
            authorization.slice(7),
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token invalido o expirado'
        });
    }

    try {
        if (!Number.isInteger(decoded.id) ||
            typeof decoded.jti !== 'string' ||
            !Number.isInteger(decoded.exp)) {

            return res.status(401).json({
                mensaje: 'Token invalido'
            });
        }

        const revoked = db.select()
            .from(revokedTokens)
            .where(eq(revokedTokens.jti, decoded.jti))
            .get();

        if (revoked) {
            return res.status(401).json({
                mensaje: 'La sesion ha sido cerrada'
            });
        }

        const user = db.select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role
        }).from(users)
            .where(eq(users.id, decoded.id))
            .get();

        if (!user) {
            return res.status(401).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        req.user = user;
        req.token = decoded;

        next();

    } catch (error) {
        next(error);
    }
};

module.exports = authenticate;