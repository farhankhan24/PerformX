
const Joi = require("joi");

const assignManagerSchema = Joi.object({
    reporting_manager_id: Joi.string()
        .uuid()
        .allow(null)
        .required()
}).unknown(false);

module.exports = {
    assignManagerSchema
};
