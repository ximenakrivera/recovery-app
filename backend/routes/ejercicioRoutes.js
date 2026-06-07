const express         = require('express');
const router          = express.Router();
const verifyToken     = require('../middlewares/verifyToken');
const { getEjercicios } = require('../controllers/ejercicioController');

router.get('/', verifyToken, getEjercicios);

module.exports = router;