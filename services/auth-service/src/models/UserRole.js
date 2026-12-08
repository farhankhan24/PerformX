const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const UserRole = sequelize.define(
    "UserRole",
    {
        id: {
            type: DataTypes.BIGINT.UNSIGNED,
            primaryKey: true,
            autoIncrement: true
        },

        userId: {
            type: DataTypes.BIGINT.UNSIGNED,
            allowNull: false,
            field: "user_id"
        },

        roleId: {
            type: DataTypes.BIGINT.UNSIGNED,
            allowNull: false,
            field: "role_id"
        }
    },
    {
        tableName: "user_roles",
        indexes: [
            {
                unique: true,
                fields: ["user_id", "role_id"]
            }
        ]
    }
);

module.exports = UserRole;