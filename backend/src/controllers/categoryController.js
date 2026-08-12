const { Category } = require("../models");
const buildLookupController = require("./lookupControllerFactory");
module.exports = buildLookupController(Category);
