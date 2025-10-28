const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Configuración de conexión para XAMPP
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
};

const dbName = process.env.DB_NAME || 'appdeporte';

// Función para ejecutar el esquema SQL
const executeSchema = async () => {
  let connection;
  
  try {
    console.log('🔌 Conectando a MySQL (XAMPP)...');
    console.log(`Host: ${dbConfig.host}:${dbConfig.port}`);
    console.log(`Usuario: ${dbConfig.user}`);
    console.log(`Contraseña: ${dbConfig.password ? '***' : '(vacía)'}`);
    
    // Conectar sin especificar base de datos
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Conexión a MySQL establecida');
    
    // Leer el archivo SQL
    const sqlFilePath = path.join(__dirname, 'database-schema.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    // Dividir el contenido en declaraciones individuales
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📊 Ejecutando ${statements.length} declaraciones SQL...`);
    
    // Ejecutar cada declaración
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        try {
          await connection.execute(statement);
          console.log(`✅ Declaración ${i + 1}/${statements.length} ejecutada`);
        } catch (error) {
          // Ignorar errores de "tabla ya existe" o "base de datos ya existe"
          if (!error.message.includes('already exists') && 
              !error.message.includes('ya existe') &&
              !error.message.includes('Duplicate entry')) {
            console.warn(`⚠️  Advertencia en declaración ${i + 1}: ${error.message}`);
          }
        }
      }
    }
    
    console.log('\n🎉 ¡Esquema de base de datos ejecutado exitosamente!');
    console.log('\n📋 Próximos pasos:');
    console.log('1. Ejecuta: npm run dev');
    console.log('2. La API estará disponible en http://localhost:3000');
    console.log('3. Documentación Swagger en: http://localhost:3000/api-docs');
    console.log('\n🌐 Accesos:');
    console.log(`- phpMyAdmin: http://localhost/phpmyadmin`);
    console.log(`- Base de datos: ${dbName}`);
    console.log(`- API: http://localhost:3000`);
    console.log(`- Swagger: http://localhost:3000/api-docs`);
    
  } catch (error) {
    console.error('❌ Error al ejecutar el esquema:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n🔧 Solución:');
      console.log('1. Asegúrate de que XAMPP esté ejecutándose');
      console.log('2. Verifica que MySQL esté iniciado en XAMPP Control Panel');
      console.log('3. Confirma que el puerto 3306 esté disponible');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n🔧 Solución:');
      console.log('1. Verifica el usuario y contraseña en el archivo .env');
      console.log('2. En XAMPP por defecto: usuario=root, contraseña=vacía');
      console.log('3. Si cambiaste la contraseña, actualiza el archivo .env');
    } else if (error.code === 'ENOENT') {
      console.log('\n🔧 Solución:');
      console.log('1. Verifica que el archivo database-schema.sql existe');
      console.log('2. Asegúrate de ejecutar el script desde el directorio raíz del proyecto');
    }
    
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Conexión cerrada');
    }
  }
};

// Función para verificar el estado de XAMPP
const checkXAMPPStatus = async () => {
  try {
    console.log('🔍 Verificando estado de XAMPP...');
    
    // Intentar conectar para verificar si MySQL está ejecutándose
    const testConnection = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password
    });
    
    await testConnection.end();
    console.log('✅ XAMPP MySQL está ejecutándose correctamente');
    return true;
  } catch (error) {
    console.log('❌ XAMPP MySQL no está disponible');
    console.log('\n📋 Instrucciones para XAMPP:');
    console.log('1. Abre XAMPP Control Panel');
    console.log('2. Inicia el servicio MySQL (botón Start)');
    console.log('3. Verifica que el puerto 3306 esté en verde');
    console.log('4. Vuelve a ejecutar este script');
    return false;
  }
};

// Función principal
const setupDatabase = async () => {
  console.log('🚀 Configurando base de datos appdeporte con XAMPP\n');
  
  const isXAMPPRunning = await checkXAMPPStatus();
  
  if (isXAMPPRunning) {
    await executeSchema();
  } else {
    console.log('\n⏸️  Configuración pausada. Inicia XAMPP y vuelve a ejecutar el script.');
    process.exit(1);
  }
};

// Ejecutar si se llama directamente
if (require.main === module) {
  setupDatabase()
    .then(() => {
      console.log('\n✅ Configuración completada exitosamente');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Error durante la configuración:', error);
      process.exit(1);
    });
}

module.exports = { executeSchema, checkXAMPPStatus };