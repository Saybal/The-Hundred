const { Favorite } = require("../models");
const buildUserMovieList = require("./userMovieListFactory");
module.exports = buildUserMovieList(Favorite);
