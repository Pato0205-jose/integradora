const { Usuario, Cliente, Entrenador } = require('./src/models');

async function mostrarPerfilesYEndpoints() {
  try {
    console.log('👥 PERFILES DE USUARIO Y ENDPOINTS DISPONIBLES\n');

    // Obtener todos los usuarios
    const usuarios = await Usuario.findAll({
      include: [
        { model: Cliente, required: false },
        { model: Entrenador, required: false }
      ]
    });

    // Agrupar por rol
    const clientes = usuarios.filter(u => u.rol === 'CLIENTE');
    const entrenadores = usuarios.filter(u => u.rol === 'ENTRENADOR');

    console.log('='.repeat(80));
    console.log('👤 PERFIL: CLIENTE');
    console.log('='.repeat(80));
    
    clientes.forEach((cliente, index) => {
      console.log(`\n${index + 1}. ${cliente.nombre} ${cliente.apellido}`);
      console.log(`   📧 Email: ${cliente.email}`);
      console.log(`   🔑 Contraseña: password123`);
      console.log(`   🆔 ID Usuario: ${cliente.id_usuario}`);
      if (cliente.Cliente) {
        console.log(`   🆔 ID Cliente: ${cliente.Cliente.id_cliente}`);
        console.log(`   📞 Teléfono: ${cliente.Cliente.telefono || 'No especificado'}`);
        console.log(`   🏠 Dirección: ${cliente.Cliente.direccion || 'No especificada'}`);
      }
    });

    console.log('\n🔗 ENDPOINTS DISPONIBLES PARA CLIENTES:');
    console.log('\n📚 AUTENTICACIÓN:');
    console.log('   POST /api/auth/login - Iniciar sesión');
    console.log('   POST /api/auth/register - Registrarse');
    console.log('   GET /api/auth/profile - Ver perfil');
    console.log('   PUT /api/auth/profile - Actualizar perfil');
    console.log('   PUT /api/auth/change-password - Cambiar contraseña');

    console.log('\n👀 CONSULTAS PÚBLICAS:');
    console.log('   GET /api/deportes - Ver todos los deportes');
    console.log('   GET /api/deportes/:id - Ver deporte específico');
    console.log('   GET /api/entrenadores - Ver todos los entrenadores');
    console.log('   GET /api/entrenadores/:id - Ver entrenador específico');

    console.log('\n📝 RESERVAS:');
    console.log('   POST /api/reservas - Crear nueva reserva');
    console.log('   GET /api/reservas - Ver mis reservas');
    console.log('   GET /api/reservas/:id - Ver reserva específica');

    console.log('\n🎯 SESIONES:');
    console.log('   GET /api/sesiones - Ver sesiones disponibles');

    console.log('\n💰 PAGOS:');
    console.log('   POST /api/pagos - Crear pago');
    console.log('   GET /api/pagos - Ver mis pagos');
    console.log('   GET /api/pagos/:id - Ver pago específico');

    console.log('\n⭐ RESEÑAS:');
    console.log('   POST /api/resenas - Crear reseña');
    console.log('   GET /api/resenas - Ver reseñas');
    console.log('   GET /api/resenas/:id - Ver reseña específica');
    console.log('   PUT /api/resenas/:id - Actualizar mi reseña');
    console.log('   DELETE /api/resenas/:id - Eliminar mi reseña');

    console.log('\n💬 COMENTARIOS:');
    console.log('   POST /api/resenas/:id/comentarios - Comentar en reseña');

    console.log('\n📝 FEEDBACK:');
    console.log('   POST /api/feedbacks - Enviar feedback');
    console.log('   GET /api/feedbacks - Ver mis feedbacks');
    console.log('   GET /api/feedbacks/:id - Ver feedback específico');
    console.log('   PUT /api/feedbacks/:id - Actualizar mi feedback');
    console.log('   DELETE /api/feedbacks/:id - Eliminar mi feedback');

    console.log('\n🔔 NOTIFICACIONES:');
    console.log('   GET /api/notificaciones - Ver mis notificaciones');
    console.log('   GET /api/notificaciones/:id - Ver notificación específica');
    console.log('   PUT /api/notificaciones/:id/leer - Marcar como leída');
    console.log('   PUT /api/notificaciones/usuario/:id/leer-todas - Marcar todas como leídas');
    console.log('   GET /api/notificaciones/usuario/:id/no-leidas - Ver no leídas');

    console.log('\n' + '='.repeat(80));
    console.log('🏃 PERFIL: ENTRENADOR');
    console.log('='.repeat(80));

    entrenadores.forEach((entrenador, index) => {
      console.log(`\n${index + 1}. ${entrenador.nombre} ${entrenador.apellido}`);
      console.log(`   📧 Email: ${entrenador.email}`);
      console.log(`   🔑 Contraseña: password123`);
      console.log(`   🆔 ID Usuario: ${entrenador.id_usuario}`);
      if (entrenador.Entrenador) {
        console.log(`   🆔 ID Entrenador: ${entrenador.Entrenador.id_entrenador}`);
        console.log(`   🎯 Especialidad: ${entrenador.Entrenador.especialidad || 'No especificada'}`);
        console.log(`   📊 Experiencia: ${entrenador.Entrenador.experiencia || 0} años`);
        console.log(`   📝 Descripción: ${entrenador.Entrenador.descripcion || 'No especificada'}`);
      }
    });

    console.log('\n🔗 ENDPOINTS DISPONIBLES PARA ENTRENADORES:');
    console.log('\n📚 AUTENTICACIÓN (igual que clientes):');
    console.log('   POST /api/auth/login - Iniciar sesión');
    console.log('   POST /api/auth/register - Registrarse');
    console.log('   GET /api/auth/profile - Ver perfil');
    console.log('   PUT /api/auth/profile - Actualizar perfil');
    console.log('   PUT /api/auth/change-password - Cambiar contraseña');

    console.log('\n👀 CONSULTAS PÚBLICAS (igual que clientes):');
    console.log('   GET /api/deportes - Ver todos los deportes');
    console.log('   GET /api/deportes/:id - Ver deporte específico');
    console.log('   GET /api/entrenadores - Ver todos los entrenadores');
    console.log('   GET /api/entrenadores/:id - Ver entrenador específico');

    console.log('\n🏃 GESTIÓN DE ENTRENADORES:');
    console.log('   POST /api/entrenadores - Crear nuevo entrenador');
    console.log('   PUT /api/entrenadores/:id - Actualizar entrenador');
    console.log('   DELETE /api/entrenadores/:id - Eliminar entrenador');
    console.log('   GET /api/entrenadores/:id/stats - Estadísticas del entrenador');

    console.log('\n👥 GESTIÓN DE CLIENTES:');
    console.log('   POST /api/clientes - Crear nuevo cliente');
    console.log('   GET /api/clientes - Ver todos los clientes');
    console.log('   GET /api/clientes/:id - Ver cliente específico');
    console.log('   PUT /api/clientes/:id - Actualizar cliente');
    console.log('   DELETE /api/clientes/:id - Eliminar cliente');
    console.log('   GET /api/clientes/:id/stats - Estadísticas del cliente');

    console.log('\n⚽ GESTIÓN DE DEPORTES:');
    console.log('   POST /api/deportes - Crear nuevo deporte');
    console.log('   PUT /api/deportes/:id - Actualizar deporte');
    console.log('   DELETE /api/deportes/:id - Eliminar deporte');
    console.log('   GET /api/deportes/:id/stats - Estadísticas del deporte');
    console.log('   POST /api/deportes/asignar - Asignar deporte a entrenador');

    console.log('\n📚 GESTIÓN DE CATÁLOGOS:');
    console.log('   POST /api/entrenamientos - Crear catálogo de entrenamiento');
    console.log('   GET /api/entrenamientos - Ver catálogos');
    console.log('   PUT /api/entrenamientos/:id - Actualizar catálogo');
    console.log('   DELETE /api/entrenamientos/:id - Eliminar catálogo');

    console.log('\n🏃 GESTIÓN DE ACTIVIDADES:');
    console.log('   POST /api/catalogo-actividades - Crear actividad');
    console.log('   GET /api/catalogo-actividades - Ver actividades');
    console.log('   PUT /api/catalogo-actividades/:id - Actualizar actividad');
    console.log('   DELETE /api/catalogo-actividades/:id - Eliminar actividad');

    console.log('\n⏰ GESTIÓN DE HORARIOS:');
    console.log('   POST /api/horarios - Crear horario');
    console.log('   GET /api/horarios - Ver horarios');
    console.log('   PUT /api/horarios/:id - Actualizar horario');
    console.log('   DELETE /api/horarios/:id - Eliminar horario');

    console.log('\n📅 GESTIÓN DE DISPONIBILIDAD:');
    console.log('   POST /api/calendario-disponibilidad - Crear disponibilidad');
    console.log('   GET /api/calendario-disponibilidad - Ver disponibilidad');
    console.log('   PUT /api/calendario-disponibilidad/:id - Actualizar disponibilidad');
    console.log('   DELETE /api/calendario-disponibilidad/:id - Eliminar disponibilidad');

    console.log('\n🎯 GESTIÓN DE SESIONES:');
    console.log('   POST /api/sesiones - Crear sesión');
    console.log('   GET /api/sesiones - Ver sesiones');
    console.log('   PUT /api/sesiones/:id - Actualizar sesión');
    console.log('   DELETE /api/sesiones/:id - Eliminar sesión');

    console.log('\n📝 GESTIÓN DE RESERVAS:');
    console.log('   GET /api/reservas - Ver todas las reservas');
    console.log('   GET /api/reservas/:id - Ver reserva específica');
    console.log('   PUT /api/reservas/:id/estado - Cambiar estado de reserva');

    console.log('\n💰 GESTIÓN DE PAGOS:');
    console.log('   GET /api/pagos - Ver todos los pagos');
    console.log('   GET /api/pagos/:id - Ver pago específico');
    console.log('   PUT /api/pagos/:id - Actualizar pago');
    console.log('   PUT /api/pagos/:id/procesar - Procesar pago');
    console.log('   DELETE /api/pagos/:id - Eliminar pago');
    console.log('   GET /api/pagos/stats - Estadísticas de pagos');

    console.log('\n⭐ GESTIÓN DE RESEÑAS:');
    console.log('   GET /api/resenas - Ver todas las reseñas');
    console.log('   GET /api/resenas/:id - Ver reseña específica');
    console.log('   GET /api/resenas/stats - Estadísticas de reseñas');

    console.log('\n🔔 GESTIÓN DE NOTIFICACIONES:');
    console.log('   POST /api/notificaciones - Crear notificación');
    console.log('   GET /api/notificaciones - Ver todas las notificaciones');
    console.log('   GET /api/notificaciones/:id - Ver notificación específica');
    console.log('   PUT /api/notificaciones/:id - Actualizar notificación');
    console.log('   DELETE /api/notificaciones/:id - Eliminar notificación');
    console.log('   GET /api/notificaciones/stats - Estadísticas de notificaciones');

    console.log('\n📝 GESTIÓN DE FEEDBACK:');
    console.log('   GET /api/feedbacks - Ver todos los feedbacks');
    console.log('   GET /api/feedbacks/:id - Ver feedback específico');
    console.log('   GET /api/feedbacks/stats - Estadísticas de feedback');
    console.log('   GET /api/feedbacks/tipo/:tipo - Ver feedbacks por tipo');

    console.log('\n📊 ENDPOINTS DE ESTADÍSTICAS:');
    console.log('   GET /api/entrenadores/:id/stats - Estadísticas del entrenador');
    console.log('   GET /api/clientes/:id/stats - Estadísticas del cliente');
    console.log('   GET /api/deportes/:id/stats - Estadísticas del deporte');
    console.log('   GET /api/pagos/stats - Estadísticas de pagos');
    console.log('   GET /api/resenas/stats - Estadísticas de reseñas');
    console.log('   GET /api/notificaciones/stats - Estadísticas de notificaciones');
    console.log('   GET /api/feedbacks/stats - Estadísticas de feedback');

    console.log('\n' + '='.repeat(80));
    console.log('🔐 RESUMEN DE PERMISOS');
    console.log('='.repeat(80));
    console.log('\n👤 CLIENTE puede:');
    console.log('   ✅ Ver información pública (deportes, entrenadores)');
    console.log('   ✅ Gestionar sus propias reservas');
    console.log('   ✅ Crear pagos para sus reservas');
    console.log('   ✅ Crear reseñas para sus reservas confirmadas');
    console.log('   ✅ Comentar en reseñas');
    console.log('   ✅ Enviar feedback');
    console.log('   ✅ Ver sus notificaciones');

    console.log('\n🏃 ENTRENADOR puede:');
    console.log('   ✅ Todo lo que puede hacer un CLIENTE');
    console.log('   ✅ Gestionar entrenadores, clientes y deportes');
    console.log('   ✅ Crear y gestionar sesiones y horarios');
    console.log('   ✅ Cambiar estados de reservas');
    console.log('   ✅ Procesar pagos');
    console.log('   ✅ Crear notificaciones');
    console.log('   ✅ Ver estadísticas completas');

    console.log('\n📚 Swagger: http://localhost:3000/api-docs');
    console.log('🏥 Health Check: http://localhost:3000/api/health');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  mostrarPerfilesYEndpoints()
    .then(() => {
      console.log('\n✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { mostrarPerfilesYEndpoints };

