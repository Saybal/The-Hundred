const { Subtitle } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

const listForMovie = asyncHandler(async (req, res) => {
  const subtitles = await Subtitle.findAll({ where: { movie_id: req.params.movieId } });
  res.json({ data: subtitles });
});

const create = asyncHandler(async (req, res) => {
  const { language, file_url } = req.body;
  if (!language || !file_url) return res.status(400).json({ message: "language and file_url are required." });
  const subtitle = await Subtitle.create({ movie_id: req.params.movieId, language, file_url });
  res.status(201).json({ data: subtitle });
});

const remove = asyncHandler(async (req, res) => {
  const subtitle = await Subtitle.findByPk(req.params.id);
  if (!subtitle) return res.status(404).json({ message: "Not found." });
  await subtitle.destroy();
  res.status(204).send();
});

module.exports = { listForMovie, create, remove };
