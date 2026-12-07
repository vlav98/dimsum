import { REST } from "@discordjs/rest";
import { ApplicationCommandType, Routes } from "discord.js";
import { getRegistrationCommandData } from "./slashCommands/registration";
import { catalogue } from "./slashCommands/catalogue";

type Definition = ReturnType<typeof getRegistrationCommandData>[number];

export function guildCommandData(definition: Definition) {
  const { contexts, integration_types, dm_permission, ...guildDefinition } =
    definition;
  void contexts;
  void integration_types;
  void dm_permission;
  return guildDefinition;
}

interface ExistingCommand {
  id: string;
  name: string;
  type: number;
}

function existingCommands(value: unknown): ExistingCommand[] {
  if (!Array.isArray(value))
    throw new Error("Discord returned an invalid command list.");
  return value.map((command: unknown) => {
    if (
      typeof command !== "object" ||
      command === null ||
      !("id" in command) ||
      typeof command.id !== "string" ||
      !("name" in command) ||
      typeof command.name !== "string" ||
      !("type" in command) ||
      typeof command.type !== "number"
    )
      throw new Error("Discord returned an invalid command.");
    return { id: command.id, name: command.name, type: command.type };
  });
}

export async function syncCommands(
  rest: Pick<REST, "get" | "post" | "patch" | "delete">,
  route: `/${string}`,
  definitions: Definition[],
  approvedIds: ReadonlySet<string>,
  apply: boolean,
  deleteIds: ReadonlySet<string> = new Set(),
): Promise<void> {
  const existing = existingCommands(await rest.get(route));
  const names = new Set<string>();
  const matches = new Map<string, ExistingCommand>();
  for (const definition of definitions) {
    if (names.has(definition.name))
      throw new Error(`Duplicate command name: ${definition.name}`);
    names.add(definition.name);
    const match = existing.find(
      (command) =>
        command.type === ApplicationCommandType.ChatInput &&
        command.name === definition.name,
    );
    if (match) matches.set(definition.name, match);
  }
  const legacyNames = new Set(
    catalogue.map((entry) => entry.id).filter((name) => !names.has(name)),
  );
  const legacy = existing.filter(
    (command) =>
      command.type === ApplicationCommandType.ChatInput &&
      legacyNames.has(command.name),
  );
  for (const definition of definitions) {
    const match = matches.get(definition.name);
    console.log(
      match
        ? `UPDATE /${definition.name} (${match.id})`
        : `CREATE /${definition.name}`,
    );
  }
  for (const command of legacy)
    console.log(
      `LEGACY /${command.name} (${command.id})${deleteIds.has(command.id) ? " — DELETE" : ""}`,
    );
  for (const id of deleteIds) {
    if (!legacy.some((command) => command.id === id))
      throw new Error(`Not an identified legacy command in this scope: ${id}`);
  }
  if (!apply) return;
  const unapproved = [...matches.values()].filter(
    (command) => !approvedIds.has(command.id),
  );
  if (unapproved.length)
    throw new Error(
      `No commands were changed. Approve each existing command ID with --allow-update=ID: ${unapproved.map((command) => `${command.name} (${command.id})`).join(", ")}`,
    );
  for (const id of approvedIds) {
    if (![...matches.values()].some((command) => command.id === id))
      throw new Error(`Approved command ID is not a matching command: ${id}`);
  }
  for (const definition of definitions) {
    const match = matches.get(definition.name);
    if (match) await rest.patch(`${route}/${match.id}`, { body: definition });
    else await rest.post(route, { body: definition });
    console.log(`Registered /${definition.name}`);
  }
  for (const command of legacy) {
    if (deleteIds.has(command.id)) {
      await rest.delete(`${route}/${command.id}`);
      console.log(`Deleted legacy /${command.name} (${command.id})`);
    }
  }
}

export function parseSyncArgs(args: string[]) {
  const scope = args.filter((arg) => arg === "--guild" || arg === "--global");
  if (
    scope.length !== 1 ||
    args.some(
      (arg) =>
        arg !== "--guild" &&
        arg !== "--global" &&
        arg !== "--apply" &&
        !/^--only=[a-z][a-z0-9_]{0,31}$/.test(arg) &&
        !/^--allow-update=\d+$/.test(arg) &&
        !/^--delete-legacy=\d+$/.test(arg),
    )
  )
    throw new Error(
      "Usage: sync-commands --guild|--global [--only=ROOT ...] [--apply] [--allow-update=ID ...] [--delete-legacy=ID ...]",
    );
  const only = new Set(
    args
      .filter((arg) => arg.startsWith("--only="))
      .map((arg) => arg.slice("--only=".length)),
  );
  const deleteIds = new Set(
    args
      .filter((arg) => arg.startsWith("--delete-legacy="))
      .map((arg) => arg.slice("--delete-legacy=".length)),
  );
  if (only.size && deleteIds.size)
    throw new Error("--only cannot be combined with --delete-legacy.");
  return {
    scope: scope[0] === "--guild" ? ("guild" as const) : ("global" as const),
    only,
    apply: args.includes("--apply"),
    approvedIds: new Set(
      args
        .filter((arg) => arg.startsWith("--allow-update="))
        .map((arg) => arg.slice("--allow-update=".length)),
    ),
    deleteIds,
  };
}

export function selectCommandDefinitions(
  definitions: Definition[],
  only: ReadonlySet<string>,
) {
  for (const name of only) {
    if (!definitions.some((definition) => definition.name === name))
      throw new Error(`Unknown command root: ${name}`);
  }
  return only.size
    ? definitions.filter((definition) => only.has(definition.name))
    : definitions;
}

export async function main(args: string[]): Promise<void> {
  const options = parseSyncArgs(args);
  const definitions = selectCommandDefinitions(
    getRegistrationCommandData(),
    options.only,
  );
  const token = process.env.DISCORD_TOKEN;
  if (!token) throw new Error("DISCORD_TOKEN is required.");
  const guildId = process.env.GUILD_ID;
  if (options.scope === "guild" && !guildId)
    throw new Error("GUILD_ID is required for guild registration.");
  const rest = new REST({ version: "10" }).setToken(token);
  const application = await rest.get(Routes.oauth2CurrentApplication());
  if (
    !application ||
    typeof application !== "object" ||
    !("id" in application) ||
    typeof application.id !== "string"
  )
    throw new Error("Discord returned an invalid application.");
  const route =
    options.scope === "guild" && guildId
      ? Routes.applicationGuildCommands(application.id, guildId)
      : Routes.applicationCommands(application.id);
  await syncCommands(
    rest,
    route,
    definitions.map((definition) =>
      options.scope === "guild" ? guildCommandData(definition) : definition,
    ),
    options.approvedIds,
    options.apply,
    options.deleteIds,
  );
  if (!options.apply) console.log("Preview only; no commands changed.");
}
