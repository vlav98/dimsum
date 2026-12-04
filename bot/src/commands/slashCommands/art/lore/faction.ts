import { SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { generateFaction } from "../../../../generators/worldbuilding";
import { resolveLocale } from "../../../../i18n";

export const faction = generatedCommand(
  new SlashCommandBuilder()
    .setName("faction")
    .setDescription(
      "Roll a group with a purpose, signature symbol and internal tension",
    ),
  "other",
  (interaction) => generateFaction(resolveLocale(interaction.locale)),
);
