const router = require("express").Router();

router.use("/", require("./authRoutes"));
router.use("/", require("./movieRoutes"));
router.use("/actors", require("./actorRoutes"));
router.use("/directors", require("./directorRoutes"));
router.use("/producers", require("./producerRoutes"));
router.use("/categories", require("./categoryRoutes"));
router.use("/moods", require("./moodRoutes"));
router.use("/industries", require("./industryRoutes"));
router.use("/regions", require("./regionRoutes"));
router.use("/reviews", require("./reviewRoutes"));
router.use("/ratings", require("./ratingRoutes"));
router.use("/watch-later", require("./watchLaterRoutes"));
router.use("/favorites", require("./favoriteRoutes"));
router.use("/search", require("./searchRoutes"));
router.use("/admin", require("./adminRoutes"));

module.exports = router;
