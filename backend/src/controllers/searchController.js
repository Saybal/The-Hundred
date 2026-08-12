const { Op } = require("sequelize");
const { Movie, Actor, Director } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

const globalSearch = asyncHandler(async (req, res) => {
  const q = (req.query.q || "").trim();
  if (!q) return res.json({ data: { movies: [], actors: [], directors: [] } });
  const like = { [Op.like]: `%${q}%` };
  const [movies, actors, directors] = await Promise.all([
    Movie.findAll({ where: { title: like }, limit: 5 }),
    Actor.findAll({ where: { name: like }, limit: 5 }),
    Director.findAll({ where: { name: like }, limit: 5 }),
  ]);
  res.json({ data: { movies, actors, directors } });
});

module.exports = { globalSearch };
