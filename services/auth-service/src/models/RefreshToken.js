const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const RefreshToken = sequelize.define(
    "RefreshToken",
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

        tokenHash: {
            type: DataTypes.STRING(64),
            allowNull: false,
            unique: true,
            field: "token_hash"
        },

        expiresAt: {
            type: DataTypes.DATE,
            allowNull: false,
            field: "expires_at"
        },

        revokedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            field: "revoked_at"
        },

        replacedByTokenId: {
            type: DataTypes.BIGINT.UNSIGNED,
            allowNull: true,
            field: "replaced_by_token_id"
        },

        createdByIp: {
            type: DataTypes.STRING(45),
            allowNull: true,
            field: "created_by_ip"
        },

        userAgent: {
            type: DataTypes.STRING(500),
            allowNull: true,
            field: "user_agent"
        }
    },
    {
        tableName: "refresh_tokens",
        updatedAt: false,
        indexes: [
            {
                fields: ["user_id"]
            },
            {
                fields: ["expires_at"]
            }
        ]
    }
);

module.exports = RefreshToken;