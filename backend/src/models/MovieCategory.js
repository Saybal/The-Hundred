const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const MovieCategory = sequelize.define(
  "MovieCategory",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    movie_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "movies", key: "id" } },
    category_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "categories", key: "id" } },
  },
  { tableName: "movie_category", indexes: [{ unique: true, fields: ["movie_id", "category_id"] }] }
);

module.exports = MovieCategory;
