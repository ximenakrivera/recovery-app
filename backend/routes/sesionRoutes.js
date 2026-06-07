const express     = require('express');
const router      = express.Router();
const verifyToken = require('../middlewares/verifyToken');
const { registrarSesion, getSesiones, getSesionHoy } = require('../controllers/sesionController');

router.post('/',    verifyToken, registrarSesion);
router.get('/',     verifyToken, getSesiones);
router.get('/hoy',  verifyToken, getSesionHoy);

module.exports = router;