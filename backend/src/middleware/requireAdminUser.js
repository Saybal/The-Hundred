const { requireAuth } = require("./requireAuth");

/**
 * Firebase-based admin gate: verifies the ID token exactly like
 * requireAuth (so req.user is populated from the DB, never from anything
 * the client claims), then additionally requires that user's `role`
 * column to be 'admin'. This is the ONLY thing that determines admin
 * access — a client can never elevate itself by sending a header/flag.
 *
 * This is the primary way the Admin Dashboard is protected. Use it on
 * every admin-only route on the backend; the frontend's AdminGuard is a
 * UX nicety only; this middleware is the real security boundary.
 */
async function requireAdminUser(req, res, next) {
  requireAuth(req, res, (err) => {
    if (err) return next(err);
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required." });
    }
    next();
  });
}

module.exports = requireAdminUser;
