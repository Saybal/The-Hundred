require("dotenv").config();
const app = require("./app");
const sequelize = require("./config/db");
require("./models");

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log("[db] Connection established.");

    if (process.env.NODE_ENV !== "production") {
      await sequelize.sync({ alter: true });
      console.log("[db] Models synced.");
    }

    app.listen(PORT, () => {
      console.log(`[server] The Hundred API listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("[server] Failed to start:", err);
    process.exit(1);
  }
}

start();
