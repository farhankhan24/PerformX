const { Role, Permission } = require("../models");

const findByName = async (name, options = {}) => {
    return Role.findOne({
        where: { name },
        include: [
            {
                model: Permission,
                as: "permissions",
                through: { attributes: [] }
            }
        ],
        ...options
    });
};

const findById = async (roleId, options = {}) => {
    return Role.findByPk(roleId, {
        include: [
            {
                model: Permission,
                as: "permissions",
                through: { attributes: [] }
            }
        ],
        ...options
    });
};

const findAll = async (options = {}) => {
    return Role.findAll({
        include: [
            {
                model: Permission,
                as: "permissions",
                through: { attributes: [] }
            }
        ],
        ...options
    });
};

module.exports = {
    findByName,
    findById,
    findAll
};