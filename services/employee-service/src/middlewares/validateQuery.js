
const validateQuery = (schema) => {
    return (req, res, next) => {

        const { error, value } = schema.validate(req.query, {
            abortEarly: false,
            convert: true,
            stripUnknown: false
        });

        if (error) {
            return res.status(400).json({
                success: false,
                message: "Invalid query parameters",
                errors: error.details.map((detail) => ({
                    field: detail.path.join("."),
                    message: detail.message
                }))
            });
        }

        // Keep validated and defaulted values separate
        // from Express's req.query object.
        req.validatedQuery = value;

        next();
    };
};

module.exports = validateQuery;
