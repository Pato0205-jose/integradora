const axios = require('axios');

const baseURL = 'http://localhost:3000';

async function mostrarTodosEndpoints() {
  try {
    console.log('🔍 TODOS LOS ENDPOINTS DISPONIBLES EN SWAGGER');
    console.log('==============================================\n');

    // Obtener especificación completa sin filtro
    const response = await axios.get(`${baseURL}/api-docs.json`);
    const spec = response.data;

    console.log('📊 ESTADÍSTICAS GENERALES:');
    console.log(`• Total de rutas: ${Object.keys(spec.paths).length}`);
    
    let totalMetodos = 0;
    let publicos = 0;
    let protegidos = 0;
    
    Object.values(spec.paths).forEach(path => {
      Object.values(path).forEach(method => {
        totalMetodos++;
        if (method.security && method.security.length > 0) {
          protegidos++;
        } else {
          publicos++;
        }
      });
    });
    
    console.log(`• Total de métodos: ${totalMetodos}`);
    console.log(`• Métodos públicos: ${publicos}`);
    console.log(`• Métodos protegidos: ${protegidos}`);

    console.log('\n📋 LISTA COMPLETA DE ENDPOINTS:');
    console.log('================================');

    // Agrupar por categorías
    const categorias = {
      'Autenticación': [],
      'Clientes': [],
      'Entrenadores': [],
      'Deportes': [],
      'Clases de Deporte': [],
      'Entrenamientos': [],
      'Sesiones': [],
      'Reservas': [],
      'Pagos': [],
      'Reseñas': [],
      'Notificaciones': [],
      'Feedback': []
    };

    Object.keys(spec.paths).forEach(path => {
      const pathObj = spec.paths[path];
      const methods = Object.keys(pathObj);
      
      methods.forEach(method => {
        const methodObj = pathObj[method];
        const security = methodObj.security ? '🔒' : '🔓';
        const summary = methodObj.summary || 'Sin descripción';
        const endpoint = `${security} ${method.toUpperCase()} ${path}`;
        
        // Categorizar por ruta
        if (path.includes('/auth/')) {
          categorias['Autenticación'].push(endpoint);
        } else if (path.includes('/clientes')) {
          categorias['Clientes'].push(endpoint);
        } else if (path.includes('/entrenadores')) {
          categorias['Entrenadores'].push(endpoint);
        } else if (path.includes('/deportes')) {
          categorias['Deportes'].push(endpoint);
        } else if (path.includes('/clases-deporte')) {
          categorias['Clases de Deporte'].push(endpoint);
        } else if (path.includes('/entrenamientos')) {
          categorias['Entrenamientos'].push(endpoint);
        } else if (path.includes('/sesiones')) {
          categorias['Sesiones'].push(endpoint);
        } else if (path.includes('/reservas')) {
          categorias['Reservas'].push(endpoint);
        } else if (path.includes('/pagos')) {
          categorias['Pagos'].push(endpoint);
        } else if (path.includes('/resenas')) {
          categorias['Reseñas'].push(endpoint);
        } else if (path.includes('/notificaciones')) {
          categorias['Notificaciones'].push(endpoint);
        } else if (path.includes('/feedbacks')) {
          categorias['Feedback'].push(endpoint);
        }
      });
    });

    // Mostrar por categorías
    Object.keys(categorias).forEach(categoria => {
      if (categorias[categoria].length > 0) {
        console.log(`\n📁 ${categoria.toUpperCase()}:`);
        console.log('─'.repeat(categoria.length + 3));
        categorias[categoria].forEach(endpoint => {
          console.log(`  ${endpoint}`);
        });
        console.log(`  Total: ${categorias[categoria].length} endpoints`);
      }
    });

    console.log('\n🌐 ACCESO A SWAGGER:');
    console.log('====================');
    console.log('• URL: http://localhost:3000/api-docs');
    console.log('• Sin token: Solo endpoints públicos');
    console.log('• Con token cliente: Endpoints públicos + de cliente');
    console.log('• Con token entrenador: Todos los endpoints');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

mostrarTodosEndpoints();
