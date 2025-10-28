# 🏃‍♂️ Sistema de Gestión de Entrenamientos Deportivos

API REST completa para gestión de entrenamientos deportivos con autenticación JWT, desarrollada con Node.js, Express, Sequelize y MySQL.

## 🎯 Características Principales

- ✅ **Autenticación JWT** completa con roles (CLIENTE/ENTRENADOR)
- ✅ **Esquema personalizado** de base de datos con 16 tablas
- ✅ **API RESTful** con documentación Swagger
- ✅ **Gestión de reservas** y pagos
- ✅ **Sistema de reseñas** y comentarios
- ✅ **Notificaciones** y retroalimentación
- ✅ **Horarios** y disponibilidad de entrenadores
- ✅ **Catálogos** de deportes y entrenamientos

## 🗄️ Esquema de Base de Datos

### Tablas Principales:

| Tabla | Descripción |
|-------|-------------|
| `Usuario` | Usuarios del sistema (CLIENTE/ENTRENADOR) |
| `Cliente` | Información específica de clientes |
| `Entrenador` | Información específica de entrenadores |
| `Deporte` | Catálogo de deportes disponibles |
| `CatalogoEntrenamiento` | Tipos de entrenamientos |
| `CatalogoActividades` | Actividades específicas |
| `Horario` | Horarios de entrenadores |
| `CalendarioDisponibilidad` | Disponibilidad específica |
| `Sesion` | Sesiones de entrenamiento |
| `Reserva` | Reservas de clientes |
| `Pago` | Pagos de reservas |
| `Reseña` | Reseñas de entrenadores |
| `Comentario` | Comentarios en reseñas |
| `RetroalimentacionApp` | Feedback de usuarios |
| `Notificacion` | Notificaciones del sistema |
| `Entrenador_Deporte` | Relación muchos a muchos |

## 🚀 Instalación Rápida

### 1. Requisitos
- Node.js 16+
- XAMPP (MySQL)
- npm o yarn

### 2. Configuración
```bash
# Clonar e instalar
git clone <tu-repositorio>
cd integradora
npm install

# Configurar entorno
cp env.example .env

# Configurar base de datos
node setup-database.js

# Ejecutar API
npm run dev
```

### 3. Acceder
- **API**: http://localhost:3000
- **Swagger**: http://localhost:3000/api-docs
- **phpMyAdmin**: http://localhost/phpmyadmin

## 🔐 Autenticación

### Registro de Usuario
```bash
POST /api/auth/register
{
  "nombre": "Juan",
  "apellido": "Pérez",
  "email": "juan@example.com",
  "password": "password123",
  "role": "cliente",
  "telefono": "+1234567890",
  "direccion": "Calle 123"
}
```

### Login
```bash
POST /api/auth/login
{
  "email": "juan@example.com",
  "password": "password123"
}
```

### Usar Token
```bash
Authorization: Bearer <tu-token-jwt>
```

## 📊 Endpoints Principales

### 🔐 Autenticación
- `POST /api/auth/register` - Registro
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Perfil
- `PUT /api/auth/profile` - Actualizar perfil
- `PUT /api/auth/change-password` - Cambiar contraseña

### 🏃‍♂️ Deportes
- `GET /api/deportes` - Listar deportes
- `POST /api/deportes` - Crear deporte (entrenadores)
- `PUT /api/deportes/:id` - Actualizar deporte
- `DELETE /api/deportes/:id` - Eliminar deporte

### 📅 Sesiones
- `GET /api/sesiones` - Listar sesiones
- `POST /api/sesiones` - Crear sesión (entrenadores)
- `PUT /api/sesiones/:id` - Actualizar sesión
- `DELETE /api/sesiones/:id` - Eliminar sesión

### 📋 Reservas
- `GET /api/reservas` - Listar reservas
- `POST /api/reservas` - Crear reserva (clientes)
- `PUT /api/reservas/:id/estado` - Actualizar estado (entrenadores)
- `PUT /api/reservas/:id/cancelar` - Cancelar reserva (clientes)

### 💰 Pagos
- `GET /api/pagos` - Listar pagos
- `POST /api/pagos` - Crear pago
- `PUT /api/pagos/:id` - Actualizar pago

### ⭐ Reseñas
- `GET /api/resenas` - Listar reseñas
- `POST /api/resenas` - Crear reseña (clientes)
- `PUT /api/resenas/:id` - Actualizar reseña

## 🧪 Datos de Prueba

### Usuarios Predefinidos:
- **Cliente**: juan@example.com / password123
- **Entrenador**: carlos@example.com / password123

### Deportes Disponibles:
- Fútbol (Principiante)
- Básquetbol (Intermedio)
- Tenis (Avanzado)
- Natación (Principiante)
- Atletismo (Intermedio)

## 🔧 Configuración

### Variables de Entorno (.env)
```env
# Base de datos
DB_HOST=localhost
DB_PORT=3306
DB_NAME=appdeporte
DB_USER=root
DB_PASSWORD=

# JWT
JWT_SECRET=tu_clave_secreta_muy_segura
JWT_EXPIRES_IN=24h

# Servidor
PORT=3000
NODE_ENV=development
```

## 📱 Flujo de Trabajo

1. **Entrenador** crea deportes y horarios
2. **Entrenador** programa sesiones
3. **Cliente** se registra en el sistema
4. **Cliente** hace reservas para sesiones
5. **Entrenador** confirma las reservas
6. **Cliente** realiza pagos
7. **Cliente** deja reseñas
8. **Sistema** envía notificaciones

## 🛠️ Scripts Disponibles

```bash
npm run dev          # Desarrollo
npm start            # Producción
npm run setup-db     # Configurar BD
npm run seed         # Datos de prueba
```

## 📚 Documentación

- **Swagger UI**: http://localhost:3000/api-docs
- **JSON Schema**: http://localhost:3000/api-docs.json
- **Health Check**: http://localhost:3000/api/health

## 🚨 Solución de Problemas

### Error de Conexión BD
- Verificar que XAMPP MySQL esté ejecutándose
- Confirmar credenciales en `.env`
- Ejecutar `node setup-database.js`

### Error de Autenticación
- Verificar token JWT válido
- Confirmar que el token no haya expirado
- Revisar formato del header `Authorization`

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📄 Licencia

MIT License - ver archivo LICENSE para detalles.

---

**Desarrollado con ❤️ para la gestión de entrenamientos deportivos**