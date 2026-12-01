import { Interaction } from "discord.js";
import { onInteraction } from "./onInteraction";

export const onMessageReaction = async (interaction: Interaction) => {
  if (interaction.isChatInputCommand()) await onInteraction(interaction);
};
