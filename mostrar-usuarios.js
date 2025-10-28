const { Usuario, Cliente, Entrenador } = require('./src/models');

async function mostrarUsuarios() {
  try {
    console.log('👥 USUARIOS DISPONIBLES PARA PRUEBAS\n');

    const usuarios = await Usuario.findAll({
      include: [
        { model: Cliente, required: false },
        { model: Entrenador, required: false }
      ],
      attributes: ['id_usuario', 'nombre', 'apellido', 'email', 'rol', 'creado_en']
    });

    usuarios.forEach((usuario, index) => {
      console.log(`${index + 1}. 👤 ${usuario.nombre} ${usuario.apellido}`);
      console.log(`   📧 Email: ${usuario.email}`);
      console.log(`   🔑 Contraseña: password123`);
      console.log(`   👤 Rol: ${usuario.rol}`);
      
      if (usuario.Cliente) {
        console.log(`   🏠 Cliente ID: ${usuario.Cliente.id_cliente}`);
      }
      if (usuario.Entrenador) {
        console.log(`   🏃 Entrenador ID: ${usuario.Entrenador.id_entrenador}`);
        console.log(`   🎯 Especialidad: ${usuario.Entrenador.especialidad}`);
        console.log(`   📊 Experiencia: ${usuario.Entrenador.experiencia} años`);
      }
      console.log('');
    });

    console.log('🔗 ENDPOINTS DISPONIBLES:');
    console.log('📚 Swagger: http://localhost:3000/api-docs');
    console.log('🏥 Health: http://localhost:3000/api/health');
    console.log('');

    console.log('🔐 ENDPOINTS POR ROL:');
    console.log('👤 CLIENTE puede acceder a:');
    console.log('   - GET /api/deportes');
    console.log('   - GET /api/entrenadores');
    console.log('   - POST /api/reservas');
    console.log('   - GET /api/reservas');
    console.log('   - POST /api/resenas');
    console.log('   - POST /api/feedbacks');
    console.log('   - POST /api/pagos');
    console.log('');

    console.log('🏃 ENTRENADOR puede acceder a:');
    console.log('   - Todos los endpoints de CLIENTE');
    console.log('   - POST /api/deportes');
    console.log('   - POST /api/entrenadores');
    console.log('   - POST /api/clientes');
    console.log('   - POST /api/clases-deporte');
    console.log('   - POST /api/entrenamientos');
    console.log('   - POST /api/sesiones');
    console.log('   - PUT /api/reservas/:id/estado');
    console.log('   - POST /api/notificaciones');
    console.log('   - PUT /api/pagos/:id/procesar');
    console.log('');

  } catch (error) {
    console.error('❌ Error al obtener usuarios:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  mostrarUsuarios()
    .then(() => {
      console.log('✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { mostrarUsuarios };

