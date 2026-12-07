import { MessageFlags, SlashCommandBuilder } from "discord.js";
import type { Command } from "../../../../interfaces/Command";
import {
  dialogueRatings,
  dialogueThemes,
} from "../../../../data/generators/dialogue";
import { choose } from "../../../../generators/random";
import { generateDialogue } from "../../../../generators/dialogue";
import { savePromptButton } from "../../../../components/common/promptButtons/promptButtons";
import { isAgeRestrictedChannel } from "../../../../utils/isAgeRestrictedChannel";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

export const dialogue: Command = {
  data: new SlashCommandBuilder()
    .setName("dialogue")
    .setDescription(
      "Roll an original English dialogue prompt for writing or drawing",
    )
    .addStringOption((option) =>
      option
        .setName("theme")
        .setDescription("Dialogue theme (any if omitted)")
        .addChoices(...dialogueThemes.map((value) => ({ name: value, value }))),
    )
    .addStringOption((option) =>
      option
        .setName("rating")
        .setDescription(
          "Content rating (default: sfw; mature requires an age-restricted channel)",
        )
        .addChoices(
          ...dialogueRatings.map((value) => ({ name: value, value })),
        ),
    ),
  async run(interaction) {
    const locale = resolveLocale(interaction.locale);
    const themeValue = interaction.options.getString("theme");
    const ratingValue = interaction.options.getString("rating") ?? "sfw";
    if (
      (themeValue !== null &&
        !dialogueThemes.some((value) => value === themeValue)) ||
      !dialogueRatings.some((value) => value === ratingValue)
    ) {
      await interaction.reply({
        content: translate(locale, "dialogueInvalid"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    if (ratingValue === "mature" && !isAgeRestrictedChannel(interaction)) {
      await interaction.reply({
        content: translate(locale, "dialogueAgeRestricted"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    const theme =
      themeValue === null ? undefined : choose(dialogueThemes, themeValue);
    const rating = choose(dialogueRatings, ratingValue);
    await interaction.deferReply();
    try {
      const embed = generateDialogue(theme, rating);
      if (!embed) {
        await interaction.editReply({
          content: translate(locale, "dialogueNoMatch"),
        });
        return;
      }
      await interaction.editReply({
        embeds: [embed],
        components: [savePromptButton("other", locale)],
        allowedMentions: { parse: [] },
      });
    } catch (error) {
      console.error("Could not generate dialogue:", error);
      await interaction.editReply({
        content: translate(locale, "generationFailed"),
      });
    }
  },
};
