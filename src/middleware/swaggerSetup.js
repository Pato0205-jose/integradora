const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const { getSwaggerFilteredSpec } = require('./swaggerAuth');

// Configuración base de Swagger
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Fitness API',
      version: '1.0.0',
      description: 'API para gestión de entrenamientos y reservas',
      contact: {
        name: 'Equipo de Desarrollo',
        email: 'dev@fitnessapi.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desarrollo'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingresa tu token JWT para acceder a los endpoints protegidos'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Error message'
            }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            page: {
              type: 'integer',
              example: 1
            },
            limit: {
              type: 'integer',
              example: 10
            },
            total: {
              type: 'integer',
              example: 100
            },
            totalPages: {
              type: 'integer',
              example: 10
            }
          }
        },
        User: {
          type: 'object',
          properties: {
            id_usuario: {
              type: 'integer',
              example: 1
            },
            nombre: {
              type: 'string',
              example: 'Juan'
            },
            apellido: {
              type: 'string',
              example: 'Pérez'
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'juan@example.com'
            },
            rol: {
              type: 'string',
              enum: ['CLIENTE', 'ENTRENADOR'],
              example: 'CLIENTE'
            }
          }
        }
      }
    }
  },
  apis: [
    './src/routes/*.js',
    './src/controllers/*.js'
  ]
};

// Generar especificación de Swagger
const swaggerSpec = swaggerJSDoc(swaggerOptions);

// Middleware para configurar Swagger con filtrado por rol
const setupSwagger = (app) => {
  // Middleware para extraer el rol del token
  app.use('/api-docs', (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    let userRole = null;

    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        userRole = decoded.role ? decoded.role.toLowerCase() : null;
      } catch (error) {
        console.warn('Token inválido para Swagger:', error.message);
      }
    }

    req.userRole = userRole;
    next();
  });

  // Configurar Swagger UI con filtrado dinámico
  app.use('/api-docs', swaggerUi.serve, (req, res, next) => {
    const userRole = req.userRole;
    
    // Obtener especificación filtrada según el rol
    const filteredSpec = getSwaggerFilteredSpec(swaggerSpec, userRole);
    
    // Configurar opciones de Swagger UI
    const swaggerUiOptions = {
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        tryItOutEnabled: true
      },
      customCss: `
        .swagger-ui .topbar { display: none; }
        .swagger-ui .info .title { color: #3b82f6; }
        .swagger-ui .scheme-container { 
          background: #f8fafc; 
          padding: 10px; 
          border-radius: 5px; 
          margin: 10px 0; 
        }
        .role-info { 
          background: #dbeafe; 
          padding: 10px; 
          border-radius: 5px; 
          margin: 10px 0; 
          border-left: 4px solid #3b82f6;
        }
      `,
      customSiteTitle: 'Fitness API - Documentación'
    };

    // Servir Swagger UI con la especificación filtrada
    swaggerUi.setup(filteredSpec, swaggerUiOptions)(req, res, next);
  });

  // Endpoint para obtener la especificación JSON filtrada
  app.get('/api-docs.json', (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    let userRole = null;

    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        userRole = decoded.role ? decoded.role.toLowerCase() : null;
      } catch (error) {
        console.warn('Token inválido para Swagger JSON:', error.message);
      }
    }

    const filteredSpec = getSwaggerFilteredSpec(swaggerSpec, userRole);
    res.json(filteredSpec);
  });
};

module.exports = { setupSwagger };

