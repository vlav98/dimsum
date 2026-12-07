import {
  InteractionContextType,
  MessageFlags,
  SlashCommandBuilder,
} from "discord.js";
import type { Command } from "../../../../interfaces/Command";
import { adultFicThemes } from "../../../../data/generators/adultFic";
import { generateAdultFic } from "../../../../generators/adultFic";
import { choose } from "../../../../generators/random";
import { isAgeRestrictedChannel } from "../../../../utils/isAgeRestrictedChannel";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

export const ficPrompt: Command = {
  data: new SlashCommandBuilder()
    .setName("prompt")
    .setDescription(
      "Get a private, non-explicit fic prompt for consenting adults (18+)",
    )
    .setNSFW(true)
    .setContexts(InteractionContextType.Guild)
    .addBooleanOption((option) =>
      option
        .setName("adults")
        .setDescription("Confirm all characters are consenting adults (18+)")
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName("theme")
        .setDescription("Adult fic theme (any if omitted)")
        .addChoices(...adultFicThemes.map((value) => ({ name: value, value }))),
    )
    .addStringOption((option) =>
      option
        .setName("first")
        .setDescription("First adult character's name")
        .setMaxLength(80),
    )
    .addStringOption((option) =>
      option
        .setName("second")
        .setDescription("Second adult character's name")
        .setMaxLength(80),
    ),
  async run(interaction) {
    const locale = resolveLocale(interaction.locale);
    if (!isAgeRestrictedChannel(interaction)) {
      await interaction.reply({
        content: translate(locale, "adultFicAgeRestricted"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    if (interaction.options.getBoolean("adults") !== true) {
      await interaction.reply({
        content: translate(locale, "adultFicAdultsOnly"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    const themeValue = interaction.options.getString("theme");
    if (
      themeValue !== null &&
      !adultFicThemes.some((value) => value === themeValue)
    ) {
      await interaction.reply({
        content: translate(locale, "adultFicInvalidTheme"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    try {
      const embed = generateAdultFic(
        themeValue === null ? undefined : choose(adultFicThemes, themeValue),
        interaction.options.getString("first"),
        interaction.options.getString("second"),
      );
      await interaction.editReply({
        embeds: [embed],
        allowedMentions: { parse: [] },
      });
    } catch (error) {
      console.error("Could not generate adult fic prompt:", error);
      await interaction.editReply({
        content: translate(locale, "generationFailed"),
      });
    }
  },
};
