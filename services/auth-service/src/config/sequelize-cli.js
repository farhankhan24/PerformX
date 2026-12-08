const env = require("./env");

const databaseConfig = {
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    host: env.DB_HOST,
    port: env.DB_PORT,
    dialect: "mysql",
    logging: env.NODE_ENV === "development" ? console.log : false,
    pool: {
        max: env.DB_POOL_MAX,
        min: env.DB_POOL_MIN,
        acquire: env.DB_POOL_ACQUIRE,
        idle: env.DB_POOL_IDLE
    },
    define: {
        timestamps: true,
        underscored: true
    }
};

module.exports = {
    development: databaseConfig,
    test: databaseConfig,
    production: databaseConfig
};