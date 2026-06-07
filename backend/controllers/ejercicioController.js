const db = require('../db');

// OBTENER TODOS LOS EJERCICIOS
const getEjercicios = async (req, res) => {
  const { tipo, intensidad, lesion } = req.query;

  try {
    let query = 'SELECT * FROM ejercicios WHERE 1=1';
    const params = [];

    if (tipo) {
      query += ' AND tipo = ?';
      params.push(tipo);
    }
    if (intensidad) {
      query += ' AND intensidad = ?';
      params.push(intensidad);
    }
    if (lesion) {
      query += ' AND (lesionTipo = ? OR lesionTipo = "general")';
      params.push(lesion);
    }

    query += ' ORDER BY intensidad ASC, tipo ASC';

    const [ejercicios] = await db.query(query, params);
    res.status(200).json(ejercicios);

  } catch (error) {
    console.error('Error al obtener ejercicios:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getEjercicios };