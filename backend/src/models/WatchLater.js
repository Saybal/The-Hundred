const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const WatchLater = sequelize.define(
  "WatchLater",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "users", key: "id" } },
    movie_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "movies", key: "id" } },
  },
  { tableName: "watch_later", indexes: [{ unique: true, fields: ["user_id", "movie_id"] }] }
);

module.exports = WatchLater;
