
const mongoose = require("mongoose");

const TransaccionSchema = new mongoose.Schema(
    {
        usuario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Usuario",
            required: true,
        },
        tipo: {
            type: String,
            enum: ["ingreso", "gasto"],
            required: true,
        },
        categoria: {
            type: String,
            required: true,
            trim: true,
        },
        monto: {
            type: Number,
            required: true,
            min: [0.01, "El monto debe ser mayor que cero."],
        },
        descripcion: {
            type: String,
            trim: true,
            default: "",
        },
        fecha: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Transaccion", TransaccionSchema);
