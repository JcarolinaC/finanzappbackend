
const Configuracion = require("../models/Configuracion");
const Usuario = require("../models/Usuario");

// =====================================
// OBTENER CONFIGURACIÓN DEL USUARIO
// =====================================
const obtenerConfiguracion = async (req, res) => {
    try {
        const usuarioId = req.usuario.id;

        const [usuario, configuracion] = await Promise.all([
            Usuario.findById(usuarioId).select("nombre email"),

            Configuracion.findOneAndUpdate(
                { usuario: usuarioId },
                { $setOnInsert: { usuario: usuarioId } },
                {
                    new: true,
                    upsert: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }
            )
        ]);

        if (!usuario) {
            return res.status(404).json({
                error: "Usuario no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Configuración consultada correctamente",
            usuario: {
                nombre: usuario.nombre,
                email: usuario.email
            },
            configuracion
        });

    } catch (error) {
        console.error("Error al obtener configuración:", error);

        return res.status(500).json({
            error: "No fue posible obtener la configuración"
        });
    }
};


// =====================================
// GUARDAR CONFIGURACIÓN DEL USUARIO
// =====================================
const guardarConfiguracion = async (req, res) => {
    try {
        const usuarioId = req.usuario.id;

        const {
            nombre,
            moneda,
            presupuestoMensual,
            metaAhorro,
            tema,
            alertasPresupuesto,
            resumenFinanciero
        } = req.body;

        // Validar nombre
        if (nombre !== undefined) {
            if (typeof nombre !== "string" || !nombre.trim()) {
                return res.status(400).json({
                    error: "El nombre no puede estar vacío"
                });
            }

            await Usuario.findByIdAndUpdate(
                usuarioId,
                { nombre: nombre.trim() },
                { runValidators: true }
            );
        }

        // Validar moneda
        if (
            moneda !== undefined &&
            !["COP", "USD", "EUR"].includes(moneda)
        ) {
            return res.status(400).json({
                error: "La moneda seleccionada no es válida"
            });
        }

        // Validar tema
        if (
            tema !== undefined &&
            !["oscuro", "claro"].includes(tema)
        ) {
            return res.status(400).json({
                error: "El tema seleccionado no es válido"
            });
        }

        // Validar cantidades
        for (const [campo, valor] of Object.entries({
            presupuestoMensual,
            metaAhorro
        })) {
            if (
                valor !== undefined &&
                (typeof valor !== "number" ||
                    !Number.isFinite(valor) ||
                    valor < 0)
            ) {
                return res.status(400).json({
                    error: `El campo ${campo} debe ser un número igual o mayor que cero`
                });
            }
        }

        // Validar notificaciones
        for (const [campo, valor] of Object.entries({
            alertasPresupuesto,
            resumenFinanciero
        })) {
            if (valor !== undefined && typeof valor !== "boolean") {
                return res.status(400).json({
                    error: `El campo ${campo} debe ser verdadero o falso`
                });
            }
        }

        // Construir únicamente los campos permitidos
        const cambios = {};

        if (moneda !== undefined) cambios.moneda = moneda;
        if (presupuestoMensual !== undefined) {
            cambios.presupuestoMensual = presupuestoMensual;
        }
        if (metaAhorro !== undefined) cambios.metaAhorro = metaAhorro;
        if (tema !== undefined) cambios.tema = tema;
        if (alertasPresupuesto !== undefined) {
            cambios.alertasPresupuesto = alertasPresupuesto;
        }
        if (resumenFinanciero !== undefined) {
            cambios.resumenFinanciero = resumenFinanciero;
        }

        const configuracion = await Configuracion.findOneAndUpdate(
            { usuario: usuarioId },
            {
                $set: cambios,
                $setOnInsert: { usuario: usuarioId }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        const usuarioActualizado = await Usuario.findById(usuarioId)
            .select("nombre email");

        return res.status(200).json({
            mensaje: "Configuración guardada correctamente",
            usuario: usuarioActualizado,
            configuracion
        });

    } catch (error) {
        console.error("Error al guardar configuración:", error);

        return res.status(500).json({
            error: "No fue posible guardar la configuración"
        });
    }
};

module.exports = {
    obtenerConfiguracion,
    guardarConfiguracion
};
