
const { Op } = require("sequelize");
const { Employee } = require("../models");
const AppError = require("../utils/appError");

class EmployeeService {

    // CREATE EMPLOYEE
    async createEmployee(data) {
        if (!data || typeof data !== "object") {
            const error = new Error(
                "Invalid or missing JSON request body. Ensure Content-Type is application/json."
            );
            error.statusCode = 400;
            throw error;
        }

        if (!data.work_email || typeof data.work_email !== "string") {
            const error = new Error("work_email is required");
            error.statusCode = 400;
            throw error;
        }

        const existingEmployee = await Employee.findOne({
            where: {
                work_email: data.work_email.trim().toLowerCase()
            }
        });

        if (existingEmployee) {
            throw new Error("Employee email already exists");
        }
        //
        await this.validateManager(
            null,
            data.reporting_manager_id
        );
        //
        return await Employee.create(data);
    }

    // GET ALL EMPLOYEES

    async getAllEmployees(query) {

        const {
            page,
            limit,
            search,
            department_id,
            designation_id,
            status,
            sortBy,
            sortOrder
        } = query;

        // Calculate offset for pagination
        const offset = (page - 1) * limit;

        // Build database filters
        const where = {};

        // Search across employee fields
        if (search) {
            where[Op.or] = [
                {
                    first_name: {
                        [Op.like]: `%${search}%`
                    }
                },
                {
                    last_name: {
                        [Op.like]: `%${search}%`
                    }
                },
                {
                    employee_code: {
                        [Op.like]: `%${search}%`
                    }
                },
                {
                    work_email: {
                        [Op.like]: `%${search}%`
                    }
                }
            ];
        }

        // Department filter
        if (department_id) {
            where.department_id = department_id;
        }

        // Designation filter
        if (designation_id) {
            where.designation_id = designation_id;
        }

        // Employee status filter
        if (status) {
            where.status = status;
        }

        // Execute paginated database query
        const { count, rows } = await Employee.findAndCountAll({
            where,

            limit,
            offset,

            order: [
                [sortBy, sortOrder],
                ["id", "ASC"]
            ]
        });

        const totalPages = Math.ceil(count / limit);

        return {
            employees: rows,

            pagination: {
                totalRecords: count,
                currentPage: page,
                pageSize: limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            }
        };
    }


    // GET EMPLOYEE BY ID
    async getEmployeeById(id) {

        const employee = await Employee.findByPk(id);

        if (!employee) {
            throw new Error("Employee not found");
        }

        return employee;
    }

    // UPDATE EMPLOYEE

    async updateEmployee(id, data) {

        const employee = await this.getEmployeeById(id);

        const allowedFields = [
            "employee_code",
            "first_name",
            "last_name",
            "work_email",
            "personal_email",
            "phone",
            "department_id",
            "designation_id",
            "reporting_manager_id",
            "joining_date",
            "employment_type",
            "status"
        ];

        const updateData = {};

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(data, field)) {
                updateData[field] = data[field];
            }
        }

        if (updateData.work_email) {
            const existingEmployee = await Employee.findOne({
                where: {
                    work_email: updateData.work_email
                }
            });

            if (existingEmployee && existingEmployee.id !== employee.id) {
                throw new Error("Employee email already exists");
            }
        }
        //
        if (
            Object.prototype.hasOwnProperty.call(
                updateData,
                "reporting_manager_id"
            )
        ) {
            await this.validateManager(
                employee.id,
                updateData.reporting_manager_id
            );
        }
        //

        await employee.update(updateData);

        return employee;
    }


    // DELETE EMPLOYEE
    async deleteEmployee(id) {

        const employee = await this.getEmployeeById(id);

        await employee.destroy();

        return {
            message: "Employee deleted successfully"
        };
    }
    //

    // Validate manager before assigning
    async validateManager(employeeId, managerId) {

        if (!managerId) {
            return;
        }

        // An employee cannot report to themselves
        if (employeeId && employeeId === managerId) {
            throw new AppError(
                "An employee cannot report to themselves",
                400
            );
        }

        const manager = await Employee.findByPk(managerId);

        if (!manager) {
            throw new AppError("Reporting manager not found", 404);
        }

        if (manager.status !== "ACTIVE") {
            throw new AppError(
                "Reporting manager must be active",
                400
            );
        }

        // Check the manager's reporting chain.
        // If it reaches the employee being updated,
        // assigning this manager would create a cycle.
        if (employeeId) {

            let currentManagerId = managerId;
            const visited = new Set();

            while (currentManagerId) {

                if (currentManagerId === employeeId) {
                    throw new AppError(
                        "Circular reporting relationship is not allowed",
                        400
                    );
                }

                if (visited.has(currentManagerId)) {
                    throw new AppError(
                        "Existing circular reporting hierarchy detected",
                        409
                    );
                }

                visited.add(currentManagerId);

                const currentManager = await Employee.findByPk(
                    currentManagerId,
                    {
                        attributes: ["id", "reporting_manager_id"]
                    }
                );

                if (!currentManager) {
                    break;
                }

                currentManagerId =
                    currentManager.reporting_manager_id;
            }
        }
    }


    // GET EMPLOYEE WITH MANAGER INFORMATION
    async getEmployeeWithManager(id) {

        const employee = await Employee.findByPk(id, {
            include: [
                {
                    model: Employee,
                    as: "manager",
                    attributes: [
                        "id",
                        "employee_code",
                        "first_name",
                        "last_name",
                        "work_email",
                        "status"
                    ]
                }
            ]
        });

        if (!employee) {
            throw new AppError("Employee not found", 404);
        }

        return employee;
    }


    // GET MANAGER WITH DIRECT REPORTS
    async getDirectReports(managerId) {

        const manager = await Employee.findByPk(managerId);

        if (!manager) {
            throw new AppError("Manager not found", 404);
        }

        return await Employee.findAll({
            where: {
                reporting_manager_id: managerId
            },
            attributes: [
                "id",
                "employee_code",
                "first_name",
                "last_name",
                "work_email",
                "designation_id",
                "status"
            ],
            order: [["first_name", "ASC"]]
        });
    }


    // ASSIGN OR CHANGE REPORTING MANAGER
    async assignManager(employeeId, managerId) {

        const employee = await Employee.findByPk(employeeId);

        if (!employee) {
            throw new AppError("Employee not found", 404);
        }

        await this.validateManager(employeeId, managerId);

        await employee.update({
            reporting_manager_id: managerId
        });

        return await this.getEmployeeWithManager(employeeId);
    }

}



module.exports = new EmployeeService();
