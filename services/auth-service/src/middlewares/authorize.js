
const AppError = require("../utils/AppError");

const authorize = (requiredPermission) => {
    return (req, res, next) => {
        // Authentication must run before authorization
        if (!req.user) {
            return next(
                new AppError(
                    "Authentication required",
                    401,
                    "UNAUTHENTICATED"
                )
            );
        }

        // Check whether the user has the required permission
        if (!req.user.permissions.includes(requiredPermission)) {
            return next(
                new AppError(
                    "You do not have permission to perform this action",
                    403,
                    "FORBIDDEN"
                )
            );
        }

        next();
    };
};

module.exports = authorize;
