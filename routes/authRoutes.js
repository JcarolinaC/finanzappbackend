
const express = require("express");

const router = express.Router();

const {
    registrarUsuario,
    iniciarSesion
} = require("../controllers/authController");

// ================================
// RUTA PARA REGISTRAR USUARIOS
// ================================
router.post("/registro", registrarUsuario);

// ================================
// RUTA PARA INICIAR SESIÓN
// ================================
router.post("/login", iniciarSesion);

module.exports = router;
