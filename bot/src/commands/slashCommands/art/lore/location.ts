import { SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { generateLocation } from "../../../../generators/worldbuilding";
import { resolveLocale } from "../../../../i18n";

export const location = generatedCommand(
  new SlashCommandBuilder()
    .setName("location")
    .setDescription("Roll a place, its atmosphere and one notable detail"),
  "other",
  (interaction) => generateLocation(resolveLocale(interaction.locale)),
);
