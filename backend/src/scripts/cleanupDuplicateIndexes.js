require("dotenv").config();
const sequelize = require("../config/db");

/**
 * One-off repair script for a known Sequelize + MySQL issue: repeatedly
 * running `sequelize.sync({ alter: true })` (e.g. because it was wired to
 * run automatically on every nodemon restart) can add a *new* unique index
 * for the same column on every run instead of recognizing the existing
 * one, eventually hitting MySQL's 64-index-per-table limit
 * ("ER_TOO_MANY_KEYS: Too many keys specified; max 64 keys allowed").
 *
 * This scans every table in the database for duplicate indexes on the same
 * column and drops all but one, without touching any data or dropping the
 * PRIMARY key.
 *
 * Usage:
 *   npm run fix:indexes
 */
async function main() {
  await sequelize.authenticate();
  const dbName = sequelize.config.database;

  const [tables] = await sequelize.query(
    `SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?`,
    { replacements: [dbName] }
  );

  let totalDropped = 0;

  for (const row of tables) {
    const tableName = row.TABLE_NAME;

    const [indexes] = await sequelize.query(
      `SELECT INDEX_NAME, COLUMN_NAME
       FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND SEQ_IN_INDEX = 1
       ORDER BY INDEX_NAME`,
      { replacements: [dbName, tableName] }
    );

    const byColumn = new Map();
    for (const idx of indexes) {
      if (idx.INDEX_NAME === "PRIMARY") continue;
      if (!byColumn.has(idx.COLUMN_NAME)) byColumn.set(idx.COLUMN_NAME, []);
      byColumn.get(idx.COLUMN_NAME).push(idx.INDEX_NAME);
    }

    for (const [column, indexNames] of byColumn) {
      const uniqueNames = [...new Set(indexNames)];
      if (uniqueNames.length <= 1) continue;

      const [keep, ...drop] = uniqueNames.sort();
      console.log(
        `[${tableName}.${column}] keeping "${keep}", dropping ${drop.length} duplicate(s)`
      );

      for (const indexName of drop) {
        try {
          await sequelize.query(`ALTER TABLE \`${tableName}\` DROP INDEX \`${indexName}\``);
          totalDropped += 1;
        } catch (err) {
          console.warn(`  could not drop ${indexName}:`, err.message);
        }
      }
    }
  }

  console.log(`Done. Dropped ${totalDropped} duplicate index(es). No data was touched.`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Cleanup failed:", err);
  process.exit(1);
});