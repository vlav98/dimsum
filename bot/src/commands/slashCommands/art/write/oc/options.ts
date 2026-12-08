import { characterOptions } from "../../../../../config/characterProperties";
import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import {
  addCharacterVisibilityOptions,
  getCharacterVisibilityOptions,
} from "../../../../characterVisibility";

export function addCharacterOptions(command: SlashCommandBuilder) {
  for (const [name, description] of characterOptions) {
    command.addStringOption((option) =>
      option.setName(name).setDescription(description).setMaxLength(100),
    );
  }
  addCharacterVisibilityOptions(command);
  return command
    .addBooleanOption((option) =>
      option
        .setName("heterochromia")
        .setDescription(
          "Choose whether the character has two different eye colors",
        ),
    )
    .addBooleanOption((option) =>
      option
        .setName("random_hex")
        .setDescription("Use random hex colors for unspecified hair and eyes"),
    );
}

function optionalText(value: string | null): string | undefined {
  const trimmed = value?.trim();
  return trimmed || undefined;
}

export function getCharacterOptions(interaction: ChatInputCommandInteraction) {
  return {
    ...getCharacterVisibilityOptions(interaction),
    name: optionalText(interaction.options.getString("name")),
    gender: optionalText(interaction.options.getString("gender")),
    sexuality: optionalText(interaction.options.getString("sexuality")),
    species: optionalText(interaction.options.getString("species")),
    hairColor: optionalText(interaction.options.getString("hair_color")),
    hairLength: optionalText(interaction.options.getString("hair_length")),
    eyeColor: optionalText(interaction.options.getString("eye_color")),
    lifeStatus: optionalText(interaction.options.getString("life_status")),
    heterochromia: interaction.options.getBoolean("heterochromia"),
    randomHex: interaction.options.getBoolean("random_hex") ?? false,
  };
}
