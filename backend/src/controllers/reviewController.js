const { Review, User } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildPageMeta } = require("../utils/pagination");

const listForMovie = asyncHandler(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { rows, count } = await Review.findAndCountAll({
    where: { movie_id: req.params.movieId },
    include: [{ model: User, attributes: ["id", "name", "photo_url"] }],
    order: [["created_at", "DESC"]],
    limit, offset,
  });
  res.json({ data: rows, meta: buildPageMeta({ page, limit, count }) });
});

const upsert = asyncHandler(async (req, res) => {
  const { movieId, comment } = req.body;
  if (!movieId || !comment || !comment.toString().trim()) {
    return res.status(400).json({ message: "movieId and comment are required." });
  }
  const [review, created] = await Review.findOrCreate({
    where: { user_id: req.user.id, movie_id: movieId },
    defaults: { comment },
  });
  if (!created) await review.update({ comment });
  res.status(created ? 201 : 200).json({ data: review });
});

const update = asyncHandler(async (req, res) => {
  const review = await Review.findByPk(req.params.id);
  if (!review) return res.status(404).json({ message: "Not found." });
  if (review.user_id !== req.user.id) {
    return res.status(403).json({ message: "You can only edit your own review." });
  }
  await review.update({ comment: req.body.comment });
  res.json({ data: review });
});

const remove = asyncHandler(async (req, res) => {
  const review = await Review.findByPk(req.params.id);
  if (!review) return res.status(404).json({ message: "Not found." });
  if (review.user_id !== req.user.id) {
    return res.status(403).json({ message: "You can only delete your own review." });
  }
  await review.destroy();
  res.status(204).send();
});

module.exports = { listForMovie, upsert, update, remove };
