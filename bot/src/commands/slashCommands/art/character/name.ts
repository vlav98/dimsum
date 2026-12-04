import { EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { nameStyles } from "../../../../config/generatorOptions";
import { generateNames } from "../../../../generators/writing";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

export const name = generatedCommand(
  new SlashCommandBuilder()
    .setName("name")
    .setDescription("Generate names or nicknames for a style")
    .addStringOption((option) =>
      option
        .setName("style")
        .setDescription("Name style or vibe")
        .addChoices(...nameStyles.map((value) => ({ name: value, value }))),
    )
    .addIntegerOption((option) =>
      option
        .setName("count")
        .setDescription("Number of distinct names (1–5)")
        .setMinValue(1)
        .setMaxValue(5),
    )
    .addBooleanOption((option) =>
      option
        .setName("nickname")
        .setDescription("Generate nicknames instead of full names"),
    ),
  "name",
  (interaction) =>
    new EmbedBuilder()
      .setTitle(translate(resolveLocale(interaction.locale), "namesTitle"))
      .setDescription(
        generateNames(
          interaction.options.getString("style"),
          interaction.options.getInteger("count") ?? 3,
          interaction.options.getBoolean("nickname") ?? false,
        ).join("\n"),
      ),
);
