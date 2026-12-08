import {
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { Command } from "../../../../interfaces/Command";
import { generateGuildPrompt } from "../../../../generators/promptPools";
import {
  CommunitySetupError,
  writingChannel,
} from "../../../../features/community/channels";
import { getWritingChannel } from "../../../../storage";
import { savePromptButton } from "../../../../components/common/promptButtons/promptButtons";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

export const groupPrompt: Command = {
  data: new SlashCommandBuilder()
    .setName("groupprompt")
    .setDescription(
      "Post a shared story starter in this server's configured writing channel",
    )
    .setContexts(InteractionContextType.Guild),
  run: async (interaction) => {
    const locale = resolveLocale(interaction.locale);
    if (!interaction.guildId) {
      await interaction.reply({
        content: translate(locale, "communityGuildOnly"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    try {
      const channelId = await getWritingChannel(interaction.guildId);
      if (!channelId) {
        await interaction.editReply(translate(locale, "communityConfigure"));
        return;
      }
      const channel = await writingChannel(
        interaction.client,
        interaction.guildId,
        channelId,
      );
      const member = await channel.guild.members.fetch(interaction.user.id);
      if (
        !channel
          .permissionsFor(member)
          ?.has([
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
          ])
      ) {
        await interaction.editReply(
          translate(locale, "communityMemberPermissions"),
        );
        return;
      }
      const embed = (await generateGuildPrompt(interaction.guildId, {}, locale))
        .setTitle(translate(locale, "communityTitle"))
        .setFooter({
          text: translate(locale, "communityFooter"),
        });
      const message = await channel.send({
        embeds: [embed],
        components: [savePromptButton("group", locale)],
        allowedMentions: { parse: [] },
      });
      await interaction.editReply(
        translate(locale, "communityPosted", { url: message.url }),
      );
    } catch (error) {
      console.error("Could not publish the community prompt:", error);
      await interaction.editReply(
        error instanceof CommunitySetupError
          ? translate(locale, error.translationKey)
          : translate(locale, "communityFailed"),
      );
    }
  },
};
