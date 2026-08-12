const router = require("express").Router();
const { requireAuth } = require("../middleware/requireAuth");
const watchLaterController = require("../controllers/watchLaterController");

router.get("/", requireAuth, watchLaterController.list);
router.post("/", requireAuth, watchLaterController.add);
router.delete("/:movieId", requireAuth, watchLaterController.remove);
router.delete("/", requireAuth, watchLaterController.clear);

module.exports = router;
