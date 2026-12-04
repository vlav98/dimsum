import { SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { generateRoulette } from "../../../../generators/writing";
import { resolveLocale } from "../../../../i18n";

export const roulette = generatedCommand(
  new SlashCommandBuilder()
    .setName("roulette")
    .setDescription(
      "Mix a trope, location, object, and absurd writing constraint",
    ),
  "roulette",
  (interaction) => generateRoulette(resolveLocale(interaction.locale)),
);
