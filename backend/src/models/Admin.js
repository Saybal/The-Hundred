const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

// Legacy standalone admin credential table (bcrypt + JWT). Kept for the
// Admins entity in the DB design; the dashboard itself now authenticates
// via Firebase + users.role === 'admin' (see middleware/requireAdminUser.js).
const Admin = sequelize.define(
  "Admin",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true, validate: { isEmail: true } },
    password: { type: DataTypes.STRING(255), allowNull: false },
  },
  { tableName: "admins" }
);

module.exports = Admin;
