const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Modelo Usuario
const Usuario = sequelize.define('Usuario', {
  id_usuario: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  apellido: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  contrasena: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  rol: {
    type: DataTypes.ENUM('CLIENTE', 'ENTRENADOR'),
    allowNull: true
  },
  creado_en: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'Usuario',
  timestamps: false
});

// Modelo Entrenador
const Entrenador = sequelize.define('Entrenador', {
  id_entrenador: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Usuario,
      key: 'id_usuario'
    }
  },
  especialidad: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  experiencia: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  foto_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  tableName: 'Entrenador',
  timestamps: false
});

// Modelo Cliente
const Cliente = sequelize.define('Cliente', {
  id_cliente: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Usuario,
      key: 'id_usuario'
    }
  },
  telefono: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  direccion: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  fecha_registro: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'Cliente',
  timestamps: false
});

// Modelo Deporte
const Deporte = sequelize.define('Deporte', {
  id_deporte: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  nivel: {
    type: DataTypes.ENUM('PRINCIPIANTE', 'INTERMEDIO', 'AVANZADO'),
    allowNull: true
  }
}, {
  tableName: 'Deporte',
  timestamps: false
});

// Modelo CatalogoEntrenamiento
const CatalogoEntrenamiento = sequelize.define('CatalogoEntrenamiento', {
  id_catalogo: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  nivel: {
    type: DataTypes.ENUM('BASICO', 'INTERMEDIO', 'AVANZADO'),
    allowNull: true
  }
}, {
  tableName: 'CatalogoEntrenamiento',
  timestamps: false
});

// Modelo CatalogoActividades
const CatalogoActividades = sequelize.define('CatalogoActividades', {
  id_actividad: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_entrenador: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Entrenador,
      key: 'id_entrenador'
    }
  },
  id_cliente: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Cliente,
      key: 'id_cliente'
    }
  },
  id_deporte: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Deporte,
      key: 'id_deporte'
    }
  },
  id_catalogo: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: CatalogoEntrenamiento,
      key: 'id_catalogo'
    }
  },
  fecha_inicio: {
    type: DataTypes.DATE,
    allowNull: true
  },
  fecha_fin: {
    type: DataTypes.DATE,
    allowNull: true
  },
  estado: {
    type: DataTypes.ENUM('EN_CURSO', 'FINALIZADO', 'PENDIENTE'),
    allowNull: true
  },
  notas: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'CatalogoActividades',
  timestamps: false
});

// Modelo Horario
const Horario = sequelize.define('Horario', {
  id_horario: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_entrenador: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Entrenador,
      key: 'id_entrenador'
    }
  },
  dia: {
    type: DataTypes.ENUM('LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO','DOMINGO'),
    allowNull: true
  },
  hora_inicio: {
    type: DataTypes.TIME,
    allowNull: true
  },
  hora_fin: {
    type: DataTypes.TIME,
    allowNull: true
  }
}, {
  tableName: 'Horario',
  timestamps: false
});

// Modelo CalendarioDisponibilidad
const CalendarioDisponibilidad = sequelize.define('CalendarioDisponibilidad', {
  id_disponibilidad: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_entrenador: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Entrenador,
      key: 'id_entrenador'
    }
  },
  fecha: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  hora_inicio: {
    type: DataTypes.TIME,
    allowNull: true
  },
  hora_fin: {
    type: DataTypes.TIME,
    allowNull: true
  },
  disponible: {
    type: DataTypes.BOOLEAN,
    allowNull: true
  }
}, {
  tableName: 'CalendarioDisponibilidad',
  timestamps: false
});

// Modelo Sesion
const Sesion = sequelize.define('Sesion', {
  id_sesion: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_horario: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Horario,
      key: 'id_horario'
    }
  },
  fecha: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  cupos_disponibles: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'Sesion',
  timestamps: false
});

// Modelo Reserva
const Reserva = sequelize.define('Reserva', {
  id_reserva: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_cliente: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Cliente,
      key: 'id_cliente'
    }
  },
  id_sesion: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Sesion,
      key: 'id_sesion'
    }
  },
  estado: {
    type: DataTypes.ENUM('PENDIENTE','CONFIRMADA','CANCELADA'),
    allowNull: true
  },
  fecha_reserva: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'Reserva',
  timestamps: false
});

// Modelo Pago
const Pago = sequelize.define('Pago', {
  id_pago: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_reserva: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Reserva,
      key: 'id_reserva'
    }
  },
  monto: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  metodo: {
    type: DataTypes.ENUM('TARJETA','EFECTIVO'),
    allowNull: true
  },
  estado: {
    type: DataTypes.ENUM('PENDIENTE','COMPLETADO'),
    allowNull: true
  },
  fecha_pago: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'Pago',
  timestamps: false
});

// Modelo Reseña
const Reseña = sequelize.define('Reseña', {
  id_reseña: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_reserva: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Reserva,
      key: 'id_reserva'
    }
  },
  id_cliente: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Cliente,
      key: 'id_cliente'
    }
  },
  id_entrenador: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Entrenador,
      key: 'id_entrenador'
    }
  },
  calificacion: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 5
    }
  },
  comentario: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  fecha_reseña: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'Reseña',
  timestamps: false
});

// Modelo Comentario
const Comentario = sequelize.define('Comentario', {
  id_comentario: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_cliente: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Cliente,
      key: 'id_cliente'
    }
  },
  id_reseña: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Reseña,
      key: 'id_reseña'
    }
  },
  contenido: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  fecha_comentario: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'Comentario',
  timestamps: false
});

// Modelo RetroalimentacionApp
const RetroalimentacionApp = sequelize.define('RetroalimentacionApp', {
  id_feedback: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Usuario,
      key: 'id_usuario'
    }
  },
  mensaje: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tipo: {
    type: DataTypes.ENUM('SUGERENCIA','REPORTE_ERROR'),
    allowNull: true
  },
  fecha_feedback: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'RetroalimentacionApp',
  timestamps: false
});

// Modelo Notificacion
const Notificacion = sequelize.define('Notificacion', {
  id_notificacion: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Usuario,
      key: 'id_usuario'
    }
  },
  mensaje: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tipo: {
    type: DataTypes.ENUM('RESERVA','PAGO','GENERAL'),
    allowNull: true
  },
  leido: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  fecha_envio: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'Notificacion',
  timestamps: false
});

// Tabla de relación Many-to-Many: Entrenador_Deporte
const Entrenador_Deporte = sequelize.define('Entrenador_Deporte', {
  id_entrenador: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: Entrenador,
      key: 'id_entrenador'
    }
  },
  id_deporte: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: Deporte,
      key: 'id_deporte'
    }
  }
}, {
  tableName: 'Entrenador_Deporte',
  timestamps: false
});

// Definir relaciones
Usuario.hasOne(Cliente, { foreignKey: 'id_usuario' });
Cliente.belongsTo(Usuario, { foreignKey: 'id_usuario' });

Usuario.hasOne(Entrenador, { foreignKey: 'id_usuario' });
Entrenador.belongsTo(Usuario, { foreignKey: 'id_usuario' });

Usuario.hasMany(RetroalimentacionApp, { foreignKey: 'id_usuario' });
RetroalimentacionApp.belongsTo(Usuario, { foreignKey: 'id_usuario' });

Usuario.hasMany(Notificacion, { foreignKey: 'id_usuario' });
Notificacion.belongsTo(Usuario, { foreignKey: 'id_usuario' });

Cliente.hasMany(CatalogoActividades, { foreignKey: 'id_cliente' });
CatalogoActividades.belongsTo(Cliente, { foreignKey: 'id_cliente' });

Cliente.hasMany(Reserva, { foreignKey: 'id_cliente' });
Reserva.belongsTo(Cliente, { foreignKey: 'id_cliente' });

Cliente.hasMany(Reseña, { foreignKey: 'id_cliente' });
Reseña.belongsTo(Cliente, { foreignKey: 'id_cliente' });

Cliente.hasMany(Comentario, { foreignKey: 'id_cliente' });
Comentario.belongsTo(Cliente, { foreignKey: 'id_cliente' });

Entrenador.hasMany(CatalogoActividades, { foreignKey: 'id_entrenador' });
CatalogoActividades.belongsTo(Entrenador, { foreignKey: 'id_entrenador' });

Entrenador.hasMany(Horario, { foreignKey: 'id_entrenador' });
Horario.belongsTo(Entrenador, { foreignKey: 'id_entrenador' });

Entrenador.hasMany(CalendarioDisponibilidad, { foreignKey: 'id_entrenador' });
CalendarioDisponibilidad.belongsTo(Entrenador, { foreignKey: 'id_entrenador' });

Entrenador.hasMany(Reseña, { foreignKey: 'id_entrenador' });
Reseña.belongsTo(Entrenador, { foreignKey: 'id_entrenador' });

Deporte.hasMany(CatalogoActividades, { foreignKey: 'id_deporte' });
CatalogoActividades.belongsTo(Deporte, { foreignKey: 'id_deporte' });

CatalogoEntrenamiento.hasMany(CatalogoActividades, { foreignKey: 'id_catalogo' });
CatalogoActividades.belongsTo(CatalogoEntrenamiento, { foreignKey: 'id_catalogo' });

Horario.hasMany(Sesion, { foreignKey: 'id_horario' });
Sesion.belongsTo(Horario, { foreignKey: 'id_horario' });

Sesion.hasMany(Reserva, { foreignKey: 'id_sesion' });
Reserva.belongsTo(Sesion, { foreignKey: 'id_sesion' });

Reserva.hasOne(Pago, { foreignKey: 'id_reserva' });
Pago.belongsTo(Reserva, { foreignKey: 'id_reserva' });

Reserva.hasOne(Reseña, { foreignKey: 'id_reserva' });
Reseña.belongsTo(Reserva, { foreignKey: 'id_reserva' });

Reseña.hasMany(Comentario, { foreignKey: 'id_reseña' });
Comentario.belongsTo(Reseña, { foreignKey: 'id_reseña' });

// Relaciones Many-to-Many
Entrenador.belongsToMany(Deporte, { through: Entrenador_Deporte, foreignKey: 'id_entrenador' });
Deporte.belongsToMany(Entrenador, { through: Entrenador_Deporte, foreignKey: 'id_deporte' });

module.exports = {
  Usuario,
  Cliente,
  Entrenador,
  Deporte,
  CatalogoEntrenamiento,
  CatalogoActividades,
  Horario,
  CalendarioDisponibilidad,
  Sesion,
  Reserva,
  Pago,
  Reseña,
  Comentario,
  RetroalimentacionApp,
  Notificacion,
  Entrenador_Deporte
};