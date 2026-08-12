const buildLookupRouter = require("./lookupRoutes");
const industryController = require("../controllers/industryController");
module.exports = buildLookupRouter(industryController);
