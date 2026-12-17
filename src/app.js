
// Importar las dependencias
require('dotenv').config();

const express = require('express');
const path = require('node:path');
const helmet = require('helmet');

// Importar las rutas y middleware
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const adminRoutes = require('./routes/adminRoutes');
const aiRoutes = require('./routes/aiRoutes');
const errorHandler = require('./middleware/errorMiddleware');

// Crear la aplicacion Express
const app = express();

// Configurar medidas de seguridad
app.disable('x-powered-by');
app.use(helmet());

// Permitir solicitudes en formato JSON
app.use(express.json({ limit: '10kb' }));
app.use('/app', express.static(
    path.join(__dirname, 'views')
));

// Ruta principal de la aplicacion
app.get('/', (req, res) => {
    res.status(200).json({
        aplicacion: 'TaskManager API',
        mensaje: 'Servidor funcionando correctamente',
        version: '1.0.0'
    });
});

// Rutas de autenticacion
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
// Controlar rutas inexistentes
app.use((req, res) => {
    res.status(404).json({
        mensaje: 'Ruta no encontrada'
    });
});

// Manejo de errores
app.use(errorHandler);

// Configurar el puerto
const PORT = process.env.PORT || 3000;

// Iniciar el servidor local
app.listen(PORT, '127.0.0.1', () => {
    console.log('====================================');
    console.log('TaskManager API iniciada correctamente');
    console.log(`Servidor: http://127.0.0.1:${PORT}`);
    console.log('====================================');
});
