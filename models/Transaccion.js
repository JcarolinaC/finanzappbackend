const mongoose = require("mongoose");

const TransaccionSchema = new mongoose.Schema({
    tipo: {
        type: String,
        enum: ["ingreso", "gasto"],
        required: true,
    },
    categoria: {
        type: String,
        required: true,
    },
    monto: {
        type: Number,
        required: true,
    },
    descripcion: {
        type: String,
    },
    fecha: {
        type: Date,
        default: Date.now,
    }
});

module.exports = mongoose.model("Transaccion", TransaccionSchema);