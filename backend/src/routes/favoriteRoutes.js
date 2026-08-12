const router = require("express").Router();
const { requireAuth } = require("../middleware/requireAuth");
const favoriteController = require("../controllers/favoriteController");

router.get("/", requireAuth, favoriteController.list);
router.post("/", requireAuth, favoriteController.add);
router.delete("/:movieId", requireAuth, favoriteController.remove);
router.delete("/", requireAuth, favoriteController.clear);

module.exports = router;
