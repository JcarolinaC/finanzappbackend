
const express = require("express");
const router = express.Router();

const verificarToken = require("../middleware/authMiddleware");

const {
    obtenerConfiguracion,
    guardarConfiguracion
} = require("../controllers/configuracionController");

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Consultar preferencias
router.get("/", obtenerConfiguracion);

// Guardar preferencias
router.put("/", guardarConfiguracion);

module.exports = router;
