import {
  Client,
  DiscordAPIError,
  EmbedBuilder,
  RESTJSONErrorCodes,
  ThreadChannel,
} from "discord.js";
import {
  ArtChallenge,
  archiveArtChallenge,
  listArtChallenges,
  markArtChallengeHidden,
  removeArtChallenge,
  updateArtChallengeDeadlines,
} from "../../storage";
import { resolveLocale } from "../../i18n";
import { translate } from "../../i18n/messages";

const startingThreads = new Set<string>();
const operations = new Map<string, Promise<void>>();

export function setArtChallengeStarting(
  threadId: string,
  starting: boolean,
): void {
  if (starting) startingThreads.add(threadId);
  else startingThreads.delete(threadId);
}

async function withThreadLock<T>(
  id: string,
  action: () => Promise<T>,
): Promise<T> {
  const previous = operations.get(id) ?? Promise.resolve();
  const result = previous.then(action);
  const done = result.then(
    () => undefined,
    () => undefined,
  );
  operations.set(id, done);
  try {
    return await result;
  } finally {
    if (operations.get(id) === done) operations.delete(id);
  }
}

export class ArtChallengeError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function fetchThread(
  client: Client,
  id: string,
): Promise<ThreadChannel | null> {
  try {
    const channel = await client.channels.fetch(id);
    return channel?.isThread() ? channel : null;
  } catch (error) {
    if (
      error instanceof DiscordAPIError &&
      error.code === RESTJSONErrorCodes.UnknownChannel
    )
      return null;
    throw error;
  }
}

export async function listGuildArtChallenges(
  client: Client,
  guildId: string,
): Promise<ArtChallenge[]> {
  const entries = await listArtChallenges();
  const result: ArtChallenge[] = [];
  for (const challenge of entries) {
    if (startingThreads.has(challenge.threadId)) continue;
    if (challenge.guildId === guildId) result.push(challenge);
    else if (!challenge.guildId) {
      const thread = await fetchThread(client, challenge.threadId);
      if (thread?.guildId === guildId) result.push(challenge);
    }
  }
  return result;
}

async function updateStarter(
  thread: ThreadChannel,
  hideAt?: number,
  endAt?: number,
): Promise<void> {
  const post = await thread.fetchStarterMessage();
  if (!post || !post.embeds[0])
    throw new Error("Challenge post is unavailable.");
  const embed = EmbedBuilder.from(post.embeds[0]);
  let description = embed.data.description;
  if (!description) throw new Error("Challenge post description is missing.");
  if (hideAt !== undefined) {
    const seconds = Math.floor(hideAt / 1000);
    const pattern =
      /(Reference hidden:|Référence masquée :) <t:\d+:F> \(<t:\d+:R>\)/;
    if (!pattern.test(description))
      throw new Error("Challenge viewing timestamp is missing.");
    description = description.replace(
      pattern,
      `$1 <t:${seconds}:F> (<t:${seconds}:R>)`,
    );
  }
  if (endAt !== undefined) {
    const seconds = Math.floor(endAt / 1000);
    const pattern =
      /(Submission deadline:|Date limite :) <t:\d+:F> \(<t:\d+:R>\)/;
    if (!pattern.test(description))
      throw new Error("Challenge submission timestamp is missing.");
    description = description.replace(
      pattern,
      `$1 <t:${seconds}:F> (<t:${seconds}:R>)`,
    );
  }
  await post.edit({ embeds: [embed.setDescription(description)] });
}

async function transition(
  thread: ThreadChannel,
  challenge: ArtChallenge,
  hide: boolean,
  end: boolean,
  manual: boolean,
  now: number,
): Promise<void> {
  const locale = resolveLocale(challenge.locale);
  if (hide && !challenge.hidden) {
    try {
      const reference = await thread.messages.fetch(
        challenge.referenceMessageId,
      );
      const embed = reference.embeds[0];
      if (!embed) throw new Error("Challenge reference embed is missing.");
      const endSeconds = Math.floor(
        (end && manual ? now : challenge.endAt) / 1000,
      );
      await reference.edit({
        content: translate(locale, "artChallengeHidden", {
          end: `<t:${endSeconds}:F> (<t:${endSeconds}:R>)`,
        }),
        embeds: [
          EmbedBuilder.from(embed)
            .setTitle(translate(locale, "artChallengeReferenceEnded"))
            .setImage(null),
        ],
      });
    } catch (error) {
      if (!(
        error instanceof DiscordAPIError &&
        error.code === RESTJSONErrorCodes.UnknownMessage
      ))
        throw error;
    }
    if (manual) await updateStarter(thread, now, end ? now : undefined);
    await thread.send({
      content:
        end && manual
          ? translate(locale, "artChallengeEnding")
          : translate(locale, "artChallengeSubmitBy", {
              end: `<t:${Math.floor(challenge.endAt / 1000)}:F> (<t:${Math.floor(challenge.endAt / 1000)}:R>)`,
            }),
      allowedMentions: { parse: [] },
    });
    await markArtChallengeHidden(challenge.threadId);
  } else if (end && manual) {
    await updateStarter(thread, undefined, now);
    try {
      const reference = await thread.messages.fetch(
        challenge.referenceMessageId,
      );
      await reference.edit({
        content: translate(locale, "artChallengeEndedEarly"),
      });
    } catch (error) {
      if (!(
        error instanceof DiscordAPIError &&
        error.code === RESTJSONErrorCodes.UnknownMessage
      ))
        throw error;
    }
  }
  if (end) {
    await thread.send({
      content: translate(
        locale,
        manual ? "artChallengeManagerEnded" : "artChallengeEnded",
      ),
      allowedMentions: { parse: [] },
    });
    await archiveArtChallenge(
      challenge.threadId,
      thread.guildId,
      manual ? now : challenge.endAt,
    );
  }
}

export async function artChallengeParticipants(
  client: Client,
  guildId: string,
  threadId: string,
  endedAt: number,
): Promise<number> {
  const thread = await fetchThread(client, threadId);
  if (!thread || thread.guildId !== guildId)
    throw new ArtChallengeError("Challenge thread is unavailable.", 404);
  const users = new Set<string>();
  let before: string | undefined;
  for (;;) {
    const messages = await thread.messages.fetch({
      limit: 100,
      ...(before ? { before } : {}),
    });
    for (const message of messages.values()) {
      if (
        !message.author.bot &&
        message.attachments.size > 0 &&
        message.createdTimestamp <= endedAt
      )
        users.add(message.author.id);
    }
    if (messages.size < 100) break;
    before = messages.last()?.id;
    if (!before) throw new Error("Could not paginate challenge messages.");
  }
  return users.size;
}

export async function editArtChallengeDeadlines(
  client: Client,
  guildId: string,
  threadId: string,
  hideAt: number,
  endAt: number,
): Promise<void> {
  await withThreadLock(threadId, async () => {
    if (startingThreads.has(threadId))
      throw new ArtChallengeError("The challenge is still starting.", 409);
    const challenge = (await listArtChallenges()).find(
      (entry) => entry.threadId === threadId,
    );
    if (!challenge || (challenge.guildId && challenge.guildId !== guildId))
      throw new ArtChallengeError("Challenge not found.", 404);
    const thread = await fetchThread(client, threadId);
    if (!thread || thread.guildId !== guildId)
      throw new ArtChallengeError("Challenge not found.", 404);
    if (
      !Number.isSafeInteger(hideAt) ||
      !Number.isSafeInteger(endAt) ||
      endAt > 253402300799999 ||
      endAt <= Date.now() ||
      (!challenge.hidden && endAt <= hideAt) ||
      (!challenge.hidden && hideAt <= Date.now()) ||
      (challenge.hidden && hideAt !== challenge.hideAt)
    )
      throw new ArtChallengeError(
        "Choose future deadlines in order; an already hidden reference cannot be reopened.",
        400,
      );
    await updateStarter(thread, challenge.hidden ? undefined : hideAt, endAt);
    const reference = await thread.messages.fetch(challenge.referenceMessageId);
    const locale = resolveLocale(challenge.locale);
    const hide = `<t:${Math.floor(hideAt / 1000)}:F> (<t:${Math.floor(hideAt / 1000)}:R>)`;
    const end = `<t:${Math.floor(endAt / 1000)}:F> (<t:${Math.floor(endAt / 1000)}:R>)`;
    await reference.edit({
      content: challenge.hidden
        ? translate(locale, "artChallengeHidden", { end })
        : translate(locale, "artChallengeVisible", { hide, end }),
    });
    await updateArtChallengeDeadlines(
      threadId,
      challenge.hidden ? Math.min(hideAt, Date.now()) : hideAt,
      endAt,
    );
    await thread.send({
      content: translate(locale, "artChallengeUpdated", { end }),
      allowedMentions: { parse: [] },
    });
  });
}

export async function manageArtChallenge(
  client: Client,
  guildId: string,
  threadId: string,
  action: "hide" | "end",
): Promise<void> {
  await withThreadLock(threadId, async () => {
    if (startingThreads.has(threadId))
      throw new ArtChallengeError("The challenge is still starting.", 409);
    const challenge = (await listArtChallenges()).find(
      (entry) => entry.threadId === threadId,
    );
    if (!challenge || (challenge.guildId && challenge.guildId !== guildId)) {
      throw new ArtChallengeError("Challenge not found.", 404);
    }
    const thread = await fetchThread(client, threadId);
    if (!thread || thread.guildId !== guildId)
      throw new ArtChallengeError("Challenge not found.", 404);
    if (action === "hide" && challenge.hidden)
      throw new ArtChallengeError("The reference is already hidden.", 409);
    await transition(
      thread,
      challenge,
      !challenge.hidden,
      action === "end",
      true,
      Date.now(),
    );
  });
}

export function createArtChallengeRunner(client: Client) {
  let running = false;
  return async (now = Date.now()): Promise<void> => {
    if (running || !client.isReady()) return;
    running = true;
    try {
      for (const entry of await listArtChallenges()) {
        if (now < entry.hideAt || startingThreads.has(entry.threadId)) continue;
        try {
          await withThreadLock(entry.threadId, async () => {
            const challenge = (await listArtChallenges()).find(
              (item) => item.threadId === entry.threadId,
            );
            if (
              !challenge ||
              now < challenge.hideAt ||
              startingThreads.has(challenge.threadId)
            )
              return;
            const thread = await fetchThread(client, challenge.threadId);
            if (!thread) {
              await removeArtChallenge(challenge.threadId);
              return;
            }
            if (challenge.guildId && thread.guildId !== challenge.guildId)
              throw new Error("Challenge server does not match thread.");
            await transition(
              thread,
              challenge,
              !challenge.hidden,
              now >= challenge.endAt,
              false,
              now,
            );
          });
        } catch (error) {
          console.error(
            `Could not update art challenge ${entry.threadId}:`,
            error,
          );
        }
      }
    } finally {
      running = false;
    }
  };
}

export function startArtChallenges(client: Client): void {
  const run = createArtChallengeRunner(client);
  const tick = () =>
    void run().catch((error: unknown) =>
      console.error("Could not run art challenge scheduler:", error),
    );
  tick();
  setInterval(tick, 5000).unref();
}
