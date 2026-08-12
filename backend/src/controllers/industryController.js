const { Industry } = require("../models");
const buildLookupController = require("./lookupControllerFactory");
module.exports = buildLookupController(Industry);
