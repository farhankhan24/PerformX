
const { Sequelize } = require("sequelize");
const path = require("path");
const dotenv = require("dotenv");

// Load employee-service .env file when running locally
dotenv.config({
    path: path.resolve(__dirname, "../../.env")
});

const sequelize = new Sequelize(
    process.env.DB_NAME || process.env.MYSQL_DATABASE,
    process.env.DB_USER || process.env.MYSQL_USER,
    process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD,
    {
        host: process.env.DB_HOST || process.env.MYSQL_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT || process.env.MYSQL_PORT || 3307),
        dialect: "mysql",

        logging: false,

        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        },

        dialectOptions: {
            connectTimeout: 10000,
            allowPublicKeyRetrieval: true
        },

        retry: {
            max: 3
        },

        define: {
            timestamps: true,
            underscored: false
        }
    }
);

module.exports = sequelize;
