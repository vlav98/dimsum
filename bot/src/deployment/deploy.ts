import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import {
  parseSyncArgs,
  selectCommandDefinitions,
} from "../commands/syncCommands";
import { getRegistrationCommandData } from "../commands/slashCommands/registration";

type DockerRunner = (args: string[]) => void;

function runDocker(args: string[]) {
  const result = spawnSync("docker", args, {
    cwd: resolve(__dirname, "../../.."),
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(
      `docker ${args.join(" ")} failed (${result.signal ?? result.status}).`,
    );
}

export function deploy(args: string[], run: DockerRunner = runDocker) {
  const options = parseSyncArgs(args);
  if (!options.only.size || options.apply || options.deleteIds.size)
    throw new Error(
      "Usage: deploy --guild|--global --only=ROOT [--only=ROOT ...] [--allow-update=ID ...]. Sync is applied automatically; deletion flags are not allowed.",
    );
  selectCommandDefinitions(getRegistrationCommandData(), options.only);
  const sync = [
    "compose",
    "exec",
    "-T",
    "dimsum",
    "node",
    "bot/prod/sync-commands.js",
    ...args,
  ];
  run(["compose", "up", "--build", "--wait", "dimsum"]);
  run(sync);
  run([...sync, "--apply"]);
}
