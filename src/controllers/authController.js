const { Usuario, Cliente, Entrenador } = require('../models');
const { generateToken, hashPassword, verifyPassword } = require('../middleware/auth');

// Registro de usuario
const register = async (req, res) => {
  try {
    const { nombre, apellido, email, password, role, ...roleSpecificData } = req.body;

    // Verificar si el email ya existe
    const existingUser = await Usuario.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'El email ya está registrado'
      });
    }

    // Hash de la contraseña
    const hashedPassword = await hashPassword(password);

    // Crear usuario
    const usuario = await Usuario.create({
      nombre,
      apellido,
      email,
      contrasena: hashedPassword,
      rol: role.toUpperCase()
    });

    // Crear registro específico según el rol
    if (role === 'cliente') {
      await Cliente.create({
        id_usuario: usuario.id_usuario,
        telefono: roleSpecificData.telefono || null,
        direccion: roleSpecificData.direccion || null
      });
    } else if (role === 'entrenador') {
      await Entrenador.create({
        id_usuario: usuario.id_usuario,
        especialidad: roleSpecificData.especialidad || null,
        experiencia: roleSpecificData.experiencia || null,
        descripcion: roleSpecificData.descripcion || null,
        foto_url: roleSpecificData.foto_url || null
      });
    }

    // Generar token
    const token = generateToken(usuario.id_usuario, role);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: {
        user: {
          id: usuario.id_usuario,
          nombre: usuario.nombre,
          apellido: usuario.apellido,
          email: usuario.email,
          role: role
        },
        token
      }
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Login de usuario
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscar usuario con sus relaciones
    const usuario = await Usuario.findOne({
      where: { email },
      include: [
        { model: Cliente, required: false },
        { model: Entrenador, required: false }
      ]
    });

    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar contraseña
    const isPasswordValid = await verifyPassword(password, usuario.contrasena);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Determinar rol
    let role = usuario.rol ? usuario.rol.toLowerCase() : 'user';

    // Generar token
    const token = generateToken(usuario.id_usuario, role);

    res.json({
      success: true,
      message: 'Login exitoso',
      data: {
        user: {
          id: usuario.id_usuario,
          nombre: usuario.nombre,
          apellido: usuario.apellido,
          email: usuario.email,
          role: role,
          clienteId: usuario.Cliente?.id_cliente,
          entrenadorId: usuario.Entrenador?.id_entrenador
        },
        token
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener perfil del usuario autenticado
const getProfile = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.user.id, {
      include: [
        { model: Cliente, required: false },
        { model: Entrenador, required: false }
      ],
      attributes: { exclude: ['contrasena'] } // Excluir contraseña
    });

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      data: {
        user: {
          id: usuario.id_usuario,
          nombre: usuario.nombre,
          apellido: usuario.apellido,
          email: usuario.email,
          role: req.user.role,
          clienteId: usuario.Cliente?.id_cliente,
          entrenadorId: usuario.Entrenador?.id_entrenador,
          cliente: usuario.Cliente,
          entrenador: usuario.Entrenador
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar perfil del usuario
const updateProfile = async (req, res) => {
  try {
    const { nombre, apellido, email } = req.body;
    const userId = req.user.id;

    // Verificar si el email ya existe en otro usuario
    if (email) {
      const existingUser = await Usuario.findOne({
        where: { email, id_usuario: { [require('sequelize').Op.ne]: userId } }
      });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'El email ya está en uso por otro usuario'
        });
      }
    }

    // Actualizar usuario
    await Usuario.update(
      { nombre, apellido, email },
      { where: { id_usuario: userId } }
    );

    // Si es cliente, actualizar datos específicos
    if (req.user.role === 'cliente' && req.body.telefono !== undefined) {
      await Cliente.update(
        { telefono: req.body.telefono, direccion: req.body.direccion },
        { where: { id_usuario: userId } }
      );
    }

    // Si es entrenador, actualizar datos específicos
    if (req.user.role === 'entrenador') {
      const updateData = {};
      if (req.body.especialidad !== undefined) updateData.especialidad = req.body.especialidad;
      if (req.body.experiencia !== undefined) updateData.experiencia = req.body.experiencia;
      if (req.body.descripcion !== undefined) updateData.descripcion = req.body.descripcion;
      if (req.body.foto_url !== undefined) updateData.foto_url = req.body.foto_url;

      if (Object.keys(updateData).length > 0) {
        await Entrenador.update(updateData, { where: { id_usuario: userId } });
      }
    }

    res.json({
      success: true,
      message: 'Perfil actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Cambiar contraseña
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    // Obtener usuario actual
    const usuario = await Usuario.findByPk(userId);
    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Verificar contraseña actual
    const isCurrentPasswordValid = await verifyPassword(currentPassword, usuario.contrasena);
    if (!isCurrentPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Contraseña actual incorrecta'
      });
    }

    // Hash de la nueva contraseña
    const hashedNewPassword = await hashPassword(newPassword);

    // Actualizar contraseña
    await Usuario.update(
      { contrasena: hashedNewPassword },
      { where: { id_usuario: userId } }
    );

    res.json({
      success: true,
      message: 'Contraseña actualizada exitosamente'
    });
  } catch (error) {
    console.error('Error al cambiar contraseña:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword
};
