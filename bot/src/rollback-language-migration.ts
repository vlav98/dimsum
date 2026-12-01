import "dotenv/config";
import { closeDatabase } from "./storage/database";
import { rollbackLanguageMigration } from "./storage/rollbackLanguageMigration";

async function main(): Promise<void> {
  if (process.argv.slice(2).join(" ") !== "--confirm")
    throw new Error("Pass --confirm after stopping every newer bot instance.");
  await rollbackLanguageMigration();
  console.log("Schema version 2 unmarked; language data was retained.");
}

main()
  .catch((error: unknown) => {
    console.error("Could not roll back language migration:", error);
    process.exitCode = 1;
  })
  .finally(closeDatabase);
