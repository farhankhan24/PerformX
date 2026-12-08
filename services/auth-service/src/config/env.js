const dotenv = require("dotenv");
const Joi = require("joi");

// Load environment variables
dotenv.config();

// Define environment schema
const envSchema = Joi.object({
    NODE_ENV: Joi.string()
        .valid("development", "production", "test")
        .default("development"),

    PORT: Joi.number()
        .port()
        .default(4002),

    DB_HOST: Joi.string()
        .required(),

    DB_PORT: Joi.number()
        .port()
        .default(3306),

    DB_NAME: Joi.string()
        .required(),

    DB_USER: Joi.string()
        .required(),

    DB_PASSWORD: Joi.string()
        .allow("")
        .required(),

    DB_POOL_MAX: Joi.number()
        .integer()
        .min(1)
        .default(10),

    DB_POOL_MIN: Joi.number()
        .integer()
        .min(0)
        .default(0),

    DB_POOL_ACQUIRE: Joi.number()
        .integer()
        .min(1000)
        .default(30000),

    DB_POOL_IDLE: Joi.number()
        .integer()
        .min(1000)
        .default(10000),

    JWT_ACCESS_SECRET: Joi.string()
        .min(64).
        required(),

    JWT_ACCESS_EXPIRES_IN: Joi.string()
        .default("15m"),

    REFRESH_TOKEN_EXPIRES_DAYS: Joi.number()
        .integer()
        .min(1)
        .default(30),
        
}).unknown(true);

// Validate environment variables
const { error, value } = envSchema.validate(process.env, {
    abortEarly: false,
    convert: true,
    allowUnknown: true
});

if (error) {
    console.error("Environment validation failed:");

    error.details.forEach((detail) => {
        console.error(`- ${detail.message}`);
    });

    process.exit(1);
}

// Export validated configuration
const env = Object.freeze({
    NODE_ENV: value.NODE_ENV,
    PORT: value.PORT,

    DB_HOST: value.DB_HOST,
    DB_PORT: value.DB_PORT,
    DB_NAME: value.DB_NAME,
    DB_USER: value.DB_USER,
    DB_PASSWORD: value.DB_PASSWORD,

    DB_POOL_MAX: value.DB_POOL_MAX,
    DB_POOL_MIN: value.DB_POOL_MIN,
    DB_POOL_ACQUIRE: value.DB_POOL_ACQUIRE,
    DB_POOL_IDLE: value.DB_POOL_IDLE,

    JWT_ACCESS_SECRET: value.JWT_ACCESS_SECRET,
    JWT_ACCESS_EXPIRES_IN: value.JWT_ACCESS_EXPIRES_IN,
    REFRESH_TOKEN_EXPIRES_DAYS: value.REFRESH_TOKEN_EXPIRES_DAYS
});

module.exports = env;