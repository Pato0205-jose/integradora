const bcrypt = require('bcryptjs');
const { Usuario, Entrenador, Deporte, Entrenador_Deporte } = require('./src/models');

async function crearEntrenadorEjemplo() {
  try {
    console.log('🚀 Creando entrenador de ejemplo...');

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash('password123', 12);

    // Crear usuario entrenador
    const usuario = await Usuario.create({
      nombre: 'Carlos',
      apellido: 'López',
      email: 'carlos@entrenador.com',
      contrasena: hashedPassword,
      rol: 'ENTRENADOR'
    });

    console.log('✅ Usuario entrenador creado:', usuario.email);

    // Crear registro de entrenador
    const entrenador = await Entrenador.create({
      id_usuario: usuario.id_usuario,
      especialidad: 'Fútbol y Atletismo',
      experiencia: 5,
      descripcion: 'Especialista en deportes de equipo con más de 5 años de experiencia',
      foto_url: 'https://example.com/foto-carlos.jpg'
    });

    console.log('✅ Entrenador creado:', entrenador.id_entrenador);

    // Crear algunos deportes de ejemplo
    const deportes = await Promise.all([
      Deporte.create({
        nombre: 'Fútbol',
        descripcion: 'Deporte de equipo con balón',
        nivel: 'PRINCIPIANTE'
      }),
      Deporte.create({
        nombre: 'Atletismo',
        descripcion: 'Deporte individual de velocidad y resistencia',
        nivel: 'INTERMEDIO'
      }),
      Deporte.create({
        nombre: 'Básquetbol',
        descripcion: 'Deporte de equipo con canasta',
        nivel: 'PRINCIPIANTE'
      })
    ]);

    console.log('✅ Deportes creados:', deportes.length);

    // Asignar deportes al entrenador
    await Entrenador_Deporte.bulkCreate([
      { id_entrenador: entrenador.id_entrenador, id_deporte: deportes[0].id_deporte },
      { id_entrenador: entrenador.id_entrenador, id_deporte: deportes[1].id_deporte }
    ]);

    console.log('✅ Deportes asignados al entrenador');

    console.log('\n🎉 ¡Entrenador creado exitosamente!');
    console.log('📧 Email:', usuario.email);
    console.log('🔑 Contraseña: password123');
    console.log('👤 Rol: ENTRENADOR');
    console.log('🏃 Especialidad:', entrenador.especialidad);
    console.log('📊 Experiencia:', entrenador.experiencia, 'años');

    console.log('\n🔗 Puedes usar este usuario para probar los endpoints de entrenador en Swagger');
    console.log('📚 Swagger: http://localhost:3000/api-docs');

  } catch (error) {
    console.error('❌ Error al crear entrenador:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  crearEntrenadorEjemplo()
    .then(() => {
      console.log('\n✅ Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { crearEntrenadorEjemplo };

