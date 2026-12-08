
module.exports = (sequelize, DataTypes) => {

    const Employee = sequelize.define(
        "Employee",
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },

            employee_code: {
                type: DataTypes.STRING(30),
                allowNull: false,
                unique: true
            },

            first_name: {
                type: DataTypes.STRING(100),
                allowNull: false
            },

            last_name: {
                type: DataTypes.STRING(100),
                allowNull: false
            },

            work_email: {
                type: DataTypes.STRING(150),
                allowNull: false,
                unique: true,
                validate: {
                    isEmail: true
                }
            },

            personal_email: {
                type: DataTypes.STRING(150),
                allowNull: true,
                validate: {
                    isEmail: true
                }
            },

            phone: {
                type: DataTypes.STRING(20),
                allowNull: true
            },

            department_id: {
                type: DataTypes.UUID,
                allowNull: true
            },

            designation_id: {
                type: DataTypes.UUID,
                allowNull: true
            },

            reporting_manager_id: {
                type: DataTypes.UUID,
                allowNull: true
            },

            joining_date: {
                type: DataTypes.DATEONLY,
                allowNull: false
            },

            employment_type: {
                type: DataTypes.ENUM(
                    "FULL_TIME",
                    "PART_TIME",
                    "CONTRACT",
                    "INTERN"
                ),
                allowNull: false,
                defaultValue: "FULL_TIME"
            },

            status: {
                type: DataTypes.ENUM(
                    "ACTIVE",
                    "INACTIVE",
                    "ON_LEAVE",
                    "TERMINATED"
                ),
                allowNull: false,
                defaultValue: "ACTIVE"
            },

            created_by: {
                type: DataTypes.UUID,
                allowNull: true
            },

            updated_by: {
                type: DataTypes.UUID,
                allowNull: true
            }
        },
        {
            tableName: "employees",
            timestamps: true,
            paranoid: true,

            indexes: [
                {
                    fields: ["department_id"]
                },
                {
                    fields: ["designation_id"]
                },
                {
                    fields: ["reporting_manager_id"]
                },
                {
                    fields: ["status"]
                },
                {
                    fields: ["joining_date"]
                }
            ],

            hooks: {
                beforeValidate(employee) {
                    if (employee.work_email) {
                        employee.work_email =
                            employee.work_email.trim().toLowerCase();
                    }

                    if (employee.personal_email) {
                        employee.personal_email =
                            employee.personal_email.trim().toLowerCase();
                    }

                    if (employee.first_name) {
                        employee.first_name =
                            employee.first_name.trim();
                    }

                    if (employee.last_name) {
                        employee.last_name =
                            employee.last_name.trim();
                    }
                }
            }
        }
    );

    Employee.associate = (models) => {

        Employee.belongsTo(models.Employee, {
            foreignKey: "reporting_manager_id",
            as: "manager"
        });

        Employee.hasMany(models.Employee, {
            foreignKey: "reporting_manager_id",
            as: "directReports"
        });

    };

    return Employee;
};
