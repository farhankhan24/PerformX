
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const env = require("../config/env");

// Generate short-lived JWT access token
const generateAccessToken = (userId) => {
    return jwt.sign(
        {
            sub: String(userId)
        },
        env.JWT_ACCESS_SECRET,
        {
            expiresIn: env.JWT_ACCESS_EXPIRES_IN,
            issuer: "performx-auth-service",
            audience: "performx-api"
        }
    );
};

// Verify JWT access token
const verifyAccessToken = (token) => {
    return jwt.verify(token, env.JWT_ACCESS_SECRET, {
        issuer: "performx-auth-service",
        audience: "performx-api"
    });
};

// Generate a cryptographically secure opaque refresh token
const generateRefreshToken = () => {
    return crypto.randomBytes(64).toString("hex");
};

// Hash refresh token before storing it in database
const hashToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

// Calculate refresh token expiration date
const getRefreshTokenExpiry = () => {
    const days = env.REFRESH_TOKEN_EXPIRES_DAYS;

    return new Date(
        Date.now() + days * 24 * 60 * 60 * 1000
    );
};

module.exports = {
    generateAccessToken,
    verifyAccessToken,
    generateRefreshToken,
    hashToken,
    getRefreshTokenExpiry
};
