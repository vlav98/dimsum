import { EmbedBuilder, MessageFlags, SlashCommandBuilder } from "discord.js";
import type { Command } from "../../../../interfaces/Command";
import {
  promptLists,
  type PromptListCategory,
} from "../../../../data/promptLists";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";
import { isAgeRestrictedChannel } from "../../../../utils/isAgeRestrictedChannel";

const categories: Record<
  PromptListCategory,
  | "promptListsGeneral"
  | "promptListsFluff"
  | "promptListsKissing"
  | "promptListsAngst"
  | "promptListsAU"
> = {
  general: "promptListsGeneral",
  fluff: "promptListsFluff",
  kissing: "promptListsKissing",
  angst: "promptListsAngst",
  au: "promptListsAU",
};

function isCategory(value: string): value is PromptListCategory {
  return Object.prototype.hasOwnProperty.call(categories, value);
}

export const promptListCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("promptlists")
    .setDescription("Browse prompt lists for writing and drawing")
    .addStringOption((option) =>
      option
        .setName("category")
        .setDescription("Category of prompt links")
        .setRequired(true)
        .addChoices(
          { name: "General", value: "general" },
          { name: "Fluff", value: "fluff" },
          { name: "Kissing", value: "kissing" },
          { name: "Angst", value: "angst" },
          { name: "AU", value: "au" },
        ),
    ),
  async run(interaction) {
    const locale = resolveLocale(interaction.locale);
    const category = interaction.options.getString("category", true);
    if (!isCategory(category)) {
      await interaction.reply({
        content: translate(locale, "promptListsInvalid"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    const isAdultChannel = isAgeRestrictedChannel(interaction);
    const links = promptLists[category]
      .filter((entry) => !entry.adult || isAdultChannel)
      .map(({ title, url }) => `• [${title}](${url})`)
      .join("\n");
    const embed = new EmbedBuilder()
      .setTitle(translate(locale, categories[category]))
      .setDescription(links)
      .setFooter({ text: translate(locale, "promptListsWarning") });
    await interaction.reply({
      content:
        category === "au" && !isAdultChannel
          ? translate(locale, "promptListsAdultHidden")
          : undefined,
      embeds: [embed],
      flags: MessageFlags.Ephemeral,
      allowedMentions: { parse: [] },
    });
  },
};
