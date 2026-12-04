import { EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { writingChallenge } from "../../../../generators/writing";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

export const challenge = generatedCommand(
  new SlashCommandBuilder()
    .setName("challenge")
    .setDescription("Try a fresh micro-writing challenge"),
  "challenge",
  (interaction) =>
    new EmbedBuilder()
      .setTitle(translate(resolveLocale(interaction.locale), "challengeTitle"))
      .setDescription(
        writingChallenge(undefined, resolveLocale(interaction.locale)),
      ),
);
