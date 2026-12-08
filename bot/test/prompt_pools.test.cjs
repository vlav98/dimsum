const assert = require("node:assert/strict");
const { test } = require("node:test");
require("ts-node/register");
require("tsconfig-paths/register");

const { setupTestDatabase } = require("./testDatabase.cjs");
const {
  createCustomPrompt,
  setPromptPoolMode,
  updateCustomPrompt,
} = require("../src/storage/promptPools");
const { choosePoolValues } = require("../src/generators/promptPools");
const { findCommand } = require("../src/commands/slashCommands/catalogue");
const {
  generateSelectedOC,
} = require("../src/commands/slashCommands/art/write/oc/selection");

async function invoke(name, values = {}, guildId = "guild-a") {
  let response;
  await findCommand(name).command.run({
    guildId,
    locale: "en-US",
    options: {
      getString: (key) => values[key] ?? null,
      getInteger: (key) => values[key] ?? null,
      getBoolean: (key) => values[key] ?? null,
    },
    deferReply: async () => {},
    editReply: async (value) => {
      response = value;
    },
    reply: async (value) => {
      response = value;
    },
  });
  return response.embeds[0].toJSON();
}

test("custom pools are isolated, honor toggles and safely fill short pools", async () => {
  const cleanup = await setupTestDatabase();
  try {
    await setPromptPoolMode("guild-a", "custom_only");
    const entry = await createCustomPrompt("guild-a", {
      kind: "tag",
      content: "custom moon",
      enabled: true,
    });
    await createCustomPrompt("guild-a", {
      kind: "tag",
      content: "custom moon",
      enabled: true,
    });
    await createCustomPrompt("guild-b", {
      kind: "tag",
      content: "other server",
      enabled: true,
    });
    await createCustomPrompt("guild-a", {
      kind: "tag",
      content: "disabled",
      enabled: false,
    });
    const choices = await choosePoolValues(
      "guild-a",
      "tag",
      ["built one", "built two"],
      3,
    );
    assert.deepEqual(
      new Set(choices),
      new Set(["custom moon", "built one", "built two"]),
    );
    assert.deepEqual(
      new Set(await choosePoolValues("guild-b", "tag", ["built one"], 2)),
      new Set(["built one", "other server"]),
    );
    const tags = await invoke("art-write-tag", { count: 3 });
    assert.match(tags.description, /custom moon/);
    assert.doesNotMatch(tags.description, /other server|disabled/);
    assert.equal(tags.description.split("\n").length, 3);
    await updateCustomPrompt("guild-a", entry.id, {
      kind: "twist",
      content: "The moon is a door.",
      enabled: true,
    });
    assert.equal(
      (await invoke("art-write-twist")).description,
      "The moon is a door.",
    );
    await createCustomPrompt("guild-a", {
      kind: "idea",
      content: "A custom story idea.",
      enabled: true,
    });
    assert.equal(
      (await invoke("art-write-prompt")).description,
      "A custom story idea.",
    );
    assert.notEqual(
      (await invoke("art-write-prompt", { universe: "modern" })).description,
      "A custom story idea.",
    );
    await createCustomPrompt("guild-a", {
      kind: "personality",
      content: "perpetually optimistic",
      enabled: true,
    });
    const oc = await invoke("art-both-ocgen", {
      style: "modern",
      section: "full",
    });
    assert.match(
      oc.fields.find((field) => field.name === "Personality").value,
      /perpetually optimistic/,
    );
    const vibe = await invoke("art-draw-oc-vibe");
    assert.match(
      vibe.fields.find((field) => field.name === "Personality").value,
      /perpetually optimistic/,
    );
    let setup;
    await findCommand("art-both-ocgen").command.run({
      guildId: "guild-a",
      options: {
        getString: (name) =>
          ({ style: "modern", section: "full" })[name] ?? null,
        getBoolean: (name) => name === "omit",
      },
      user: { id: "writer" },
      deferReply: async () => {},
      editReply: async (value) => {
        setup = value;
      },
    });
    const customId = setup.components[1].toJSON().components[0].custom_id;
    let generated;
    await generateSelectedOC({
      customId,
      guildId: "guild-a",
      user: { id: "writer" },
      deferUpdate: async () => {},
      editReply: async () => {},
      followUp: async (value) => {
        generated = value;
      },
    });
    assert.match(
      generated.embeds[0]
        .toJSON()
        .fields.find((field) => field.name === "Personality").value,
      /perpetually optimistic/,
    );
    await setPromptPoolMode("guild-b", "custom_only");
    const disabled = await createCustomPrompt("guild-b", {
      kind: "twist",
      content: "Should not be selected",
      enabled: false,
    });
    assert.deepEqual(
      await choosePoolValues("guild-b", "twist", ["fallback"], 1),
      ["fallback"],
    );
    await updateCustomPrompt("guild-b", disabled.id, {
      kind: "twist",
      content: "Now enabled",
      enabled: true,
    });
    assert.deepEqual(
      await choosePoolValues("guild-b", "twist", ["fallback"], 1),
      ["Now enabled"],
    );
    assert.equal(
      (await choosePoolValues("guild-c", "twist", ["fallback"], 1))[0],
      "fallback",
    );
    assert.equal((await choosePoolValues(null, "twist", ["dm"], 1))[0], "dm");
  } finally {
    await cleanup();
  }
});
