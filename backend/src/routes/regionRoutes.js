const buildLookupRouter = require("./lookupRoutes");
const regionController = require("../controllers/regionController");
module.exports = buildLookupRouter(regionController);
