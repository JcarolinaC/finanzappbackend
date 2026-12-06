
const jwt = require("jsonwebtoken");

const verificarToken = (req, res, next) => {
    try {
        // Obtener el encabezado de autorización
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Acceso denegado. Se requiere autenticación."
            });
        }

        // Extraer el token
        const token = authHeader.split(" ")[1];

        // Verificar el token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Guardar los datos del usuario en la solicitud
        req.usuario = {
            id: decoded.id,
            email: decoded.email
        };

        // Continuar con el controlador
        next();

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                error: "La sesión ha expirado. Inicia sesión nuevamente."
            });
        }

        return res.status(401).json({
            error: "Token inválido o no autorizado."
        });
    }
};

module.exports = verificarToken;
