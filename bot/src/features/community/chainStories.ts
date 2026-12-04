import {
  ActionRowBuilder,
  ButtonInteraction,
  EmbedBuilder,
  MessageFlags,
  ModalBuilder,
  ModalSubmitInteraction,
  PermissionFlagsBits,
  TextInputBuilder,
  TextInputStyle,
  ThreadChannel,
} from "discord.js";
import {
  ChainStory,
  ChainStoryMissingError,
  withChainStory,
} from "../../storage/chainStories";
import { chainStoryControls } from "../../components/common/chainStoryControls/chainStoryControls";
import { resolveLocale } from "../../i18n";
import { translate } from "../../i18n/messages";

type StoryMessageKey = Parameters<typeof translate>[1];

export class ChainStoryError extends Error {
  constructor(
    readonly key: StoryMessageKey,
    readonly values: Record<string, string> = {},
  ) {
    super(key);
  }
}

export function storyTurn(story: ChainStory): string {
  return story.participants.length
    ? translate(story.locale, "chainStoryTurn", {
        userId: story.participants[0],
        count: String(story.participants.length),
      })
    : translate(story.locale, "chainStoryWaiting");
}

function assertTurn(story: ChainStory, userId: string) {
  if (!story.participants.length) throw new ChainStoryError("chainStoryNoTurn");
  if (story.participants[0] !== userId)
    throw new ChainStoryError("chainStoryNotYourTurn", {
      userId: story.participants[0],
    });
}

function rotate(story: ChainStory) {
  const next = story.participants.shift();
  if (next) story.participants.push(next);
  story.turn++;
}

export function changeStoryQueue(
  story: ChainStory,
  action: "join" | "leave" | "skip" | "end",
  userId: string,
  manager: boolean,
): string {
  if (story.closed) throw new ChainStoryError("chainStoryClosed");
  switch (action) {
    case "join":
      if (story.participants.includes(userId))
        throw new ChainStoryError("chainStoryAlreadyJoined");
      if (!story.participants.length) story.turn++;
      story.participants.push(userId);
      return translate(story.locale, "chainStoryJoined", { userId });
    case "leave": {
      const index = story.participants.indexOf(userId);
      if (index < 0) throw new ChainStoryError("chainStoryNotJoined");
      story.participants.splice(index, 1);
      if (index === 0) story.turn++;
      return translate(story.locale, "chainStoryLeft", { userId });
    }
    case "skip":
      if (!manager && story.ownerId !== userId) assertTurn(story, userId);
      if (!story.participants.length)
        throw new ChainStoryError("chainStoryNoTurn");
      rotate(story);
      return translate(story.locale, "chainStorySkipped");
    case "end":
      if (!manager && story.ownerId !== userId)
        throw new ChainStoryError("chainStoryOwnerOnly");
      story.closed = true;
      story.turn++;
      return translate(story.locale, "chainStoryEnded");
  }
}

export function addStoryBeat(
  story: ChainStory,
  userId: string,
  turn: number,
  content: string,
): string {
  if (story.closed) throw new ChainStoryError("chainStoryClosed");
  assertTurn(story, userId);
  if (story.turn !== turn) throw new ChainStoryError("chainStoryStale");
  const beat = content.trim();
  if (!beat || beat.length > 1500) throw new ChainStoryError("chainStoryEmpty");
  if (story.format === "line" && (beat.length > 300 || /[\r\n]/.test(beat)))
    throw new ChainStoryError("chainStoryLineOnly");
  story.beats++;
  rotate(story);
  return beat;
}

function checkThread(
  interaction: ButtonInteraction | ModalSubmitInteraction,
  threadId: string,
): ThreadChannel {
  const channel = interaction.channel;
  if (
    !interaction.guildId ||
    !channel?.isThread() ||
    channel.id !== threadId ||
    channel.archived ||
    channel.locked
  )
    throw new ChainStoryError("chainStoryMissing");
  if (
    !interaction.appPermissions?.has([
      PermissionFlagsBits.ViewChannel,
      PermissionFlagsBits.SendMessagesInThreads,
      PermissionFlagsBits.EmbedLinks,
    ])
  )
    throw new ChainStoryError("chainStoryPermissions");
  if (
    !interaction.memberPermissions?.has([
      PermissionFlagsBits.ViewChannel,
      PermissionFlagsBits.SendMessagesInThreads,
    ])
  )
    throw new ChainStoryError("chainStoryMemberPermissions");
  return channel;
}

async function reportError(
  interaction: ButtonInteraction | ModalSubmitInteraction,
  error: unknown,
) {
  const locale = resolveLocale(interaction.locale);
  if (
    !(error instanceof ChainStoryError) &&
    !(error instanceof ChainStoryMissingError)
  )
    console.error("Could not update chain story:", error);
  const content =
    error instanceof ChainStoryError
      ? translate(locale, error.key, error.values)
      : translate(
          locale,
          error instanceof ChainStoryMissingError
            ? "chainStoryMissing"
            : "chainStoryActionFailed",
        );
  if (interaction.deferred || interaction.replied)
    await interaction.editReply({ content, allowedMentions: { parse: [] } });
  else
    await interaction.reply({
      content,
      allowedMentions: { parse: [] },
      flags: MessageFlags.Ephemeral,
    });
}

export async function handleChainStoryButton(interaction: ButtonInteraction) {
  try {
    const [, action, threadId] = interaction.customId.split(":");
    const thread = checkThread(interaction, threadId);
    if (action === "add") {
      const turn = await withChainStory(
        thread.id,
        thread.guildId,
        async (story) => {
          if (story.closed) throw new ChainStoryError("chainStoryClosed");
          assertTurn(story, interaction.user.id);
          return { turn: story.turn, line: story.format === "line" };
        },
      );
      const locale = resolveLocale(interaction.locale);
      await interaction.showModal(
        new ModalBuilder()
          .setCustomId(`chainstory:submit:${thread.id}:${turn.turn}`)
          .setTitle(translate(locale, "chainStoryModalTitle"))
          .addComponents(
            new ActionRowBuilder<TextInputBuilder>().addComponents(
              new TextInputBuilder()
                .setCustomId("beat")
                .setLabel(translate(locale, "chainStoryModalLabel"))
                .setStyle(
                  turn.line ? TextInputStyle.Short : TextInputStyle.Paragraph,
                )
                .setRequired(true)
                .setMaxLength(turn.line ? 300 : 1500),
            ),
          ),
      );
      return;
    }
    if (
      action !== "join" &&
      action !== "leave" &&
      action !== "skip" &&
      action !== "end"
    )
      throw new ChainStoryError("chainStoryMissing");
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    await withChainStory(thread.id, thread.guildId, async (story) => {
      const message = changeStoryQueue(
        story,
        action,
        interaction.user.id,
        interaction.memberPermissions?.has(PermissionFlagsBits.ManageThreads) ??
          false,
      );
      await thread.send({
        content: story.closed ? message : `${message}\n${storyTurn(story)}`,
        components: story.closed
          ? []
          : [chainStoryControls(thread.id, story.locale)],
        allowedMentions: { parse: [] },
        nonce: interaction.id,
        enforceNonce: true,
      });
    });
    await interaction.editReply(
      translate(resolveLocale(interaction.locale), "chainStoryUpdated"),
    );
  } catch (error) {
    await reportError(interaction, error);
  }
}

export async function handleChainStoryModal(
  interaction: ModalSubmitInteraction,
) {
  try {
    const [, action, threadId, turn] = interaction.customId.split(":");
    if (action !== "submit" || !/^\d+$/.test(turn ?? ""))
      throw new ChainStoryError("chainStoryMissing");
    const thread = checkThread(interaction, threadId);
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    await withChainStory(thread.id, thread.guildId, async (story) => {
      const beat = addStoryBeat(
        story,
        interaction.user.id,
        Number(turn),
        interaction.fields.getTextInputValue("beat"),
      );
      await thread.send({
        content: `${translate(story.locale, "chainStoryBeat", {
          number: String(story.beats),
          userId: interaction.user.id,
        })}\n${storyTurn(story)}`,
        embeds: [new EmbedBuilder().setDescription(beat)],
        components: [chainStoryControls(thread.id, story.locale)],
        allowedMentions: { parse: [] },
        nonce: interaction.id,
        enforceNonce: true,
      });
    });
    await interaction.editReply(
      translate(resolveLocale(interaction.locale), "chainStoryUpdated"),
    );
  } catch (error) {
    await reportError(interaction, error);
  }
}
