import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
} from "discord.js";

export function addCharacterVisibilityOptions(
  command: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder,
) {
  return command
    .addBooleanOption((option) =>
      option
        .setName("show_name")
        .setDescription("Show a name (random if not provided)"),
    )
    .addBooleanOption((option) =>
      option
        .setName("show_life_status")
        .setDescription("Show life status (random if not provided)"),
    );
}

export function getCharacterVisibilityOptions(
  interaction: ChatInputCommandInteraction,
) {
  return {
    showName: interaction.options.getBoolean("show_name") ?? undefined,
    showLifeStatus:
      interaction.options.getBoolean("show_life_status") ?? undefined,
  };
}
