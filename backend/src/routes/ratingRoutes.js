const router = require("express").Router();
const { requireAuth } = require("../middleware/requireAuth");
const ratingController = require("../controllers/ratingController");

router.post("/", requireAuth, ratingController.upsert);

module.exports = router;
