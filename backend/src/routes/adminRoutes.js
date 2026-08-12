const router = require("express").Router();
const requireAdminUser = require("../middleware/requireAdminUser");
const adminController = require("../controllers/adminController");

router.get("/stats", requireAdminUser, adminController.stats);
router.get("/movie-form-options", requireAdminUser, adminController.movieFormOptions);

router.get("/users", requireAdminUser, adminController.listUsers);
router.patch("/users/:id/role", requireAdminUser, adminController.updateUserRole);
router.delete("/users/:id", requireAdminUser, adminController.deleteUser);

router.get("/reviews", requireAdminUser, adminController.listReviews);
router.delete("/reviews/:id", requireAdminUser, adminController.deleteReview);

module.exports = router;
