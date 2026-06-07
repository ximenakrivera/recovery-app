const db = require('./db');

async function testConexion() {
  try {
    const [rows] = await db.query('SELECT 1 + 1 AS resultado');
    console.log('✓ Conexión a MySQL exitosa. Resultado:', rows[0].resultado);
    process.exit(0);
  } catch (error) {
    console.error('✗ Error de conexión:', error.message);
    process.exit(1);
  }
}

testConexion();