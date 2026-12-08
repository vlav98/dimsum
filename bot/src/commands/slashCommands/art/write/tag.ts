import { EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { keywords } from "../../../../data/generators/writing";
import { frenchKeywords } from "../../../../data/generators/fr/writing";
import { choosePoolValues } from "../../../../generators/promptPools";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

export const tag = generatedCommand(
  new SlashCommandBuilder()
    .setName("tag")
    .setDescription("Draw evocative keywords as writing constraints")
    .addIntegerOption((option) =>
      option
        .setName("count")
        .setDescription("How many distinct tags (1–5)")
        .setMinValue(1)
        .setMaxValue(5),
    ),
  "tag",
  async (interaction) => {
    const values = await choosePoolValues(
      interaction.guildId,
      "tag",
      resolveLocale(interaction.locale) === "fr" ? frenchKeywords : keywords,
      interaction.options.getInteger("count") ?? 3,
    );
    return new EmbedBuilder()
      .setTitle(translate(resolveLocale(interaction.locale), "tagTitle"))
      .setDescription(values.map((value) => `• ${value}`).join("\n"));
  },
);
