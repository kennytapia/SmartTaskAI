const express = require('express');
const { body } = require('express-validator');

const authenticate = require('../middleware/authMiddleware');
const { recommendPriority } = require('../controllers/aiController');

const router = express.Router();

router.post('/priority', authenticate, [
    body('days')
        .isInt({ min: 0, max: 30 })
        .withMessage('Los dias deben estar entre 0 y 30')
        .toInt(),

    body('impact')
        .isInt({ min: 1, max: 5 })
        .withMessage('La importancia debe estar entre 1 y 5')
        .toInt()

], recommendPriority);

module.exports = router;