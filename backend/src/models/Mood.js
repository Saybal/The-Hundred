const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Mood = sequelize.define(
  "Mood",
  { id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(60), allowNull: false, unique: true },
    icon: { type: DataTypes.STRING(60), allowNull: true } },
  { tableName: "moods" }
);

module.exports = Mood;
