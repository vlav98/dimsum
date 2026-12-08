const assert = require("node:assert/strict");
const { test } = require("node:test");
const { randomUUID } = require("node:crypto");

require("ts-node/register");
require("tsconfig-paths/register");

const {
  ChannelType,
  PermissionFlagsBits,
  MessageFlags,
} = require("discord.js");
const {
  generateInterview,
  generateBlindBrief,
} = require("../src/generators/creativeActivities");
const english = require("../src/data/generators/creativeActivities");
const french = require("../src/data/generators/fr/creativeActivities");
const {
  ocInterview,
  blindBrief,
} = require("../src/commands/slashCommands/art");
const {
  chainStory,
} = require("../src/commands/slashCommands/community/write/chainstory");
const {
  createChainStory,
  withChainStory,
  ChainStoryMissingError,
} = require("../src/storage/chainStories");
const {
  changeStoryQueue,
  addStoryBeat,
  ChainStoryError,
} = require("../src/features/community/chainStories");
const {
  closeDatabase,
  initializeDatabase,
} = require("../src/storage/database");
const { onInteraction } = require("../src/events/onInteraction");
const { setupTestDatabase } = require("./testDatabase.cjs");
const {
  getBlindBriefSecret,
} = require("../src/features/community/blindBriefs");
const { assignBlindConstraint } = require("../src/storage/blindBriefs");

const permissions = { has: () => true };

function story(overrides = {}) {
  return {
    threadId: "thread",
    guildId: "guild",
    ownerId: "owner",
    locale: "en-US",
    format: "paragraph",
    participants: ["owner"],
    turn: 0,
    beats: 0,
    closed: false,
    ...overrides,
  };
}

function storyError(key) {
  return (error) => error instanceof ChainStoryError && error.key === key;
}

function threadMock() {
  const messages = [];
  return {
    id: "thread",
    guildId: "guild",
    url: "https://discord.com/channels/guild/thread",
    isThread: () => true,
    archived: false,
    locked: false,
    messages,
    send: async (payload) => {
      messages.push(payload);
      return { id: String(messages.length) };
    },
  };
}

function componentInteraction(
  thread,
  action,
  userId = "owner",
  overrides = {},
) {
  const responses = [];
  const interaction = {
    id: randomUUID().replaceAll("-", "").slice(0, 20),
    customId: `chainstory:${action}:${thread.id}`,
    locale: "en-US",
    guildId: thread.guildId,
    user: { id: userId },
    channel: thread,
    appPermissions: permissions,
    memberPermissions: {
      has: (permission) => permission !== PermissionFlagsBits.ManageThreads,
    },
    isAutocomplete: () => false,
    isStringSelectMenu: () => false,
    isButton: () => action !== "submit",
    isChatInputCommand: () => false,
    isModalSubmit: () => action === "submit",
    deferReply: async (payload) => {
      assert.equal(payload.flags, MessageFlags.Ephemeral);
      interaction.deferred = true;
    },
    reply: async (payload) => {
      responses.push(payload);
      interaction.replied = true;
    },
    editReply: async (payload) => responses.push(payload),
    showModal: async (modal) => responses.push(modal.toJSON()),
    responses,
    ...overrides,
  };
  return interaction;
}

function startInteraction(thread, options = {}, overrides = {}) {
  const posts = [];
  const edits = [];
  const responses = [];
  return {
    locale: "en-US",
    guildId: "guild",
    user: { id: "owner" },
    appPermissions: permissions,
    memberPermissions: permissions,
    channel: {
      type: ChannelType.GuildText,
      send: async (payload) => {
        posts.push(payload);
        return {
          id: "100000000000000001",
          startThread: async () => thread,
          edit: async (payload) => edits.push(payload),
        };
      },
    },
    options: { getString: (name) => options[name] ?? null },
    deferReply: async (payload) => {
      assert.equal(payload.flags, MessageFlags.Ephemeral);
    },
    editReply: async (payload) => responses.push(payload),
    reply: async (payload) => responses.push(payload),
    posts,
    edits,
    responses,
    ...overrides,
  };
}

test("OC interviews provide distinct localized questions and support 3 or 4 answers", async () => {
  for (const [locale, data] of [
    ["en-US", english],
    ["fr", french],
  ]) {
    for (const count of [3, 4]) {
      let response;
      await ocInterview.run({
        locale,
        options: {
          getString: () => "Aster",
          getInteger: () => count,
        },
        deferReply: async () => {},
        editReply: async (payload) => {
          response = payload;
        },
      });
      const description = response.embeds[0].toJSON().description;
      assert.ok(description.includes("Aster"));
      const questions = description
        .split("\n")
        .filter((line) => /^\d\. /.test(line))
        .map((line) => line.slice(3));
      assert.equal(questions.length, count);
      assert.equal(new Set(questions).size, count);
      assert.ok(
        questions.every((question) =>
          data.interviewQuestions.includes(question),
        ),
      );
    }
  }
  assert.throws(() => generateInterview("en-US", null, 2), /three or four/);
  const fallback = generateInterview("en-US").toJSON().description;
  assert.match(fallback, /one of your OCs/);
  assert.ok(
    [3, 4].includes(
      fallback.split("\n").filter((line) => /^\d\. /.test(line)).length,
    ),
  );
});

test("blind briefs create a public submission thread while keeping the author's secret private", async () => {
  const cleanup = await setupTestDatabase();
  try {
    for (const locale of ["en-US", "fr"]) {
      const thread = threadMock();
      const interaction = startInteraction(thread, {}, { locale });
      await blindBrief.run(interaction);
      const privateResponse = interaction.responses[0];
      const secret = privateResponse.embeds[0].toJSON().description;
      assert.ok(
        (locale === "fr" ? french : english).blindConstraints.includes(secret),
      );
      assert.equal(
        interaction.posts[0].embeds[0].toJSON().title,
        generateBlindBrief(locale).toJSON().title,
      );
      assert.deepEqual(interaction.posts[0].allowedMentions, { parse: [] });
      assert.equal(thread.messages.length, 1);
      assert.match(
        thread.messages[0].content,
        locale === "fr" ? /texte ou image/ : /text or image/,
      );
      const control = thread.messages[0].components[0].toJSON();
      assert.equal(
        control.components[0].custom_id,
        "blindbrief:secret:100000000000000001",
      );
      assert.deepEqual(interaction.edits[0].components[0].toJSON(), control);
      for (const payload of [
        ...interaction.posts,
        ...interaction.edits,
        ...thread.messages,
      ])
        assert.ok(!JSON.stringify(payload).includes(secret));
      assert.ok(privateResponse.content.includes(thread.url));

      const authorClick = componentInteraction(thread, "secret", "owner", {
        locale,
        customId: control.components[0].custom_id,
      });
      await onInteraction(authorClick);
      assert.equal(
        authorClick.responses[0].embeds[0].toJSON().description,
        secret,
      );
    }
  } finally {
    await cleanup();
  }
});

test("blind brief failures do not expose secrets or silently claim publication", async (t) => {
  const cleanup = await setupTestDatabase();
  t.after(cleanup);
  t.mock.method(console, "error", () => {});
  for (const failure of ["post", "thread", "instructions"]) {
    const thread = threadMock();
    const interaction = startInteraction(thread);
    if (failure === "post")
      interaction.channel.send = async () => {
        throw new Error("No send permission");
      };
    else if (failure === "thread")
      interaction.channel.send = async (payload) => {
        interaction.posts.push(payload);
        return {
          startThread: async () => {
            throw new Error("No thread permission");
          },
          edit: async (payload) => interaction.edits.push(payload),
        };
      };
    else
      thread.send = async () => {
        throw new Error("Cannot send instructions");
      };
    await blindBrief.run(interaction);
    assert.match(interaction.responses[0].content, /could not be completed/);
    assert.equal(interaction.responses[0].embeds, undefined);
    if (failure !== "post") {
      assert.match(
        interaction.edits[0].content,
        /could not be set up completely/,
      );
      assert.deepEqual(interaction.edits[0].components, []);
    }
  }
});

test("blind briefs reject DMs, nested threads and missing permissions before publishing", async () => {
  for (const overrides of [
    { guildId: null },
    { channel: { type: ChannelType.PublicThread } },
    { appPermissions: { has: () => false } },
    { memberPermissions: { has: () => false } },
  ]) {
    const interaction = startInteraction(threadMock(), {}, overrides);
    await blindBrief.run(interaction);
    assert.equal(interaction.posts.length, 0);
    assert.equal(interaction.responses[0].flags, MessageFlags.Ephemeral);
  }
});

test("participant secrets are individually assigned, stable under concurrent clicks and survive reconnects", async () => {
  const cleanup = await setupTestDatabase();
  try {
    const thread = threadMock();
    const briefId = "100000000000000001";
    await assignBlindConstraint(briefId, "first", 0);
    await assignBlindConstraint(briefId, "second", 1);
    const click = (userId, locale = "en-US") =>
      componentInteraction(thread, "secret", userId, {
        locale,
        customId: `blindbrief:secret:${briefId}`,
      });
    const first = click("first");
    const second = click("second");
    await onInteraction(first);
    await onInteraction(second);
    assert.equal(
      first.responses[0].embeds[0].toJSON().description,
      english.blindConstraints[0],
    );
    assert.equal(
      second.responses[0].embeds[0].toJSON().description,
      english.blindConstraints[1],
    );
    assert.equal(thread.messages.length, 0);
    const repeated = await Promise.all(
      Array.from({ length: 5 }, () =>
        getBlindBriefSecret("en-US", briefId, "newcomer"),
      ),
    );
    assert.ok(
      repeated.every(
        (secret) =>
          secret.toJSON().description === repeated[0].toJSON().description,
      ),
    );
    await closeDatabase();
    await initializeDatabase();
    assert.equal(
      (await getBlindBriefSecret("en-US", briefId, "newcomer")).toJSON()
        .description,
      repeated[0].toJSON().description,
    );
    const translated = click("first", "fr");
    await onInteraction(translated);
    assert.equal(
      translated.responses[0].embeds[0].toJSON().description,
      french.blindConstraints[0],
    );
    const fallback = click("first", "de");
    await onInteraction(fallback);
    assert.equal(
      fallback.responses[0].embeds[0].toJSON().description,
      english.blindConstraints[0],
    );
    assert.equal(
      await assignBlindConstraint("100000000000000002", "first", 2),
      2,
    );
  } finally {
    await cleanup();
  }
});

test("invalid blind-brief buttons give private errors without revealing or posting a secret", async () => {
  const thread = threadMock();
  for (const overrides of [
    { customId: "blindbrief:secret:invalid" },
    { customId: "blindbrief:secret:100000000000000001", guildId: null },
  ]) {
    const interaction = componentInteraction(
      thread,
      "secret",
      "guest",
      overrides,
    );
    await onInteraction(interaction);
    assert.match(interaction.responses[0], /invalid or unavailable/);
  }
  assert.equal(thread.messages.length, 0);
});

test("open chain stories create a thread with the selected format and safe public starter", async () => {
  const thread = threadMock();
  const interaction = startInteraction(
    thread,
    {
      mode: "open",
      format: "sketch",
      starter: "A silent train arrives. @everyone",
    },
    { locale: "fr" },
  );
  await chainStory.run(interaction);
  assert.equal(
    interaction.posts[0].embeds[0].toJSON().description,
    "A silent train arrives. @everyone",
  );
  assert.deepEqual(interaction.posts[0].allowedMentions, { parse: [] });
  assert.match(thread.messages[0].content, /étape de dessin/);
  assert.match(thread.messages[0].content, /Organisez les tours/);
  assert.deepEqual(thread.messages[0].components, []);
  assert.match(interaction.responses[0], /https:\/\/discord.com/);
});

test("chain stories reject DMs, unsupported channels and missing permissions before posting", async () => {
  for (const overrides of [
    { guildId: null },
    { channel: { type: ChannelType.PublicThread } },
    { appPermissions: { has: () => false } },
    { memberPermissions: { has: () => false } },
  ]) {
    const interaction = startInteraction(threadMock(), {}, overrides);
    await chainStory.run(interaction);
    assert.equal(interaction.posts.length, 0);
    assert.equal(interaction.responses[0].flags, MessageFlags.Ephemeral);
  }
});

test("managed queues rotate fairly, reject stale turns, and allow leaving, skipping and closing", () => {
  const state = story();
  changeStoryQueue(state, "join", "friend", false);
  assert.throws(
    () => changeStoryQueue(state, "join", "friend", false),
    storyError("chainStoryAlreadyJoined"),
  );
  assert.throws(
    () => addStoryBeat(state, "friend", 0, "Too early"),
    storyError("chainStoryNotYourTurn"),
  );
  assert.equal(addStoryBeat(state, "owner", 0, " First beat "), "First beat");
  assert.deepEqual(state.participants, ["friend", "owner"]);
  addStoryBeat(state, "friend", 1, "Second beat");
  assert.throws(
    () => addStoryBeat(state, "owner", 0, "Old modal"),
    storyError("chainStoryStale"),
  );
  assert.throws(
    () => changeStoryQueue(state, "end", "friend", false),
    storyError("chainStoryOwnerOnly"),
  );
  changeStoryQueue(state, "skip", "owner", false);
  changeStoryQueue(state, "leave", "friend", false);
  assert.deepEqual(state.participants, ["owner"]);
  changeStoryQueue(state, "leave", "owner", false);
  assert.throws(
    () => addStoryBeat(state, "owner", state.turn, "Nobody queued"),
    storyError("chainStoryNoTurn"),
  );
  changeStoryQueue(state, "join", "newcomer", false);
  changeStoryQueue(state, "skip", "owner", false);
  changeStoryQueue(state, "end", "moderator", true);
  assert.equal(state.closed, true);
  assert.throws(
    () => changeStoryQueue(state, "join", "friend", false),
    storyError("chainStoryClosed"),
  );
});

test("managed contributions reject empty, oversized and multiline line-format beats", () => {
  const state = story({ format: "line" });
  for (const text of ["", " \n ", "a".repeat(1501)]) {
    assert.throws(
      () => addStoryBeat(state, "owner", 0, text),
      storyError("chainStoryEmpty"),
    );
  }
  for (const text of ["first\nsecond", "a".repeat(301)]) {
    assert.throws(
      () => addStoryBeat(state, "owner", 0, text),
      storyError("chainStoryLineOnly"),
    );
  }
  assert.equal(state.beats, 0);
  addStoryBeat(state, "owner", 0, "A valid line.");
  assert.equal(state.beats, 1);
});

test("managed story creation, button routing and modal submission survive database reconnects", async () => {
  const cleanup = await setupTestDatabase();
  try {
    const thread = threadMock();
    const interaction = startInteraction(thread, {
      mode: "managed",
      format: "paragraph",
    });
    await chainStory.run(interaction);
    assert.equal(
      thread.messages[0].components[0].toJSON().components.length,
      5,
    );
    const join = componentInteraction(thread, "join", "friend");
    await onInteraction(join);
    assert.match(thread.messages[1].content, /friend.*joined/);
    await closeDatabase();
    await initializeDatabase();
    const add = componentInteraction(thread, "add");
    await onInteraction(add);
    const modal = add.responses[0];
    assert.match(modal.custom_id, /^chainstory:submit:thread:0$/);
    const submit = componentInteraction(thread, "submit", "owner", {
      customId: modal.custom_id,
      fields: { getTextInputValue: () => "Aster opens the door. @everyone" },
    });
    await onInteraction(submit);
    const posted = thread.messages[2];
    assert.equal(
      posted.embeds[0].toJSON().description,
      "Aster opens the door. @everyone",
    );
    assert.match(posted.content, /Next: <@friend>/);
    assert.deepEqual(posted.allowedMentions, { parse: [] });
    assert.equal(posted.enforceNonce, true);
    const result = await withChainStory(
      "thread",
      "guild",
      async (saved) => saved,
    );
    assert.equal(result.beats, 1);
    assert.deepEqual(result.participants, ["friend", "owner"]);
    await assert.rejects(
      withChainStory("thread", "other-guild", async () => {}),
      ChainStoryMissingError,
    );
  } finally {
    await cleanup();
  }
});

test("concurrent managed submissions accept a turn only once and failed sends preserve it", async (t) => {
  const cleanup = await setupTestDatabase();
  try {
    const thread = threadMock();
    await createChainStory(story());
    const submission = () =>
      componentInteraction(thread, "submit", "owner", {
        customId: "chainstory:submit:thread:0",
        fields: { getTextInputValue: () => "One beat" },
      });
    const first = submission();
    const second = submission();
    await Promise.all([onInteraction(first), onInteraction(second)]);
    assert.equal(thread.messages.length, 1);
    const errors = [...first.responses, ...second.responses].filter(
      (response) => response.content?.includes("turn changed"),
    );
    assert.equal(errors.length, 1);
    t.mock.method(console, "error", () => {});
    thread.send = async () => {
      throw new Error("Discord unavailable");
    };
    const failed = componentInteraction(thread, "submit", "owner", {
      customId: "chainstory:submit:thread:1",
      fields: { getTextInputValue: () => "Should not advance" },
    });
    await onInteraction(failed);
    assert.match(failed.responses[0].content, /could not be completed/);
    const saved = await withChainStory(
      "thread",
      "guild",
      async (state) => state,
    );
    assert.equal(saved.turn, 1);
    assert.equal(saved.beats, 1);
  } finally {
    await cleanup();
  }
});

test("managed controls reject wrong threads and closed stories with localized private errors", async () => {
  const cleanup = await setupTestDatabase();
  try {
    const thread = threadMock();
    await createChainStory(story({ closed: true }));
    const closed = componentInteraction(thread, "join", "friend", {
      locale: "fr",
    });
    await onInteraction(closed);
    assert.match(closed.responses[0].content, /déjà terminée/);
    const wrongThread = componentInteraction(thread, "join", "friend", {
      customId: "chainstory:join:somewhere-else",
    });
    await onInteraction(wrongThread);
    assert.equal(wrongThread.responses[0].flags, MessageFlags.Ephemeral);
    assert.match(wrongThread.responses[0].content, /unavailable/);
    assert.equal(thread.messages.length, 0);
  } finally {
    await cleanup();
  }
});
