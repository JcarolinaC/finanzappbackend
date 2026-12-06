
const mongoose = require("mongoose");
const Transaccion = require("../models/Transaccion");

// Campos que el usuario puede registrar o modificar
const obtenerDatosPermitidos = (datos) => {
    const { tipo, categoria, monto, descripcion, fecha } = datos;

    const permitidos = {};

    if (tipo !== undefined) permitidos.tipo = tipo;
    if (categoria !== undefined) permitidos.categoria = categoria;
    if (monto !== undefined) permitidos.monto = monto;
    if (descripcion !== undefined) permitidos.descripcion = descripcion;
    if (fecha !== undefined) permitidos.fecha = fecha;

    return permitidos;
};

// Validar los datos de una transacción
const validarTransaccion = (datos, completa = true) => {
    if (completa && (!datos.tipo || !datos.categoria || datos.monto === undefined)) {
        return "Tipo, categoría y monto son obligatorios";
    }

    if (datos.tipo !== undefined &&
        !["ingreso", "gasto"].includes(datos.tipo)) {
        return "El tipo debe ser ingreso o gasto";
    }

    if (datos.categoria !== undefined &&
        (typeof datos.categoria !== "string" || !datos.categoria.trim())) {
        return "La categoría no es válida";
    }

    if (datos.monto !== undefined &&
        (!Number.isFinite(datos.monto) || datos.monto <= 0)) {
        return "El monto debe ser un número mayor que cero";
    }

    if (datos.descripcion !== undefined &&
        typeof datos.descripcion !== "string") {
        return "La descripción debe ser un texto";
    }

    if (datos.fecha !== undefined &&
        Number.isNaN(Date.parse(datos.fecha))) {
        return "La fecha no es válida";
    }

    return null;
};

// ================================
// CREAR TRANSACCIÓN
// ================================
exports.crearTransaccion = async (req, res) => {
    try {
        const datos = obtenerDatosPermitidos(req.body);
        const errorValidacion = validarTransaccion(datos);

        if (errorValidacion) {
            return res.status(400).json({ error: errorValidacion });
        }

        const nuevaTransaccion = await Transaccion.create({
            ...datos,
            usuario: req.usuario.id
        });

        return res.status(201).json({
            mensaje: "Transacción creada correctamente",
            transaccion: nuevaTransaccion
        });

    } catch (error) {
        console.error("Error al crear transacción:", error);

        return res.status(500).json({
            error: "Error al crear transacción"
        });
    }
};

// ================================
// OBTENER TRANSACCIONES DEL USUARIO
// ================================
exports.obtenerTransacciones = async (req, res) => {
    try {
        const transacciones = await Transaccion.find({
            usuario: req.usuario.id
        }).sort({ fecha: -1 });

        return res.status(200).json(transacciones);

    } catch (error) {
        console.error("Error al obtener transacciones:", error);

        return res.status(500).json({
            error: "Error al obtener transacciones"
        });
    }
};

// ================================
// OBTENER UNA TRANSACCIÓN
// ================================
exports.obtenerTransaccion = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                error: "Identificador de transacción no válido"
            });
        }

        const transaccion = await Transaccion.findOne({
            _id: id,
            usuario: req.usuario.id
        });

        if (!transaccion) {
            return res.status(404).json({
                error: "Transacción no encontrada"
            });
        }

        return res.status(200).json(transaccion);

    } catch (error) {
        console.error("Error al obtener transacción:", error);

        return res.status(500).json({
            error: "Error al obtener transacción"
        });
    }
};

// ================================
// ACTUALIZAR TRANSACCIÓN
// ================================
exports.actualizarTransaccion = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                error: "Identificador de transacción no válido"
            });
        }

        const datos = obtenerDatosPermitidos(req.body);

        if (Object.keys(datos).length === 0) {
            return res.status(400).json({
                error: "No se enviaron datos para actualizar"
            });
        }

        const errorValidacion = validarTransaccion(datos, false);

        if (errorValidacion) {
            return res.status(400).json({ error: errorValidacion });
        }

        const transaccionActualizada = await Transaccion.findOneAndUpdate(
            {
                _id: id,
                usuario: req.usuario.id
            },
            datos,
            {
                new: true,
                runValidators: true
            }
        );

        if (!transaccionActualizada) {
            return res.status(404).json({
                error: "Transacción no encontrada"
            });
        }

        return res.status(200).json({
            mensaje: "Transacción actualizada correctamente",
            transaccion: transaccionActualizada
        });

    } catch (error) {
        console.error("Error al actualizar transacción:", error);

        return res.status(500).json({
            error: "Error al actualizar transacción"
        });
    }
};

// ================================
// ELIMINAR TRANSACCIÓN
// ================================
exports.eliminarTransaccion = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                error: "Identificador de transacción no válido"
            });
        }

        const transaccionEliminada = await Transaccion.findOneAndDelete({
            _id: id,
            usuario: req.usuario.id
        });

        if (!transaccionEliminada) {
            return res.status(404).json({
                error: "Transacción no encontrada"
            });
        }

        return res.status(200).json({
            mensaje: "Transacción eliminada correctamente"
        });

    } catch (error) {
        console.error("Error al eliminar transacción:", error);

        return res.status(500).json({
            error: "Error al eliminar transacción"
        });
    }
};

// ================================
// OBTENER BALANCE DEL USUARIO
// ================================
exports.obtenerBalance = async (req, res) => {
    try {
        const resultado = await Transaccion.aggregate([
            {
                $match: {
                    usuario: new mongoose.Types.ObjectId(req.usuario.id)
                }
            },
            {
                $group: {
                    _id: "$tipo",
                    total: { $sum: "$monto" }
                }
            }
        ]);

        const ingresos = resultado.find(
            item => item._id === "ingreso"
        )?.total || 0;

        const gastos = resultado.find(
            item => item._id === "gasto"
        )?.total || 0;

        return res.status(200).json({
            ingresos,
            gastos,
            balance: ingresos - gastos
        });

    } catch (error) {
        console.error("Error al calcular balance:", error);

        return res.status(500).json({
            error: "Error al calcular el balance"
        });
    }
};
