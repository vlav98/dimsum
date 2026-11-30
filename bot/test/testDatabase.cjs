const { randomUUID } = require("node:crypto");
const { Pool } = require("pg");
require("ts-node/register");
const {
  initializeDatabase,
  closeDatabase,
} = require("../src/storage/database");

async function setupTestDatabase() {
  const connectionString = process.env.TEST_DATABASE_URL;
  if (!connectionString)
    throw new Error(
      "TEST_DATABASE_URL must point to a dedicated PostgreSQL test database.",
    );
  const schema = `dimsum_test_${randomUUID().replaceAll("-", "")}`;
  const admin = new Pool({ connectionString });
  const previous = process.env.DATABASE_URL;
  await admin.query(`CREATE SCHEMA "${schema}"`);
  const url = new URL(connectionString);
  url.searchParams.set("options", `-c search_path=${schema}`);
  process.env.DATABASE_URL = url.toString();
  try {
    await initializeDatabase();
  } catch (error) {
    await closeDatabase();
    await admin.query(`DROP SCHEMA "${schema}" CASCADE`);
    await admin.end();
    if (previous === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previous;
    throw error;
  }
  return async () => {
    await closeDatabase();
    await admin.query(`DROP SCHEMA "${schema}" CASCADE`);
    await admin.end();
    if (previous === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previous;
  };
}

module.exports = { setupTestDatabase };
