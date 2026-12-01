import { REST } from "@discordjs/rest";
import { Client, Routes } from "discord.js";
import { getRegistrationCommandData } from "../commands/slashCommands/registration";

export const onReady = async (client: Client) => {
  if (!client.user || !client.application) return;

  console.log(`${client.user.username} is online`);

  const rest = new REST({ version: "10" }).setToken(
    process.env.DISCORD_TOKEN as string,
  );

  const commandData = getRegistrationCommandData();

  // SERVER COMMANDS
  await rest.put(
    Routes.applicationGuildCommands(
      client.user?.id || "missing id",
      process.env.GUILD_ID as string,
    ),
    { body: [] },
  );

  // GLOBAL COMMANDS
  await rest.put(Routes.applicationCommands(client.user?.id || "missing id"), {
    body: commandData,
  });

  console.log("Discord ready!");
};
