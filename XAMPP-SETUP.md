# 🚀 Guía Rápida - Fitness API con XAMPP (Esquema Personalizado)

## ⚡ Pasos Rápidos

### 1. Preparar XAMPP
```bash
# Abrir XAMPP Control Panel
# Iniciar MySQL (botón Start)
# Verificar que el puerto 3306 esté en verde
```

### 2. Configurar el Proyecto
```bash
# Instalar dependencias
npm install

# Copiar configuración
cp env.example .env

# Ejecutar tu esquema SQL personalizado
node setup-database.js
```

### 3. Ejecutar la API
```bash
# Iniciar servidor
npm run dev

# (Opcional) Poblar con datos de prueba adicionales
node seed.js
```

### 4. Acceder a la API
- **API**: http://localhost:3000
- **Swagger**: http://localhost:3000/api-docs
- **phpMyAdmin**: http://localhost/phpmyadmin

## 🔧 Configuración del archivo .env

```env
# XAMPP Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=appdeporte
DB_USER=root
DB_PASSWORD=

# JWT
JWT_SECRET=mi_clave_secreta_super_segura_123
JWT_EXPIRES_IN=24h

# Server
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

## 🗄️ Esquema de Base de Datos

Tu esquema personalizado incluye:

### Tablas Principales:
- **Usuario** - Usuarios del sistema (CLIENTE/ENTRENADOR)
- **Cliente** - Información específica de clientes
- **Entrenador** - Información específica de entrenadores
- **Deporte** - Catálogo de deportes disponibles
- **CatalogoEntrenamiento** - Tipos de entrenamientos
- **CatalogoActividades** - Actividades específicas
- **Horario** - Horarios de entrenadores
- **CalendarioDisponibilidad** - Disponibilidad específica
- **Sesion** - Sesiones de entrenamiento
- **Reserva** - Reservas de clientes
- **Pago** - Pagos de reservas
- **Reseña** - Reseñas de entrenadores
- **Comentario** - Comentarios en reseñas
- **RetroalimentacionApp** - Feedback de usuarios
- **Notificacion** - Notificaciones del sistema
- **Entrenador_Deporte** - Relación muchos a muchos

## 🧪 Usuarios de Prueba

Después de ejecutar `node setup-database.js`:

### Clientes
- **Email**: juan@example.com
- **Password**: password123

### Entrenadores
- **Email**: carlos@example.com
- **Password**: password123

## 🔍 Verificar que Todo Funciona

### 1. Probar conexión a la base de datos
```bash
curl http://localhost:3000/api/health
```

### 2. Probar registro de usuario
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Test",
    "apellido": "User",
    "email": "test@example.com",
    "password": "password123",
    "role": "cliente"
  }'
```

### 3. Probar login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## 🚨 Problemas Comunes

### MySQL no se conecta
- ✅ Verificar que XAMPP MySQL esté iniciado
- ✅ Verificar que el puerto 3306 esté libre
- ✅ Usar `root` sin contraseña en `.env`

### Puerto 3000 ocupado
```bash
# Cambiar puerto en .env
PORT=3001
```

### Error de permisos
- ✅ Ejecutar como administrador si es necesario
- ✅ Verificar que Node.js tenga permisos de escritura

## 📱 Endpoints Principales

### Autenticación
- `POST /api/auth/register` - Registro
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Perfil (requiere token)

### Clases de Deporte
- `GET /api/clases-deporte` - Listar clases
- `POST /api/clases-deporte` - Crear clase (entrenadores)

### Sesiones
- `GET /api/sesiones` - Listar sesiones
- `POST /api/sesiones` - Crear sesión (entrenadores)

### Reservas
- `GET /api/reservas` - Listar reservas
- `POST /api/reservas` - Crear reserva (clientes)

## 🎯 Flujo de Trabajo Típico

1. **Entrenador** crea clases de deporte
2. **Entrenador** crea sesiones de entrenamiento
3. **Cliente** se registra en el sistema
4. **Cliente** hace reservas para las sesiones
5. **Entrenador** confirma las reservas
6. **Sistema** gestiona cupos automáticamente

## 📊 Verificar en phpMyAdmin

1. Ir a http://localhost/phpmyadmin
2. Seleccionar base de datos `fitness_db`
3. Verificar que las tablas se crearon:
   - usuarios
   - clientes
   - entrenadores
   - clases_deporte
   - entrenamientos
   - sesiones_entrenamiento
   - reservas
   - pagos
   - resenas
   - etc.

¡Listo! Tu API está funcionando con XAMPP 🎉
