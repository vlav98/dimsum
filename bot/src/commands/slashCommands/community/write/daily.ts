import { EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { writingChallenge } from "../../../../generators/writing";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

export const daily = generatedCommand(
  new SlashCommandBuilder()
    .setName("daily")
    .setDescription(
      "Today's shared writing challenge (resets at midnight UTC)",
    ),
  "challenge",
  (interaction) => {
    const now = new Date();
    const locale = resolveLocale(interaction.locale);
    return new EmbedBuilder()
      .setTitle(
        translate(locale, "dailyChallengeTitle", {
          date: now.toISOString().slice(0, 10),
        }),
      )
      .setDescription(writingChallenge(now, locale))
      .setFooter({
        text: translate(locale, "dailyChallengeFooter"),
      });
  },
);
