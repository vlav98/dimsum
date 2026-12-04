import {
  ChannelType,
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { Command } from "../../../../interfaces/Command";
import {
  CommunitySetupError,
  writingChannel,
} from "../../../../features/community/channels";
import { setWritingChannel } from "../../../../storage";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";

export const writingChannelCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("writingchannel")
    .setDescription("Set the dedicated community writing channel")
    .setContexts(InteractionContextType.Guild)
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption((option) =>
      option
        .setName("channel")
        .setDescription("Where the community group prompt will publish")
        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        .setRequired(true),
    ),
  run: async (interaction) => {
    const locale = resolveLocale(interaction.locale);
    if (
      !interaction.guildId ||
      !interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)
    ) {
      await interaction.reply({
        content: translate(locale, "writingChannelPermission"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    try {
      const channel = await writingChannel(
        interaction.client,
        interaction.guildId,
        interaction.options.getChannel("channel", true).id,
      );
      await setWritingChannel(interaction.guildId, channel.id);
      await interaction.editReply(
        translate(locale, "writingChannelSaved", { channelId: channel.id }),
      );
    } catch (error) {
      console.error("Could not configure the writing channel:", error);
      await interaction.editReply(
        error instanceof CommunitySetupError
          ? translate(locale, error.translationKey)
          : translate(locale, "writingChannelFailed"),
      );
    }
  },
};
