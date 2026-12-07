
require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");

const sequelize = require("./config/database");

const {
    swaggerUi,
    swaggerDocument
} = require("./docs/swagger");

const app = express();

const PORT = process.env.PORT || 4001;

let databaseConnected = false;

// Security and middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));

// Swagger documentation
app.use(
    "/docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument)
);

// OpenAPI JSON
app.get("/openapi.json", (req, res) => {
    res.json(swaggerDocument);
});

// Basic health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "employee-service",
        status: "UP",
        timestamp: new Date().toISOString()
    });
});

// Readiness check
app.get("/ready", (req, res) => {
    if (!databaseConnected) {
        return res.status(503).json({
            success: false,
            service: "employee-service",
            status: "NOT_READY",
            database: "DISCONNECTED"
        });
    }

    return res.status(200).json({
        success: true,
        service: "employee-service",
        status: "READY",
        database: "CONNECTED"
    });
});

// Temporary employee endpoint
app.get("/api/employees", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Employee module will be implemented in Phase 3.",
        data: []
    });
});

// Graceful shutdown
let server;

async function shutdown(signal) {
    console.log(`${signal} received. Shutting down...`);

    if (server) {
        server.close(async () => {
            try {
                await sequelize.close();
                console.log("Database connections closed.");
                process.exit(0);
            } catch (error) {
                console.error("Shutdown error:", error);
                process.exit(1);
            }
        });
    } else {
        await sequelize.close();
        process.exit(0);
    }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Start application
async function startServer() {
    try {
        await sequelize.authenticate();

        databaseConnected = true;

        console.log("MySQL connected successfully.");

        server = app.listen(PORT, "0.0.0.0", () => {
            console.log(
                `Employee Service running on port ${PORT}`
            );

            console.log(
                `Swagger: http://localhost:${PORT}/docs`
            );
        });

    } catch (error) {
        console.error("Unable to start Employee Service:", error);
        process.exit(1);
    }
}

startServer();
