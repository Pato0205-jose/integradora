const axios = require('axios');

const baseURL = 'http://localhost:3000';

// Función para probar Swagger con diferentes roles
async function probarSwaggerFiltrado() {
  try {
    console.log('🔍 PROBANDO FILTRADO DE SWAGGER POR ROL');
    console.log('==========================================\n');

    // 1. Probar sin token (solo endpoints públicos)
    console.log('1️⃣ SIN TOKEN (Solo endpoints públicos):');
    console.log('----------------------------------------');
    
    try {
      const response = await axios.get(`${baseURL}/api-docs.json`);
      const spec = response.data;
      const publicEndpoints = Object.keys(spec.paths).length;
      console.log(`✅ Endpoints públicos encontrados: ${publicEndpoints}`);
      
      // Mostrar algunos endpoints públicos
      Object.keys(spec.paths).slice(0, 5).forEach(path => {
        const methods = Object.keys(spec.paths[path]);
        console.log(`   📍 ${path}: ${methods.join(', ')}`);
      });
      if (Object.keys(spec.paths).length > 5) {
        console.log(`   ... y ${Object.keys(spec.paths).length - 5} más`);
      }
    } catch (error) {
      console.log('❌ Error al obtener endpoints públicos:', error.message);
    }

    console.log('\n2️⃣ CON TOKEN DE CLIENTE:');
    console.log('-------------------------');
    
    // 2. Probar con token de cliente
    try {
      const loginResponse = await axios.post(`${baseURL}/api/auth/login`, {
        email: 'juan@example.com',
        password: 'password123'
      });
      
      const token = loginResponse.data.data.token;
      console.log('✅ Token de cliente obtenido');
      
      const response = await axios.get(`${baseURL}/api-docs.json`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const spec = response.data;
      const clienteEndpoints = Object.keys(spec.paths).length;
      console.log(`✅ Endpoints para cliente: ${clienteEndpoints}`);
      
      // Mostrar algunos endpoints de cliente
      Object.keys(spec.paths).slice(0, 5).forEach(path => {
        const methods = Object.keys(spec.paths[path]);
        console.log(`   📍 ${path}: ${methods.join(', ')}`);
      });
      if (Object.keys(spec.paths).length > 5) {
        console.log(`   ... y ${Object.keys(spec.paths).length - 5} más`);
      }
    } catch (error) {
      console.log('❌ Error al obtener endpoints de cliente:', error.message);
    }

    console.log('\n3️⃣ CON TOKEN DE ENTRENADOR:');
    console.log('----------------------------');
    
    // 3. Probar con token de entrenador
    try {
      const loginResponse = await axios.post(`${baseURL}/api/auth/login`, {
        email: 'carlos@entrenador.com',
        password: 'password123'
      });
      
      const token = loginResponse.data.data.token;
      console.log('✅ Token de entrenador obtenido');
      
      const response = await axios.get(`${baseURL}/api-docs.json`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const spec = response.data;
      const entrenadorEndpoints = Object.keys(spec.paths).length;
      console.log(`✅ Endpoints para entrenador: ${entrenadorEndpoints}`);
      
      // Mostrar algunos endpoints de entrenador
      Object.keys(spec.paths).slice(0, 5).forEach(path => {
        const methods = Object.keys(spec.paths[path]);
        console.log(`   📍 ${path}: ${methods.join(', ')}`);
      });
      if (Object.keys(spec.paths).length > 5) {
        console.log(`   ... y ${Object.keys(spec.paths).length - 5} más`);
      }
    } catch (error) {
      console.log('❌ Error al obtener endpoints de entrenador:', error.message);
    }

    console.log('\n📊 RESUMEN:');
    console.log('============');
    console.log('• Sin token: Solo endpoints públicos');
    console.log('• Con token cliente: Endpoints públicos + de cliente');
    console.log('• Con token entrenador: Todos los endpoints');
    console.log('\n🌐 Swagger UI disponible en: http://localhost:3000/api-docs');

  } catch (error) {
    console.error('❌ Error general:', error.message);
  }
}

// Ejecutar la prueba
probarSwaggerFiltrado();
