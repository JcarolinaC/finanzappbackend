
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGO_URI;

        if (!mongoURI) {
            throw new Error("La variable MONGO_URI no está definida.");
        }

        const connection = await mongoose.connect(mongoURI);

        console.log(
            `MongoDB conectado correctamente: ${connection.connection.host}`
        );

        return connection;

    } catch (error) {
        console.error("Error al conectar con MongoDB:", error.message);
        throw error;
    }
};

module.exports = connectDB;
