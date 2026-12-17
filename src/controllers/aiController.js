const { validationResult } = require('express-validator');
const { predictPriority } = require('../services/aiService');

const recommendPriority = (req, res, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                mensaje: 'Datos invalidos',
                errores: errors.array()
            });
        }

        const { days, impact } = req.body;

        const result = predictPriority(days, impact);

        return res.status(200).json({
            mensaje: 'Prioridad recomendada correctamente',
            ...result
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { recommendPriority };