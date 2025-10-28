# Fitness API - Instrucciones de Instalación y Uso

## 📋 Requisitos Previos

- Node.js (versión 16 o superior)
- XAMPP (con MySQL incluido)
- npm o yarn

## 🚀 Instalación

### 1. Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd fitness-api
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno
```bash
# Copiar el archivo de ejemplo
cp env.example .env

# Editar el archivo .env con tus configuraciones
```

### 4. Configurar XAMPP
```bash
# 1. Abrir XAMPP Control Panel
# 2. Iniciar el servicio MySQL (botón Start)
# 3. Verificar que el puerto 3306 esté en verde
# 4. Opcional: Abrir phpMyAdmin en http://localhost/phpmyadmin
```

### 5. Configurar la base de datos
```bash
# Opción 1: Usar el script automático (recomendado)
node setup-database.js

# Opción 2: Manualmente en phpMyAdmin
# 1. Ir a http://localhost/phpmyadmin
# 2. Crear nueva base de datos llamada 'fitness_db'
# 3. Seleccionar collation: utf8mb4_unicode_ci
```

### 6. Ejecutar el servidor
```bash
# Desarrollo
npm run dev

# Producción
npm start
```

### 7. (Opcional) Poblar la base de datos con datos de ejemplo
```bash
node seed.js
```

## 📚 Documentación de la API

Una vez que el servidor esté ejecutándose, puedes acceder a la documentación Swagger en:

- **URL**: http://localhost:3000/api-docs
- **JSON**: http://localhost:3000/api-docs.json

## 🔐 Autenticación

La API utiliza JWT (JSON Web Tokens) para la autenticación. Para usar los endpoints protegidos:

1. Registra un usuario o inicia sesión
2. Copia el token de la respuesta
3. Incluye el token en el header `Authorization: Bearer <token>`

### Ejemplo de uso:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "juan@example.com", "password": "password123"}'
```

## 🏗️ Estructura del Proyecto

```
src/
├── app.js                 # Aplicación principal
├── config/
│   └── database.js       # Configuración de base de datos
├── controllers/           # Controladores de la API
├── middleware/            # Middleware personalizado
│   ├── auth.js           # Autenticación JWT
│   ├── validation.js     # Validación de datos
│   └── errorHandler.js   # Manejo de errores
├── models/               # Modelos de Sequelize
│   └── index.js          # Definición de modelos
├── routes/               # Rutas de la API
├── swagger/              # Configuración de Swagger
└── utils/                # Utilidades
```

## 📊 Endpoints Principales

### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Inicio de sesión
- `GET /api/auth/profile` - Obtener perfil
- `PUT /api/auth/profile` - Actualizar perfil
- `PUT /api/auth/change-password` - Cambiar contraseña

### Clases de Deporte
- `GET /api/clases-deporte` - Listar clases
- `GET /api/clases-deporte/:id` - Obtener clase por ID
- `POST /api/clases-deporte` - Crear clase (entrenadores)
- `PUT /api/clases-deporte/:id` - Actualizar clase (entrenadores)
- `DELETE /api/clases-deporte/:id` - Eliminar clase (entrenadores)

### Entrenamientos
- `GET /api/entrenamientos` - Listar entrenamientos
- `GET /api/entrenamientos/:id` - Obtener entrenamiento por ID
- `POST /api/entrenamientos` - Crear entrenamiento (entrenadores)
- `PUT /api/entrenamientos/:id` - Actualizar entrenamiento (entrenadores)
- `DELETE /api/entrenamientos/:id` - Eliminar entrenamiento (entrenadores)
- `POST /api/entrenamientos/asignar` - Asignar entrenamiento a cliente
- `PUT /api/entrenamientos/progreso` - Actualizar progreso

### Sesiones
- `GET /api/sesiones` - Listar sesiones
- `GET /api/sesiones/:id` - Obtener sesión por ID
- `POST /api/sesiones` - Crear sesión (entrenadores)
- `PUT /api/sesiones/:id` - Actualizar sesión (entrenadores)
- `DELETE /api/sesiones/:id` - Eliminar sesión (entrenadores)

### Reservas
- `GET /api/reservas` - Listar reservas
- `GET /api/reservas/:id` - Obtener reserva por ID
- `POST /api/reservas` - Crear reserva (clientes)
- `PUT /api/reservas/:id/estado` - Actualizar estado (entrenadores)
- `PUT /api/reservas/:id/cancelar` - Cancelar reserva (clientes)

## 👥 Roles y Permisos

### Cliente
- Puede hacer reservas
- Puede cancelar sus propias reservas
- Puede ver su perfil y entrenamientos asignados
- Puede actualizar su progreso en entrenamientos

### Entrenador
- Puede crear y gestionar clases de deporte
- Puede crear y gestionar entrenamientos
- Puede crear y gestionar sesiones
- Puede confirmar/cancelar reservas
- Puede asignar entrenamientos a clientes

## 🧪 Datos de Prueba

Si ejecutas el seed, tendrás estos usuarios de prueba:

### Clientes
- **Email**: juan@example.com | **Password**: password123
- **Email**: maria@example.com | **Password**: password123

### Entrenadores
- **Email**: carlos@example.com | **Password**: password123
- **Email**: ana@example.com | **Password**: password123

## 🔧 Configuración de Variables de Entorno

### Para XAMPP (Configuración por defecto)
```env
# Base de datos (XAMPP)
DB_HOST=localhost
DB_PORT=3306
DB_NAME=fitness_db
DB_USER=root
DB_PASSWORD=

# JWT
JWT_SECRET=tu_clave_secreta_muy_segura_aqui
JWT_EXPIRES_IN=24h

# Servidor
PORT=3000
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:3000
```

### Notas importantes para XAMPP:
- **DB_PASSWORD**: Generalmente está vacío por defecto en XAMPP
- **DB_HOST**: Puedes usar `localhost` o `127.0.0.1`
- **Puerto**: XAMPP usa el puerto 3306 por defecto

## 🚨 Solución de Problemas

### Error de conexión a la base de datos (XAMPP)
- **Verifica que XAMPP esté ejecutándose**: Abre XAMPP Control Panel y asegúrate de que MySQL esté iniciado
- **Puerto ocupado**: Si el puerto 3306 está ocupado, cambia el puerto en XAMPP o en el archivo `.env`
- **Credenciales incorrectas**: En XAMPP por defecto: usuario=`root`, contraseña=`(vacía)`
- **Base de datos no existe**: Ejecuta `node setup-database.js` para crear la BD automáticamente

### Error "ECONNREFUSED"
- XAMPP MySQL no está ejecutándose
- Solución: Iniciar MySQL desde XAMPP Control Panel

### Error "ER_ACCESS_DENIED_ERROR"
- Usuario o contraseña incorrectos
- Solución: Verificar credenciales en `.env` (generalmente root sin contraseña en XAMPP)

### Error de autenticación
- Verifica que el token JWT sea válido
- Confirma que el token no haya expirado
- Revisa que el header `Authorization` esté correctamente formateado

### Error de permisos
- Verifica que el usuario tenga el rol correcto
- Confirma que el endpoint requiera autenticación

## 📝 Notas Adicionales

- La API incluye rate limiting para prevenir abuso
- Todos los endpoints están documentados en Swagger
- La aplicación incluye manejo robusto de errores
- Los passwords se almacenan hasheados con bcrypt
- La API es completamente RESTful

## 🤝 Contribución

Para contribuir al proyecto:

1. Fork el repositorio
2. Crea una rama para tu feature
3. Realiza tus cambios
4. Añade tests si es necesario
5. Envía un pull request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.
