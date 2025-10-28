const bcrypt = require('bcryptjs');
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

async function crearDatosPrueba() {
  try {
    console.log('🚀 Creando datos de prueba para todas las tablas...\n');

    // 1. Crear usuarios adicionales
    console.log('👥 Creando usuarios adicionales...');
    const usuarios = await Promise.all([
      Usuario.create({
        nombre: 'María',
        apellido: 'González',
        email: 'maria@cliente.com',
        contrasena: await bcrypt.hash('password123', 12),
        rol: 'CLIENTE'
      }),
      Usuario.create({
        nombre: 'Ana',
        apellido: 'Martínez',
        email: 'ana@entrenador.com',
        contrasena: await bcrypt.hash('password123', 12),
        rol: 'ENTRENADOR'
      })
    ]);
    console.log('✅ Usuarios creados:', usuarios.length);

    // 2. Crear clientes adicionales
    console.log('🏠 Creando clientes adicionales...');
    const clientes = await Promise.all([
      Cliente.create({
        id_usuario: usuarios[0].id_usuario,
        telefono: '+1234567890',
        direccion: 'Calle 456, Ciudad'
      }),
      Cliente.create({
        id_usuario: 1, // Usuario Juan existente
        telefono: '+0987654321',
        direccion: 'Avenida 789, Ciudad'
      })
    ]);
    console.log('✅ Clientes creados:', clientes.length);

    // 3. Crear entrenadores adicionales
    console.log('🏃 Creando entrenadores adicionales...');
    const entrenadores = await Promise.all([
      Entrenador.create({
        id_usuario: usuarios[1].id_usuario,
        especialidad: 'Natación y Ciclismo',
        experiencia: 3,
        descripcion: 'Especialista en deportes acuáticos',
        foto_url: 'https://example.com/foto-ana.jpg'
      }),
      Entrenador.create({
        id_usuario: 2, // Usuario Carlos existente
        especialidad: 'Crossfit y Musculación',
        experiencia: 7,
        descripcion: 'Especialista en entrenamiento funcional',
        foto_url: 'https://example.com/foto-carlos.jpg'
      })
    ]);
    console.log('✅ Entrenadores creados:', entrenadores.length);

    // 4. Crear deportes adicionales
    console.log('⚽ Creando deportes adicionales...');
    const deportes = await Promise.all([
      Deporte.create({
        nombre: 'Natación',
        descripcion: 'Deporte acuático individual',
        nivel: 'PRINCIPIANTE'
      }),
      Deporte.create({
        nombre: 'Ciclismo',
        descripcion: 'Deporte de resistencia sobre bicicleta',
        nivel: 'INTERMEDIO'
      })
    ]);
    console.log('✅ Deportes creados:', deportes.length);

    // 5. Asignar deportes a entrenadores
    console.log('🔗 Asignando deportes a entrenadores...');
    await Entrenador_Deporte.bulkCreate([
      { id_entrenador: entrenadores[0].id_entrenador, id_deporte: deportes[0].id_deporte },
      { id_entrenador: entrenadores[0].id_entrenador, id_deporte: deportes[1].id_deporte },
      { id_entrenador: entrenadores[1].id_entrenador, id_deporte: 1 }, // Fútbol existente
      { id_entrenador: entrenadores[1].id_entrenador, id_deporte: deportes[1].id_deporte }
    ]);
    console.log('✅ Deportes asignados a entrenadores');

    // 6. Crear catálogo de entrenamientos
    console.log('📚 Creando catálogo de entrenamientos...');
    const catalogos = await Promise.all([
      CatalogoEntrenamiento.create({
        nombre: 'Entrenamiento Básico',
        descripcion: 'Rutina básica para principiantes',
        nivel: 'BASICO'
      }),
      CatalogoEntrenamiento.create({
        nombre: 'Entrenamiento Avanzado',
        descripcion: 'Rutina avanzada para atletas experimentados',
        nivel: 'AVANZADO'
      })
    ]);
    console.log('✅ Catálogos de entrenamiento creados:', catalogos.length);

    // 7. Crear horarios
    console.log('⏰ Creando horarios...');
    const horarios = await Promise.all([
      Horario.create({
        id_entrenador: entrenadores[0].id_entrenador,
        dia: 'LUNES',
        hora_inicio: '08:00:00',
        hora_fin: '10:00:00'
      }),
      Horario.create({
        id_entrenador: entrenadores[1].id_entrenador,
        dia: 'MARTES',
        hora_inicio: '14:00:00',
        hora_fin: '16:00:00'
      })
    ]);
    console.log('✅ Horarios creados:', horarios.length);

    // 8. Crear calendario de disponibilidad
    console.log('📅 Creando calendario de disponibilidad...');
    const disponibilidades = await Promise.all([
      CalendarioDisponibilidad.create({
        id_entrenador: entrenadores[0].id_entrenador,
        fecha: '2025-11-01',
        hora_inicio: '08:00:00',
        hora_fin: '10:00:00',
        disponible: true
      }),
      CalendarioDisponibilidad.create({
        id_entrenador: entrenadores[1].id_entrenador,
        fecha: '2025-11-02',
        hora_inicio: '14:00:00',
        hora_fin: '16:00:00',
        disponible: true
      })
    ]);
    console.log('✅ Disponibilidades creadas:', disponibilidades.length);

    // 9. Crear sesiones
    console.log('🎯 Creando sesiones...');
    const sesiones = await Promise.all([
      Sesion.create({
        id_horario: horarios[0].id_horario,
        fecha: '2025-11-01',
        cupos_disponibles: 10
      }),
      Sesion.create({
        id_horario: horarios[1].id_horario,
        fecha: '2025-11-02',
        cupos_disponibles: 8
      })
    ]);
    console.log('✅ Sesiones creadas:', sesiones.length);

    // 10. Crear reservas
    console.log('📝 Creando reservas...');
    const reservas = await Promise.all([
      Reserva.create({
        id_cliente: clientes[0].id_cliente,
        id_sesion: sesiones[0].id_sesion,
        estado: 'CONFIRMADA',
        fecha_reserva: new Date()
      }),
      Reserva.create({
        id_cliente: clientes[1].id_cliente,
        id_sesion: sesiones[1].id_sesion,
        estado: 'PENDIENTE',
        fecha_reserva: new Date()
      })
    ]);
    console.log('✅ Reservas creadas:', reservas.length);

    // 11. Crear pagos
    console.log('💰 Creando pagos...');
    const pagos = await Promise.all([
      Pago.create({
        id_reserva: reservas[0].id_reserva,
        monto: 25.00,
        metodo: 'TARJETA',
        estado: 'COMPLETADO',
        fecha_pago: new Date()
      }),
      Pago.create({
        id_reserva: reservas[1].id_reserva,
        monto: 30.00,
        metodo: 'EFECTIVO',
        estado: 'PENDIENTE'
      })
    ]);
    console.log('✅ Pagos creados:', pagos.length);

    // 12. Crear reseñas
    console.log('⭐ Creando reseñas...');
    const resenas = await Promise.all([
      Reseña.create({
        id_reserva: reservas[0].id_reserva,
        id_cliente: clientes[0].id_cliente,
        id_entrenador: entrenadores[0].id_entrenador,
        calificacion: 5,
        comentario: 'Excelente entrenamiento, muy recomendado',
        fecha_reseña: new Date()
      }),
      Reseña.create({
        id_reserva: reservas[1].id_reserva,
        id_cliente: clientes[1].id_cliente,
        id_entrenador: entrenadores[1].id_entrenador,
        calificacion: 4,
        comentario: 'Buen entrenamiento, mejoraría algunos aspectos',
        fecha_reseña: new Date()
      })
    ]);
    console.log('✅ Reseñas creadas:', resenas.length);

    // 13. Crear comentarios
    console.log('💬 Creando comentarios...');
    const comentarios = await Promise.all([
      Comentario.create({
        id_cliente: clientes[1].id_cliente,
        id_reseña: resenas[0].id_reseña,
        contenido: 'Estoy de acuerdo, muy buen entrenador',
        fecha_comentario: new Date()
      }),
      Comentario.create({
        id_cliente: clientes[0].id_cliente,
        id_reseña: resenas[1].id_reseña,
        contenido: 'También tuve una buena experiencia',
        fecha_comentario: new Date()
      })
    ]);
    console.log('✅ Comentarios creados:', comentarios.length);

    // 14. Crear catálogo de actividades
    console.log('🏃 Creando catálogo de actividades...');
    const actividades = await Promise.all([
      CatalogoActividades.create({
        id_entrenador: entrenadores[0].id_entrenador,
        id_cliente: clientes[0].id_cliente,
        id_deporte: deportes[0].id_deporte,
        id_catalogo: catalogos[0].id_catalogo,
        fecha_inicio: new Date('2025-11-01'),
        fecha_fin: new Date('2025-11-01'),
        estado: 'EN_CURSO',
        notas: 'Primera sesión de natación'
      }),
      CatalogoActividades.create({
        id_entrenador: entrenadores[1].id_entrenador,
        id_cliente: clientes[1].id_cliente,
        id_deporte: deportes[1].id_deporte,
        id_catalogo: catalogos[1].id_catalogo,
        fecha_inicio: new Date('2025-11-02'),
        fecha_fin: new Date('2025-11-02'),
        estado: 'FINALIZADO',
        notas: 'Sesión de ciclismo completada'
      })
    ]);
    console.log('✅ Actividades creadas:', actividades.length);

    // 15. Crear feedbacks
    console.log('📝 Creando feedbacks...');
    const feedbacks = await Promise.all([
      RetroalimentacionApp.create({
        id_usuario: usuarios[0].id_usuario,
        mensaje: 'La aplicación funciona muy bien, fácil de usar',
        tipo: 'SUGERENCIA',
        fecha_feedback: new Date()
      }),
      RetroalimentacionApp.create({
        id_usuario: usuarios[1].id_usuario,
        mensaje: 'Encontré un pequeño error en la pantalla de reservas',
        tipo: 'REPORTE_ERROR',
        fecha_feedback: new Date()
      })
    ]);
    console.log('✅ Feedbacks creados:', feedbacks.length);

    // 16. Crear notificaciones
    console.log('🔔 Creando notificaciones...');
    const notificaciones = await Promise.all([
      Notificacion.create({
        id_usuario: usuarios[0].id_usuario,
        mensaje: 'Tu reserva ha sido confirmada para el 1 de noviembre',
        tipo: 'RESERVA',
        leido: false,
        fecha_envio: new Date()
      }),
      Notificacion.create({
        id_usuario: usuarios[1].id_usuario,
        mensaje: 'Tienes una nueva sesión programada para mañana',
        tipo: 'GENERAL',
        leido: true,
        fecha_envio: new Date()
      })
    ]);
    console.log('✅ Notificaciones creadas:', notificaciones.length);

    console.log('\n🎉 ¡DATOS DE PRUEBA CREADOS EXITOSAMENTE!');
    console.log('\n📊 RESUMEN DE DATOS CREADOS:');
    console.log('👥 Usuarios: 4 total (2 clientes, 2 entrenadores)');
    console.log('🏠 Clientes: 2');
    console.log('🏃 Entrenadores: 2');
    console.log('⚽ Deportes: 5 total');
    console.log('📚 Catálogos entrenamiento: 2');
    console.log('⏰ Horarios: 2');
    console.log('📅 Disponibilidades: 2');
    console.log('🎯 Sesiones: 2');
    console.log('📝 Reservas: 2');
    console.log('💰 Pagos: 2');
    console.log('⭐ Reseñas: 2');
    console.log('💬 Comentarios: 2');
    console.log('🏃 Actividades: 2');
    console.log('📝 Feedbacks: 2');
    console.log('🔔 Notificaciones: 2');

    console.log('\n🔗 CREDENCIALES PARA PRUEBAS:');
    console.log('👤 Cliente 1: juan@example.com / password123');
    console.log('👤 Cliente 2: maria@cliente.com / password123');
    console.log('🏃 Entrenador 1: carlos@entrenador.com / password123');
    console.log('🏃 Entrenador 2: ana@entrenador.com / password123');

    console.log('\n📚 Swagger: http://localhost:3000/api-docs');
    console.log('✅ Ahora puedes probar todos los endpoints con datos reales!');

  } catch (error) {
    console.error('❌ Error al crear datos de prueba:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  crearDatosPrueba()
    .then(() => {
      console.log('\n✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { crearDatosPrueba };

