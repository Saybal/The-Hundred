const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Movie = sequelize.define(
  "Movie",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(200), allowNull: false },
    slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
    synopsis: { type: DataTypes.TEXT, allowNull: true },
    release_year: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true },
    duration_minutes: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true },
    imdb_rating: { type: DataTypes.DECIMAL(3, 1), allowNull: true },
    tmdb_rating: { type: DataTypes.DECIMAL(4, 1), allowNull: true },
    poster_url: { type: DataTypes.STRING(500), allowNull: true },
    backdrop_url: { type: DataTypes.STRING(500), allowNull: true },
    industry_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, references: { model: "industries", key: "id" } },
    region_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, references: { model: "regions", key: "id" } },
  },
  { tableName: "movies", indexes: [{ fields: ["release_year"] }, { fields: ["title"] }] }
);

module.exports = Movie;
