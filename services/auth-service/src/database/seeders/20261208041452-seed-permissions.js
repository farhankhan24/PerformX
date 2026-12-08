"use strict";

module.exports = {
    async up(queryInterface) {
        const now = new Date();

        const permissions = [
            {
                name: "USER_CREATE",
                description: "Create users"
            },
            {
                name: "USER_READ",
                description: "View user information"
            },
            {
                name: "USER_UPDATE",
                description: "Update user information"
            },
            {
                name: "USER_DELETE",
                description: "Delete users"
            },
            {
                name: "ROLE_CREATE",
                description: "Create roles"
            },
            {
                name: "ROLE_READ",
                description: "View roles"
            },
            {
                name: "ROLE_UPDATE",
                description: "Update roles"
            },
            {
                name: "ROLE_DELETE",
                description: "Delete roles"
            },
            {
                name: "PERMISSION_READ",
                description: "View available permissions"
            },
            {
                name: "PERMISSION_ASSIGN",
                description: "Assign permissions to roles"
            },
            {
                name: "EMPLOYEE_CREATE",
                description: "Create employee records"
            },
            {
                name: "EMPLOYEE_READ",
                description: "View employee records"
            },
            {
                name: "EMPLOYEE_UPDATE",
                description: "Update employee records"
            },
            {
                name: "EMPLOYEE_DELETE",
                description: "Delete employee records"
            },
            {
                name: "REVIEW_CREATE",
                description: "Create performance reviews"
            },
            {
                name: "REVIEW_READ",
                description: "View performance reviews"
            },
            {
                name: "REVIEW_UPDATE",
                description: "Update performance reviews"
            },
            {
                name: "REVIEW_DELETE",
                description: "Delete performance reviews"
            },
            {
                name: "REPORT_READ",
                description: "View reports"
            },
            {
                name: "REPORT_EXPORT",
                description: "Export reports"
            }
        ].map((permission) => ({
            ...permission,
            created_at: now,
            updated_at: now
        }));

        await queryInterface.bulkInsert("permissions", permissions, {
            ignoreDuplicates: true
        });

        console.log("Default permissions seeded successfully");
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete("permissions", {
            name: [
                "USER_CREATE",
                "USER_READ",
                "USER_UPDATE",
                "USER_DELETE",
                "ROLE_CREATE",
                "ROLE_READ",
                "ROLE_UPDATE",
                "ROLE_DELETE",
                "PERMISSION_READ",
                "PERMISSION_ASSIGN",
                "EMPLOYEE_CREATE",
                "EMPLOYEE_READ",
                "EMPLOYEE_UPDATE",
                "EMPLOYEE_DELETE",
                "REVIEW_CREATE",
                "REVIEW_READ",
                "REVIEW_UPDATE",
                "REVIEW_DELETE",
                "REPORT_READ",
                "REPORT_EXPORT"
            ]
        });
    }
};