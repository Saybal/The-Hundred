const { fn, col } = require("sequelize");
const { Rating } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

const upsert = asyncHandler(async (req, res) => {
  const { movieId, rating } = req.body;
  const value = Number(rating);
  if (!movieId || !value || value < 1 || value > 10) {
    return res.status(400).json({ message: "movieId and a rating between 1 and 10 are required." });
  }
  const [row, created] = await Rating.findOrCreate({
    where: { user_id: req.user.id, movie_id: movieId },
    defaults: { rating: value },
  });
  if (!created) await row.update({ rating: value });
  res.status(created ? 201 : 200).json({ data: row });
});

const summaryForMovie = asyncHandler(async (req, res) => {
  const stats = await Rating.findOne({
    where: { movie_id: req.params.movieId },
    attributes: [[fn("AVG", col("rating")), "avgRating"], [fn("COUNT", col("id")), "ratingCount"]],
    raw: true,
  });
  res.json({
    data: {
      avgRating: stats?.avgRating ? Number(stats.avgRating).toFixed(1) : null,
      ratingCount: Number(stats?.ratingCount || 0),
    },
  });
});

const myRatingForMovie = asyncHandler(async (req, res) => {
  const row = await Rating.findOne({ where: { user_id: req.user.id, movie_id: req.params.movieId } });
  res.json({ data: row });
});

module.exports = { upsert, summaryForMovie, myRatingForMovie };
