
const employeeService = require("../services/employee.service");

class EmployeeController {

    async create(req, res, next) {
        try {
            const employee = await employeeService.createEmployee(req.body);

            return res.status(201).json({
                success: true,
                message: "Employee created successfully",
                data: employee
            });

        } catch (error) {
            next(error);
        }
    }


    async getAll(req, res, next) {
        try {

            const result = await employeeService.getAllEmployees(
                req.validatedQuery
            );

            return res.status(200).json({
                success: true,
                message: "Employees retrieved successfully",
                data: result.employees,
                pagination: result.pagination
            });

        } catch (error) {
            next(error);
        }
    }


    async getById(req, res, next) {
        try {
            const employee = await employeeService.getEmployeeById(
                req.params.id
            );

            return res.status(200).json({
                success: true,
                data: employee
            });

        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const employee = await employeeService.updateEmployee(
                req.params.id,
                req.body
            );

            return res.status(200).json({
                success: true,
                message: "Employee updated successfully",
                data: employee
            });

        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            const result = await employeeService.deleteEmployee(
                req.params.id
            );

            return res.status(200).json({
                success: true,
                ...result
            });

        } catch (error) {
            next(error);
        }
    }
    //

    async getWithManager(req, res, next) {
        try {
            const employee =
                await employeeService.getEmployeeWithManager(
                    req.params.id
                );

            return res.status(200).json({
                success: true,
                data: employee
            });

        } catch (error) {
            next(error);
        }
    }


    async getDirectReports(req, res, next) {
        try {
            const reports =
                await employeeService.getDirectReports(
                    req.params.id
                );

            return res.status(200).json({
                success: true,
                count: reports.length,
                data: reports
            });

        } catch (error) {
            next(error);
        }
    }


    async assignManager(req, res, next) {
        try {
            const employee =
                await employeeService.assignManager(
                    req.params.id,
                    req.body.reporting_manager_id
                );

            return res.status(200).json({
                success: true,
                message: "Reporting manager updated successfully",
                data: employee
            });

        } catch (error) {
            next(error);
        }
    }


}

module.exports = new EmployeeController();
