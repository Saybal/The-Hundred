const { Director } = require("../models");
const buildPersonController = require("./personControllerFactory");
module.exports = buildPersonController(Director, "movies");
