const jwt = require('jsonwebtoken');

// Función para probar el endpoint de reservas
async function probarReservas() {
  try {
    console.log('🧪 Probando endpoint de reservas...\n');

    // Generar token para el cliente
    const token = jwt.sign(
      { userId: 1, role: 'cliente' },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    console.log('🎫 Token generado para cliente (ID: 1)');
    console.log('🔗 Token:', token.substring(0, 50) + '...');

    // Simular una petición POST a /api/reservas
    const reservaData = {
      id_sesion: 1  // ID de sesión para la reserva
    };

    console.log('\n📋 Datos de la reserva:');
    console.log('🎯 ID Sesión:', reservaData.id_sesion);

    console.log('\n✅ Datos preparados para la prueba');
    console.log('🔗 Puedes usar estos datos en Swagger:');
    console.log('   - Endpoint: POST /api/reservas');
    console.log('   - Headers: Authorization: Bearer ' + token.substring(0, 20) + '...');
    console.log('   - Body:', JSON.stringify(reservaData, null, 2));

    console.log('\n📚 Swagger: http://localhost:3000/api-docs');
    console.log('🔐 Usa el token completo en el botón "Authorize" de Swagger');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  probarReservas()
    .then(() => {
      console.log('\n✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { probarReservas };

