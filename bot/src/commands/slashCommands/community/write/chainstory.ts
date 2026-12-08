import {
  ChannelType,
  EmbedBuilder,
  InteractionContextType,
  Message,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
  ThreadChannel,
} from "discord.js";
import type { Command } from "../../../../interfaces/Command";
import { choose } from "../../../../generators/random";
import { generateGuildPrompt } from "../../../../generators/promptPools";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";
import {
  ChainStory,
  createChainStory,
  withChainStory,
} from "../../../../storage/chainStories";
import { chainStoryControls } from "../../../../components/common/chainStoryControls/chainStoryControls";
import { storyTurn } from "../../../../features/community/chainStories";

export const chainStory: Command = {
  data: new SlashCommandBuilder()
    .setName("chainstory")
    .setDescription(
      "Start a collaborative story thread with open or managed turns",
    )
    .setContexts(InteractionContextType.Guild)
    .addStringOption((option) =>
      option
        .setName("mode")
        .setDescription("Turn-taking mode (default: open)")
        .addChoices(
          { name: "open", value: "open" },
          { name: "managed", value: "managed" },
        ),
    )
    .addStringOption((option) =>
      option
        .setName("format")
        .setDescription("Contribution format (default: paragraph)")
        .addChoices(
          ...["line", "paragraph", "sketch"].map((value) => ({
            name: value,
            value,
          })),
        ),
    )
    .addStringOption((option) =>
      option
        .setName("starter")
        .setDescription("Custom story starter (otherwise generated)")
        .setMaxLength(1000),
    ),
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
        content: translate(locale, "chainStoryGuildOnly"),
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
        content: translate(locale, "chainStoryPermissions"),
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
        content: translate(locale, "chainStoryMemberPermissions"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    let post: Message | undefined;
    let thread: ThreadChannel | undefined;
    let stored = false;
    try {
      const mode = choose(
        ["open", "managed"] as const,
        interaction.options.getString("mode") ?? "open",
      );
      const format = choose(
        ["line", "paragraph", "sketch"] as const,
        interaction.options.getString("format") ?? "paragraph",
      );
      const starter = interaction.options.getString("starter")?.trim();
      const embed = starter
        ? new EmbedBuilder().setDescription(starter)
        : await generateGuildPrompt(interaction.guildId, {}, locale);
      post = await channel.send({
        content: translate(locale, "chainStoryPreparing"),
        embeds: [embed.setTitle(translate(locale, "chainStoryTitle"))],
        allowedMentions: { parse: [] },
      });
      thread = await post.startThread({
        name: translate(locale, "chainStoryTitle"),
        autoArchiveDuration: 1440,
      });
      const story: ChainStory = {
        threadId: thread.id,
        guildId: interaction.guildId,
        ownerId: interaction.user.id,
        locale,
        format,
        participants: [interaction.user.id],
        turn: 0,
        beats: 0,
        closed: false,
      };
      const instructions = translate(
        locale,
        mode === "managed" ? "chainStoryManaged" : "chainStoryOpen",
        {
          format: translate(
            locale,
            format === "line"
              ? "chainStoryLine"
              : format === "sketch"
                ? "chainStorySketch"
                : "chainStoryParagraph",
          ),
        },
      );
      if (mode === "managed") {
        await createChainStory(story);
        stored = true;
      }
      await thread.send({
        content:
          mode === "managed"
            ? `${instructions}\n\n${storyTurn(story)}`
            : instructions,
        components:
          mode === "managed" ? [chainStoryControls(thread.id, locale)] : [],
        allowedMentions: { parse: [] },
      });
      await post.edit({
        content: translate(locale, "chainStoryCreated", { url: thread.url }),
      });
      await interaction.editReply(
        translate(locale, "chainStoryCreated", { url: thread.url }),
      );
    } catch (error) {
      console.error("Could not start chain story:", error);
      if (stored && thread) {
        try {
          await withChainStory(
            thread.id,
            interaction.guildId,
            async (story) => {
              story.closed = true;
            },
          );
        } catch (storageError) {
          console.error(
            "Could not close incomplete chain story:",
            storageError,
          );
        }
      }
      if (post) {
        try {
          await post.edit({
            content: translate(locale, "chainStoryIncomplete"),
          });
        } catch (editError) {
          console.error("Could not update incomplete chain story:", editError);
        }
      }
      await interaction.editReply(translate(locale, "chainStoryFailed"));
    }
  },
};
