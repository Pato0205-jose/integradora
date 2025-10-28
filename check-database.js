const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
};

const dbName = process.env.DB_NAME || 'appdeporte';

const checkTables = async () => {
  let connection;
  
  try {
    console.log('🔍 Verificando tablas en la base de datos...');
    
    connection = await mysql.createConnection({
      ...dbConfig,
      database: dbName
    });
    
    // Obtener lista de tablas
    const [tables] = await connection.execute(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = ? 
      ORDER BY TABLE_NAME
    `, [dbName]);
    
    console.log(`\n📊 Tablas encontradas en '${dbName}':`);
    console.log('='.repeat(50));
    
    const expectedTables = [
      'Usuario',
      'Cliente', 
      'Entrenador',
      'Deporte',
      'CatalogoEntrenamiento',
      'CatalogoActividades',
      'Horario',
      'CalendarioDisponibilidad',
      'Sesion',
      'Reserva',
      'Pago',
      'Reseña',
      'Comentario',
      'RetroalimentacionApp',
      'Notificacion',
      'Entrenador_Deporte'
    ];
    
    const existingTables = tables.map(row => row.TABLE_NAME);
    
    console.log(`✅ Tablas existentes (${existingTables.length}):`);
    existingTables.forEach(table => {
      console.log(`   - ${table}`);
    });
    
    console.log(`\n❌ Tablas faltantes:`);
    const missingTables = expectedTables.filter(table => !existingTables.includes(table));
    
    if (missingTables.length === 0) {
      console.log('   ¡Todas las tablas están presentes! 🎉');
    } else {
      missingTables.forEach(table => {
        console.log(`   - ${table}`);
      });
    }
    
    // Verificar datos de prueba
    console.log(`\n📋 Verificando datos de prueba:`);
    
    try {
      const [usuarios] = await connection.execute('SELECT COUNT(*) as count FROM Usuario');
      console.log(`   - Usuarios: ${usuarios[0].count}`);
      
      const [deportes] = await connection.execute('SELECT COUNT(*) as count FROM Deporte');
      console.log(`   - Deportes: ${deportes[0].count}`);
      
      const [entrenadores] = await connection.execute('SELECT COUNT(*) as count FROM Entrenador');
      console.log(`   - Entrenadores: ${entrenadores[0].count}`);
      
      const [clientes] = await connection.execute('SELECT COUNT(*) as count FROM Cliente');
      console.log(`   - Clientes: ${clientes[0].count}`);
      
    } catch (error) {
      console.log('   ⚠️  No se pudieron verificar los datos (tablas vacías o no existen)');
    }
    
    console.log('\n🔧 Recomendaciones:');
    if (missingTables.length > 0) {
      console.log('1. Ejecutar: node setup-database.js');
      console.log('2. O ejecutar el archivo SQL manualmente en phpMyAdmin');
    } else {
      console.log('1. Ejecutar: npm run dev');
      console.log('2. Probar la API en: http://localhost:3000');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    
    if (error.code === 'ER_BAD_DB_ERROR') {
      console.log('\n🔧 La base de datos no existe. Ejecuta: node setup-database.js');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('\n🔧 XAMPP MySQL no está ejecutándose. Inicia MySQL en XAMPP Control Panel');
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

checkTables();

