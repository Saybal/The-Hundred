const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Industry = sequelize.define(
  "Industry",
  { id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true } },
  { tableName: "industries" }
);

module.exports = Industry;
