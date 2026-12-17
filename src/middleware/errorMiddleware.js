
// Middleware para controlar errores de la aplicacion
const errorHandler = (error, req, res, next) => {

    console.error(error.message);

    if (res.headersSent) {
        return next(error);
    }

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            mensaje: 'Formato JSON invalido'
        });
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            mensaje: 'Solicitud demasiado grande'
        });
    }

    return res.status(500).json({
        mensaje: 'Error interno del servidor'
    });
};

module.exports = errorHandler;
