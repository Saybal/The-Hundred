require("dotenv").config();
const app = require("./app");
const sequelize = require("./config/db");
require("./models");

const PORT = process.env.PORT || 5000;

// async function start() {
//   try {
//     await sequelize.authenticate();
//     console.log("[db] Connection established.");

//     if (process.env.NODE_ENV !== "production") {
//       await sequelize.sync({ alter: true });
//       console.log("[db] Models synced.");
//     }

//     app.listen(PORT, () => {
//       console.log(`[server] The Hundred API listening on port ${PORT}`);
//     });
//   } catch (err) {
//     console.error("[server] Failed to start:", err);
//     process.exit(1);
//   }
// }

async function start() {
  try {
    await sequelize.authenticate();
    console.log("[db] Connection established.");

    // IMPORTANT: we do NOT run sequelize.sync({ alter: true }) here anymore.
    // Doing that on every restart (nodemon reloads on every file save) is
    // what previously crashed the server with MySQL's "Too many keys
    // specified" error — repeated ALTERs can add a brand-new unique index
    // each run instead of recognizing the one that's already there, until
    // the table hits MySQL's 64-index limit.
    //
    // A plain sync() with no options only CREATEs tables that don't exist
    // yet — it never issues ALTER statements — so it's safe to leave
    // running on every start. When you actually change a model (add a
    // column, add a table), run `npm run db:migrate` yourself, once, to
    // apply that change deliberately.
    await sequelize.sync();

    app.listen(PORT, () => {
      console.log(`[server] The Hundred API listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("[server] Failed to start:", err);
    process.exit(1);
  }
}

start();
