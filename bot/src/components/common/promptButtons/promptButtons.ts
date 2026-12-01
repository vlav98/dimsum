import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import { SavedPromptKind } from "../../../storage";
import type { SupportedLocale } from "../../../i18n";
import { scheduledMessages } from "../../../i18n/scheduled";

export function savePromptButton(
  kind: SavedPromptKind,
  locale: SupportedLocale = "en-US",
) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`save-generated-prompt:${kind}`)
      .setLabel(scheduledMessages[locale].save)
      .setStyle(ButtonStyle.Secondary)
      .setEmoji("🔖"),
  );
}
