const { Reserva } = require('./src/models');

async function confirmarReservasParaPruebas() {
  try {
    console.log('🔄 Confirmando reservas para pruebas de reseñas...\n');

    // Cambiar reserva ID 3 a CONFIRMADA
    await Reserva.update(
      { estado: 'CONFIRMADA' },
      { where: { id_reserva: 3 } }
    );
    console.log('✅ Reserva ID 3 cambiada a CONFIRMADA');

    // Cambiar reserva ID 2 a CONFIRMADA
    await Reserva.update(
      { estado: 'CONFIRMADA' },
      { where: { id_reserva: 2 } }
    );
    console.log('✅ Reserva ID 2 cambiada a CONFIRMADA');

    console.log('\n📋 RESERVAS CONFIRMADAS DISPONIBLES:');
    console.log('👤 Usuario: Juan (juan@example.com)');
    console.log('   - Reserva ID 3: CONFIRMADA ✅');
    console.log('   - Reserva ID 2: CONFIRMADA ✅');
    console.log('');
    console.log('👤 Usuario: María (maria@cliente.com)');
    console.log('   - Reserva ID 1: CONFIRMADA ✅');

    console.log('\n🧪 AHORA PUEDES PROBAR:');
    console.log('1. Haz login con juan@example.com / password123');
    console.log('2. Crea reseña para reserva ID 3:');
    console.log('   POST /api/resenas');
    console.log('   Body: {"id_reserva": 3, "calificacion": 5, "comentario": "Excelente"}');
    console.log('');
    console.log('3. O haz login con maria@cliente.com / password123');
    console.log('4. Crea reseña para reserva ID 1:');
    console.log('   POST /api/resenas');
    console.log('   Body: {"id_reserva": 1, "calificacion": 4, "comentario": "Muy bueno"}');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  confirmarReservasParaPruebas()
    .then(() => {
      console.log('\n✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { confirmarReservasParaPruebas };

