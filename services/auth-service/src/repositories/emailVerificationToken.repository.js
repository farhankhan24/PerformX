const { EmailVerificationToken } = require("../models");

const create = async (tokenData, options = {}) => {
    return EmailVerificationToken.create(tokenData, options);
};

const findByHash = async (tokenHash, options = {}) => {
    return EmailVerificationToken.findOne({
        where: { tokenHash },
        ...options
    });
};

const markAsUsed = async (tokenId, options = {}) => {
    const [updatedCount] = await EmailVerificationToken.update(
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
    const [updatedCount] = await EmailVerificationToken.update(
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