const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// ========================
//   🔗 CONEXIÓN MONGODB 
// ========================
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✔ Conectado a MongoDB"))
    .catch(err => console.log("❌ Error MongoDB:", err));

// ========================
//   📌 MODELOS
// ========================
const Usuario = mongoose.model("Usuario", new mongoose.Schema({
    email: String,
    password: String
}));

const Transaccion = mongoose.model("Transaccion", new mongoose.Schema({
    tipo: String, // ingreso | gasto
    categoria: String,
    monto: Number,
    fecha: Date
}));

// ========================
//   🔐 LOGIN 
// ========================
app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;

    const user = await Usuario.findOne({ email, password });

    if (!user) return res.status(400).json({ error: "Credenciales incorrectas" });

    res.json({ mensaje: "Login exitoso" });
});

// ========================
//   ➕ Registrar transaccion
// ========================
app.post("/api/transacciones", async (req, res) => {
    const nueva = new Transaccion(req.body);
    await nueva.save();
    res.json({ mensaje: "Transacción guardada" });
});

// ========================
//   📄 Obtener transacciones
// ========================
app.get("/api/transacciones", async (req, res) => {
    const lista = await Transaccion.find();
    res.json(lista);
});

// ========================
//   💰 Obtener balance
// ========================
app.get("/api/balance", async (req, res) => {

    const ingresos = await Transaccion.aggregate([
        { $match: { tipo: "ingreso" } },
        { $group: { _id: null, total: { $sum: "$monto" } } }
    ]);

    const gastos = await Transaccion.aggregate([
        { $match: { tipo: "gasto" } },
        { $group: { _id: null, total: { $sum: "$monto" } } }
    ]);

    res.json({
        ingresos: ingresos[0]?.total || 0,
        gastos: gastos[0]?.total || 0,
        balance: (ingresos[0]?.total || 0) - (gastos[0]?.total || 0)
    });
});

// ========================
//   🟢 SERVIDOR
// ========================
app.listen(3000, () =>
    console.log("🚀 Servidor corriendo en http://localhost:3000")
);