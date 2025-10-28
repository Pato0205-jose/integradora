const fs = require('fs');
const path = require('path');

function checkSyntax(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    // Use eval to check syntax (safer than require for syntax checking)
    new Function(content);
    console.log(`✅ ${filePath} - Syntax OK`);
    return true;
  } catch (error) {
    console.log(`❌ ${filePath} - Syntax Error: ${error.message}`);
    return false;
  }
}

function checkDirectory(dirPath) {
  const files = fs.readdirSync(dirPath);
  let allGood = true;
  
  files.forEach(file => {
    const fullPath = path.join(dirPath, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      allGood = checkDirectory(fullPath) && allGood;
    } else if (file.endsWith('.js')) {
      allGood = checkSyntax(fullPath) && allGood;
    }
  });
  
  return allGood;
}

console.log('🔍 Verificando sintaxis de todos los archivos JavaScript...\n');

const srcPath = path.join(__dirname, 'src');
const allGood = checkDirectory(srcPath);

console.log('\n📊 RESULTADO:');
if (allGood) {
  console.log('✅ Todos los archivos tienen sintaxis correcta');
  console.log('🚀 Proyecto listo para producción');
} else {
  console.log('❌ Se encontraron errores de sintaxis');
  console.log('🔧 Corrige los errores antes de continuar');
}

process.exit(allGood ? 0 : 1);
