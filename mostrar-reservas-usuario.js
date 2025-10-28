const { Reserva, Cliente, Usuario, Sesion, Horario, Entrenador } = require('./src/models');

async function mostrarReservasPorUsuario() {
  try {
    console.log('📋 MOSTRANDO RESERVAS DISPONIBLES POR USUARIO\n');

    // Obtener todos los usuarios con sus clientes
    const usuarios = await Usuario.findAll({
      include: [
        { model: Cliente, required: false },
        { model: Entrenador, required: false }
      ],
      where: { rol: 'CLIENTE' }
    });

    for (const usuario of usuarios) {
      if (usuario.Cliente) {
        console.log(`👤 Usuario: ${usuario.nombre} ${usuario.apellido} (${usuario.email})`);
        console.log(`   ID Usuario: ${usuario.id_usuario}`);
        console.log(`   ID Cliente: ${usuario.Cliente.id_cliente}`);

        // Buscar reservas de este cliente
        const reservas = await Reserva.findAll({
          where: { id_cliente: usuario.Cliente.id_cliente },
          include: [
            {
              model: Sesion,
              include: [
                {
                  model: Horario,
                  include: [
                    {
                      model: Entrenador,
                      include: [{ model: Usuario }]
                    }
                  ]
                }
              ]
            }
          ]
        });

        if (reservas.length > 0) {
          console.log(`   📝 Reservas (${reservas.length}):`);
          reservas.forEach((reserva, index) => {
            console.log(`      ${index + 1}. ID: ${reserva.id_reserva} - Estado: ${reserva.estado}`);
            console.log(`         Entrenador: ${reserva.Sesion.Horario.Entrenador.Usuario.nombre} ${reserva.Sesion.Horario.Entrenador.Usuario.apellido}`);
            console.log(`         Fecha: ${reserva.Sesion.fecha}`);
            console.log(`         Para reseña: ${reserva.estado === 'CONFIRMADA' ? '✅ SÍ' : '❌ NO (debe estar confirmada)'}`);
          });
        } else {
          console.log(`   📝 Sin reservas`);
        }
        console.log('');
      }
    }

    console.log('🧪 INSTRUCCIONES PARA CREAR RESEÑAS:');
    console.log('1. Haz login con un cliente que tenga reservas CONFIRMADAS');
    console.log('2. Usa solo el ID de reserva que pertenece a ese cliente');
    console.log('3. El sistema obtendrá automáticamente el cliente y entrenador');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  mostrarReservasPorUsuario()
    .then(() => {
      console.log('\n✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { mostrarReservasPorUsuario };

