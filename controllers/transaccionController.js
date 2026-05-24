const Transaccion = require("../models/Transaccion");

// Crear 
exports.crearTransaccion = async (req, res) => {
    try {
        const nuevaTransaccion = await Transaccion.create(req.body);
        res.json(nuevaTransaccion);
    } catch (error) {
        res.status(500).json({ error: "Error al crear transacción" });
    }
};

// Obtener todas
exports.obtenerTransacciones = async (req, res) => {
    try {
        const transacciones = await Transaccion.find().sort({ fecha: -1 });
        res.json(transacciones);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener transacciones" });
    }
};

// Obtener una
exports.obtenerTransaccion = async (req, res) => {
    try {
        const transaccion = await Transaccion.findById(req.params.id);
        res.json(transaccion);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener transacción" });
    }
};

// Editar
exports.actualizarTransaccion = async (req, res) => {
    try {
        const transaccionActualizada = await Transaccion.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        res.json(transaccionActualizada);
    } catch (error) {
        res.status(500).json({ error: "Error al actualizar transacción" });
    }
};

// Eliminar
exports.eliminarTransaccion = async (req, res) => {
    try {
        await Transaccion.findByIdAndDelete(req.params.id);
        res.json({ mensaje: "Transacción eliminada" });
    } catch (error) {
        res.status(500).json({ error: "Error al eliminar transacción" });
    }
};