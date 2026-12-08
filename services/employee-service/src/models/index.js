
const sequelize = require("../config/database");
const { DataTypes } = require("sequelize");

const db = {};

db.sequelize = sequelize;
db.Sequelize = require("sequelize");

db.Employee = require("./Employee")(
    sequelize,
    DataTypes
);

Object.values(db).forEach((model) => {
    if (model && typeof model.associate === "function") {
        model.associate(db);
    }
});

module.exports = db;
