import {
  ChannelType,
  InteractionContextType,
  Message,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import type { Command } from "../../../interfaces/Command";
import { generatedCommand } from "../../generatedCommand";
import {
  generateBlindBrief,
  generateInterview,
} from "../../../generators/creativeActivities";
import { resolveLocale } from "../../../i18n";
import { translate } from "../../../i18n/messages";
import { blindBriefControls } from "../../../components/common/blindBriefControls/blindBriefControls";
import { getBlindBriefSecret } from "../../../features/community/blindBriefs";

export const ocInterview = generatedCommand(
  new SlashCommandBuilder()
    .setName("interview")
    .setDescription(
      "Discover an OC's voice with three or four rapid-fire questions",
    )
    .addStringOption((option) =>
      option
        .setName("name")
        .setDescription("Name of the OC answering the interview")
        .setMaxLength(80),
    )
    .addIntegerOption((option) =>
      option
        .setName("count")
        .setDescription(
          "Number of interview questions (3 or 4; random if omitted)",
        )
        .setMinValue(3)
        .setMaxValue(4),
    ),
  "other",
  (interaction) =>
    generateInterview(
      resolveLocale(interaction.locale),
      interaction.options.getString("name"),
      interaction.options.getInteger("count") ?? undefined,
    ),
);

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
        embeds: [generateBlindBrief(locale)],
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
