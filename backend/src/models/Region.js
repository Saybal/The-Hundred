const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Region = sequelize.define(
  "Region",
  { id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true } },
  { tableName: "regions" }
);

module.exports = Region;
