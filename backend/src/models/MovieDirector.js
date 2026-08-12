const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const MovieDirector = sequelize.define(
  "MovieDirector",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    movie_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "movies", key: "id" } },
    director_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "directors", key: "id" } },
  },
  { tableName: "movie_director", indexes: [{ unique: true, fields: ["movie_id", "director_id"] }] }
);

module.exports = MovieDirector;
