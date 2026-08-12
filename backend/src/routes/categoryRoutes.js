const buildLookupRouter = require("./lookupRoutes");
const categoryController = require("../controllers/categoryController");
module.exports = buildLookupRouter(categoryController);
