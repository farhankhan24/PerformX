const { RefreshToken } = require("../models");

const create = async (tokenData, options = {}) => {
    return RefreshToken.create(tokenData, options);
};

const findByHash = async (tokenHash, options = {}) => {
    return RefreshToken.findOne({
        where: { tokenHash },
        ...options
    });
};

const revoke = async (
    tokenId,
    replacedByTokenId = null,
    options = {}
) => {
    const [updatedCount] = await RefreshToken.update(
        {
            revokedAt: new Date(),
            replacedByTokenId
        },
        {
            where: {
                id: tokenId,
                revokedAt: null
            },
            ...options
        }
    );

    return updatedCount > 0;
};

const revokeAllForUser = async (userId, options = {}) => {
    const [updatedCount] = await RefreshToken.update(
        {
            revokedAt: new Date()
        },
        {
            where: {
                userId,
                revokedAt: null
            },
            ...options
        }
    );

    return updatedCount;
};

module.exports = {
    create,
    findByHash,
    revoke,
    revokeAllForUser
};