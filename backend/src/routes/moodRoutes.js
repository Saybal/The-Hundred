const buildLookupRouter = require("./lookupRoutes");
const moodController = require("../controllers/moodController");
module.exports = buildLookupRouter(moodController);
