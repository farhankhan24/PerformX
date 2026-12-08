
const path = require("path");
require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");

const sequelize = require("./config/database");
const employeeRoutes = require("./routes/employee.routes");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "employee-service",
        status: "UP"
    });
});

//

const authenticate = require("./middlewares/authenticate");

app.get("/api/auth-test", authenticate, (req, res) => {
    res.status(200).json({
        success: true,
        message: "JWT authentication successful",
        authenticatedUser: req.auth.userId,
    });
});

//

app.get("/ready", async (req, res) => {
    try {
        await sequelize.authenticate();

        res.status(200).json({
            success: true,
            service: "employee-service",
            database: "CONNECTED"
        });

    } catch (error) {
        res.status(503).json({
            success: false,
            service: "employee-service",
            database: "DISCONNECTED"
        });
    }
});

app.use("/api/employees", employeeRoutes);

app.use(errorHandler);

const PORT = process.env.PORT;

if (!PORT) {
    throw new Error("PORT is not defined in environment variables (.env)");
}

let server;

async function startServer() {
    try {
        await sequelize.authenticate();

        console.log("Employee Service: Database connected");

        server = app.listen(PORT, () => {
            console.log(`Employee Service running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Unable to start Employee Service:", error);
        process.exit(1);
    }
}

async function shutdown(signal) {
    console.log(`${signal} received. Shutting down...`);

    if (server) {
        await new Promise(resolve => server.close(resolve));
    }

    await sequelize.close();

    process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();

module.exports = app;
