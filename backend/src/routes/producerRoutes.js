const buildPersonRouter = require("./personRoutes");
const producerController = require("../controllers/producerController");
module.exports = buildPersonRouter(producerController);
