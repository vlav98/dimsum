import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import { SavedPromptKind } from "../../../storage";
import type { SupportedLocale } from "../../../i18n";
import { translate } from "../../../i18n/messages";

export function savePromptButton(
  kind: SavedPromptKind,
  locale: SupportedLocale = "en-US",
) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`save-generated-prompt:${kind}`)
      .setLabel(translate(locale, "saveButton"))
      .setStyle(ButtonStyle.Secondary)
      .setEmoji("🔖"),
  );
}
