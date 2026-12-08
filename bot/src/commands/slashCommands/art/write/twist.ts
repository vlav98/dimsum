import { EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { twists } from "../../../../data/generators/writing";
import { frenchTwists } from "../../../../data/generators/fr/writing";
import { choosePoolValues } from "../../../../generators/promptPools";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

export const twist = generatedCommand(
  new SlashCommandBuilder()
    .setName("twist")
    .setDescription("Inject an unexpected twist into a work in progress"),
  "twist",
  async (interaction) => {
    const [value] = await choosePoolValues(
      interaction.guildId,
      "twist",
      resolveLocale(interaction.locale) === "fr" ? frenchTwists : twists,
      1,
    );
    return new EmbedBuilder()
      .setTitle(translate(resolveLocale(interaction.locale), "twistTitle"))
      .setDescription(value);
  },
);
