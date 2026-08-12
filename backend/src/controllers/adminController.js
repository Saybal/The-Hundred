const { fn, col } = require("sequelize");
const {
  Movie, User, Review, Rating, MovieDownload, WatchLater, Favorite,
  Category, Mood, Industry, Region, Actor, Director, Producer,
} = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildPageMeta } = require("../utils/pagination");

// GET /api/admin/stats
const stats = asyncHandler(async (req, res) => {
  const [
    totalMovies, totalUsers, totalReviews, totalDownloadFiles,
    totalWatchLater, totalFavorites, avgRatingRow,
  ] = await Promise.all([
    Movie.count(),
    User.count(),
    Review.count(),
    MovieDownload.count(),
    WatchLater.count(),
    Favorite.count(),
    Rating.findOne({ attributes: [[fn("AVG", col("rating")), "avg"]], raw: true }),
  ]);

  res.json({
    data: {
      totalMovies, totalUsers, totalReviews, totalDownloadFiles,
      totalWatchLater, totalFavorites,
      avgRating: avgRatingRow?.avg ? Number(avgRatingRow.avg).toFixed(1) : null,
    },
  });
});

// GET /api/admin/users
const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { rows, count } = await User.findAndCountAll({
    order: [["created_at", "DESC"]],
    limit, offset,
  });
  res.json({ data: rows, meta: buildPageMeta({ page, limit, count }) });
});

// PATCH /api/admin/users/:id/role   body: { role: "user" | "admin" }
// Lets an existing admin promote/demote another user. The very first admin
// must still be created via the make:admin CLI script (see README) since
// no admin exists yet to call this endpoint.
const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ message: "role must be 'user' or 'admin'." });
  }
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: "Not found." });

  if (user.id === req.user.id && role === "user") {
    return res.status(400).json({ message: "You can't demote your own account." });
  }

  await user.update({ role });
  res.json({ data: user });
});

// DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: "Not found." });
  if (user.id === req.user.id) {
    return res.status(400).json({ message: "You can't delete your own account." });
  }
  await user.destroy();
  res.status(204).send();
});

// GET /api/admin/movie-form-options
// One aggregated call for everything the "Add/Edit Movie" form's dropdowns
// need, so the admin UI doesn't have to fire 7 separate requests.
const movieFormOptions = asyncHandler(async (req, res) => {
  const [categories, moods, industries, regions, actors, directors, producers] =
    await Promise.all([
      Category.findAll({ order: [["name", "ASC"]] }),
      Mood.findAll({ order: [["name", "ASC"]] }),
      Industry.findAll({ order: [["name", "ASC"]] }),
      Region.findAll({ order: [["name", "ASC"]] }),
      Actor.findAll({ order: [["name", "ASC"]], attributes: ["id", "name", "image"] }),
      Director.findAll({ order: [["name", "ASC"]], attributes: ["id", "name"] }),
      Producer.findAll({ order: [["name", "ASC"]], attributes: ["id", "name"] }),
    ]);

  res.json({ data: { categories, moods, industries, regions, actors, directors, producers } });
});

// GET /api/admin/reviews  — moderation queue (latest first)
const listReviews = asyncHandler(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { rows, count } = await Review.findAndCountAll({
    include: [
      { model: User, attributes: ["id", "name", "email"] },
      { model: Movie, attributes: ["id", "title", "slug"] },
    ],
    order: [["created_at", "DESC"]],
    limit, offset,
  });
  res.json({ data: rows, meta: buildPageMeta({ page, limit, count }) });
});

// DELETE /api/admin/reviews/:id  — admin override (bypasses ownership check)
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByPk(req.params.id);
  if (!review) return res.status(404).json({ message: "Not found." });
  await review.destroy();
  res.status(204).send();
});

module.exports = {
  stats, listUsers, updateUserRole, deleteUser, movieFormOptions, listReviews, deleteReview,
};
