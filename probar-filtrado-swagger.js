const jwt = require('jsonwebtoken');
const { getEndpointsByRole, isEndpointAllowed } = require('./src/middleware/swaggerAuth');

async function probarFiltradoSwagger() {
  try {
    console.log('🔐 PROBANDO SISTEMA DE FILTRADO DE ENDPOINTS POR ROL\n');

    // Simular tokens para diferentes roles
    const clienteToken = jwt.sign(
      { userId: 1, role: 'cliente' },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    const entrenadorToken = jwt.sign(
      { userId: 2, role: 'entrenador' },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    console.log('🎫 TOKENS GENERADOS:');
    console.log('👤 Cliente:', clienteToken.substring(0, 50) + '...');
    console.log('🏃 Entrenador:', entrenadorToken.substring(0, 50) + '...');

    console.log('\n📋 ENDPOINTS DISPONIBLES POR ROL:');

    // Mostrar endpoints para cliente
    console.log('\n👤 CLIENTE:');
    const endpointsCliente = getEndpointsByRole('cliente');
    endpointsCliente.forEach((endpoint, index) => {
      console.log(`   ${index + 1}. ${endpoint}`);
    });

    // Mostrar endpoints para entrenador
    console.log('\n🏃 ENTRENADOR:');
    const endpointsEntrenador = getEndpointsByRole('entrenador');
    endpointsEntrenador.forEach((endpoint, index) => {
      console.log(`   ${index + 1}. ${endpoint}`);
    });

    console.log('\n🧪 PRUEBAS DE FILTRADO:');

    // Probar algunos endpoints específicos
    const testEndpoints = [
      { method: 'GET', path: '/api/deportes', description: 'Ver deportes' },
      { method: 'POST', path: '/api/reservas', description: 'Crear reserva' },
      { method: 'POST', path: '/api/entrenadores', description: 'Crear entrenador' },
      { method: 'POST', path: '/api/sesiones', description: 'Crear sesión' },
      { method: 'PUT', path: '/api/reservas/1/estado', description: 'Cambiar estado de reserva' }
    ];

    testEndpoints.forEach(test => {
      const clientePermitido = isEndpointAllowed(test.method, test.path, 'cliente');
      const entrenadorPermitido = isEndpointAllowed(test.method, test.path, 'entrenador');
      
      console.log(`\n${test.method} ${test.path} - ${test.description}:`);
      console.log(`   👤 Cliente: ${clientePermitido ? '✅ PERMITIDO' : '❌ DENEGADO'}`);
      console.log(`   🏃 Entrenador: ${entrenadorPermitido ? '✅ PERMITIDO' : '❌ DENEGADO'}`);
    });

    console.log('\n🔗 INSTRUCCIONES PARA PROBAR:');
    console.log('1. Ve a http://localhost:3000/api-docs');
    console.log('2. Haz clic en "Authorize" (🔒)');
    console.log('3. Ingresa uno de estos tokens:');
    console.log(`   👤 Cliente: ${clienteToken}`);
    console.log(`   🏃 Entrenador: ${entrenadorToken}`);
    console.log('4. Observa cómo cambian los endpoints disponibles según el rol');

    console.log('\n📊 RESUMEN:');
    console.log(`👤 Cliente: ${endpointsCliente.length} endpoints disponibles`);
    console.log(`🏃 Entrenador: ${endpointsEntrenador.length} endpoints disponibles`);
    console.log(`🔓 Sin autenticación: Solo endpoints públicos`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  probarFiltradoSwagger()
    .then(() => {
      console.log('\n✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { probarFiltradoSwagger };

