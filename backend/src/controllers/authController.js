const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { Admin } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

/* ---------------------------- Firebase users ---------------------------- */

// GET /api/auth/me — requireAuth already synced/loaded req.user.
const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

// POST /api/auth/sync — explicit sync hook the frontend calls right after
// login/signup. requireAuth already performs the upsert; this confirms it
// and returns the row, including `role`, so the frontend knows if this
// user is an admin.
const sync = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

/* ---------------- Legacy standalone admin (bcrypt + JWT) ---------------- */

function signAdminToken(admin) {
  return jwt.sign({ sub: admin.id, type: "admin" }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

const registerAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, setupKey } = req.body;
  if (setupKey !== process.env.ADMIN_SETUP_KEY) {
    return res.status(403).json({ message: "Invalid setup key." });
  }
  if (!name || !email || !password) {
    return res.status(400).json({ message: "name, email and password are required." });
  }
  const existing = await Admin.findOne({ where: { email } });
  if (existing) return res.status(409).json({ message: "Admin already exists." });

  const hashed = await bcrypt.hash(password, 12);
  const admin = await Admin.create({ name, email, password: hashed });
  res.status(201).json({
    admin: { id: admin.id, name: admin.name, email: admin.email },
    token: signAdminToken(admin),
  });
});

const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "email and password are required." });

  const admin = await Admin.findOne({ where: { email } });
  if (!admin) return res.status(401).json({ message: "Invalid credentials." });

  const valid = await bcrypt.compare(password, admin.password);
  if (!valid) return res.status(401).json({ message: "Invalid credentials." });

  res.json({
    admin: { id: admin.id, name: admin.name, email: admin.email },
    token: signAdminToken(admin),
  });
});

const meAdmin = asyncHandler(async (req, res) => {
  res.json({ admin: { id: req.admin.id, name: req.admin.name, email: req.admin.email } });
});

module.exports = { me, sync, registerAdmin, loginAdmin, meAdmin };
