const router = require("express").Router();
const requireAdminUser = require("../middleware/requireAdminUser");
const { requireAuth, optionalAuth } = require("../middleware/requireAuth");

const movieController = require("../controllers/movieController");
const reviewController = require("../controllers/reviewController");
const ratingController = require("../controllers/ratingController");
const subtitleController = require("../controllers/subtitleController");
const trailerController = require("../controllers/trailerController");
const downloadController = require("../controllers/downloadController");

/* --------------------------------- Movies -------------------------------- */
router.get("/movies", movieController.listMovies);
router.get("/movies/top-rated", movieController.topRated);
router.get("/movies/mood/:mood", movieController.getMoviesByMood);
router.get("/movies/:id", optionalAuth, movieController.getMovie);
router.post("/movies", requireAdminUser, movieController.createMovie);
router.put("/movies/:id", requireAdminUser, movieController.updateMovie);
router.delete("/movies/:id", requireAdminUser, movieController.deleteMovie);

/* ----------------------- Nested: reviews for a movie ---------------------- */
router.get("/movies/:movieId/reviews", reviewController.listForMovie);

/* ----------------------- Nested: ratings for a movie ---------------------- */
router.get("/movies/:movieId/ratings/summary", ratingController.summaryForMovie);
router.get("/movies/:movieId/ratings/me", requireAuth, ratingController.myRatingForMovie);

/* ---------------------- Nested: subtitles for a movie --------------------- */
router.get("/movies/:movieId/subtitles", subtitleController.listForMovie);
router.post("/movies/:movieId/subtitles", requireAdminUser, subtitleController.create);
router.get("/subtitles/:id/file", subtitleController.streamFile);  
router.delete("/subtitles/:id", requireAdminUser, subtitleController.remove);

/* ----------------------- Nested: trailers for a movie ---------------------- */
router.get("/movies/:movieId/trailers", trailerController.listForMovie);
router.post("/movies/:movieId/trailers", requireAdminUser, trailerController.create);
router.delete("/trailers/:id", requireAdminUser, trailerController.remove);

/* ---------------------- Nested: downloads for a movie ---------------------- */
router.get("/movies/:movieId/downloads", downloadController.listForMovie);
router.post("/movies/:movieId/downloads", requireAdminUser, downloadController.create);
router.get("/downloads/:id/file", downloadController.streamFile);  
router.delete("/downloads/:id", requireAdminUser, downloadController.remove);

module.exports = router;
