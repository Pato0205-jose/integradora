const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Importar configuración de Swagger con filtrado por rol
const { setupSwagger } = require('./middleware/swaggerSetup');

// Importar manejo de errores
const { 
  globalErrorHandler, 
  notFoundHandler, 
  jsonSyntaxErrorHandler 
} = require('./middleware/errorHandler');

// Importar rutas
const authRoutes = require('./routes/auth');
const clasesDeporteRoutes = require('./routes/clasesDeporte');
const entrenamientosRoutes = require('./routes/entrenamientos');
const sesionesRoutes = require('./routes/sesiones');
const reservasRoutes = require('./routes/reservas');
const clientesRoutes = require('./routes/clientes');
const entrenadoresRoutes = require('./routes/entrenadores');
const deportesRoutes = require('./routes/deportes');
const resenasRoutes = require('./routes/resenas');
const notificacionesRoutes = require('./routes/notificaciones');
const feedbacksRoutes = require('./routes/feedbacks');
const pagosRoutes = require('./routes/pagos');

// Importar modelos para sincronizar la base de datos
const sequelize = require('./config/database');
require('./models');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware de seguridad
app.use(helmet());

// Configuración de CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP por ventana de tiempo
  message: {
    success: false,
    message: 'Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde.'
  }
});
app.use('/api/', limiter);

// Rate limiting más estricto para autenticación
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // máximo 5 intentos de login por IP por ventana de tiempo
  message: {
    success: false,
    message: 'Demasiados intentos de login, intenta de nuevo más tarde.'
  }
});
app.use('/api/auth/login', authLimiter);

// Middleware para parsear JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware de logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/clases-deporte', clasesDeporteRoutes);
app.use('/api/entrenamientos', entrenamientosRoutes);
app.use('/api/sesiones', sesionesRoutes);
app.use('/api/reservas', reservasRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/entrenadores', entrenadoresRoutes);
app.use('/api/deportes', deportesRoutes);
app.use('/api/resenas', resenasRoutes);
app.use('/api/notificaciones', notificacionesRoutes);
app.use('/api/feedbacks', feedbacksRoutes);
app.use('/api/pagos', pagosRoutes);

// Ruta de salud
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Bienvenido a la Fitness API',
    documentation: '/api-docs',
    health: '/api/health'
  });
});

// Configurar Swagger con filtrado por rol
setupSwagger(app);

// Middleware de manejo de errores JSON
app.use(jsonSyntaxErrorHandler);

// Middleware para rutas no encontradas
app.use('*', notFoundHandler);

// Middleware global de manejo de errores
app.use(globalErrorHandler);

// Función para inicializar la aplicación
const initializeApp = async () => {
  try {
    // Sincronizar la base de datos
    await sequelize.authenticate();
    console.log('Conexión a la base de datos establecida correctamente.');
    
    // Sincronizar modelos (crear tablas si no existen)
    await sequelize.sync({ force: false });
    console.log('Modelos sincronizados correctamente.');
    
    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
      console.log(`📚 Documentación Swagger disponible en: http://localhost:${PORT}/api-docs`);
      console.log(`🏥 Health check disponible en: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Error al inicializar la aplicación:', error);
    process.exit(1);
  }
};

// Manejar cierre graceful del servidor
process.on('SIGTERM', async () => {
  console.log('SIGTERM recibido, cerrando servidor...');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT recibido, cerrando servidor...');
  await sequelize.close();
  process.exit(0);
});

// Inicializar la aplicación
initializeApp();

module.exports = app;
