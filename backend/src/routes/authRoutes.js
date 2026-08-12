const router = require("express").Router();
const { requireAuth } = require("../middleware/requireAuth");
const requireAdmin = require("../middleware/requireAdmin");
const { me, sync, registerAdmin, loginAdmin, meAdmin } = require("../controllers/authController");

// Firebase-authenticated regular users (and admins — same login flow)
router.get("/auth/me", requireAuth, me);
router.post("/auth/sync", requireAuth, sync);

// Legacy standalone admin (bcrypt + JWT) — optional, see requireAdminUser for
// the auth path actually used by the Admin Dashboard.
router.post("/admin/auth/register", registerAdmin);
router.post("/admin/auth/login", loginAdmin);
router.get("/admin/auth/me", requireAdmin, meAdmin);

module.exports = router;
