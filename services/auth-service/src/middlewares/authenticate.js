
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const userRepository = require("../repositories/user.repository");

const {
    verifyAccessToken
} = require("../services/token.service");

const authenticate = asyncHandler(async (req, res, next) => {
    // 1. Get Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError(
            "Access token is required",
            401,
            "ACCESS_TOKEN_REQUIRED"
        );
    }

    // 2. Extract JWT
    const token = authHeader.split(" ")[1];

    if (!token) {
        throw new AppError(
            "Access token is required",
            401,
            "ACCESS_TOKEN_REQUIRED"
        );
    }

    // 3. Verify JWT
    let decoded;

    try {
        decoded = verifyAccessToken(token);
    } catch (error) {
        throw new AppError(
            "Invalid or expired access token",
            401,
            "INVALID_ACCESS_TOKEN"
        );
    }

    // 4. Get user from database
    const user = await userRepository.findById(decoded.sub);

    if (!user) {
        throw new AppError(
            "User not found or account is unavailable",
            401,
            "UNAUTHENTICATED"
        );
    }

    // 5. Attach authenticated user to request
    req.user = {
    id: user.id,
    email: user.email,

    roles: user.roles.map((role) => role.name),

    permissions: [
        ...new Set(
            user.roles.flatMap((role) =>
                role.permissions.map((permission) => permission.name)
            )
        )
    ]
};

    // 6. Continue to next middleware/controller
    next();
});

module.exports = authenticate;
