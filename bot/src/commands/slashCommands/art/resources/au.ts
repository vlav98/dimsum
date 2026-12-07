import { MessageFlags, SlashCommandBuilder } from "discord.js";
import type { Command } from "../../../../interfaces/Command";
import { generatedCommand } from "../../../generatedCommand";
import {
  generateAlternateUniverse,
  generateApocalypsePrompt,
  generateMermaidPrompt,
} from "../../../../generators/alternateUniverses";
import {
  apocalypseCategories,
  apocalypsePrompts,
} from "../../../../data/generators/apocalypse";
import {
  mermaidCategories,
  mermaidPrompts,
} from "../../../../data/generators/mermaids";
import { choose } from "../../../../generators/random";
import { isAgeRestrictedChannel } from "../../../../utils/isAgeRestrictedChannel";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

const generatedAU = generatedCommand(
  new SlashCommandBuilder()
    .setName("au")
    .setDescription("Roll an AU name or a prompt for a selected setting")
    .addStringOption((option) =>
      option
        .setName("setting")
        .setDescription("Choose an AU prompt pool; omit to roll an AU name")
        .addChoices(
          { name: "Apocalypse AU", value: "apocalypse" },
          { name: "Mermaid AU", value: "mermaid" },
        ),
    )
    .addStringOption((option) =>
      option
        .setName("category")
        .setDescription("Prompt category for the selected AU setting")
        .addChoices(
          ...apocalypseCategories.map((value) => ({
            name: apocalypsePrompts[value].name,
            value,
          })),
          ...mermaidCategories.map((value) => ({
            name: mermaidPrompts[value].mature
              ? `${mermaidPrompts[value].name} (age-restricted)`
              : mermaidPrompts[value].name,
            value,
          })),
        ),
    ),
  "other",
  (interaction) => {
    const category = interaction.options.getString("category");
    if (interaction.options.getString("setting") === "apocalypse") {
      return generateApocalypsePrompt(
        category === null ? undefined : choose(apocalypseCategories, category),
      );
    }
    if (interaction.options.getString("setting") === "mermaid")
      return generateMermaidPrompt(
        category === null ? undefined : choose(mermaidCategories, category),
        isAgeRestrictedChannel(interaction),
      );
    return generateAlternateUniverse(isAgeRestrictedChannel(interaction));
  },
);

export const au: Command = {
  data: generatedAU.data,
  async run(interaction) {
    const setting = interaction.options.getString("setting");
    const category = interaction.options.getString("category");
    if (
      (setting !== null && setting !== "apocalypse" && setting !== "mermaid") ||
      (category !== null &&
        !(
          (setting === "apocalypse" &&
            apocalypseCategories.some((value) => value === category)) ||
          (setting === "mermaid" &&
            mermaidCategories.some((value) => value === category))
        ))
    ) {
      await interaction.reply({
        content: translate(
          resolveLocale(interaction.locale),
          "auInvalidFilters",
        ),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    if (
      setting === "mermaid" &&
      category === "horror" &&
      !isAgeRestrictedChannel(interaction)
    ) {
      await interaction.reply({
        content: translate(
          resolveLocale(interaction.locale),
          "auHorrorAgeRestricted",
        ),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    await generatedAU.run(interaction);
  },
};
