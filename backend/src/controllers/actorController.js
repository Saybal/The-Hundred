const { Actor } = require("../models");
const buildPersonController = require("./personControllerFactory");
module.exports = buildPersonController(Actor, "filmography");
