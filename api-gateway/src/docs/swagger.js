
const swaggerUi = require("swagger-ui-express");

const swaggerDocument = {
    openapi: "3.0.3",

    info: {
        title: "PerformX API Gateway",
        version: "1.0.0",
        description: "Central entry point for PerformX microservices"
    },

    servers: [
        {
            url: "http://localhost:4000",
            description: "Local API Gateway"
        }
    ],

    paths: {
        "/health": {
            get: {
                summary: "Check API Gateway health",
                responses: {
                    200: {
                        description: "Gateway is running"
                    }
                }
            }
        },

        "/api/employees/health": {
            get: {
                summary: "Check Employee Service through Gateway",
                responses: {
                    200: {
                        description: "Employee Service is reachable"
                    },
                    502: {
                        description: "Employee Service unavailable"
                    }
                }
            }
        },

        "/api/employees": {
            get: {
                summary: "Access Employee Service",
                responses: {
                    200: {
                        description: "Employee endpoint response"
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
