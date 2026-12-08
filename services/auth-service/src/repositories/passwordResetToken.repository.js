const { PasswordResetToken } = require("../models");

const create = async (tokenData, options = {}) => {
    return PasswordResetToken.create(tokenData, options);
};

const findByHash = async (tokenHash, options = {}) => {
    return PasswordResetToken.findOne({
        where: { tokenHash },
        ...options
    });
};

const markAsUsed = async (tokenId, options = {}) => {
    const [updatedCount] = await PasswordResetToken.update(
        {
            usedAt: new Date()
        },
        {
            where: {
                id: tokenId,
                usedAt: null
            },
            ...options
        }
    );

    return updatedCount > 0;
};

const invalidateAllForUser = async (userId, options = {}) => {
    const [updatedCount] = await PasswordResetToken.update(
        {
            usedAt: new Date()
        },
        {
            where: {
                userId,
                usedAt: null
            },
            ...options
        }
    );

    return updatedCount;
};

module.exports = {
    create,
    findByHash,
    markAsUsed,
    invalidateAllForUser
};