const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const User = sequelize.define(
    "User",
    {
        id: {
            type: DataTypes.BIGINT.UNSIGNED,
            primaryKey: true,
            autoIncrement: true
        },

        firstName: {
            type: DataTypes.STRING(100),
            allowNull: false,
            field: "first_name"
        },

        lastName: {
            type: DataTypes.STRING(100),
            allowNull: false,
            field: "last_name"
        },

        email: {
            type: DataTypes.STRING(255),
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },

        passwordHash: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: "password_hash"
        },

        isEmailVerified: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: "is_email_verified"
        },

        failedLoginAttempts: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
            defaultValue: 0,
            field: "failed_login_attempts"
        },

        lockedUntil: {
            type: DataTypes.DATE,
            allowNull: true,
            field: "locked_until"
        },

        lastLoginAt: {
            type: DataTypes.DATE,
            allowNull: true,
            field: "last_login_at"
        },

        deletedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            field: "deleted_at"
        }
    },
    {
        tableName: "users",
        paranoid: true,
        deletedAt: "deletedAt"
    }
);

module.exports = User;