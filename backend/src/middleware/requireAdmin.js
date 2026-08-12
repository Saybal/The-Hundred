const jwt = require("jsonwebtoken");
const { Admin } = require("../models");

/**
 * LEGACY: verifies the JWT issued by POST /api/admin/auth/login (the
 * standalone bcrypt-password Admins table). Not used by the current
 * Admin Dashboard (which uses requireAdminUser / Firebase instead), but
 * left in place in case you want a non-Firebase service-account style
 * login path for scripts/integrations.
 */
async function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");
    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ message: "Missing bearer token." });
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.type !== "admin") {
      return res.status(403).json({ message: "Admin access required." });
    }
    const adminRow = await Admin.findByPk(payload.sub);
    if (!adminRow) return res.status(401).json({ message: "Admin no longer exists." });
    req.admin = adminRow;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired admin token." });
  }
}

module.exports = requireAdmin;
