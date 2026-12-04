import { SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { moods, tropes, universes } from "../../../../config/generatorOptions";
import { generatePrompt } from "../../../../generators/writing";
import { resolveLocale } from "../../../../i18n";

export const prompt = generatedCommand(
  new SlashCommandBuilder()
    .setName("idea")
    .setDescription("Find a starting scenario with optional writing filters")
    .addStringOption((option) =>
      option
        .setName("universe")
        .setDescription("Story universe")
        .addChoices(...universes.map((value) => ({ name: value, value }))),
    )
    .addStringOption((option) =>
      option
        .setName("mood")
        .setDescription("Emotional direction")
        .addChoices(...moods.map((value) => ({ name: value, value }))),
    )
    .addStringOption((option) =>
      option
        .setName("trope")
        .setDescription("Story trope")
        .addChoices(...tropes.map((value) => ({ name: value, value }))),
    ),
  "prompt",
  (interaction) =>
    generatePrompt(
      {
        universe: interaction.options.getString("universe"),
        mood: interaction.options.getString("mood"),
        trope: interaction.options.getString("trope"),
      },
      resolveLocale(interaction.locale),
    ),
);
