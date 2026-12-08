const assert = require("node:assert/strict");
const { mkdtemp, readFile, rm, writeFile } = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const storage = require("../src/storage");
const {
  saveGeneratedPrompt,
  showSavedPrompt,
} = require("../src/features/savedPrompts/savedPrompts");
const {
  savedPrompts,
} = require("../src/commands/slashCommands/library/prompt/saved");
const { onMessageCommand } = require("../src/events/onMessageCommand");
const { onInteraction } = require("../src/events/onInteraction");
const { ChannelType, MessageFlags } = require("discord.js");
const { setupTestDatabase } = require("./testDatabase.cjs");
const {
  closeDatabase,
  initializeDatabase,
} = require("../src/storage/database");

test("per-server prefixes and saved prompts persist with private guild scoping", async () => {
  const cleanup = await setupTestDatabase();

  try {
    assert.equal(await storage.getGuildPrefix("guild-a"), null);
    await storage.setGuildPrefix("guild-a", "??");
    assert.equal(await storage.getGuildPrefix("guild-a"), "??");
    assert.equal(await storage.getGuildPrefix("guild-b"), null);

    const prompt = {
      id: "user-1:message-1",
      sourceMessageId: "message-1",
      userId: "user-1",
      username: "test-user",
      displayName: "Test User",
      guildId: "guild-a",
      guildName: "Test Server",
      kind: "random",
      content: "Prompt: write a story",
      createdAt: "2026-01-01T00:00:00.000Z",
    };
    assert.equal(await storage.savePrompt(prompt), true);
    assert.equal(await storage.savePrompt(prompt), false);
    assert.deepEqual(await storage.listSavedPromptsForUser("user-1"), [prompt]);
    assert.deepEqual(await storage.listSavedPromptsForGuild("guild-a"), [
      prompt,
    ]);
    assert.deepEqual(await storage.listSavedPromptsForGuild("guild-b"), []);

    let confirmation;
    await saveGeneratedPrompt(
      {
        message: {
          id: "message-2",
          embeds: [
            {
              title: "Fanfic prompt",
              description: "Generated prompt",
              fields: [{ name: "Trope", value: "Friends to lovers" }],
            },
          ],
        },
        user: {
          id: "user-2",
          username: "another-user",
          globalName: "Another User",
        },
        guildId: "guild-a",
        guild: { name: "Test Server" },
        deferReply: async () => {},
        editReply: async (content) => {
          confirmation = content;
        },
      },
      "fanfic",
    );
    assert.match(confirmation, /server’s admins/);
    assert.equal(
      (await storage.listSavedPromptsForUser("user-2"))[0].content,
      "Fanfic prompt\n\nGenerated prompt\n\nTrope: Friends to lovers",
    );
    assert.equal(
      (await storage.listSavedPromptsForUser("user-2", "fanfic")).length,
      1,
    );
    assert.equal(
      (await storage.listSavedPromptsForUser("user-2", "oc")).length,
      0,
    );

    let commandReply;
    await savedPrompts.run({
      user: { id: "user-2" },
      options: {
        getString: () => "fanfic",
        getInteger: () => 1,
      },
      deferReply: async () => {},
      editReply: async (reply) => {
        commandReply = reply;
      },
    });

    assert.equal(commandReply.embeds[0].toJSON().title, "Fanfic prompt saves");
    assert.equal(
      commandReply.components[0].toJSON().components[0].custom_id,
      "saved-prompts:filter:user-2:random:1",
    );

    let displayedPrompt;
    await showSavedPrompt(
      {
        user: { id: "user-2" },
        deferReply: async () => {},
        editReply: async (content) => {
          displayedPrompt = content;
        },
        followUp: async () => {},
      },
      "user-2:message-2",
    );
    assert.match(displayedPrompt, /Friends to lovers/);

    let privateResult;
    await showSavedPrompt(
      {
        user: { id: "user-3" },
        deferReply: async () => {},
        editReply: async (content) => {
          privateResult = content;
        },
        followUp: async () => {},
      },
      "user-2:message-2",
    );
    assert.match(privateResult, /could not be found/);

    await storage.setGuildPrefix("guild-a", null);
    assert.equal(await storage.getGuildPrefix("guild-a"), null);
  } finally {
    await cleanup();
  }
});

test("saving a generated prompt uses the clicking user's locale without changing its content", async () => {
  const cleanup = await setupTestDatabase();
  try {
    let response;
    await saveGeneratedPrompt(
      {
        locale: "fr",
        message: {
          id: "message-fr",
          embeds: [{ title: "Titre", description: "Contenu" }],
        },
        user: { id: "user-fr", username: "test", globalName: null },
        guildId: null,
        deferReply: async () => {},
        editReply: async (value) => {
          response = value;
        },
      },
      "prompt",
    );
    assert.match(response, /^Idée enregistrée/);
    assert.equal(
      (await storage.listSavedPromptsForUser("user-fr"))[0].content,
      "Titre\n\nContenu",
    );
  } finally {
    await cleanup();
  }
});

test("saved prompt buttons filter, paginate, and delete only the owner's saved copy", async () => {
  const cleanup = await setupTestDatabase();

  try {
    const basePrompt = {
      userId: "owner",
      username: "test-user",
      displayName: "Test User",
      guildId: "guild-a",
      guildName: "Test Server",
    };
    for (const [sourceMessageId, kind, content, createdAt] of [
      ["older", "oc", "Older OC", "2026-01-01T00:00:00.000Z"],
      ["newer", "oc", "Newer OC", "2026-01-02T00:00:00.000Z"],
      ["fanfic", "fanfic", "A fanfic prompt", "2026-01-03T00:00:00.000Z"],
      [
        "long",
        "otp",
        `${"a".repeat(1949)}😀${"b".repeat(4049)}`,
        "2026-01-04T00:00:00.000Z",
      ],
    ]) {
      await storage.savePrompt({
        ...basePrompt,
        id: `owner:${sourceMessageId}`,
        sourceMessageId,
        kind,
        content,
        createdAt,
      });
    }
    await storage.savePrompt({
      ...basePrompt,
      userId: "someone-else",
      id: "someone-else:older",
      sourceMessageId: "older",
      kind: "oc",
      content: "Their own saved copy",
      createdAt: "2026-01-01T00:00:00.000Z",
    });

    let response;
    await savedPrompts.run({
      user: { id: "owner" },
      options: { getString: () => "oc", getInteger: () => 1 },
      deferReply: async (options) => {
        assert.equal(options.flags, MessageFlags.Ephemeral);
      },
      editReply: async (reply) => {
        response = reply;
      },
    });
    const buttons = () =>
      response.components.flatMap((row) => row.toJSON().components);
    const button = (label) => buttons().find((entry) => entry.label === label);
    assert.equal(response.embeds[0].toJSON().description, "Newer OC");
    assert.equal(button("Previous").disabled, true);
    assert.equal(button("Next").disabled, false);
    assert.equal(
      new Set(buttons().map((entry) => entry.custom_id)).size,
      buttons().length,
    );
    assert.ok(buttons().every((entry) => entry.custom_id.length <= 100));
    assert.ok(!buttons().some((entry) => entry.label.startsWith("Open")));

    let frenchResponse;
    await savedPrompts.run({
      locale: "fr",
      user: { id: "owner" },
      options: { getString: () => "oc", getInteger: () => 1 },
      deferReply: async () => {},
      editReply: async (reply) => {
        frenchResponse = reply;
      },
    });
    assert.equal(frenchResponse.embeds[0].toJSON().description, "Newer OC");
    assert.match(frenchResponse.embeds[0].toJSON().title, /Idées enregistrées/);
    assert.ok(
      frenchResponse.components
        .flatMap((row) => row.toJSON().components)
        .some((entry) => entry.label === "Supprimer"),
    );

    const click = async (customId, userId = "owner") => {
      await onInteraction({
        customId,
        user: { id: userId },
        isAutocomplete: () => false,
        isStringSelectMenu: () => false,
        isButton: () => true,
        deferUpdate: async () => {},
        editReply: async (reply) => {
          response = reply;
        },
        reply: async (reply) => {
          response = reply;
        },
      });
    };
    const originalNext = button("Next").custom_id;
    await click(originalNext, "someone-else");
    assert.match(response.content, /belong to another user/);
    assert.equal(response.flags, MessageFlags.Ephemeral);
    await click(originalNext);
    assert.equal(response.embeds[0].toJSON().description, "Older OC");
    assert.equal(button("Next").disabled, true);
    const deleteOlder = button("Delete").custom_id;

    await click(button("Fanfic prompt").custom_id);
    assert.equal(response.embeds[0].toJSON().description, "A fanfic prompt");
    await click(button("Other").custom_id);
    assert.match(response.embeds[0].toJSON().description, /no saves/);
    assert.equal(button("Delete").disabled, true);
    assert.ok(button("OC"));
    await click(button("OTP").custom_id);
    const longPrompt = await storage.getSavedPromptForUser(
      "owner",
      "owner:long",
    );
    assert.equal(
      response.content + response.embeds[0].toJSON().description,
      longPrompt.content,
    );
    assert.ok(response.content.length <= 2000);
    assert.ok(response.embeds[0].toJSON().description.length <= 4096);
    assert.equal(
      response.content.charCodeAt(response.content.length - 1),
      "a".charCodeAt(0),
    );
    await click(button("OC").custom_id);
    assert.equal(response.content, null);

    assert.equal(
      await storage.deleteSavedPromptForUser("someone-else", "owner:older"),
      false,
    );
    await click(deleteOlder, "someone-else");
    assert.match(response.content, /belong to another user/);
    assert.ok(await storage.getSavedPromptForUser("owner", "owner:older"));
    await click(deleteOlder);
    assert.equal(response.content, "Saved prompt deleted.");
    assert.equal(response.embeds[0].toJSON().description, "Newer OC");
    assert.equal(button("1 / 1").disabled, true);
    assert.equal(
      await storage.getSavedPromptForUser("owner", "owner:older"),
      null,
    );
    assert.ok(
      await storage.getSavedPromptForUser("someone-else", "someone-else:older"),
    );
    assert.ok(
      !(await storage.listSavedPromptsForGuild("guild-a")).some(
        (prompt) => prompt.id === "owner:older",
      ),
    );
    await click(deleteOlder);
    assert.match(response.content, /already deleted/);
    assert.equal(response.embeds[0].toJSON().description, "Newer OC");
    await click(button("Delete").custom_id);
    assert.match(response.embeds[0].toJSON().description, /no saves/);
    assert.equal(button("Delete").disabled, true);
  } finally {
    await cleanup();
  }
});

test("starts fresh without importing the old file and persists after reconnecting", async () => {
  const dataDirectory = await mkdtemp(
    path.join(os.tmpdir(), "dimsum-migrate-"),
  );
  const previousDirectory = process.env.DIMSUM_DATA_DIR;
  process.env.DIMSUM_DATA_DIR = dataDirectory;
  const cleanup = await setupTestDatabase();

  try {
    await writeFile(
      path.join(dataDirectory, "dashboard-data.json"),
      JSON.stringify({
        version: 1,
        guildPrefixes: { "guild-a": "?" },
        reactionRoleMessages: [],
        savedPrompts: [
          {
            id: "user-1:message-1",
            sourceMessageId: "message-1",
            userId: "user-1",
            username: "test-user",
            displayName: "Test User",
            guildId: "guild-a",
            guildName: "Test Server",
            content: "An older saved prompt",
            createdAt: "2026-01-01T00:00:00.000Z",
          },
        ],
      }),
    );

    assert.deepEqual(await storage.listSavedPromptsForUser("user-1"), []);
    assert.equal(await storage.getGuildPrefix("guild-a"), null);
    await storage.setGuildPrefix("guild-b", "!");
    await closeDatabase();
    await initializeDatabase();
    assert.equal(await storage.getGuildPrefix("guild-b"), "!");
    const originalData = JSON.parse(
      await readFile(path.join(dataDirectory, "dashboard-data.json"), "utf8"),
    );
    assert.equal(originalData.version, 1);
    assert.equal(originalData.savedPrompts[0].content, "An older saved prompt");
  } finally {
    await cleanup();
    if (previousDirectory === undefined) delete process.env.DIMSUM_DATA_DIR;
    else process.env.DIMSUM_DATA_DIR = previousDirectory;
    await rm(dataDirectory, { recursive: true, force: true });
  }
});

test("message commands use the configured prefix length for their server", async () => {
  const cleanup = await setupTestDatabase();

  try {
    await storage.setGuildPrefix("guild-a", "??");
    let response;
    const send = async (content) => {
      response = content;
    };
    const message = {
      author: { bot: false },
      guildId: "guild-a",
      content: "??ping",
      channel: { type: ChannelType.GuildText, send },
    };
    await onMessageCommand(message, "!");
    assert.equal(response, "pong!");
    response = null;
    message.content = "!ping";
    await onMessageCommand(message, "!");
    assert.equal(response, null);
    assert.equal(await storage.getGuildPrefix("guild-a"), "??");
  } finally {
    await cleanup();
  }
});

test("upgrades version 1 databases and preserves existing settings", async () => {
  const cleanup = await setupTestDatabase();
  try {
    const { database } = require("../src/storage/database");
    await storage.setGuildPrefix("guild-a", "??");
    await database().query("DROP TABLE guild_languages");
    await database().query("DROP TABLE chain_stories");
    await database().query("DROP TABLE blind_brief_constraints");
    await database().query("DROP TABLE guild_custom_prompts");
    await database().query("DROP TABLE guild_prompt_pool_settings");
    await database().query(
      "DELETE FROM schema_migrations WHERE version IN (2, 3, 4, 5)",
    );
    await closeDatabase();
    await initializeDatabase();
    assert.equal(await storage.getGuildPrefix("guild-a"), "??");
    assert.equal(await storage.getGuildLanguage("guild-a"), "en-US");
    await storage.setGuildLanguage("guild-a", "fr");
    await closeDatabase();
    await initializeDatabase();
    assert.equal(await storage.getGuildLanguage("guild-a"), "fr");
    assert.equal(await storage.getGuildLanguage("guild-b"), "en-US");
  } finally {
    await cleanup();
  }
});

test("language migration can be rolled back and reapplied without losing data", async () => {
  const cleanup = await setupTestDatabase();
  try {
    const { database } = require("../src/storage/database");
    const {
      rollbackLanguageMigration,
    } = require("../src/storage/rollbackLanguageMigration");
    await storage.setGuildLanguage("guild-a", "fr");
    await assert.rejects(
      rollbackLanguageMigration(),
      /exactly schema versions/,
    );
    await database().query("DROP TABLE chain_stories");
    await database().query("DROP TABLE blind_brief_constraints");
    await database().query("DROP TABLE guild_custom_prompts");
    await database().query("DROP TABLE guild_prompt_pool_settings");
    await database().query(
      "DELETE FROM schema_migrations WHERE version IN (3, 4, 5)",
    );
    await rollbackLanguageMigration();
    assert.deepEqual(
      (
        await database().query(
          "SELECT version FROM schema_migrations ORDER BY version",
        )
      ).rows,
      [{ version: 1 }],
    );
    await assert.rejects(
      rollbackLanguageMigration(),
      /exactly schema versions/,
    );
    await closeDatabase();
    await initializeDatabase();
    assert.equal(await storage.getGuildLanguage("guild-a"), "fr");
  } finally {
    await cleanup();
  }
});

test("upgrading version 3 preserves managed stories and adds private brief assignments", async () => {
  const cleanup = await setupTestDatabase();
  try {
    const { database } = require("../src/storage/database");
    const {
      createChainStory,
      withChainStory,
    } = require("../src/storage/chainStories");
    const { assignBlindConstraint } = require("../src/storage/blindBriefs");
    const story = {
      threadId: "thread",
      guildId: "guild",
      ownerId: "owner",
      locale: "fr",
      format: "paragraph",
      participants: ["owner", "friend"],
      turn: 4,
      beats: 4,
      closed: false,
    };
    await createChainStory(story);
    await database().query("DROP TABLE blind_brief_constraints");
    await database().query("DELETE FROM schema_migrations WHERE version = 4");
    await closeDatabase();
    await initializeDatabase();
    assert.deepEqual(
      await withChainStory("thread", "guild", async (saved) => saved),
      story,
    );
    assert.equal(await assignBlindConstraint("brief", "owner", 2), 2);
    assert.equal(await assignBlindConstraint("brief", "owner", 4), 2);
  } finally {
    await cleanup();
  }
});

test("archiving a challenge is atomic and only succeeds once", async () => {
  const cleanup = await setupTestDatabase();
  try {
    await storage.saveArtChallenge({
      guildId: "guild-a",
      threadId: "thread",
      referenceMessageId: "ref",
      hideAt: 100,
      endAt: 200,
      hidden: false,
    });
    const results = await Promise.allSettled([
      storage.archiveArtChallenge("thread", "guild-a", 200),
      storage.archiveArtChallenge("thread", "guild-a", 200),
    ]);
    assert.equal(
      results.filter((result) => result.status === "fulfilled").length,
      1,
    );
    assert.equal(
      results.filter((result) => result.status === "rejected").length,
      1,
    );
    assert.deepEqual(await storage.listArtChallenges(), []);
    assert.deepEqual(await storage.listArtChallengeHistory("guild-a"), [
      { guildId: "guild-a", threadId: "thread", endedAt: 200 },
    ]);
    assert.deepEqual(await storage.listArtChallengeHistory("guild-b"), []);
  } finally {
    await cleanup();
  }
});
