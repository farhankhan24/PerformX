const { User, Role , Permission } = require("../models");

const findByEmail = async (email, options = {}) => {
    return User.findOne({
        where: { email },
        include: [
            {
                model: Role,
                as: "roles",
                through: { attributes: [] }
            }
        ],
        ...options
    });
};

const findById = async (userId, options = {}) => {
    return User.findByPk(userId, {
        include: [
            {
                model: Role,
                as: "roles",
                through: { attributes: [] },
                include: [
                    {
                        model: Permission,
                        as: "permissions",
                        through: { attributes: [] }
                    }
                ]
            }
        ],
        ...options
    });
};

const create = async (userData, options = {}) => {
    return User.create(userData, options);
};

const update = async (userId, updateData, options = {}) => {
    const user = await User.findByPk(userId, options);

    if (!user) {
        return null;
    }

    return user.update(updateData, options);
};

module.exports = {
    findByEmail,
    findById,
    create,
    update
};