const { Region } = require("../models");
const buildLookupController = require("./lookupControllerFactory");
module.exports = buildLookupController(Region);
