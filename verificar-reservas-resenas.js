const { Reserva, Cliente, Usuario } = require('./src/models');

async function verificarReservasParaResenas() {
  try {
    console.log('🔍 Verificando reservas disponibles para crear reseñas...\n');

    // Buscar reservas confirmadas
    const reservasConfirmadas = await Reserva.findAll({
      where: { estado: 'CONFIRMADA' },
      include: [
        {
          model: Cliente,
          include: [{ model: Usuario }]
        },
        {
          model: require('./src/models').Sesion,
          include: [
            {
              model: require('./src/models').Horario,
              include: [
                {
                  model: require('./src/models').Entrenador,
                  include: [{ model: Usuario }]
                }
              ]
            }
          ]
        }
      ]
    });

    console.log('📝 RESERVAS CONFIRMADAS DISPONIBLES:');
    reservasConfirmadas.forEach((reserva, index) => {
      console.log(`\n${index + 1}. Reserva ID: ${reserva.id_reserva}`);
      console.log(`   Cliente: ${reserva.Cliente.Usuario.nombre} ${reserva.Cliente.Usuario.apellido} (ID: ${reserva.Cliente.id_cliente})`);
      console.log(`   Email: ${reserva.Cliente.Usuario.email}`);
      console.log(`   Entrenador: ${reserva.Sesion.Horario.Entrenador.Usuario.nombre} ${reserva.Sesion.Horario.Entrenador.Usuario.apellido}`);
      console.log(`   Fecha: ${reserva.Sesion.fecha}`);
      console.log(`   Estado: ${reserva.estado}`);
    });

    console.log('\n🧪 PARA PROBAR CREAR RESEÑAS:');
    console.log('1. Haz login con un cliente que tenga reservas confirmadas');
    console.log('2. Usa POST /api/resenas con estos datos:');
    
    if (reservasConfirmadas.length > 0) {
      const primeraReserva = reservasConfirmadas[0];
      console.log(`\n📋 Ejemplo para Reserva ID ${primeraReserva.id_reserva}:`);
      console.log('Body:');
      console.log(JSON.stringify({
        id_reserva: primeraReserva.id_reserva,
        calificacion: 5,
        comentario: "Excelente entrenamiento, muy recomendado"
      }, null, 2));
      
      console.log(`\n👤 Cliente: ${primeraReserva.Cliente.Usuario.email}`);
      console.log('🔑 Contraseña: password123');
    }

    console.log('\n📚 Swagger: http://localhost:3000/api-docs');
    console.log('✅ Ahora el endpoint debería funcionar correctamente!');

  } catch (error) {
    console.error('❌ Error al verificar reservas:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  verificarReservasParaResenas()
    .then(() => {
      console.log('\n✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { verificarReservasParaResenas };

