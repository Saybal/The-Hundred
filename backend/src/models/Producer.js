const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Producer = sequelize.define(
  "Producer",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    slug: { type: DataTypes.STRING(170), allowNull: false, unique: true },
    bio: { type: DataTypes.TEXT, allowNull: true },
    image: { type: DataTypes.STRING(500), allowNull: true },
  },
  { tableName: "producers" }
);

module.exports = Producer;
