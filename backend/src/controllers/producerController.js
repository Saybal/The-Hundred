const { Producer } = require("../models");
const buildPersonController = require("./personControllerFactory");
module.exports = buildPersonController(Producer, "movies");
