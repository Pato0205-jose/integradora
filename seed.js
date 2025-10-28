const sequelize = require('./src/config/database');
const {
  Usuario,
  Cliente,
  Entrenador,
  Deporte,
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
  Notificacion,
  Entrenador_Deporte
} = require('./src/models');

// Función para crear datos de ejemplo
const seedDatabase = async () => {
  try {
    console.log('🌱 Iniciando seed de la base de datos appdeporte...');

    // Crear deportes
    const deportes = await Deporte.bulkCreate([
      {
        nombre: 'Fútbol',
        descripcion: 'Deporte de equipo con balón',
        nivel: 'PRINCIPIANTE'
      },
      {
        nombre: 'Básquetbol',
        descripcion: 'Deporte de equipo con canasta',
        nivel: 'INTERMEDIO'
      },
      {
        nombre: 'Tenis',
        descripcion: 'Deporte individual con raqueta',
        nivel: 'AVANZADO'
      },
      {
        nombre: 'Natación',
        descripcion: 'Deporte acuático',
        nivel: 'PRINCIPIANTE'
      },
      {
        nombre: 'Atletismo',
        descripcion: 'Deporte de pista y campo',
        nivel: 'INTERMEDIO'
      }
    ]);

    console.log('✅ Deportes creados');

    // Crear catálogo de entrenamientos
    const catalogosEntrenamiento = await CatalogoEntrenamiento.bulkCreate([
      {
        nombre: 'Entrenamiento Básico',
        descripcion: 'Rutina básica para principiantes',
        nivel: 'BASICO'
      },
      {
        nombre: 'Entrenamiento Intermedio',
        descripcion: 'Rutina intermedia para deportistas',
        nivel: 'INTERMEDIO'
      },
      {
        nombre: 'Entrenamiento Avanzado',
        descripcion: 'Rutina avanzada para expertos',
        nivel: 'AVANZADO'
      },
      {
        nombre: 'Entrenamiento de Resistencia',
        descripcion: 'Enfoque en resistencia cardiovascular',
        nivel: 'INTERMEDIO'
      },
      {
        nombre: 'Entrenamiento de Fuerza',
        descripcion: 'Enfoque en desarrollo muscular',
        nivel: 'AVANZADO'
      }
    ]);

    console.log('✅ Catálogos de entrenamiento creados');

    // Crear usuarios de ejemplo
    const usuarios = await Usuario.bulkCreate([
      {
        nombre: 'Juan',
        apellido: 'Pérez',
        email: 'juan@example.com',
        contrasena: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8K8K8K8K', // password123
        rol: 'CLIENTE',
        creado_en: new Date()
      },
      {
        nombre: 'María',
        apellido: 'García',
        email: 'maria@example.com',
        contrasena: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8K8K8K8K', // password123
        rol: 'CLIENTE',
        creado_en: new Date()
      },
      {
        nombre: 'Carlos',
        apellido: 'López',
        email: 'carlos@example.com',
        contrasena: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8K8K8K8K', // password123
        rol: 'ENTRENADOR',
        creado_en: new Date()
      },
      {
        nombre: 'Ana',
        apellido: 'Martínez',
        email: 'ana@example.com',
        contrasena: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8K8K8K8K', // password123
        rol: 'ENTRENADOR',
        creado_en: new Date()
      }
    ]);

    console.log('✅ Usuarios creados');

    // Crear clientes
    const clientes = await Cliente.bulkCreate([
      {
        id_usuario: usuarios[0].id_usuario,
        telefono: '+1234567890',
        direccion: 'Calle 123, Ciudad',
        fecha_registro: new Date()
      },
      {
        id_usuario: usuarios[1].id_usuario,
        telefono: '+0987654321',
        direccion: 'Avenida 456, Ciudad',
        fecha_registro: new Date()
      }
    ]);

    console.log('✅ Clientes creados');

    // Crear entrenadores
    const entrenadores = await Entrenador.bulkCreate([
      {
        id_usuario: usuarios[2].id_usuario,
        especialidad: 'Fútbol y Atletismo',
        experiencia: 5,
        descripcion: 'Especialista en deportes de equipo y resistencia',
        foto_url: 'https://example.com/carlos.jpg'
      },
      {
        id_usuario: usuarios[3].id_usuario,
        especialidad: 'Natación y Tenis',
        experiencia: 8,
        descripcion: 'Instructora certificada en deportes acuáticos y de raqueta',
        foto_url: 'https://example.com/ana.jpg'
      }
    ]);

    console.log('✅ Entrenadores creados');

    // Asignar deportes a entrenadores
    await Entrenador_Deporte.bulkCreate([
      { id_entrenador: entrenadores[0].id_entrenador, id_deporte: deportes[0].id_deporte }, // Carlos - Fútbol
      { id_entrenador: entrenadores[0].id_entrenador, id_deporte: deportes[4].id_deporte }, // Carlos - Atletismo
      { id_entrenador: entrenadores[1].id_entrenador, id_deporte: deportes[3].id_deporte }, // Ana - Natación
      { id_entrenador: entrenadores[1].id_entrenador, id_deporte: deportes[2].id_deporte }  // Ana - Tenis
    ]);

    console.log('✅ Deportes asignados a entrenadores');

    // Crear horarios de ejemplo
    const horarios = await Horario.bulkCreate([
      {
        id_entrenador: entrenadores[0].id_entrenador,
        dia: 'LUNES',
        hora_inicio: '09:00:00',
        hora_fin: '11:00:00'
      },
      {
        id_entrenador: entrenadores[0].id_entrenador,
        dia: 'MIERCOLES',
        hora_inicio: '09:00:00',
        hora_fin: '11:00:00'
      },
      {
        id_entrenador: entrenadores[0].id_entrenador,
        dia: 'VIERNES',
        hora_inicio: '09:00:00',
        hora_fin: '11:00:00'
      },
      {
        id_entrenador: entrenadores[1].id_entrenador,
        dia: 'MARTES',
        hora_inicio: '14:00:00',
        hora_fin: '16:00:00'
      },
      {
        id_entrenador: entrenadores[1].id_entrenador,
        dia: 'JUEVES',
        hora_inicio: '14:00:00',
        hora_fin: '16:00:00'
      },
      {
        id_entrenador: entrenadores[1].id_entrenador,
        dia: 'SABADO',
        hora_inicio: '10:00:00',
        hora_fin: '12:00:00'
      }
    ]);

    console.log('✅ Horarios creados');

    // Crear sesiones de ejemplo
    const sesiones = await Sesion.bulkCreate([
      {
        id_horario: horarios[0].id_horario,
        fecha: '2024-01-15',
        cupos_disponibles: 10
      },
      {
        id_horario: horarios[1].id_horario,
        fecha: '2024-01-17',
        cupos_disponibles: 8
      },
      {
        id_horario: horarios[2].id_horario,
        fecha: '2024-01-19',
        cupos_disponibles: 12
      },
      {
        id_horario: horarios[3].id_horario,
        fecha: '2024-01-16',
        cupos_disponibles: 6
      },
      {
        id_horario: horarios[4].id_horario,
        fecha: '2024-01-18',
        cupos_disponibles: 8
      },
      {
        id_horario: horarios[5].id_horario,
        fecha: '2024-01-20',
        cupos_disponibles: 10
      }
    ]);

    console.log('✅ Sesiones creadas');

    // Crear actividades de ejemplo
    const actividades = await CatalogoActividades.bulkCreate([
      {
        id_entrenador: entrenadores[0].id_entrenador,
        id_cliente: clientes[0].id_cliente,
        id_deporte: deportes[0].id_deporte,
        id_catalogo: catalogosEntrenamiento[0].id_catalogo,
        fecha_inicio: '2024-01-15 09:00:00',
        fecha_fin: '2024-01-15 11:00:00',
        estado: 'EN_CURSO',
        notas: 'Primera sesión de fútbol'
      },
      {
        id_entrenador: entrenadores[1].id_entrenador,
        id_cliente: clientes[1].id_cliente,
        id_deporte: deportes[3].id_deporte,
        id_catalogo: catalogosEntrenamiento[1].id_catalogo,
        fecha_inicio: '2024-01-16 14:00:00',
        fecha_fin: '2024-01-16 16:00:00',
        estado: 'PENDIENTE',
        notas: 'Sesión de natación intermedia'
      }
    ]);

    console.log('✅ Actividades creadas');

    // Crear reservas de ejemplo
    const reservas = await Reserva.bulkCreate([
      {
        id_cliente: clientes[0].id_cliente,
        id_sesion: sesiones[0].id_sesion,
        estado: 'CONFIRMADA',
        fecha_reserva: new Date()
      },
      {
        id_cliente: clientes[1].id_cliente,
        id_sesion: sesiones[3].id_sesion,
        estado: 'PENDIENTE',
        fecha_reserva: new Date()
      }
    ]);

    console.log('✅ Reservas creadas');

    // Crear pagos de ejemplo
    const pagos = await Pago.bulkCreate([
      {
        id_reserva: reservas[0].id_reserva,
        monto: 25.00,
        metodo: 'TARJETA',
        estado: 'COMPLETADO',
        fecha_pago: new Date()
      },
      {
        id_reserva: reservas[1].id_reserva,
        monto: 30.00,
        metodo: 'EFECTIVO',
        estado: 'PENDIENTE',
        fecha_pago: new Date()
      }
    ]);

    console.log('✅ Pagos creados');

    // Crear reseñas de ejemplo
    const resenas = await Reseña.bulkCreate([
      {
        id_reserva: reservas[0].id_reserva,
        id_cliente: clientes[0].id_cliente,
        id_entrenador: entrenadores[0].id_entrenador,
        calificacion: 5,
        comentario: 'Excelente entrenamiento, muy profesional',
        fecha_reseña: new Date()
      }
    ]);

    console.log('✅ Reseñas creadas');

    // Crear comentarios de ejemplo
    const comentarios = await Comentario.bulkCreate([
      {
        id_cliente: clientes[1].id_cliente,
        id_reseña: resenas[0].id_reseña,
        contenido: 'Estoy de acuerdo, muy buen entrenador',
        fecha_comentario: new Date()
      }
    ]);

    console.log('✅ Comentarios creados');

    // Crear notificaciones de ejemplo
    const notificaciones = await Notificacion.bulkCreate([
      {
        id_usuario: usuarios[0].id_usuario,
        mensaje: 'Tu reserva ha sido confirmada',
        tipo: 'RESERVA',
        leido: false,
        fecha_envio: new Date()
      },
      {
        id_usuario: usuarios[1].id_usuario,
        mensaje: 'Tienes una nueva sesión disponible',
        tipo: 'GENERAL',
        leido: false,
        fecha_envio: new Date()
      }
    ]);

    console.log('✅ Notificaciones creadas');

    // Crear retroalimentación de ejemplo
    const retroalimentacion = await RetroalimentacionApp.bulkCreate([
      {
        id_usuario: usuarios[0].id_usuario,
        mensaje: 'La aplicación funciona muy bien',
        tipo: 'SUGERENCIA',
        fecha_feedback: new Date()
      },
      {
        id_usuario: usuarios[1].id_usuario,
        mensaje: 'Me gustaría ver más deportes disponibles',
        tipo: 'SUGERENCIA',
        fecha_feedback: new Date()
      }
    ]);

    console.log('✅ Retroalimentación creada');

    console.log('🎉 Seed completado exitosamente!');
    console.log('\n📋 Datos creados:');
    console.log(`- ${deportes.length} deportes`);
    console.log(`- ${catalogosEntrenamiento.length} catálogos de entrenamiento`);
    console.log(`- ${usuarios.length} usuarios`);
    console.log(`- ${clientes.length} clientes`);
    console.log(`- ${entrenadores.length} entrenadores`);
    console.log(`- ${horarios.length} horarios`);
    console.log(`- ${sesiones.length} sesiones`);
    console.log(`- ${actividades.length} actividades`);
    console.log(`- ${reservas.length} reservas`);
    console.log(`- ${pagos.length} pagos`);
    console.log(`- ${resenas.length} reseñas`);
    console.log(`- ${comentarios.length} comentarios`);
    console.log(`- ${notificaciones.length} notificaciones`);
    console.log(`- ${retroalimentacion.length} retroalimentaciones`);
    console.log('\n🔑 Credenciales de prueba:');
    console.log('Cliente: juan@example.com / password123');
    console.log('Cliente: maria@example.com / password123');
    console.log('Entrenador: carlos@example.com / password123');
    console.log('Entrenador: ana@example.com / password123');

  } catch (error) {
    console.error('❌ Error durante el seed:', error);
    throw error;
  }
};

// Ejecutar seed si se llama directamente
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('✅ Seed completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error en seed:', error);
      process.exit(1);
    });
}

module.exports = seedDatabase;