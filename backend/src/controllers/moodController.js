const { Mood } = require("../models");
const buildLookupController = require("./lookupControllerFactory");
module.exports = buildLookupController(Mood);
