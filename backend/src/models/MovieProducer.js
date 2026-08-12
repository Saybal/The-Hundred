const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const MovieProducer = sequelize.define(
  "MovieProducer",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    movie_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "movies", key: "id" } },
    producer_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "producers", key: "id" } },
  },
  { tableName: "movie_producer", indexes: [{ unique: true, fields: ["movie_id", "producer_id"] }] }
);

module.exports = MovieProducer;
