
const Usuario = require("../models/Usuario");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ================================
// REGISTRAR USUARIO
// ================================
const registrarUsuario = async (req, res) => {
    try {
        const { nombre, email, password } = req.body;

        // Validar campos obligatorios
        if (!nombre || !email || !password) {
            return res.status(400).json({
                error: "Todos los campos son obligatorios"
            });
        }

        // Validar longitud de contraseña
        if (password.length < 8) {
            return res.status(400).json({
                error: "La contraseña debe tener al menos 8 caracteres"
            });
        }

        const correo = email.trim().toLowerCase();

        // Verificar si el usuario ya existe
        const usuarioExistente = await Usuario.findOne({
            email: correo
        });

        if (usuarioExistente) {
            return res.status(409).json({
                error: "El correo electrónico ya está registrado"
            });
        }

        // Crear usuario
        // El modelo Usuario cifra automáticamente la contraseña
        const nuevoUsuario = new Usuario({
            nombre,
            email: correo,
            password
        });

        await nuevoUsuario.save();

        return res.status(201).json({
            mensaje: "Usuario registrado correctamente",
            usuario: {
                id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                email: nuevoUsuario.email
            }
        });

    } catch (error) {
        console.error("Error al registrar usuario:", error);

        return res.status(500).json({
            error: "No fue posible registrar el usuario"
        });
    }
};

// ================================
// INICIAR SESIÓN
// ================================
const iniciarSesion = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "El correo y la contraseña son obligatorios"
            });
        }

        const correo = email.trim().toLowerCase();

        // Buscar usuario incluyendo la contraseña
        const usuario = await Usuario.findOne({
            email: correo
        }).select("+password");

        if (!usuario) {
            return res.status(401).json({
                error: "Credenciales incorrectas"
            });
        }

        // Verificar contraseña con bcrypt
        const passwordValida = await usuario.compararPassword(password);

        if (!passwordValida) {
            return res.status(401).json({
                error: "Credenciales incorrectas"
            });
        }

        // Generar token de autenticación
        const token = jwt.sign(
            {
                id: usuario._id,
                email: usuario.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.status(200).json({
            mensaje: "Inicio de sesión exitoso",
            token,
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email
            }
        });

    } catch (error) {
        console.error("Error al iniciar sesión:", error);

        return res.status(500).json({
            error: "No fue posible iniciar sesión"
        });
    }
};

module.exports = {
    registrarUsuario,
    iniciarSesion
};
