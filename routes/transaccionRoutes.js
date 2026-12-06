
const express = require("express");
const router = express.Router();

const verificarToken = require("../middleware/authMiddleware");

const {
    crearTransaccion,
    obtenerTransacciones,
    obtenerTransaccion,
    actualizarTransaccion,
    eliminarTransaccion,
    obtenerBalance
} = require("../controllers/transaccionController");

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Crear transacción
router.post("/", crearTransaccion);

// Consultar transacciones
router.get("/", obtenerTransacciones);

// Consultar balance
router.get("/balance", obtenerBalance);

// Consultar una transacción
router.get("/:id", obtenerTransaccion);

// Actualizar transacción
router.put("/:id", actualizarTransaccion);

// Eliminar transacción
router.delete("/:id", eliminarTransaccion);

module.exports = router;
