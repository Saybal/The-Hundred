// const { Subtitle } = require("../models");
// const asyncHandler = require("../utils/asyncHandler");

// const listForMovie = asyncHandler(async (req, res) => {
//   const subtitles = await Subtitle.findAll({ where: { movie_id: req.params.movieId } });
//   res.json({ data: subtitles });
// });

// const create = asyncHandler(async (req, res) => {
//   const { language, file_url } = req.body;
//   if (!language || !file_url) return res.status(400).json({ message: "language and file_url are required." });
//   const subtitle = await Subtitle.create({ movie_id: req.params.movieId, language, file_url });
//   res.status(201).json({ data: subtitle });
// });

// const remove = asyncHandler(async (req, res) => {
//   const subtitle = await Subtitle.findByPk(req.params.id);
//   if (!subtitle) return res.status(404).json({ message: "Not found." });
//   await subtitle.destroy();
//   res.status(204).send();
// });

// module.exports = { listForMovie, create, remove };


const { Readable } = require("stream");
const { Subtitle } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { fetchDriveFile } = require("../utils/googleDrive");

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

// GET /api/subtitles/:id/file
// Proxies the subtitle's Google Drive URL and streams it back with headers
// that force a real download instead of the browser just navigating to
// Drive's viewer page (which is all the raw share URL gives you).
const streamFile = asyncHandler(async (req, res) => {
  const subtitle = await Subtitle.findByPk(req.params.id);
  if (!subtitle) return res.status(404).json({ message: "Not found." });

  const driveResponse = await fetchDriveFile(subtitle.file_url);
  const ext = subtitle.file_url.toLowerCase().includes(".vtt") ? "vtt" : "srt";
  const safeName = subtitle.language.replace(/[^a-z0-9]+/gi, "_") || "subtitle";

  res.setHeader("Content-Disposition", `attachment; filename="${safeName}.${ext}"`);
  res.setHeader("Content-Type", driveResponse.headers.get("content-type") || "application/octet-stream");
  Readable.fromWeb(driveResponse.body).pipe(res);
});

module.exports = { listForMovie, create, remove, streamFile };