const AppError = require("../utils/AppError");

const validate = (schema, property = "body") => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req[property], {
            abortEarly: false,
            stripUnknown: true,
            convert: true
        });

        if (error) {
            const validationError = new AppError(
                "Request validation failed",
                400,
                "VALIDATION_ERROR"
            );

            validationError.details = error.details.map((detail) => ({
                field: detail.path.join("."),
                message: detail.message
            }));

            return next(validationError);
        }

        req[property] = value;

        next();
    };
};

module.exports = validate;