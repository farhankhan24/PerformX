
const swaggerUi = require("swagger-ui-express");

const swaggerDocument = {
    openapi: "3.0.3",

    info: {
        title: "PerformX Employee Service API",
        version: "1.0.0",
        description: "Employee management microservice API documentation"
    },

    servers: [
        {
            url: "http://localhost:4001",
            description: "Local development server"
        }
    ],

    tags: [
        {
            name: "Health",
            description: "Service health and readiness"
        },
        {
            name: "Employees",
            description: "Employee management APIs"
        }
    ],

    paths: {
        "/health": {
            get: {
                tags: ["Health"],
                summary: "Check service health",
                responses: {
                    200: {
                        description: "Service is running"
                    }
                }
            }
        },

        "/ready": {
            get: {
                tags: ["Health"],
                summary: "Check database readiness",
                responses: {
                    200: {
                        description: "Service is ready"
                    },
                    503: {
                        description: "Service is not ready"
                    }
                }
            }
        },

        "/api/employees": {
            get: {
                tags: ["Employees"],
                summary: "Employee module placeholder",
                description: "Actual employee listing will be implemented in Phase 3.",
                responses: {
                    200: {
                        description: "Employee module is reachable"
                    }
                }
            }
        }
    }
};

module.exports = {
    swaggerUi,
    swaggerDocument
};
