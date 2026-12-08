"use strict";

const { DataTypes } = require("sequelize");

module.exports = {
    async up(queryInterface) {
        await queryInterface.createTable("password_reset_tokens", {
            id: {
                type: DataTypes.BIGINT.UNSIGNED,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },

            user_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "users",
                    key: "id"
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE"
            },

            token_hash: {
                type: DataTypes.STRING(64),
                allowNull: false,
                unique: true
            },

            expires_at: {
                type: DataTypes.DATE,
                allowNull: false
            },

            used_at: {
                type: DataTypes.DATE,
                allowNull: true
            },

            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
            }
        });

        await queryInterface.addIndex(
            "password_reset_tokens",
            ["user_id"],
            { name: "idx_password_reset_tokens_user_id" }
        );

        await queryInterface.addIndex(
            "password_reset_tokens",
            ["expires_at"],
            { name: "idx_password_reset_tokens_expires_at" }
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable("password_reset_tokens");
    }
};