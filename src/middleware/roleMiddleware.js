// Verificar los permisos del usuario
const authorizeRoles = (...roles) => {
    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                mensaje: 'Usuario no autenticado'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para realizar esta accion'
            });
        }

        next();
    };
};

module.exports = authorizeRoles;