const router = require("express").Router();
const { requireAuth } = require("../middleware/requireAuth");
const reviewController = require("../controllers/reviewController");

router.post("/", requireAuth, reviewController.upsert);
router.put("/:id", requireAuth, reviewController.update);
router.delete("/:id", requireAuth, reviewController.remove);

module.exports = router;
