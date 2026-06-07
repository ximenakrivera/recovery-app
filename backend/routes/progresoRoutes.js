const express     = require('express');
const router      = express.Router();
const verifyToken = require('../middlewares/verifyToken');
const { registrarProgreso, getProgreso } = require('../controllers/progresoController');

router.post('/', verifyToken, registrarProgreso);
router.get('/',  verifyToken, getProgreso);

module.exports = router;