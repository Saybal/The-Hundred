const { MovieDownload } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

const listForMovie = asyncHandler(async (req, res) => {
  const downloads = await MovieDownload.findAll({ where: { movie_id: req.params.movieId } });
  res.json({ data: downloads });
});

const create = asyncHandler(async (req, res) => {
  const { file_url, quality, file_size_mb } = req.body;
  if (!file_url) return res.status(400).json({ message: "file_url is required." });
  const download = await MovieDownload.create({ movie_id: req.params.movieId, file_url, quality, file_size_mb });
  res.status(201).json({ data: download });
});

const remove = asyncHandler(async (req, res) => {
  const download = await MovieDownload.findByPk(req.params.id);
  if (!download) return res.status(404).json({ message: "Not found." });
  await download.destroy();
  res.status(204).send();
});

module.exports = { listForMovie, create, remove };
