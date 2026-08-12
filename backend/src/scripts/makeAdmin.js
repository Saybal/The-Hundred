/**
 * Promotes an existing user to role='admin' by email.
 *
 * The user must have logged into the app via Firebase at least once
 * already (so their row exists in `users`) — this script does not create
 * Firebase accounts, it only flips the role column locally.
 *
 * Usage:
 *   npm run make:admin -- someone@example.com
 */
require("dotenv").config();
const sequelize = require("../config/db");
const { User } = require("../models");

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: npm run make:admin -- <email>");
    process.exit(1);
  }

  await sequelize.authenticate();

  const user = await User.findOne({ where: { email } });
  if (!user) {
    console.error(
      `No user found with email "${email}". They must sign in through the ` +
        "app (Firebase) at least once before they can be promoted."
    );
    process.exit(1);
  }

  await user.update({ role: "admin" });
  console.log(`"${email}" is now an admin.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
