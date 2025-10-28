const express = require('express');
const swaggerJSDoc = require('swagger-jsdoc');

// Configuración base de Swagger
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Fitness API',
      version: '1.0.0',
      description: 'API para gestión de entrenamientos y reservas'
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desarrollo'
      }
    ]
  },
  apis: [
    './src/routes/*.js',
    './src/controllers/*.js'
  ]
};

// Generar especificación de Swagger
const swaggerSpec = swaggerJSDoc(swaggerOptions);

console.log('🔍 ENDPOINTS DISPONIBLES EN SWAGGER:');
console.log('=====================================');

Object.keys(swaggerSpec.paths).forEach(path => {
  console.log(`\n📍 ${path}:`);
  const pathObj = swaggerSpec.paths[path];
  
  Object.keys(pathObj).forEach(method => {
    const methodObj = pathObj[method];
    const security = methodObj.security ? '🔒' : '🔓';
    const summary = methodObj.summary || 'Sin descripción';
    console.log(`  ${security} ${method.toUpperCase()} - ${summary}`);
  });
});

console.log(`\n📊 TOTAL DE ENDPOINTS: ${Object.keys(swaggerSpec.paths).length}`);
console.log(`📊 TOTAL DE MÉTODOS: ${Object.values(swaggerSpec.paths).reduce((total, path) => total + Object.keys(path).length, 0)}`);
