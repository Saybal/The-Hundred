const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const MovieMood = sequelize.define(
  "MovieMood",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    movie_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "movies", key: "id" } },
    mood_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "moods", key: "id" } },
  },
  { tableName: "movie_mood", indexes: [{ unique: true, fields: ["movie_id", "mood_id"] }] }
);

module.exports = MovieMood;
