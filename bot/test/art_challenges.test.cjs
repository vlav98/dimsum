const assert = require("node:assert/strict");
const { test } = require("node:test");
const { ChannelType, Collection, EmbedBuilder } = require("discord.js");

require("ts-node/register");
require("tsconfig-paths/register");

const { CommandList } = require("../src/commands");
const {
  createArtChallengeRunner,
  artChallengeParticipants,
  editArtChallengeDeadlines,
  listGuildArtChallenges,
  manageArtChallenge,
} = require("../src/features/community/artChallenges");
const storage = require("../src/storage");
const { setupTestDatabase } = require("./testDatabase.cjs");

test("French challenge deadlines remain editable and transitions use the stored locale", async () => {
  const cleanup = await setupTestDatabase();
  try {
    const now = Date.now();
    const hideAt = now + 60_000;
    const endAt = now + 120_000;
    const timestamp = (value) => {
      const seconds = Math.floor(value / 1000);
      return `<t:${seconds}:F> (<t:${seconds}:R>)`;
    };
    let starter = new EmbedBuilder().setDescription(
      `Référence masquée : ${timestamp(hideAt)}\nDate limite : ${timestamp(endAt)}`,
    );
    let reference = new EmbedBuilder()
      .setTitle("Référence")
      .setImage("https://example.com/image.png");
    const notifications = [];
    const thread = {
      guildId: "guild-fr",
      isThread: () => true,
      fetchStarterMessage: async () => ({
        embeds: [starter],
        edit: async ({ embeds }) => {
          starter = embeds[0];
        },
      }),
      messages: {
        fetch: async () => ({
          embeds: [reference],
          edit: async ({ embeds }) => {
            if (embeds) reference = embeds[0];
          },
        }),
      },
      send: async (payload) => notifications.push(payload),
    };
    const client = {
      isReady: () => true,
      channels: { fetch: async () => thread },
    };
    await storage.saveArtChallenge({
      guildId: "guild-fr",
      threadId: "thread-fr",
      referenceMessageId: "reference-fr",
      locale: "fr",
      hideAt,
      endAt,
      hidden: false,
    });
    await editArtChallengeDeadlines(
      client,
      "guild-fr",
      "thread-fr",
      hideAt + 1000,
      endAt + 1000,
    );
    assert.match(starter.toJSON().description, /Référence masquée :/);
    assert.ok(starter.toJSON().description.includes(timestamp(endAt + 1000)));
    assert.match(notifications[0].content, /modifié les échéances/);
    await createArtChallengeRunner(client)(hideAt + 1000);
    assert.match(
      notifications[1].content,
      /période d'observation est terminée/,
    );
    assert.equal(reference.toJSON().title, "Période d'observation terminée");
    assert.equal(reference.toJSON().image, undefined);
  } finally {
    await cleanup();
  }
});

test("OC art vibe includes a concept, palette and usable color script", async () => {
  const command = CommandList.find((item) => item.data.name === "ocvibe");
  assert.ok(command);
  let reply;
  await command.run({
    options: { getBoolean: () => null },
    reply: async (value) => {
      reply = value;
    },
  });
  const embed = reply.embeds[0].toJSON();
  for (const name of ["Aesthetic", "Power / role", "Color script"]) {
    assert.ok(embed.fields.find((field) => field.name === name));
  }
  assert.ok(
    !embed.fields.some(({ name }) => ["Name", "Life status"].includes(name)),
  );
  const palette = embed.fields.find((field) => field.name.endsWith("palette"));
  const colors = palette.value.match(/#[0-9A-F]{6}/g);
  assert.ok(colors.length >= 3 && colors.length <= 6);
  const script = embed.fields.find(
    (field) => field.name === "Color script",
  ).value;
  assert.ok(script.includes(colors[0]));
  assert.ok(script.includes(colors.at(-1)));
  assert.equal(embed.image.url, "attachment://palette.png");
  assert.equal(reply.files[0].name, "palette.png");
  await command.run({
    options: { getBoolean: () => true },
    reply: async (value) => {
      reply = value;
    },
  });
  const shown = reply.embeds[0].toJSON().fields;
  assert.ok(shown.find(({ name }) => name === "Name")?.value);
  assert.ok(shown.find(({ name }) => name === "Life status")?.value);
});

test("drawing challenge persists its deadlines and hides only the reference", async (t) => {
  const cleanup = await setupTestDatabase();
  const previousKey = process.env.UNSPLASH_ACCESS_KEY;
  const previousFetch = global.fetch;
  t.after(async () => {
    if (previousKey === undefined) delete process.env.UNSPLASH_ACCESS_KEY;
    else process.env.UNSPLASH_ACCESS_KEY = previousKey;
    global.fetch = previousFetch;
    await cleanup();
  });
  process.env.UNSPLASH_ACCESS_KEY = "test-key";
  await storage.setGuildPrefix("guild", "??");
  const now = 1800000000000;
  t.mock.method(Date, "now", () => now);
  global.fetch = async (url) => {
    assert.equal(url.searchParams.get("content_filter"), "high");
    return {
      ok: true,
      json: async () => ({
        urls: { regular: "https://images.unsplash.com/example" },
        links: { html: "https://unsplash.com/photos/example" },
        user: {
          name: "Artist",
          links: { html: "https://unsplash.com/@artist" },
        },
      }),
    };
  };
  const notifications = [];
  let published;
  let postUpdate;
  let referenceEmbed;
  const referenceMessage = {
    id: "reference",
    get embeds() {
      return [referenceEmbed];
    },
    edit: async ({ embeds }) => {
      assert.equal((await storage.listArtChallenges()).length, 1);
      if (embeds) referenceEmbed = embeds[0];
    },
  };
  const thread = {
    id: "thread",
    guildId: "guild",
    url: "https://discord.com/channels/guild/channel/thread",
    isThread: () => true,
    fetchStarterMessage: async () => ({
      embeds: published.embeds,
      edit: async ({ embeds }) => {
        published.embeds = embeds;
      },
    }),
    messages: {
      fetch: async (id) => {
        assert.equal(id, "reference");
        return referenceMessage;
      },
    },
    send: async (payload) => {
      if (payload.embeds) {
        referenceEmbed = payload.embeds[0];
        return referenceMessage;
      }
      notifications.push(payload);
    },
  };
  const channel = {
    type: ChannelType.GuildText,
    send: async (payload) => {
      published = payload;
      return {
        startThread: async () => thread,
        edit: async (payload) => {
          postUpdate = payload;
        },
      };
    },
  };
  let reply;
  const interaction = {
    guildId: "guild",
    channel,
    appPermissions: { has: () => true },
    options: {
      getInteger: (key) => ({ view_minutes: 2, submit_minutes: 3 })[key],
    },
    deferReply: async () => {},
    editReply: async (value) => {
      reply = value;
    },
    reply: async (value) => {
      reply = value;
    },
  };
  const command = CommandList.find(
    (item) => item.data.name === "palettechallenge",
  );
  assert.ok(command);
  await command.run(interaction);
  assert.match(reply, /Challenge started/);
  assert.match(postUpdate.content, /Challenge started/);
  assert.equal(
    published.embeds[0].toJSON().image.url,
    "attachment://palette.png",
  );
  assert.equal(
    referenceEmbed.toJSON().image.url,
    "https://images.unsplash.com/example",
  );
  const [record] = await storage.listArtChallenges();
  assert.equal(record.hideAt, now + 120000);
  assert.equal(record.endAt, now + 300000);
  assert.equal(await storage.getGuildPrefix("guild"), "??");
  assert.match(
    published.embeds[0].toJSON().description,
    new RegExp(`<t:${Math.floor(record.hideAt / 1000)}:R>`),
  );
  assert.match(
    published.embeds[0].toJSON().description,
    new RegExp(`<t:${Math.floor(record.endAt / 1000)}:R>`),
  );
  const client = {
    isReady: () => true,
    channels: { fetch: async () => thread },
  };
  await createArtChallengeRunner(client)(record.hideAt - 1);
  assert.equal(notifications.length, 0);
  await createArtChallengeRunner(client)(record.hideAt);
  const hidden = EmbedBuilder.from(referenceEmbed).toJSON();
  assert.equal(hidden.image, undefined);
  assert.match(hidden.description, /Artist/);
  assert.match(notifications[0].content, /viewing time is over/);
  assert.deepEqual(notifications[0].allowedMentions, { parse: [] });
  assert.equal((await storage.listArtChallenges())[0].hidden, true);
  await createArtChallengeRunner(client)(record.endAt);
  assert.match(notifications[1].content, /deadline has passed/);
  assert.equal((await storage.listArtChallenges()).length, 0);
  assert.deepEqual(await storage.listArtChallengeHistory("guild"), [
    { guildId: "guild", threadId: "thread", endedAt: record.endAt },
  ]);
  assert.deepEqual(await storage.listArtChallengeHistory("other"), []);
  await createArtChallengeRunner(client)(record.endAt + 5000);
  assert.equal(notifications.length, 2);

  referenceEmbed = new EmbedBuilder()
    .setTitle("Pose reference")
    .setImage("https://images.unsplash.com/example");
  await storage.saveArtChallenge({
    ...record,
    threadId: "retry",
    hidden: false,
  });

  test("participation counts unique non-bot attachment authors before the deadline", async () => {
    const messages = new Collection([
      [
        "1",
        {
          id: "1",
          author: { id: "a", bot: false },
          attachments: new Collection([["x", {}]]),
          createdTimestamp: 10,
        },
      ],
      [
        "2",
        {
          id: "2",
          author: { id: "a", bot: false },
          attachments: new Collection([["x", {}]]),
          createdTimestamp: 11,
        },
      ],
      [
        "3",
        {
          id: "3",
          author: { id: "b", bot: false },
          attachments: new Collection(),
          createdTimestamp: 10,
        },
      ],
      [
        "4",
        {
          id: "4",
          author: { id: "c", bot: true },
          attachments: new Collection([["x", {}]]),
          createdTimestamp: 10,
        },
      ],
      [
        "5",
        {
          id: "5",
          author: { id: "d", bot: false },
          attachments: new Collection([["x", {}]]),
          createdTimestamp: 21,
        },
      ],
    ]);
    const thread = {
      guildId: "guild",
      isThread: () => true,
      messages: { fetch: async () => messages },
    };
    const client = { channels: { fetch: async () => thread } };
    assert.equal(
      await artChallengeParticipants(client, "guild", "thread", 20),
      1,
    );
    await assert.rejects(
      artChallengeParticipants(client, "other", "thread", 20),
      /unavailable/,
    );
  });

  test("participation counting fetches older pages", async () => {
    const first = new Collection(
      Array.from({ length: 100 }, (_, index) => {
        const id = String(100 - index);
        return [
          id,
          {
            id,
            author: { id: "same", bot: false },
            attachments: new Collection([["x", {}]]),
            createdTimestamp: 10,
          },
        ];
      }),
    );
    const older = new Collection([
      [
        "0",
        {
          id: "0",
          author: { id: "other", bot: false },
          attachments: new Collection([["x", {}]]),
          createdTimestamp: 10,
        },
      ],
    ]);
    const pages = [];
    const thread = {
      guildId: "guild",
      isThread: () => true,
      messages: {
        fetch: async (options) => {
          pages.push(options);
          return options.before ? older : first;
        },
      },
    };
    assert.equal(
      await artChallengeParticipants(
        { channels: { fetch: async () => thread } },
        "guild",
        "thread",
        20,
      ),
      2,
    );
    assert.equal(pages[1].before, "1");
  });
  const originalSend = thread.send;
  thread.send = async () => {
    throw new Error("temporary Discord outage");
  };
  t.mock.method(console, "error", () => {});
  await createArtChallengeRunner(client)(record.endAt);
  assert.equal(EmbedBuilder.from(referenceEmbed).toJSON().image, undefined);
  assert.equal((await storage.listArtChallenges())[0].hidden, false);
  thread.send = originalSend;
  await createArtChallengeRunner(client)(record.endAt);
  assert.equal((await storage.listArtChallenges()).length, 0);
  assert.equal(notifications.length, 4);

  interaction.options.getInteger = () => null;
  await command.run(interaction);
  const [defaults] = await storage.listArtChallenges();
  assert.equal(defaults.hideAt, now + 10 * 60000);
  assert.equal(defaults.endAt, now + 70 * 60000);
  assert.equal((await listGuildArtChallenges(client, "guild")).length, 1);
  assert.equal((await listGuildArtChallenges(client, "other")).length, 0);
  await assert.rejects(
    editArtChallengeDeadlines(
      client,
      "other",
      "thread",
      now + 600000,
      now + 900000,
    ),
    /not found/,
  );
  await assert.rejects(
    editArtChallengeDeadlines(
      client,
      "guild",
      "thread",
      now + 900000,
      now + 600000,
    ),
    /deadlines/,
  );
  await editArtChallengeDeadlines(
    client,
    "guild",
    "thread",
    now + 600000,
    now + 900000,
  );
  assert.equal((await storage.listArtChallenges())[0].endAt, now + 900000);
  assert.match(
    published.embeds[0].toJSON().description,
    new RegExp(`<t:${(now + 900000) / 1000}:R>`),
  );
  assert.match(notifications.at(-1).content, /updated the challenge deadlines/);
  await assert.rejects(
    manageArtChallenge(client, "other", "thread", "hide"),
    /not found/,
  );
  await manageArtChallenge(client, "guild", "thread", "hide");
  assert.equal(EmbedBuilder.from(referenceEmbed).toJSON().image, undefined);
  assert.equal((await storage.listArtChallenges())[0].hidden, true);
  assert.match(
    published.embeds[0].toJSON().description,
    new RegExp(`Reference hidden: <t:${now / 1000}:F>`),
  );
  await assert.rejects(
    manageArtChallenge(client, "guild", "thread", "hide"),
    /already hidden/,
  );
  await manageArtChallenge(client, "guild", "thread", "end");
  assert.equal((await storage.listArtChallenges()).length, 0);
  assert.match(
    published.embeds[0].toJSON().description,
    new RegExp(`Submission deadline: <t:${now / 1000}:F>`),
  );
  assert.match(notifications.at(-1).content, /ended this challenge early/);
  await command.run(interaction);
  await manageArtChallenge(client, "guild", "thread", "end");
  assert.equal(EmbedBuilder.from(referenceEmbed).toJSON().image, undefined);
  assert.equal((await storage.listArtChallenges()).length, 0);

  await storage.saveArtChallenge({ ...defaults, guildId: undefined });
  assert.equal((await listGuildArtChallenges(client, "guild")).length, 1);
  assert.equal((await listGuildArtChallenges(client, "other")).length, 0);
  await storage.removeArtChallenge("thread");
  await command.run(interaction);
  const results = await Promise.allSettled([
    manageArtChallenge(client, "guild", "thread", "end"),
    manageArtChallenge(client, "guild", "thread", "end"),
  ]);
  assert.equal(
    results.filter((result) => result.status === "fulfilled").length,
    1,
  );
  assert.equal(
    results.filter((result) => result.status === "rejected").length,
    1,
  );
  assert.equal((await storage.listArtChallenges()).length, 0);

  await command.run(interaction);
  const [concurrent] = await storage.listArtChallenges();
  const notificationCount = notifications.length;
  await Promise.all([
    createArtChallengeRunner(client)(concurrent.hideAt),
    manageArtChallenge(client, "guild", "thread", "end"),
  ]);
  const recent = notifications.slice(notificationCount);
  assert.equal(
    recent.filter((entry) => /viewing time is over/.test(entry.content)).length,
    1,
  );
  assert.equal(
    recent.filter((entry) => /ended this challenge early/.test(entry.content))
      .length,
    1,
  );
  assert.equal((await storage.listArtChallenges()).length, 0);
});

test("drawing challenge rejects unsupported channels and missing permissions", async () => {
  const command = CommandList.find(
    (item) => item.data.name === "palettechallenge",
  );
  let response;
  const interaction = {
    guildId: "guild",
    channel: { type: ChannelType.PublicThread },
    reply: async (value) => {
      response = value;
    },
  };
  await command.run(interaction);
  assert.match(response.content, /server text or announcement/);
  interaction.channel.type = ChannelType.GuildText;
  interaction.appPermissions = { has: () => false };
  await command.run(interaction);
  assert.match(response.content, /permission/);
});
