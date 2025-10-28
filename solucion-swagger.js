const fs = require('fs');
const path = require('path');

function mostrarSolucionSwagger() {
  console.log('🔧 SOLUCIÓN PARA SWAGGER EN BLANCO\n');

  console.log('📋 PASOS PARA SOLUCIONAR:');
  console.log('\n1️⃣ LIMPIAR CACHÉ DEL NAVEGADOR:');
  console.log('   🔄 Presiona Ctrl + Shift + R (recarga forzada)');
  console.log('   🗑️ O presiona F12 → Network → "Disable cache"');
  console.log('   🔄 Luego recarga la página');

  console.log('\n2️⃣ VERIFICAR QUE EL SERVIDOR ESTÉ FUNCIONANDO:');
  console.log('   ✅ Servidor: http://localhost:3000/api/health');
  console.log('   ✅ Swagger: http://localhost:3000/api-docs');

  console.log('\n3️⃣ PROBAR EN NAVEGADOR DIFERENTE:');
  console.log('   🌐 Chrome, Firefox, Edge, etc.');
  console.log('   🔒 Modo incógnito/privado');

  console.log('\n4️⃣ VERIFICAR CONSOLA DEL NAVEGADOR:');
  console.log('   🔍 Presiona F12 → Console');
  console.log('   ❌ Busca errores en rojo');
  console.log('   📝 Copia cualquier error que aparezca');

  console.log('\n5️⃣ ALTERNATIVAS SI NO FUNCIONA:');
  console.log('   🔄 Reiniciar el servidor: Ctrl + C, luego npm run dev');
  console.log('   🌐 Probar en puerto diferente');
  console.log('   🔧 Verificar configuración de Swagger');

  console.log('\n🎯 ESTADO ACTUAL DEL SERVIDOR:');
  
  // Verificar si el servidor está funcionando
  const { exec } = require('child_process');
  
  exec('netstat -ano | findstr :3000', (error, stdout, stderr) => {
    if (stdout.includes('LISTENING')) {
      console.log('   ✅ Servidor funcionando en puerto 3000');
      console.log('   📚 Swagger disponible');
      console.log('   🔗 URL: http://localhost:3000/api-docs');
    } else {
      console.log('   ❌ Servidor no está funcionando');
      console.log('   🔄 Ejecuta: npm run dev');
    }
  });

  console.log('\n📱 CREDENCIALES PARA PROBAR:');
  console.log('   👤 Cliente: juan@example.com / password123');
  console.log('   🏃 Entrenador: carlos@entrenador.com / password123');

  console.log('\n🔍 DIAGNÓSTICO RÁPIDO:');
  console.log('   1. ¿Ves la página de Swagger cargando?');
  console.log('   2. ¿Aparece algún error en la consola?');
  console.log('   3. ¿Funciona el health check?');
  console.log('   4. ¿Has probado en modo incógnito?');

  console.log('\n✅ SOLUCIÓN MÁS COMÚN:');
  console.log('   🔄 Ctrl + Shift + R para recarga forzada');
  console.log('   🗑️ Limpiar caché del navegador');
  console.log('   🔒 Probar en modo incógnito');
}

// Ejecutar si se llama directamente
if (require.main === module) {
  mostrarSolucionSwagger();
}

module.exports = { mostrarSolucionSwagger };
