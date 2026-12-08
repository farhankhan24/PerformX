
const Joi = require("joi");

const employeeListSchema = Joi.object({
    page: Joi.number()
        .integer()
        .min(1)
        .default(1),

    limit: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .default(10),

    search: Joi.string()
        .trim()
        .max(100)
        .allow(""),

    department_id: Joi.string()
        .uuid(),

    designation_id: Joi.string()
        .uuid(),

    status: Joi.string().valid(
        "ACTIVE",
        "INACTIVE",
        "ON_LEAVE",
        "TERMINATED"
    ),

    sortBy: Joi.string().valid(
        "createdAt",
        "joining_date",
        "first_name",
        "last_name",
        "employee_code"
    ).default("createdAt"),

    sortOrder: Joi.string()
        .uppercase()
        .valid("ASC", "DESC")
        .default("DESC")
}).unknown(false);

module.exports = { employeeListSchema };
