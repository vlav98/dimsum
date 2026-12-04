import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import type { SupportedLocale } from "../../../i18n";
import { translate } from "../../../i18n/messages";

export function chainStoryControls(threadId: string, locale: SupportedLocale) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`chainstory:join:${threadId}`)
      .setLabel(translate(locale, "chainStoryJoin"))
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`chainstory:add:${threadId}`)
      .setLabel(translate(locale, "chainStoryAdd"))
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId(`chainstory:leave:${threadId}`)
      .setLabel(translate(locale, "chainStoryLeave"))
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`chainstory:skip:${threadId}`)
      .setLabel(translate(locale, "chainStorySkip"))
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`chainstory:end:${threadId}`)
      .setLabel(translate(locale, "chainStoryEnd"))
      .setStyle(ButtonStyle.Danger),
  );
}
