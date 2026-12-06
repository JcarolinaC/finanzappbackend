
const mongoose = require("mongoose");

const ConfiguracionSchema = new mongoose.Schema(
    {
        usuario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Usuario",
            required: true,
            unique: true
        },

        moneda: {
            type: String,
            enum: ["COP", "USD", "EUR"],
            default: "COP"
        },

        presupuestoMensual: {
            type: Number,
            min: 0,
            default: 0
        },

        metaAhorro: {
            type: Number,
            min: 0,
            default: 0
        },

        tema: {
            type: String,
            enum: ["oscuro", "claro"],
            default: "oscuro"
        },

        alertasPresupuesto: {
            type: Boolean,
            default: false
        },

        resumenFinanciero: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Configuracion", ConfiguracionSchema);
