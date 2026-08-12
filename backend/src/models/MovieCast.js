const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const MovieCast = sequelize.define(
  "MovieCast",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    movie_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "movies", key: "id" } },
    actor_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "actors", key: "id" } },
    character_name: { type: DataTypes.STRING(150), allowNull: true },
  },
  { tableName: "movie_cast", indexes: [{ unique: true, fields: ["movie_id", "actor_id"] }] }
);

module.exports = MovieCast;
