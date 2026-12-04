import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import type { SupportedLocale } from "../../../i18n";
import { translate } from "../../../i18n/messages";

export function blindBriefControls(briefId: string, locale: SupportedLocale) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`blindbrief:secret:${briefId}`)
      .setLabel(translate(locale, "blindBriefSecretButton"))
      .setStyle(ButtonStyle.Primary),
  );
}
