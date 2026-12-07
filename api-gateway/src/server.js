
require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");

const {
    createProxyMiddleware
} = require("http-proxy-middleware");

const {
    swaggerUi,
    swaggerDocument
} = require("./docs/swagger");

const app = express();

const PORT = process.env.PORT || 4000;

const EMPLOYEE_SERVICE_URL =
    process.env.EMPLOYEE_SERVICE_URL ||
    "http://localhost:4001";

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Gateway Swagger
app.use(
    "/docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument)
);

app.get("/openapi.json", (req, res) => {
    res.json(swaggerDocument);
});

// Gateway health
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "api-gateway",
        status: "UP"
    });
});

// Proxy employee requests
app.use(
    "/api/employees",
    createProxyMiddleware({
        target: EMPLOYEE_SERVICE_URL,
        changeOrigin: true,

        on: {
            error: (error, req, res) => {
                console.error(
                    "Employee Service proxy error:",
                    error.message
                );

                if (!res.headersSent) {
                    res.writeHead(502, {
                        "Content-Type": "application/json"
                    });
                }

                res.end(JSON.stringify({
                    success: false,
                    message: "Employee Service unavailable"
                }));
            }
        }
    })
);

app.listen(PORT, "0.0.0.0", () => {
    console.log(`API Gateway running on port ${PORT}`);

    console.log(
        `Swagger: http://localhost:${PORT}/docs`
    );
});
