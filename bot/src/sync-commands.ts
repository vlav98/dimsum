import "dotenv/config";
import { main } from "./commands/syncCommands";

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error("Command registration failed:", error);
  process.exitCode = 1;
});
