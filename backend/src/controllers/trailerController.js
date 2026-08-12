const { Trailer } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

const listForMovie = asyncHandler(async (req, res) => {
  const trailers = await Trailer.findAll({ where: { movie_id: req.params.movieId } });
  res.json({ data: trailers });
});

const create = asyncHandler(async (req, res) => {
  const { youtube_url, title } = req.body;
  if (!youtube_url) return res.status(400).json({ message: "youtube_url is required." });
  const trailer = await Trailer.create({ movie_id: req.params.movieId, youtube_url, title });
  res.status(201).json({ data: trailer });
});

const remove = asyncHandler(async (req, res) => {
  const trailer = await Trailer.findByPk(req.params.id);
  if (!trailer) return res.status(404).json({ message: "Not found." });
  await trailer.destroy();
  res.status(204).send();
});

module.exports = { listForMovie, create, remove };
