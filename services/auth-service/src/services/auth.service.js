const crypto = require("crypto");
const bcrypt = require("bcrypt");

const { sequelize } = require("../config/database");

const userRepository = require("../repositories/user.repository");
const roleRepository = require("../repositories/role.repository");
const refreshTokenRepository = require("../repositories/refreshToken.repository");
const passwordResetTokenRepository = require(
    "../repositories/passwordResetToken.repository"
);
const emailVerificationTokenRepository = require(
    "../repositories/emailVerificationToken.repository"
);

const {
    generateAccessToken,
    generateRefreshToken,
    hashToken,
    getRefreshTokenExpiry
} = require("./token.service");

const AppError = require("../utils/AppError");

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MINUTES = 15;

// REGISTER
const register = async ({
    firstName,
    lastName,
    email,
    password
}) => {
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await userRepository.findByEmail(
        normalizedEmail
    );

    if (existingUser) {
        throw new AppError(
            "Email is already registered",
            409,
            "EMAIL_ALREADY_EXISTS"
        );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await sequelize.transaction(async (transaction) => {
        const employeeRole = await roleRepository.findByName(
            "EMPLOYEE",
            { transaction }
        );

        if (!employeeRole) {
            throw new AppError(
                "Default employee role not found",
                500,
                "DEFAULT_ROLE_NOT_FOUND"
            );
        }

        const user = await userRepository.create(
            {
                firstName,
                lastName,
                email: normalizedEmail,
                passwordHash,
                isEmailVerified: false
            },
            { transaction }
        );

        await user.addRole(employeeRole, { transaction });

        return user;
    });

    return {
        id: result.id,
        firstName: result.firstName,
        lastName: result.lastName,
        email: result.email,
        isEmailVerified: result.isEmailVerified,
        role: "EMPLOYEE"
    };
};

// LOGIN
const login = async ({ email, password }, requestInfo = {}) => {
    const normalizedEmail = email.trim().toLowerCase();

    const result = await sequelize.transaction(async (transaction) => {
        const user = await userRepository.findByEmail(
            normalizedEmail,
            {
                transaction,
                lock: transaction.LOCK.UPDATE
            }
        );

        if (!user) {
            return { error: "INVALID_CREDENTIALS" };
        }

        const now = new Date();

        // Check account lock
        if (user.lockedUntil && user.lockedUntil > now) {
            return { error: "ACCOUNT_LOCKED" };
        }

        // Reset expired lock
        if (user.lockedUntil && user.lockedUntil <= now) {
            await userRepository.update(
                user.id,
                {
                    failedLoginAttempts: 0,
                    lockedUntil: null
                },
                { transaction }
            );

            user.failedLoginAttempts = 0;
            user.lockedUntil = null;
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isPasswordValid) {
            const failedAttempts = user.failedLoginAttempts + 1;

            const updateData = {
                failedLoginAttempts: failedAttempts
            };

            if (failedAttempts >= MAX_LOGIN_ATTEMPTS) {
                updateData.lockedUntil = new Date(
                    now.getTime() + LOCK_DURATION_MINUTES * 60 * 1000
                );
            }

            await userRepository.update(
                user.id,
                updateData,
                { transaction }
            );

            return {
                error: failedAttempts >= MAX_LOGIN_ATTEMPTS
                    ? "ACCOUNT_LOCKED"
                    : "INVALID_CREDENTIALS"
            };
        }

        // Require verified email
        if (!user.isEmailVerified) {
            return { error: "EMAIL_NOT_VERIFIED" };
        }

        // Generate tokens
        const accessToken = generateAccessToken(user.id);
        const refreshToken = generateRefreshToken();

        // Store only the refresh token hash
        await refreshTokenRepository.create(
            {
                userId: user.id,
                tokenHash: hashToken(refreshToken),
                expiresAt: getRefreshTokenExpiry(),
                createdByIp: requestInfo.ip || null,
                userAgent: requestInfo.userAgent || null
            },
            { transaction }
        );

        // Reset failed attempts and update login time
        await userRepository.update(
            user.id,
            {
                failedLoginAttempts: 0,
                lockedUntil: null,
                lastLoginAt: now
            },
            { transaction }
        );

        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                roles: user.roles.map((role) => role.name)
            }
        };
    });

    // Throw errors AFTER transaction commits
    if (result.error === "INVALID_CREDENTIALS") {
        throw new AppError(
            "Invalid email or password",
            401,
            "INVALID_CREDENTIALS"
        );
    }

    if (result.error === "ACCOUNT_LOCKED") {
        throw new AppError(
            "Account temporarily locked. Try again after 15 minutes.",
            423,
            "ACCOUNT_LOCKED"
        );
    }

    if (result.error === "EMAIL_NOT_VERIFIED") {
        throw new AppError(
            "Please verify your email before logging in",
            403,
            "EMAIL_NOT_VERIFIED"
        );
    }

    return result;
};


const refresh = async (incomingRefreshToken, requestInfo = {}) => {
    if (!incomingRefreshToken) {
        throw new AppError(
            "Refresh token is required",
            400,
            "REFRESH_TOKEN_REQUIRED"
        );
    }

    const incomingHash = hashToken(incomingRefreshToken);

    const result = await sequelize.transaction(async (transaction) => {
        // 1. Find and lock the refresh-token record
        const storedToken = await refreshTokenRepository.findByHash(
            incomingHash,
            {
                transaction,
                lock: transaction.LOCK.UPDATE
            }
        );

        if (!storedToken) {
            return { error: "INVALID_REFRESH_TOKEN" };
        }

        // 2. Detect reuse of an already-revoked token
        if (storedToken.revokedAt) {
            await refreshTokenRepository.revokeAllForUser(
                storedToken.userId,
                { transaction }
            );

            return { error: "REFRESH_TOKEN_REUSE" };
        }

        // 3. Check expiry
        if (storedToken.expiresAt <= new Date()) {
            return { error: "REFRESH_TOKEN_EXPIRED" };
        }

        // 4. Find the user
        const user = await userRepository.findById(
            storedToken.userId,
            { transaction }
        );

        if (!user) {
            await refreshTokenRepository.revokeAllForUser(
                storedToken.userId,
                { transaction }
            );

            return { error: "USER_NOT_FOUND" };
        }

        // 5. Generate new tokens
        const accessToken = generateAccessToken(user.id);
        const newRefreshToken = generateRefreshToken();

        // 6. Store the new refresh-token hash
        const newStoredToken = await refreshTokenRepository.create(
            {
                userId: user.id,
                tokenHash: hashToken(newRefreshToken),
                expiresAt: getRefreshTokenExpiry(),
                createdByIp: requestInfo.ip || null,
                userAgent: requestInfo.userAgent || null
            },
            { transaction }
        );

        // 7. Revoke old token and link its replacement
        await refreshTokenRepository.revoke(
            storedToken.id,
            newStoredToken.id,
            { transaction }
        );

        return {
            accessToken,
            refreshToken: newRefreshToken,
            user: {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                roles: user.roles.map((role) => role.name)
            }
        };
    });

    // Handle errors after the transaction completes
    if (result.error === "INVALID_REFRESH_TOKEN") {
        throw new AppError(
            "Invalid refresh token",
            401,
            "INVALID_REFRESH_TOKEN"
        );
    }

    if (result.error === "REFRESH_TOKEN_REUSE") {
        throw new AppError(
            "Refresh token reuse detected. Please log in again.",
            401,
            "REFRESH_TOKEN_REUSE"
        );
    }

    if (result.error === "REFRESH_TOKEN_EXPIRED") {
        throw new AppError(
            "Refresh token has expired",
            401,
            "REFRESH_TOKEN_EXPIRED"
        );
    }

    if (result.error === "USER_NOT_FOUND") {
        throw new AppError(
            "User account not found",
            401,
            "USER_NOT_FOUND"
        );
    }

    return result;
};


const logout = async (incomingRefreshToken) => {
    if (!incomingRefreshToken) {
        throw new AppError(
            "Refresh token is required",
            400,
            "REFRESH_TOKEN_REQUIRED"
        );
    }

    const tokenHash = hashToken(incomingRefreshToken);

    await sequelize.transaction(async (transaction) => {
        const storedToken = await refreshTokenRepository.findByHash(
            tokenHash,
            {
                transaction,
                lock: transaction.LOCK.UPDATE
            }
        );

        // If token doesn't exist or is already revoked,
        // logout remains successful (idempotent).
        if (!storedToken || storedToken.revokedAt) {
            return;
        }

        await refreshTokenRepository.revoke(
            storedToken.id,
            null,
            { transaction }
        );
    });

    return {
        message: "Logged out successfully"
    };
};


const logoutAll = async (userId) => {
    await refreshTokenRepository.revokeAllForUser(userId);

    return {
        message: "Logged out from all devices successfully"
    };
};


const getMe = async (userId) => {
    const user = await userRepository.findById(userId);

    if (!user) {
        throw new AppError(
            "User not found",
            404,
            "USER_NOT_FOUND"
        );
    }

    return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        isEmailVerified: user.isEmailVerified,
        roles: user.roles.map((role) => role.name),
        permissions: [
            ...new Set(
                user.roles.flatMap((role) =>
                    role.permissions.map((permission) => permission.name)
                )
            )
        ]
    };
};


const changePassword = async (userId, currentPassword, newPassword) => {
    await sequelize.transaction(async (transaction) => {
        // 1. Find user
        const user = await userRepository.findById(userId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!user) {
            throw new AppError(
                "User not found",
                404,
                "USER_NOT_FOUND"
            );
        }

        // 2. Verify current password
        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.passwordHash
        );

        if (!isPasswordValid) {
            throw new AppError(
                "Current password is incorrect",
                400,
                "INVALID_CURRENT_PASSWORD"
            );
        }

        // 3. Prevent using the same password
        const isSamePassword = await bcrypt.compare(
            newPassword,
            user.passwordHash
        );

        if (isSamePassword) {
            throw new AppError(
                "New password must be different from current password",
                400,
                "SAME_PASSWORD"
            );
        }

        // 4. Hash new password
        const newPasswordHash = await bcrypt.hash(newPassword, 12);

        // 5. Update password
        await userRepository.update(
            userId,
            { passwordHash: newPasswordHash },
            { transaction }
        );

        // 6. Revoke all refresh tokens
        await refreshTokenRepository.revokeAllForUser(
            userId,
            { transaction }
        );
    });

    return {
        message: "Password changed successfully. Please log in again."
    };
};


const forgotPassword = async (email) => {
    const normalizedEmail = email.trim().toLowerCase();

    const genericResponse = {
        message: "If the account exists, a password reset link will be sent."
    };

    const user = await userRepository.findByEmail(normalizedEmail);

    // Do not reveal whether the email exists
    if (!user) {
        return genericResponse;
    }

    // Invalidate previous unused reset tokens
    await passwordResetTokenRepository.invalidateAllForUser(user.id);

    // Generate a cryptographically secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only its hash
    const tokenHash = hashToken(resetToken);

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await passwordResetTokenRepository.create({
        userId: user.id,
        tokenHash,
        expiresAt
    });

    // Temporary development output.
    // Replace this with Nodemailer in the email integration step.
    console.log("Password reset token:", resetToken);

    return genericResponse;
};


const resetPassword = async (resetToken, newPassword) => {
    if (!resetToken) {
        throw new AppError(
            "Reset token is required",
            400,
            "RESET_TOKEN_REQUIRED"
        );
    }

    const tokenHash = hashToken(resetToken);

    await sequelize.transaction(async (transaction) => {
        // 1. Find and lock reset token
        const storedToken = await passwordResetTokenRepository.findByHash(
            tokenHash,
            {
                transaction,
                lock: transaction.LOCK.UPDATE
            }
        );

        if (!storedToken || storedToken.usedAt) {
            throw new AppError(
                "Invalid or already used reset token",
                400,
                "INVALID_RESET_TOKEN"
            );
        }

        // 2. Check expiry
        if (storedToken.expiresAt <= new Date()) {
            throw new AppError(
                "Password reset token has expired",
                400,
                "RESET_TOKEN_EXPIRED"
            );
        }

        // 3. Find user
        const user = await userRepository.findById(
            storedToken.userId,
            {
                transaction,
                lock: transaction.LOCK.UPDATE
            }
        );

        if (!user) {
            throw new AppError(
                "User not found",
                404,
                "USER_NOT_FOUND"
            );
        }

        // 4. Prevent reusing current password
        const isSamePassword = await bcrypt.compare(
            newPassword,
            user.passwordHash
        );

        if (isSamePassword) {
            throw new AppError(
                "New password must be different from current password",
                400,
                "SAME_PASSWORD"
            );
        }

        // 5. Hash new password
        const passwordHash = await bcrypt.hash(newPassword, 12);

        // 6. Update password
        await userRepository.update(
            user.id,
            {
                passwordHash,
                failedLoginAttempts: 0,
                lockedUntil: null
            },
            { transaction }
        );

        // 7. Mark current reset token as used
        await passwordResetTokenRepository.markAsUsed(
            storedToken.id,
            { transaction }
        );

        // 8. Invalidate other reset tokens
        await passwordResetTokenRepository.invalidateAllForUser(
            user.id,
            { transaction }
        );

        // 9. Revoke all active refresh tokens
        await refreshTokenRepository.revokeAllForUser(
            user.id,
            { transaction }
        );
    });

    return {
        message: "Password reset successfully. Please log in again."
    };
};


const sendEmailVerification = async (userId) => {
    const user = await userRepository.findById(userId);

    if (!user) {
        throw new AppError(
            "User not found",
            404,
            "USER_NOT_FOUND"
        );
    }

    if (user.isEmailVerified) {
        throw new AppError(
            "Email is already verified",
            400,
            "EMAIL_ALREADY_VERIFIED"
        );
    }

    // Invalidate previous unused verification tokens
    await emailVerificationTokenRepository.invalidateAllForUser(userId);

    // Generate a secure random token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    // Store only the token hash
    await emailVerificationTokenRepository.create({
        userId,
        tokenHash: hashToken(verificationToken),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000)
    });

    // Temporary development output
    // Replace with Nodemailer later
    console.log("Email verification token:", verificationToken);

    return {
        message: "Verification email sent successfully"
    };
};


const verifyEmail = async (incomingToken) => {
    if (!incomingToken) {
        throw new AppError(
            "Verification token is required",
            400,
            "VERIFICATION_TOKEN_REQUIRED"
        );
    }

    const tokenHash = hashToken(incomingToken);

    return sequelize.transaction(async (transaction) => {
        const storedToken =
            await emailVerificationTokenRepository.findByHash(
                tokenHash,
                {
                    transaction,
                    lock: transaction.LOCK.UPDATE
                }
            );

        if (!storedToken || storedToken.usedAt) {
            throw new AppError(
                "Invalid or already used verification token",
                400,
                "INVALID_VERIFICATION_TOKEN"
            );
        }

        if (new Date(storedToken.expiresAt) <= new Date()) {
            throw new AppError(
                "Verification token has expired",
                400,
                "VERIFICATION_TOKEN_EXPIRED"
            );
        }

        const user = await userRepository.findById(
            storedToken.userId,
            {
                transaction,
                lock: transaction.LOCK.UPDATE
            }
        );

        if (!user) {
            throw new AppError(
                "User not found",
                404,
                "USER_NOT_FOUND"
            );
        }

        if (user.isEmailVerified) {
            throw new AppError(
                "Email is already verified",
                409,
                "EMAIL_ALREADY_VERIFIED"
            );
        }

        await emailVerificationTokenRepository.markAsUsed(
            storedToken.id,
            { transaction }
        );

        await userRepository.update(
            user.id,
            { isEmailVerified: true },
            { transaction }
        );

        await emailVerificationTokenRepository.invalidateAllForUser(
            user.id,
            { transaction }
        );

        return {
            message: "Email verified successfully"
        };
    });
};




module.exports = {
    register,
    login,
    refresh,
    logout,
    logoutAll,
    getMe,
    changePassword,
    forgotPassword,
    resetPassword,
    sendEmailVerification,
    verifyEmail
};
