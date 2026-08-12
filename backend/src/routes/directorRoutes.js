const buildPersonRouter = require("./personRoutes");
const directorController = require("../controllers/directorController");
module.exports = buildPersonRouter(directorController);
