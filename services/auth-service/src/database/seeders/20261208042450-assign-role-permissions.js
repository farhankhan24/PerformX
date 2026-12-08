"use strict";

const ROLES = {
    SUPER_ADMIN: "SUPER_ADMIN",
    HR_ADMIN: "HR_ADMIN",
    MANAGER: "MANAGER",
    EMPLOYEE: "EMPLOYEE",
    REVIEWER: "REVIEWER",
    MANAGEMENT: "MANAGEMENT"
};

const PERMISSIONS = {
    USER_CREATE: "USER_CREATE",
    USER_READ: "USER_READ",
    USER_UPDATE: "USER_UPDATE",
    USER_DELETE: "USER_DELETE",
    ROLE_CREATE: "ROLE_CREATE",
    ROLE_READ: "ROLE_READ",
    ROLE_UPDATE: "ROLE_UPDATE",
    ROLE_DELETE: "ROLE_DELETE",
    PERMISSION_READ: "PERMISSION_READ",
    PERMISSION_ASSIGN: "PERMISSION_ASSIGN",
    EMPLOYEE_CREATE: "EMPLOYEE_CREATE",
    EMPLOYEE_READ: "EMPLOYEE_READ",
    EMPLOYEE_UPDATE: "EMPLOYEE_UPDATE",
    EMPLOYEE_DELETE: "EMPLOYEE_DELETE",
    REVIEW_CREATE: "REVIEW_CREATE",
    REVIEW_READ: "REVIEW_READ",
    REVIEW_UPDATE: "REVIEW_UPDATE",
    REVIEW_DELETE: "REVIEW_DELETE",
    REPORT_READ: "REPORT_READ",
    REPORT_EXPORT: "REPORT_EXPORT"
};

const ROLE_PERMISSION_MAP = {
    SUPER_ADMIN: Object.values(PERMISSIONS),

    HR_ADMIN: [
        "USER_CREATE", "USER_READ", "USER_UPDATE",
        "EMPLOYEE_CREATE", "EMPLOYEE_READ",
        "EMPLOYEE_UPDATE", "EMPLOYEE_DELETE",
        "ROLE_READ", "PERMISSION_READ",
        "REPORT_READ", "REPORT_EXPORT"
    ],

    MANAGER: [
        "EMPLOYEE_READ", "EMPLOYEE_UPDATE",
        "REVIEW_CREATE", "REVIEW_READ",
        "REVIEW_UPDATE", "REPORT_READ"
    ],

    EMPLOYEE: [
        "USER_READ", "REVIEW_READ"
    ],

    REVIEWER: [
        "EMPLOYEE_READ",
        "REVIEW_CREATE", "REVIEW_READ",
        "REVIEW_UPDATE", "REVIEW_DELETE"
    ],

    MANAGEMENT: [
        "EMPLOYEE_READ", "REVIEW_READ",
        "REPORT_READ", "REPORT_EXPORT"
    ]
};

module.exports = {
    async up(queryInterface) {
        const roles = await queryInterface.sequelize.query(
            "SELECT id, name FROM roles",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        const permissions = await queryInterface.sequelize.query(
            "SELECT id, name FROM permissions",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        const roleIds = new Map(roles.map(role => [role.name, role.id]));
        const permissionIds = new Map(
            permissions.map(permission => [permission.name, permission.id])
        );

        const now = new Date();
        const assignments = [];

        for (const [roleName, permissionNames] of Object.entries(ROLE_PERMISSION_MAP)) {
            const roleId = roleIds.get(ROLES[roleName]);

            if (!roleId) {
                throw new Error(`Role not found: ${roleName}`);
            }

            for (const permissionName of permissionNames) {
                const permissionId = permissionIds.get(permissionName);

                if (!permissionId) {
                    throw new Error(`Permission not found: ${permissionName}`);
                }

                assignments.push({
                    role_id: roleId,
                    permission_id: permissionId,
                    created_at: now,
                    updated_at: now
                });
            }
        }

        await queryInterface.bulkInsert(
            "role_permissions",
            assignments,
            { ignoreDuplicates: true }
        );

        console.log(`Assigned ${assignments.length} role-permission mappings`);
    },

    async down(queryInterface) {
        const roles = await queryInterface.sequelize.query(
            "SELECT id FROM roles",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        const roleIds = roles.map(role => role.id);

        await queryInterface.bulkDelete("role_permissions", {
            role_id: roleIds
        });
    }
};