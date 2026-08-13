// const { MovieDownload } = require("../models");
// const asyncHandler = require("../utils/asyncHandler");

// const listForMovie = asyncHandler(async (req, res) => {
//   const downloads = await MovieDownload.findAll({ where: { movie_id: req.params.movieId } });
//   res.json({ data: downloads });
// });

// const create = asyncHandler(async (req, res) => {
//   const { file_url, quality, file_size_mb } = req.body;
//   if (!file_url) return res.status(400).json({ message: "file_url is required." });
//   const download = await MovieDownload.create({ movie_id: req.params.movieId, file_url, quality, file_size_mb });
//   res.status(201).json({ data: download });
// });

// const remove = asyncHandler(async (req, res) => {
//   const download = await MovieDownload.findByPk(req.params.id);
//   if (!download) return res.status(404).json({ message: "Not found." });
//   await download.destroy();
//   res.status(204).send();
// });

// module.exports = { listForMovie, create, remove };


const { Readable } = require("stream");
const { MovieDownload } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { fetchDriveFile } = require("../utils/googleDrive");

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

// GET /api/downloads/:id/file
// Proxies the download's Google Drive URL and streams it back with headers
// that force a real download instead of the browser navigating to Drive's
// viewer page. Streams the response body directly (no in-memory buffering)
// so this works for large movie files.
const streamFile = asyncHandler(async (req, res) => {
  const download = await MovieDownload.findByPk(req.params.id);
  if (!download) return res.status(404).json({ message: "Not found." });

  const driveResponse = await fetchDriveFile(download.file_url);
  const safeQuality = (download.quality || "download").replace(/[^a-z0-9]+/gi, "_");
  const filename = `movie-${download.movie_id}-${safeQuality}.mp4`;

  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.setHeader("Content-Type", driveResponse.headers.get("content-type") || "application/octet-stream");
  Readable.fromWeb(driveResponse.body).pipe(res);
});

module.exports = { listForMovie, create, remove, streamFile };