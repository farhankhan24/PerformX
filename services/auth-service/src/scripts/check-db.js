const { connectDB, sequelize } = require("../config/database");

const checkDatabase = async () => {
    try {
        await connectDB();

        console.log("Database connection test passed");
    } catch (error) {
        console.error("Database connection test failed");

        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
};

checkDatabase();