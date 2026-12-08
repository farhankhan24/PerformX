const User = require("./User");
const Role = require("./Role");
const Permission = require("./Permission");
const UserRole = require("./UserRole");
const RolePermission = require("./RolePermission");
const RefreshToken = require("./RefreshToken");
const PasswordResetToken = require("./PasswordResetToken");
const EmailVerificationToken = require("./EmailVerificationToken");

// User <-> Role (Many-to-Many)
User.belongsToMany(Role, {
    through: UserRole,
    foreignKey: "userId",
    otherKey: "roleId",
    as: "roles"
});

Role.belongsToMany(User, {
    through: UserRole,
    foreignKey: "roleId",
    otherKey: "userId",
    as: "users"
});

// Role <-> Permission (Many-to-Many)
Role.belongsToMany(Permission, {
    through: RolePermission,
    foreignKey: "roleId",
    otherKey: "permissionId",
    as: "permissions"
});

Permission.belongsToMany(Role, {
    through: RolePermission,
    foreignKey: "permissionId",
    otherKey: "roleId",
    as: "roles"
});

// User -> RefreshToken (One-to-Many)
User.hasMany(RefreshToken, {
    foreignKey: "userId",
    as: "refreshTokens",
    onDelete: "CASCADE"
});

RefreshToken.belongsTo(User, {
    foreignKey: "userId",
    as: "user"
});

// User -> PasswordResetToken (One-to-Many)
User.hasMany(PasswordResetToken, {
    foreignKey: "userId",
    as: "passwordResetTokens",
    onDelete: "CASCADE"
});

PasswordResetToken.belongsTo(User, {
    foreignKey: "userId",
    as: "user"
});

// User -> EmailVerificationToken (One-to-Many)
User.hasMany(EmailVerificationToken, {
    foreignKey: "userId",
    as: "emailVerificationTokens",
    onDelete: "CASCADE"
});

EmailVerificationToken.belongsTo(User, {
    foreignKey: "userId",
    as: "user"
});

module.exports = {
    User,
    Role,
    Permission,
    UserRole,
    RolePermission,
    RefreshToken,
    PasswordResetToken,
    EmailVerificationToken
};