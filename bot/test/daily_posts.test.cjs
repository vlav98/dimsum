const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const { ChannelType, Collection } = require("discord.js");
const {
  createDailyPostRunner,
} = require("../src/features/community/dailyPosts");
const storage = require("../src/storage");
const {
  createCustomPrompt,
  setPromptPoolMode,
} = require("../src/storage/promptPools");
const { setupTestDatabase } = require("./testDatabase.cjs");

test("daily posts respect schedules and persist the last posted day", async () => {
  const cleanup = await setupTestDatabase();
  const sent = [];
  let canPost = true;
  const channel = {
    id: "channel",
    type: ChannelType.GuildText,
    permissionsFor: () => ({ has: () => canPost }),
    send: async (message) => {
      sent.push(message);
    },
  };
  const client = {
    isReady: () => true,
    guilds: {
      cache: new Collection([
        [
          "guild",
          {
            members: { me: {} },
            channels: { cache: new Collection([["channel", channel]]) },
          },
        ],
      ]),
    },
  };
  try {
    await storage.setGuildPrefix("guild", "??");
    await storage.setWritingChannel("guild", "channel");
    assert.equal((await storage.getDailyPostSettings("guild")).enabled, false);
    await storage.setDailyPostSettings("guild", {
      enabled: true,
      channelId: "channel",
      time: "09:00",
      kind: "challenge",
    });
    const run = createDailyPostRunner(client);
    await run(new Date("2026-11-26T08:59:00Z"));
    assert.equal(sent.length, 0);
    await Promise.all([
      run(new Date("2026-11-26T09:00:00Z")),
      run(new Date("2026-11-26T09:00:00Z")),
    ]);
    assert.equal(sent.length, 1);
    assert.match(sent[0].embeds[0].toJSON().title, /Daily writing challenge/);
    await createDailyPostRunner(client)(new Date("2026-11-26T18:00:00Z"));
    assert.equal(sent.length, 1);
    await storage.setDailyPostSettings("guild", {
      enabled: true,
      channelId: "channel",
      time: "09:00",
      kind: "prompt",
    });
    await run(new Date("2026-11-26T19:00:00Z"));
    assert.equal(sent.length, 1);
    await run(new Date("2026-11-28T12:00:00Z"));
    assert.equal(sent.length, 2);
    await storage.setDailyPostSettings("guild", {
      enabled: true,
      channelId: "channel",
      time: "09:00",
      kind: "prompt",
    });
    canPost = false;
    const errors = [];
    const originalError = console.error;
    console.error = (...args) => errors.push(args);
    try {
      await run(new Date("2026-11-30T12:00:00Z"));
    } finally {
      console.error = originalError;
    }
    assert.equal(errors.length, 1);
    assert.equal(sent.length, 2);
    assert.equal(
      (await storage.getDailyPostSettings("guild")).lastPostedDate,
      "2026-11-28",
    );
    canPost = true;
    await run(new Date("2026-11-30T12:01:00Z"));
    assert.equal(sent.length, 3);
    assert.match(sent[1].embeds[0].toJSON().title, /Daily story prompt/);
    assert.deepEqual(sent[1].allowedMentions, { parse: [] });
    assert.equal(await storage.getGuildPrefix("guild"), "??");
    assert.equal(await storage.getWritingChannel("guild"), "channel");
    assert.equal(
      (await storage.getDailyPostSettings("guild")).lastPostedDate,
      "2026-11-30",
    );
    assert.equal(await storage.getGuildLanguage("guild"), "en-US");
    await storage.setGuildLanguage("guild", "fr");
    await run(new Date("2026-12-01T12:00:00Z"));
    assert.equal(sent.length, 4);
    const frenchPrompt = sent[3].embeds[0].toJSON();
    assert.match(frenchPrompt.title, /Idée d'histoire du jour/);
    assert.match(frenchPrompt.description, /^Dans /);
    assert.equal(
      sent[3].components[0].toJSON().components[0].label,
      "Enregistrer l'idée",
    );
    await setPromptPoolMode("guild", "custom_only");
    await createCustomPrompt("guild", {
      kind: "idea",
      content: "Une idée personnalisée.",
      enabled: true,
    });
    await run(new Date("2026-12-01T13:00:00Z"));
    assert.equal(sent.length, 4);
    await run(new Date("2026-12-02T09:00:00Z"));
    assert.equal(
      sent[4].embeds[0].toJSON().description,
      "Une idée personnalisée.",
    );
    await storage.setDailyPostSettings("guild", {
      enabled: true,
      channelId: "channel",
      time: "09:00",
      kind: "challenge",
    });
    await run(new Date("2026-12-03T12:00:00Z"));
    assert.equal(sent.length, 6);
    assert.match(sent[5].embeds[0].toJSON().title, /Défi d'écriture du jour/);
    const { writingChallenge } = require("../src/generators/writing");
    assert.equal(
      sent[5].embeds[0].toJSON().description,
      writingChallenge(new Date("2026-12-03T12:00:00Z"), "fr"),
    );
    await storage.setDailyPostSettings("guild", {
      enabled: false,
      channelId: null,
      time: "09:00",
      kind: "prompt",
    });
    await run(new Date("2026-12-04T12:00:00Z"));
    assert.equal(sent.length, 6);
  } finally {
    await cleanup();
  }
});
