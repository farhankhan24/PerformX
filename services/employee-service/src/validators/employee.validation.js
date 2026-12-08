
const Joi = require("joi");

const employeeFields = {
    employee_code: Joi.string().trim().min(2).max(30),

    first_name: Joi.string().trim().min(2).max(100),

    last_name: Joi.string().trim().min(1).max(100),

    work_email: Joi.string().trim().lowercase().email().max(150),

    personal_email: Joi.string().trim().lowercase().email().max(150).allow(null, ""),

    phone: Joi.string().pattern(/^[0-9+\-\s()]{7,20}$/).allow(null, ""),

    department_id: Joi.string().uuid().allow(null),

    designation_id: Joi.string().uuid().allow(null),

    reporting_manager_id: Joi.string().uuid().allow(null),

    joining_date: Joi.date().iso(),

    employment_type: Joi.string().valid(
        "FULL_TIME",
        "PART_TIME",
        "CONTRACT",
        "INTERN"
    ),

    status: Joi.string().valid(
        "ACTIVE",
        "INACTIVE",
        "ON_LEAVE",
        "TERMINATED"
    )
};

const createEmployeeSchema = Joi.object({
    ...employeeFields,

    employee_code: employeeFields.employee_code.required(),
    first_name: employeeFields.first_name.required(),
    last_name: employeeFields.last_name.required(),
    work_email: employeeFields.work_email.required(),
    joining_date: employeeFields.joining_date.required()
}).unknown(false);

const updateEmployeeSchema = Joi.object(
    employeeFields
).min(1).unknown(false);

module.exports = {
    createEmployeeSchema,
    updateEmployeeSchema
};
