const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Trailer = sequelize.define(
  "Trailer",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    movie_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "movies", key: "id" } },
    youtube_url: { type: DataTypes.STRING(500), allowNull: false },
    title: { type: DataTypes.STRING(150), allowNull: true },
  },
  { tableName: "trailers" }
);

module.exports = Trailer;
