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
  Notificacion
} = require('./src/models');

async function mostrarCamposTablas() {
  try {
    console.log('📋 CAMPOS REQUERIDOS Y OPCIONALES POR TABLA\n');

    // Función para mostrar campos de un modelo
    const mostrarCampos = (nombreModelo, modelo) => {
      console.log(`📊 ${nombreModelo}:`);
      const atributos = modelo.rawAttributes;
      
      Object.keys(atributos).forEach(campo => {
        const attr = atributos[campo];
        const requerido = attr.allowNull === false ? '✅ REQUERIDO' : '⚪ OPCIONAL';
        const tipo = attr.type.constructor.name;
        const defaultValue = attr.defaultValue !== undefined ? ` (default: ${attr.defaultValue})` : '';
        
        console.log(`   ${campo}: ${tipo} - ${requerido}${defaultValue}`);
      });
      console.log('');
    };

    // Mostrar campos de cada tabla
    mostrarCampos('Usuario', Usuario);
    mostrarCampos('Cliente', Cliente);
    mostrarCampos('Entrenador', Entrenador);
    mostrarCampos('Deporte', Deporte);
    mostrarCampos('CatalogoEntrenamiento', CatalogoEntrenamiento);
    mostrarCampos('CatalogoActividades', CatalogoActividades);
    mostrarCampos('Horario', Horario);
    mostrarCampos('CalendarioDisponibilidad', CalendarioDisponibilidad);
    mostrarCampos('Sesion', Sesion);
    mostrarCampos('Reserva', Reserva);
    mostrarCampos('Pago', Pago);
    mostrarCampos('Reseña', Reseña);
    mostrarCampos('Comentario', Comentario);
    mostrarCampos('RetroalimentacionApp', RetroalimentacionApp);
    mostrarCampos('Notificacion', Notificacion);

    console.log('🔧 ENDPOINTS QUE PODRÍAN NECESITAR MÁS PARÁMETROS:');
    console.log('');
    console.log('📝 POST /api/clientes - Campos opcionales: telefono, direccion');
    console.log('🏃 POST /api/entrenadores - Campos opcionales: especialidad, experiencia, descripcion, foto_url, deportes');
    console.log('⚽ POST /api/deportes - Campos opcionales: descripcion, nivel');
    console.log('📚 POST /api/catalogo-entrenamiento - Campos opcionales: descripcion, nivel');
    console.log('🏃 POST /api/catalogo-actividades - Campos opcionales: notas');
    console.log('⏰ POST /api/horarios - Todos los campos son requeridos');
    console.log('📅 POST /api/calendario-disponibilidad - Campo opcional: disponible (default: true)');
    console.log('🎯 POST /api/sesiones - Todos los campos son requeridos');
    console.log('📝 POST /api/reservas - Solo requiere: id_sesion');
    console.log('💰 POST /api/pagos - Campos opcionales: metodo (default: TARJETA)');
    console.log('⭐ POST /api/resenas - Campos opcionales: comentario');
    console.log('💬 POST /api/comentarios - Todos los campos son requeridos');
    console.log('📝 POST /api/feedbacks - Campos opcionales: tipo (default: SUGERENCIA)');
    console.log('🔔 POST /api/notificaciones - Campos opcionales: tipo (default: GENERAL)');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  mostrarCamposTablas()
    .then(() => {
      console.log('\n✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { mostrarCamposTablas };

