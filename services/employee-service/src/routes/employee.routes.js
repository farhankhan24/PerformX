
const express = require("express");

const employeeController = require("../controllers/employee.controller");

const validate = require("../middlewares/validate");

const validateQuery = require("../middlewares/validateQuery");
const {
    assignManagerSchema
} = require("../validators/manager.validation");
const {
    employeeListSchema
} = require("../validators/employee-list.validation");

const {
    createEmployeeSchema,
    updateEmployeeSchema
} = require("../validators/employee.validation");

const router = express.Router();

router.post(
    "/",
    validate(createEmployeeSchema),
    employeeController.create
);

router.get(
    "/",
    validateQuery(employeeListSchema),
    employeeController.getAll
);

router.get(
    "/:id",
    employeeController.getById
);

router.put(
    "/:id",
    validate(updateEmployeeSchema),
    employeeController.update
);
//

// Get employee with manager information
router.get(
    "/:id/manager",
    employeeController.getWithManager
);

// Get all employees reporting to a manager
router.get(
    "/:id/reports",
    employeeController.getDirectReports
);

// Assign or change reporting manager
router.put(
    "/:id/manager",
    validate(assignManagerSchema),
    employeeController.assignManager
);
//

router.delete(
    "/:id",
    employeeController.delete
);

module.exports = router;
