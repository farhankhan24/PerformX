const { Sequelize } = require("sequelize");

const env = require("./env");

const sequelize = new Sequelize(
    env.DB_NAME,
    env.DB_USER,
    env.DB_PASSWORD,
    {
        host: env.DB_HOST,
        port: env.DB_PORT,

        dialect: "mysql",

        dialectOptions: {
            allowPublicKeyRetrieval: true
        },

        logging: env.NODE_ENV === "development"
            ? console.log
            : false,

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
    }
);

// Test database connection
const connectDB = async () => {
    try {
        await sequelize.authenticate();

        console.log("MySQL database connected successfully");
    } catch (error) {
        console.error("MySQL database connection failed:");
        console.error(error.message);

        throw error;
    }
};

module.exports = {
    sequelize,
    connectDB
};