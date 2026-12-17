const tf = require('@tensorflow/tfjs');

// Ejemplos etiquetados: dias, importancia y prioridad
const examples = [
    [0, 5, 'alta'],
    [1, 5, 'alta'],
    [2, 4, 'alta'],
    [3, 5, 'alta'],
    [1, 4, 'alta'],
    [0, 3, 'alta'],

    [5, 3, 'media'],
    [7, 4, 'media'],
    [8, 3, 'media'],
    [10, 4, 'media'],
    [12, 3, 'media'],
    [5, 2, 'media'],

    [15, 1, 'baja'],
    [20, 2, 'baja'],
    [25, 1, 'baja'],
    [30, 2, 'baja'],
    [20, 1, 'baja'],
    [28, 3, 'baja']
];

// Clasificacion mediante KNN
const predictPriority = (days, impact) => {

    return tf.tidy(() => {

        // Normalizar los datos
        const training = tf.tensor2d(
            examples.map(item => [
                item[0] / 30,
                item[1] / 5
            ])
        );

        const input = tf.tensor1d([
            days / 30,
            impact / 5
        ]);

        // Calcular distancias
        const distances = training
            .sub(input)
            .square()
            .sum(1);

        // Seleccionar los tres vecinos mas cercanos
        const indices = tf.topk(
            distances.neg(), 3
        ).indices.dataSync();

        const votes = {
            alta: 0,
            media: 0,
            baja: 0
        };

        for (const index of indices) {
            votes[examples[index][2]]++;
        }

        const priority = Object.keys(votes)
            .sort((a, b) => votes[b] - votes[a])[0];

        return {
            prioridad: priority,
            votos: votes,
            modelo: 'KNN - TensorFlow.js'
        };
    });
};

module.exports = { predictPriority };