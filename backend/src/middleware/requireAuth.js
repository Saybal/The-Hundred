const admin = require("../config/firebaseAdmin");
const { User } = require("../models");

/**
 * Verifies the Firebase ID token sent by the Next.js frontend
 * (Authorization: Bearer <token>) and attaches the corresponding local
 * `users` row to req.user, creating/updating it on the fly ("auto-sync").
 */
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ message: "Missing bearer token." });
    }

    const decoded = await admin.auth().verifyIdToken(token);

    if (!decoded.email_verified && decoded.firebase?.sign_in_provider === "password") {
      return res.status(403).json({ message: "Please verify your email before continuing." });
    }

    const [user] = await User.findOrCreate({
      where: { firebase_uid: decoded.uid },
      defaults: {
        firebase_uid: decoded.uid,
        email: decoded.email,
        name: decoded.name || null,
        photo_url: decoded.picture || null,
      },
    });

    const updates = {};
    if (decoded.email && decoded.email !== user.email) updates.email = decoded.email;
    if (decoded.name && decoded.name !== user.name) updates.name = decoded.name;
    if (decoded.picture && decoded.picture !== user.photo_url) updates.photo_url = decoded.picture;
    if (Object.keys(updates).length) await user.update(updates);

    req.user = user;
    req.firebaseUser = decoded;
    next();
  } catch (err) {
    console.error("[requireAuth]", err.message);
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

async function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return next();

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    const user = await User.findOne({ where: { firebase_uid: decoded.uid } });
    if (user) req.user = user;
  } catch {
    // Treat as anonymous.
  }
  next();
}

module.exports = { requireAuth, optionalAuth };
