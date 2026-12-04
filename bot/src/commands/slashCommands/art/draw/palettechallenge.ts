import {
  AttachmentBuilder,
  ChannelType,
  EmbedBuilder,
  InteractionContextType,
  Message,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { Command } from "../../../../interfaces/Command";
import { fetchPoseReference } from "../../../../features/community/unsplash";
import { generatePalette, renderPalette } from "../../../../generators/palette";
import { saveArtChallenge } from "../../../../storage";
import { setArtChallengeStarting } from "../../../../features/community/artChallenges";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";
import { choiceFrench } from "../../../../i18n/locales/fr-commands";

export const drawThisInPalette: Command = {
  data: new SlashCommandBuilder()
    .setName("palettechallenge")
    .setDescription("Start a timed community drawing challenge in a thread")
    .setContexts(InteractionContextType.Guild)
    .addIntegerOption((option) =>
      option
        .setName("view_minutes")
        .setDescription("Reference viewing time in minutes (default 10)")
        .setMinValue(1)
        .setMaxValue(720),
    )
    .addIntegerOption((option) =>
      option
        .setName("submit_minutes")
        .setDescription("Submission time after viewing ends (default 60)")
        .setMinValue(1)
        .setMaxValue(720),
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
        content: translate(locale, "artChallengeGuildOnly"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    if (
      !interaction.appPermissions?.has([
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.CreatePublicThreads,
        PermissionFlagsBits.SendMessagesInThreads,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.EmbedLinks,
        PermissionFlagsBits.AttachFiles,
      ])
    ) {
      await interaction.reply({
        content: translate(locale, "artChallengePermissions"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    const apiKey = process.env.UNSPLASH_ACCESS_KEY;
    if (!apiKey) {
      await interaction.reply({
        content: translate(locale, "artChallengeNoKey"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    let post: Message | undefined;
    try {
      const reference = await fetchPoseReference(apiKey, locale);
      if (!reference) {
        await interaction.editReply(
          translate(locale, "artChallengeNoReference"),
        );
        return;
      }
      const { harmony, colors } = generatePalette(
        2 + Math.floor(Math.random() * 7),
      );
      const hideAt =
        Date.now() +
        (interaction.options.getInteger("view_minutes") ?? 10) * 60_000;
      const endAt =
        hideAt +
        (interaction.options.getInteger("submit_minutes") ?? 60) * 60_000;
      const hideSeconds = Math.floor(hideAt / 1000);
      const endSeconds = Math.floor(endAt / 1000);
      const hide = `<t:${hideSeconds}:F> (<t:${hideSeconds}:R>)`;
      const end = `<t:${endSeconds}:F> (<t:${endSeconds}:R>)`;
      const harmonyLabel = locale === "fr" ? choiceFrench[harmony] : harmony;
      if (!harmonyLabel)
        throw new Error(`Missing harmony translation: ${harmony}`);
      const challenge = new EmbedBuilder()
        .setTitle(translate(locale, "artChallengeTitle"))
        .setDescription(
          translate(locale, "artChallengeDescription", {
            harmony: harmonyLabel.toLowerCase(),
            hide,
            end,
          }),
        )
        .addFields({
          name: translate(locale, "artChallengeColors"),
          value: colors.map((color) => `\`${color}\``).join("  "),
        })
        .setColor(parseInt(colors[0].slice(1), 16))
        .setImage("attachment://palette.png");
      post = await channel.send({
        content: translate(locale, "artChallengePreparing"),
        embeds: [challenge],
        files: [
          new AttachmentBuilder(renderPalette(colors), { name: "palette.png" }),
        ],
        allowedMentions: { parse: [] },
      });
      const thread = await post.startThread({
        name: translate(locale, "artChallengeTitle"),
        autoArchiveDuration: 1440,
      });
      const referenceMessage = await thread.send({
        content: translate(locale, "artChallengeVisible", { hide, end }),
        embeds: [
          new EmbedBuilder().setTitle(
            translate(locale, "artChallengePreparingReference"),
          ),
        ],
        allowedMentions: { parse: [] },
      });
      setArtChallengeStarting(thread.id, true);
      try {
        await saveArtChallenge({
          guildId: interaction.guildId,
          locale,
          threadId: thread.id,
          referenceMessageId: referenceMessage.id,
          hideAt,
          endAt,
          hidden: false,
        });
        if (Date.now() >= hideAt) {
          await post.edit({
            content: translate(locale, "artChallengeExpired"),
            allowedMentions: { parse: [] },
          });
          await interaction.editReply(
            translate(locale, "artChallengeExpiredReply", { url: thread.url }),
          );
          return;
        }
        await referenceMessage.edit({ embeds: [reference] });
      } finally {
        setArtChallengeStarting(thread.id, false);
      }
      await post.edit({
        content: translate(locale, "artChallengeStarted"),
        allowedMentions: { parse: [] },
      });
      await interaction.editReply(
        translate(locale, "artChallengeStartedReply", { url: thread.url }),
      );
    } catch (error) {
      console.error("Could not start drawing challenge:", error);
      if (post) {
        try {
          await post.edit({
            content: translate(locale, "artChallengeIncomplete"),
            allowedMentions: { parse: [] },
          });
        } catch (editError) {
          console.error(
            "Could not update the drawing challenge post:",
            editError,
          );
        }
      }
      await interaction.editReply(translate(locale, "artChallengeFailed"));
    }
  },
};
