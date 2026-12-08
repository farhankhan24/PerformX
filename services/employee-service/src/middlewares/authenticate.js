
const jwt = require("jsonwebtoken");

const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // Check Authorization header
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required",
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is missing",
            });
        }

        const secret = process.env.JWT_ACCESS_SECRET;

        if (!secret) {
            console.error("JWT_ACCESS_SECRET is not configured");

            return res.status(500).json({
                success: false,
                message: "Authentication configuration error",
            });
        }

        // Verify JWT using Auth Service contract
        const decoded = jwt.verify(token, secret, {
            algorithms: ["HS256"],
            issuer: process.env.JWT_ISSUER || "performx-auth-service",
            audience: process.env.JWT_AUDIENCE || "performx-api",
        });

        // Ensure token contains a user identity
        if (!decoded.sub || typeof decoded.sub !== "string") {
            return res.status(401).json({
                success: false,
                message: "Invalid token identity",
            });
        }

        // Attach authenticated identity to request
        req.auth = {
            userId: decoded.sub,
        };

        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Access token has expired",
            });
        }

        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token",
            });
        }

        next(error);
    }
};

module.exports = authenticate;
