import { Client } from "discord.js";

export const onReady = async (client: Client) => {
  if (!client.user || !client.application) return;

  console.log(`${client.user.username} is online`);

  console.log("Discord ready! Command registration is managed separately.");
};
