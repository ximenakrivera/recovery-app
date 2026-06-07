const db      = require('../db');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// REGISTRO
const registro = async (req, res) => {
  const { nombre, email, password, rol, telefono, diagnostico, cedula, especialidad } = req.body;

  try {
    // Verificar si el email ya existe
    const [existe] = await db.query(
      'SELECT idUsuario FROM usuarios WHERE email = ?',
      [email]
    );

    if (existe.length > 0) {
      return res.status(409).json({ error: 'El email ya está registrado' });
    }

    // Hashear contraseña
    const hash = await bcrypt.hash(password, 10);
    const idUsuario = uuidv4();

    // Insertar usuario
    await db.query(
      'INSERT INTO usuarios (idUsuario, nombre, email, password, rol, telefono) VALUES (?, ?, ?, ?, ?, ?)',
      [idUsuario, nombre, email, hash, rol, telefono || null]
    );

    // Si es paciente, insertar en tabla pacientes
    if (rol === 'PACIENTE') {
      const idPaciente = uuidv4();
      await db.query(
        'INSERT INTO pacientes (idPaciente, idUsuario, diagnostico) VALUES (?, ?, ?)',
        [idPaciente, idUsuario, diagnostico || 'Sin diagnóstico']
      );
    }

    // Si es fisioterapeuta, insertar en tabla fisioterapeutas
    if (rol === 'FISIOTERAPEUTA') {
      const idFisio = uuidv4();
      await db.query(
        'INSERT INTO fisioterapeutas (idFisio, idUsuario, cedula, especialidad) VALUES (?, ?, ?, ?)',
        [idFisio, idUsuario, cedula || 'Sin cédula', especialidad || 'General']
      );
    }

    // Generar token
    const token = jwt.sign(
      { idUsuario, email, rol },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      token,
      usuario: { idUsuario, nombre, email, rol }
    });

  } catch (error) {
    console.error('Error en registro:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// LOGIN
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Buscar usuario
    const [usuarios] = await db.query(
      'SELECT * FROM usuarios WHERE email = ?',
      [email]
    );

    if (usuarios.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const usuario = usuarios[0];

    // Verificar contraseña
    const passwordValida = await bcrypt.compare(password, usuario.password);

    if (!passwordValida) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    // Generar token
    const token = jwt.sign(
      { idUsuario: usuario.idUsuario, email: usuario.email, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      mensaje: 'Login exitoso',
      token,
      usuario: {
        idUsuario: usuario.idUsuario,
        nombre:    usuario.nombre,
        email:     usuario.email,
        rol:       usuario.rol
      }
    });

  } catch (error) {
    console.error('Error en login:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// PERFIL
const perfil = async (req, res) => {
  try {
    const [usuarios] = await db.query(
      'SELECT idUsuario, nombre, email, rol, telefono FROM usuarios WHERE idUsuario = ?',
      [req.usuario.idUsuario]
    );

    if (usuarios.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.status(200).json(usuarios[0]);

  } catch (error) {
    console.error('Error en perfil:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
const getPaciente = async (req, res) => {
  try {
    const [pacientes] = await db.query(
      `SELECT p.idPaciente, p.diagnostico, p.fechaInicio, p.activo,
              u.nombre, u.email, u.telefono
       FROM pacientes p
       JOIN usuarios u ON p.idUsuario = u.idUsuario
       WHERE p.idUsuario = ?`,
      [req.usuario.idUsuario]
    );

    if (pacientes.length === 0) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    res.status(200).json(pacientes[0]);
  } catch (error) {
    console.error('Error en getPaciente:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
const actualizarPerfil = async (req, res) => {
  const { nombre, telefono, diagnostico } = req.body;
  const idUsuario = req.usuario.idUsuario;

  try {
    // Actualizar datos del usuario
    await db.query(
      'UPDATE usuarios SET nombre = ?, telefono = ? WHERE idUsuario = ?',
      [nombre, telefono || null, idUsuario]
    );

    // Actualizar diagnóstico del paciente si es PACIENTE
    if (diagnostico) {
      await db.query(
        'UPDATE pacientes SET diagnostico = ? WHERE idUsuario = ?',
        [diagnostico, idUsuario]
      );
    }

    res.status(200).json({ mensaje: 'Perfil actualizado correctamente' });

  } catch (error) {
    console.error('Error al actualizar perfil:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { registro, login, perfil, getPaciente, actualizarPerfil };