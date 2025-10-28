const { 
  Usuario, 
  Cliente, 
  Entrenador, 
  Deporte, 
  Entrenador_Deporte,
  CatalogoEntrenamiento,
  CatalogoActividades,
  Horario,
  CalendarioDisponibilidad,
  Sesion,
  Reserva,
  Pago,
  Reseña,
  Comentario,
  RetroalimentacionApp,
  Notificacion
} = require('./src/models');

async function mostrarDatosPrueba() {
  try {
    console.log('📊 MOSTRANDO DATOS DE PRUEBA DISPONIBLES\n');

    // Mostrar usuarios
    const usuarios = await Usuario.findAll({
      include: [
        { model: Cliente, required: false },
        { model: Entrenador, required: false }
      ]
    });
    console.log('👥 USUARIOS (' + usuarios.length + '):');
    usuarios.forEach((u, i) => {
      console.log(`   ${i+1}. ${u.nombre} ${u.apellido} (${u.email}) - ${u.rol}`);
    });

    // Mostrar deportes
    const deportes = await Deporte.findAll();
    console.log('\n⚽ DEPORTES (' + deportes.length + '):');
    deportes.forEach((d, i) => {
      console.log(`   ${i+1}. ${d.nombre} - ${d.nivel}`);
    });

    // Mostrar sesiones
    const sesiones = await Sesion.findAll({
      include: [
        { model: Horario, include: [{ model: Entrenador, include: [{ model: Usuario }] }] }
      ]
    });
    console.log('\n🎯 SESIONES (' + sesiones.length + '):');
    sesiones.forEach((s, i) => {
      console.log(`   ${i+1}. ID: ${s.id_sesion} - Fecha: ${s.fecha} - Cupos: ${s.cupos_disponibles}`);
      console.log(`       Entrenador: ${s.Horario.Entrenador.Usuario.nombre} ${s.Horario.Entrenador.Usuario.apellido}`);
    });

    // Mostrar reservas
    const reservas = await Reserva.findAll({
      include: [
        { model: Cliente, include: [{ model: Usuario }] },
        { model: Sesion }
      ]
    });
    console.log('\n📝 RESERVAS (' + reservas.length + '):');
    reservas.forEach((r, i) => {
      console.log(`   ${i+1}. ID: ${r.id_reserva} - Estado: ${r.estado} - Cliente: ${r.Cliente.Usuario.nombre}`);
    });

    // Mostrar pagos
    const pagos = await Pago.findAll();
    console.log('\n💰 PAGOS (' + pagos.length + '):');
    pagos.forEach((p, i) => {
      console.log(`   ${i+1}. ID: ${p.id_pago} - Monto: $${p.monto} - Estado: ${p.estado}`);
    });

    // Mostrar reseñas
    const resenas = await Reseña.findAll();
    console.log('\n⭐ RESEÑAS (' + resenas.length + '):');
    resenas.forEach((r, i) => {
      console.log(`   ${i+1}. ID: ${r.id_reseña} - Calificación: ${r.calificacion}/5 - Comentario: ${r.comentario.substring(0, 50)}...`);
    });

    // Mostrar notificaciones
    const notificaciones = await Notificacion.findAll();
    console.log('\n🔔 NOTIFICACIONES (' + notificaciones.length + '):');
    notificaciones.forEach((n, i) => {
      console.log(`   ${i+1}. ID: ${n.id_notificacion} - Tipo: ${n.tipo} - Leída: ${n.leido ? 'Sí' : 'No'}`);
    });

    // Mostrar feedbacks
    const feedbacks = await RetroalimentacionApp.findAll();
    console.log('\n📝 FEEDBACKS (' + feedbacks.length + '):');
    feedbacks.forEach((f, i) => {
      console.log(`   ${i+1}. ID: ${f.id_feedback} - Tipo: ${f.tipo} - Mensaje: ${f.mensaje.substring(0, 50)}...`);
    });

    console.log('\n🔗 CREDENCIALES PARA PRUEBAS:');
    console.log('👤 Cliente 1: juan@example.com / password123');
    console.log('👤 Cliente 2: maria@cliente.com / password123');
    console.log('🏃 Entrenador 1: carlos@entrenador.com / password123');
    console.log('🏃 Entrenador 2: ana@entrenador.com / password123');

    console.log('\n🧪 ENDPOINTS PARA PROBAR:');
    console.log('📝 POST /api/reservas - Usar sesión ID: 1 o 2');
    console.log('🎯 POST /api/sesiones - Usar horario ID: 1 o 2');
    console.log('💰 POST /api/pagos - Usar reserva ID: 1 o 2');
    console.log('⭐ POST /api/resenas - Usar reserva ID: 1 o 2');
    console.log('📝 POST /api/feedbacks - Usar usuario ID: 1, 2, 3 o 4');
    console.log('🔔 POST /api/notificaciones - Usar usuario ID: 1, 2, 3 o 4');

    console.log('\n📚 Swagger: http://localhost:3000/api-docs');

  } catch (error) {
    console.error('❌ Error al mostrar datos:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  mostrarDatosPrueba()
    .then(() => {
      console.log('\n✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { mostrarDatosPrueba };

