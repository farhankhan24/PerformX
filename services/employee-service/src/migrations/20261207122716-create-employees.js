
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {

    await queryInterface.createTable("employees", {

      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true
      },

      employee_code: {
        type: Sequelize.STRING(30),
        allowNull: false,
        unique: true
      },

      first_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },

      last_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },

      work_email: {
        type: Sequelize.STRING(150),
        allowNull: false,
        unique: true
      },

      personal_email: {
        type: Sequelize.STRING(150),
        allowNull: true
      },

      phone: {
        type: Sequelize.STRING(20),
        allowNull: true
      },

      department_id: {
        type: Sequelize.UUID,
        allowNull: true
      },

      designation_id: {
        type: Sequelize.UUID,
        allowNull: true
      },

      reporting_manager_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "employees",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
      },

      joining_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },

      employment_type: {
        type: Sequelize.ENUM(
          "FULL_TIME",
          "PART_TIME",
          "CONTRACT",
          "INTERN"
        ),
        allowNull: false,
        defaultValue: "FULL_TIME"
      },

      status: {
        type: Sequelize.ENUM(
          "ACTIVE",
          "INACTIVE",
          "ON_LEAVE",
          "TERMINATED"
        ),
        allowNull: false,
        defaultValue: "ACTIVE"
      },

      created_by: {
        type: Sequelize.UUID,
        allowNull: true
      },

      updated_by: {
        type: Sequelize.UUID,
        allowNull: true
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      },

      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    await queryInterface.addIndex(
      "employees",
      ["department_id"]
    );

    await queryInterface.addIndex(
      "employees",
      ["designation_id"]
    );

    await queryInterface.addIndex(
      "employees",
      ["reporting_manager_id"]
    );

    await queryInterface.addIndex(
      "employees",
      ["status"]
    );

    await queryInterface.addIndex(
      "employees",
      ["joining_date"]
    );
  },

  async down(queryInterface) {

    await queryInterface.dropTable("employees");
  }
};
