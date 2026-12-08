
"use strict";

const bcrypt = require("bcrypt");

module.exports = {
    async up(queryInterface) {
        const firstName = process.env.INITIAL_ADMIN_FIRST_NAME?.trim();
        const lastName = process.env.INITIAL_ADMIN_LAST_NAME?.trim();
        const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.INITIAL_ADMIN_PASSWORD;

        // Validate required environment variables
        if (!firstName || !lastName || !email || !password) {
            throw new Error(
                "Initial admin environment variables are missing"
            );
        }

        if (password.length < 12) {
            throw new Error(
                "Initial admin password must contain at least 12 characters"
            );
        }

        const sequelize = queryInterface.sequelize;
        const QueryTypes = sequelize.QueryTypes;

        await sequelize.transaction(async (transaction) => {
            // Find the SUPER_ADMIN role
            const roles = await sequelize.query(
                `SELECT id FROM roles WHERE name = :roleName LIMIT 1`,
                {
                    replacements: { roleName: "SUPER_ADMIN" },
                    type: QueryTypes.SELECT,
                    transaction
                }
            );

            if (!roles.length) {
                throw new Error(
                    "SUPER_ADMIN role not found. Run the roles seeder first."
                );
            }

            const roleId = roles[0].id;

            // Find existing admin account
            const users = await sequelize.query(
                `SELECT id, deleted_at FROM users
                 WHERE email = :email LIMIT 1`,
                {
                    replacements: { email },
                    type: QueryTypes.SELECT,
                    transaction
                }
            );

            let userId;

            if (users.length) {
                if (users[0].deleted_at) {
                    throw new Error(
                        "Initial admin account exists but is soft-deleted"
                    );
                }

                userId = users[0].id;
                console.log("Existing admin account found");
            } else {
                // Hash password before storing it
                const passwordHash = await bcrypt.hash(password, 12);

                await queryInterface.bulkInsert(
                    "users",
                    [{
                        first_name: firstName,
                        last_name: lastName,
                        email,
                        password_hash: passwordHash,
                        is_email_verified: true,
                        failed_login_attempts: 0,
                        created_at: new Date(),
                        updated_at: new Date()
                    }],
                    { transaction }
                );

                // Retrieve newly created user ID
                const createdUsers = await sequelize.query(
                    `SELECT id FROM users
                     WHERE email = :email LIMIT 1`,
                    {
                        replacements: { email },
                        type: QueryTypes.SELECT,
                        transaction
                    }
                );

                if (!createdUsers.length) {
                    throw new Error("Failed to create initial admin");
                }

                userId = createdUsers[0].id;
                console.log("Initial admin account created");
            }

            // Check whether the role is already assigned
            const assignments = await sequelize.query(
                `SELECT id FROM user_roles
                 WHERE user_id = :userId
                 AND role_id = :roleId LIMIT 1`,
                {
                    replacements: { userId, roleId },
                    type: QueryTypes.SELECT,
                    transaction
                }
            );

            if (!assignments.length) {
                await queryInterface.bulkInsert(
                    "user_roles",
                    [{
                        user_id: userId,
                        role_id: roleId,
                        created_at: new Date(),
                        updated_at: new Date()
                    }],
                    { transaction }
                );
            }

            console.log("SUPER_ADMIN role assigned successfully");
        });
    },

    async down(queryInterface) {
        const email = process.env.INITIAL_ADMIN_EMAIL
            ?.trim()
            .toLowerCase();

        if (!email) {
            throw new Error("INITIAL_ADMIN_EMAIL is required for rollback");
        }

        await queryInterface.sequelize.transaction(async (transaction) => {
            const users = await queryInterface.sequelize.query(
                `SELECT id FROM users WHERE email = :email LIMIT 1`,
                {
                    replacements: { email },
                    type: queryInterface.sequelize.QueryTypes.SELECT,
                    transaction
                }
            );

            if (!users.length) return;

            const userId = users[0].id;

            await queryInterface.bulkDelete(
                "user_roles",
                { user_id: userId },
                { transaction }
            );

            await queryInterface.bulkDelete(
                "users",
                { id: userId },
                { transaction }
            );
        });
    }
};
