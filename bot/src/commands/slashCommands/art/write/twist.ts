import { EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { twists } from "../../../../data/generators/writing";
import { frenchTwists } from "../../../../data/generators/fr/writing";
import { pick } from "../../../../generators/writing";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

export const twist = generatedCommand(
  new SlashCommandBuilder()
    .setName("twist")
    .setDescription("Inject an unexpected twist into a work in progress"),
  "twist",
  (interaction) =>
    new EmbedBuilder()
      .setTitle(translate(resolveLocale(interaction.locale), "twistTitle"))
      .setDescription(
        pick(
          resolveLocale(interaction.locale) === "fr" ? frenchTwists : twists,
        ),
      ),
);
