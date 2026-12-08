"use strict";

module.exports = {
    async up(queryInterface) {
        const now = new Date();

        const roles = [
            ["SUPER_ADMIN", "Full system administration access"],
            ["HR_ADMIN", "Human resources administration access"],
            ["MANAGER", "Team and employee management access"],
            ["EMPLOYEE", "Standard employee access"],
            ["REVIEWER", "Performance review access"],
            ["MANAGEMENT", "Management reporting and oversight access"]
        ].map(([name, description]) => ({
            name,
            description,
            created_at: now,
            updated_at: now
        }));

        await queryInterface.bulkInsert("roles", roles, {
            ignoreDuplicates: true
        });

        console.log("Default roles seeded successfully");
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete("roles", {
            name: [
                "SUPER_ADMIN",
                "HR_ADMIN",
                "MANAGER",
                "EMPLOYEE",
                "REVIEWER",
                "MANAGEMENT"
            ]
        });
    }
};