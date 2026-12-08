const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const RolePermission = sequelize.define(
    "RolePermission",
    {
        id: {
            type: DataTypes.BIGINT.UNSIGNED,
            primaryKey: true,
            autoIncrement: true
        },

        roleId: {
            type: DataTypes.BIGINT.UNSIGNED,
            allowNull: false,
            field: "role_id"
        },

        permissionId: {
            type: DataTypes.BIGINT.UNSIGNED,
            allowNull: false,
            field: "permission_id"
        }
    },
    {
        tableName: "role_permissions",
        indexes: [
            {
                unique: true,
                fields: ["role_id", "permission_id"]
            }
        ]
    }
);

module.exports = RolePermission;