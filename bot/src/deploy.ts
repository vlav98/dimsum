import { deploy } from "./deployment/deploy";

try {
  deploy(process.argv.slice(2));
  console.log("Deployment and selected command registration completed.");
} catch (error) {
  console.error("Deployment or command sync failed:", error);
  process.exitCode = 1;
}
