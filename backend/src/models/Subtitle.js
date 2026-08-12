const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Subtitle = sequelize.define(
  "Subtitle",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    movie_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "movies", key: "id" } },
    language: { type: DataTypes.STRING(60), allowNull: false },
    file_url: { type: DataTypes.STRING(500), allowNull: false },
  },
  { tableName: "subtitles", indexes: [{ unique: true, fields: ["movie_id", "language"] }] }
);

module.exports = Subtitle;
