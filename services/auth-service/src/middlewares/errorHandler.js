const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;

    const response = {
        success: false,
        message: err.isOperational
            ? err.message
            : "Internal server error",
        code: err.code || "INTERNAL_ERROR"
    };

    // Include validation details when available
    if (err.details) {
        response.details = err.details;
    }

    // Log unexpected server errors
    if (!err.isOperational) {
        console.error(err);
    }

    // Avoid attempting to send another response
    if (res.headersSent) {
        return next(err);
    }

    res.status(statusCode).json(response);
};

module.exports = errorHandler;