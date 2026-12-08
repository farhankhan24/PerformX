
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({
    path: path.resolve(__dirname, "../../.env")
});

module.exports = {
    development: {
        username: process.env.MYSQL_USER || process.env.DB_USER,
        password: process.env.MYSQL_PASSWORD || process.env.DB_PASSWORD,
        database: process.env.MYSQL_DATABASE || process.env.DB_NAME,
        host: process.env.MYSQL_HOST || "127.0.0.1",
        port: Number(process.env.MYSQL_PORT || 3307),
        dialect: "mysql",
        dialectOptions: {
            allowPublicKeyRetrieval: true
        },
        logging: false
    },

    test: {
        username: process.env.MYSQL_USER || process.env.DB_USER,
        password: process.env.MYSQL_PASSWORD || process.env.DB_PASSWORD,
        database: process.env.MYSQL_DATABASE || process.env.DB_NAME,
        host: process.env.MYSQL_HOST || "127.0.0.1",
        port: Number(process.env.MYSQL_PORT || 3307),
        dialect: "mysql",
        dialectOptions: {
            allowPublicKeyRetrieval: true
        },
        logging: false
    },

    production: {
        username: process.env.DB_USER || process.env.MYSQL_USER,
        password: process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD,
        database: process.env.DB_NAME || process.env.MYSQL_DATABASE,
        host: process.env.DB_HOST || process.env.MYSQL_HOST,
        port: Number(process.env.DB_PORT || process.env.MYSQL_PORT || 3306),
        dialect: "mysql",
        dialectOptions: {
            allowPublicKeyRetrieval: true
        },
        logging: false
    }
};
