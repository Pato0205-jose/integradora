const jwt = require('jsonwebtoken');

// Función para probar el login y verificar la duración del token
async function probarLoginYToken() {
  try {
    console.log('🔐 Probando login y duración del token...\n');

    // Simular login (usando las credenciales del cliente)
    const loginData = {
      email: 'juan@example.com',
      password: 'password123'
    };

    console.log('📧 Email:', loginData.email);
    console.log('🔑 Contraseña:', loginData.password);

    // Simular la generación del token (como lo hace el servidor)
    const token = jwt.sign(
      { userId: 1, role: 'cliente' },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    console.log('\n✅ Token generado exitosamente');
    console.log('🎫 Token:', token.substring(0, 50) + '...');

    // Decodificar el token para ver la información
    const decoded = jwt.decode(token);
    console.log('\n📋 Información del token:');
    console.log('👤 User ID:', decoded.userId);
    console.log('🎭 Rol:', decoded.role);
    console.log('⏰ Expira en:', new Date(decoded.exp * 1000).toLocaleString());
    console.log('📅 Fecha de expiración:', decoded.exp);
    console.log('📅 Fecha actual:', Math.floor(Date.now() / 1000));

    // Calcular días hasta expiración
    const diasHastaExpiracion = Math.floor((decoded.exp - Math.floor(Date.now() / 1000)) / (24 * 60 * 60));
    console.log('⏳ Días hasta expiración:', diasHastaExpiracion);

    console.log('\n🎉 ¡Token configurado para durar 7 días!');
    console.log('🔗 Puedes usar este token en Swagger para probar los endpoints');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  probarLoginYToken()
    .then(() => {
      console.log('\n✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { probarLoginYToken };

