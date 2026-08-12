const { Movie } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

function buildUserMovieList(JoinModel) {
  const list = asyncHandler(async (req, res) => {
    const rows = await JoinModel.findAll({
      where: { user_id: req.user.id },
      include: [{ model: Movie }],
      order: [["created_at", "DESC"]],
    });
    res.json({ data: rows });
  });

  const add = asyncHandler(async (req, res) => {
    const { movieId } = req.body;
    if (!movieId) return res.status(400).json({ message: "movieId is required." });
    const [row, created] = await JoinModel.findOrCreate({ where: { user_id: req.user.id, movie_id: movieId } });
    res.status(created ? 201 : 200).json({ data: row });
  });

  const remove = asyncHandler(async (req, res) => {
    const deleted = await JoinModel.destroy({ where: { user_id: req.user.id, movie_id: req.params.movieId } });
    if (!deleted) return res.status(404).json({ message: "Not found." });
    res.status(204).send();
  });

  const clear = asyncHandler(async (req, res) => {
    await JoinModel.destroy({ where: { user_id: req.user.id } });
    res.status(204).send();
  });

  return { list, add, remove, clear };
}

module.exports = buildUserMovieList;
