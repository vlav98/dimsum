import { SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { generateInterview } from "../../../../generators/creativeActivities";
import { resolveLocale } from "../../../../i18n";

export const ocInterview = generatedCommand(
  new SlashCommandBuilder()
    .setName("interview")
    .setDescription(
      "Discover an OC's voice with three or four rapid-fire questions",
    )
    .addStringOption((option) =>
      option
        .setName("name")
        .setDescription("Name of the OC answering the interview")
        .setMaxLength(80),
    )
    .addIntegerOption((option) =>
      option
        .setName("count")
        .setDescription(
          "Number of interview questions (3 or 4; random if omitted)",
        )
        .setMinValue(3)
        .setMaxValue(4),
    ),
  "other",
  (interaction) =>
    generateInterview(
      resolveLocale(interaction.locale),
      interaction.options.getString("name"),
      interaction.options.getInteger("count") ?? undefined,
    ),
);
