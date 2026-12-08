import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { Command } from "../interfaces/Command";
import { savePromptButton } from "../components/common/promptButtons/promptButtons";
import { SavedPromptKind } from "../storage";
import { resolveLocale } from "../i18n";
import { translate } from "../i18n/messages";

export function generatedCommand(
  data: Command["data"],
  kind: SavedPromptKind,
  generate: (
    interaction: ChatInputCommandInteraction,
  ) => EmbedBuilder | Promise<EmbedBuilder>,
): Command {
  return {
    data,
    run: async (interaction) => {
      const locale = resolveLocale(interaction.locale);
      await interaction.deferReply();
      try {
        await interaction.editReply({
          embeds: [await generate(interaction)],
          components: [savePromptButton(kind, locale)],
          allowedMentions: { parse: [] },
        });
      } catch (error) {
        console.error(`Could not run /${data.name}:`, error);
        await interaction.editReply(translate(locale, "generationFailed"));
      }
    },
  };
}
