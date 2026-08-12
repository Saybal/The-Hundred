const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const MovieDownload = sequelize.define(
  "MovieDownload",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    movie_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "movies", key: "id" } },
    file_url: { type: DataTypes.STRING(500), allowNull: false },
    quality: { type: DataTypes.STRING(20), allowNull: true },
    file_size_mb: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  },
  { tableName: "movie_downloads" }
);

module.exports = MovieDownload;
