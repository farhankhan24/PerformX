
function errorHandler(err, req, res, next) {

    console.error({
        message: err.message,
        path: req.originalUrl,
        method: req.method
    });

    if (err.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({
            success: false,
            message: "Employee with this information already exists"
        });
    }

    if (err.name === "SequelizeValidationError") {
        return res.status(400).json({
            success: false,
            message: "Database validation failed",
            errors: err.errors.map(error => ({
                field: error.path,
                message: error.message
            }))
        });
    }

    if (err.message === "Employee not found") {
        return res.status(404).json({
            success: false,
            message: err.message
        });
    }

    if (err.message === "Employee email already exists") {
        return res.status(409).json({
            success: false,
            message: err.message
        });
    }

    //
    if (err.statusCode) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message
        });
    }
    //
    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
}

module.exports = errorHandler;
