import {
  ChannelType,
  InteractionContextType,
  Message,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import type { Command } from "../../../../interfaces/Command";
import { generateBlindBrief } from "../../../../generators/creativeActivities";
import { generateGuildPrompt } from "../../../../generators/promptPools";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";
import { blindBriefControls } from "../../../../components/common/blindBriefControls/blindBriefControls";
import { getBlindBriefSecret } from "../../../../features/community/blindBriefs";

export const blindBrief: Command = {
  data: new SlashCommandBuilder()
    .setName("blindbrief")
    .setDescription(
      "Share a public prompt and receive a private surprise constraint",
    )
    .setContexts(InteractionContextType.Guild),
  async run(interaction) {
    const locale = resolveLocale(interaction.locale);
    const channel = interaction.channel;
    if (
      !interaction.guildId ||
      !channel ||
      (channel.type !== ChannelType.GuildText &&
        channel.type !== ChannelType.GuildAnnouncement)
    ) {
      await interaction.reply({
        content: translate(locale, "blindBriefGuildOnly"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    if (
      !interaction.appPermissions?.has([
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.EmbedLinks,
        PermissionFlagsBits.CreatePublicThreads,
        PermissionFlagsBits.SendMessagesInThreads,
      ])
    ) {
      await interaction.reply({
        content: translate(locale, "blindBriefPermissions"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    if (
      !interaction.memberPermissions?.has([
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.SendMessagesInThreads,
      ])
    ) {
      await interaction.reply({
        content: translate(locale, "blindBriefMemberPermissions"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    let post: Message | undefined;
    try {
      post = await channel.send({
        embeds: [
          generateBlindBrief(
            locale,
            await generateGuildPrompt(interaction.guildId, {}, locale),
          ),
        ],
        allowedMentions: { parse: [] },
      });
      const thread = await post.startThread({
        name: translate(locale, "blindBriefThreadName"),
        autoArchiveDuration: 1440,
      });
      const controls = blindBriefControls(post.id, locale);
      await thread.send({
        content: translate(locale, "blindBriefThreadInstructions"),
        components: [controls],
        allowedMentions: { parse: [] },
      });
      await post.edit({
        content: translate(locale, "blindBriefPosted", { url: thread.url }),
        components: [controls],
        allowedMentions: { parse: [] },
      });
      await interaction.editReply({
        content: translate(locale, "blindBriefPosted", { url: thread.url }),
        embeds: [
          await getBlindBriefSecret(locale, post.id, interaction.user.id),
        ],
        allowedMentions: { parse: [] },
      });
    } catch (error) {
      console.error("Could not publish blind brief:", error);
      if (post) {
        try {
          await post.edit({
            content: translate(locale, "blindBriefIncomplete"),
            components: [],
            allowedMentions: { parse: [] },
          });
        } catch (editError) {
          console.error("Could not mark incomplete blind brief:", editError);
        }
      }
      await interaction.editReply({
        content: translate(locale, "blindBriefFailed"),
      });
    }
  },
};
