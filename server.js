
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const transaccionRouter = require("./routes/transaccionRoutes");
const configuracionRoutes = require("./routes/configuracionRoutes");

const app = express();

const PORT = process.env.PORT || 3000;

// ================================
// CONFIGURACIÓN GENERAL
// ================================
app.use(cors());
app.use(express.json());

// ================================
// RUTA DE VERIFICACIÓN
// ================================
app.get("/", (req, res) => {
    res.json({
        mensaje: "API de FinanzAPP funcionando correctamente"
    });
});

// ================================
// RUTAS DE AUTENTICACIÓN
// ================================
app.use("/api/auth", authRoutes);

// ================================
// RUTAS DE TRANSACCIONES
// ================================
app.use("/api/transacciones", transaccionRouter);

// ================================
// RUTAS DE CONFIGURACIÓN
// ================================
app.use("/api/configuracion", configuracionRoutes);

// ================================
// INICIAR SERVIDOR
// ================================
const iniciarServidor = async () => {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET no está configurada en .env");
        }

        await connectDB();

        app.listen(PORT, () => {
            console.log(`FinanzAPP API ejecutándose en http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("No se pudo iniciar FinanzAPP:", error.message);
        process.exit(1);
    }
};

iniciarServidor();
