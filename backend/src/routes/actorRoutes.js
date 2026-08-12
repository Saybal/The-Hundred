const buildPersonRouter = require("./personRoutes");
const actorController = require("../controllers/actorController");
module.exports = buildPersonRouter(actorController);
