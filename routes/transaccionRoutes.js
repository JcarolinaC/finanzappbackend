const express = require("express");
const router = express.Router();
const {
    crearTransaccion,
    obtenerTransacciones,
    obtenerTransaccion,
    actualizarTransaccion,
    eliminarTransaccion
} = require("../controllers/transaccionController");

router.post("/", crearTransaccion);      // Crear
router.get("/", obtenerTransacciones);   // Obtener todas
router.get("/:id", obtenerTransaccion);  // Obtener una
router.put("/:id", actualizarTransaccion); // Editar
router.delete("/:id", eliminarTransaccion); // Eliminar

module.exports = router;