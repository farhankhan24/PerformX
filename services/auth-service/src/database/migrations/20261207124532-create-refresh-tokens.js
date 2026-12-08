"use strict";

const { DataTypes } = require("sequelize");

module.exports = {
    async up(queryInterface) {
        await queryInterface.createTable("refresh_tokens", {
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

            revoked_at: {
                type: DataTypes.DATE,
                allowNull: true
            },

            replaced_by_token_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: true,
                references: {
                    model: "refresh_tokens",
                    key: "id"
                },
                onUpdate: "CASCADE",
                onDelete: "SET NULL"
            },

            created_by_ip: {
                type: DataTypes.STRING(45),
                allowNull: true
            },

            user_agent: {
                type: DataTypes.STRING(500),
                allowNull: true
            },

            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
            }
        });

        await queryInterface.addIndex(
            "refresh_tokens",
            ["user_id"],
            { name: "idx_refresh_tokens_user_id" }
        );

        await queryInterface.addIndex(
            "refresh_tokens",
            ["expires_at"],
            { name: "idx_refresh_tokens_expires_at" }
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable("refresh_tokens");
    }
};