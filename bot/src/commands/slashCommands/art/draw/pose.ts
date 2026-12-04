import { SlashCommandBuilder } from "discord.js";
import { Command } from "../../../../interfaces/Command";
import { fetchPoseReference } from "../../../../features/community/unsplash";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

export const pose: Command = {
  data: new SlashCommandBuilder()
    .setName("pose")
    .setDescription("Get a random pose photo for drawing reference"),
  async run(interaction) {
    const locale = resolveLocale(interaction.locale);
    const apiKey = process.env.UNSPLASH_ACCESS_KEY;
    if (!apiKey) {
      await interaction.reply({
        content: translate(locale, "poseNoKey"),
        ephemeral: true,
      });
      return;
    }

    await interaction.deferReply();
    let photo;
    try {
      photo = await fetchPoseReference(apiKey, locale);
    } catch (error) {
      console.error("Could not fetch pose reference from Unsplash:", error);
      await interaction.editReply(translate(locale, "poseFetchFailed"));
      return;
    }

    if (!photo) {
      await interaction.editReply(translate(locale, "artChallengeNoReference"));
      return;
    }

    await interaction.editReply({ embeds: [photo] });
  },
};
