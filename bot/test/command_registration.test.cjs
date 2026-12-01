const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const { SlashCommandBuilder } = require("discord.js");
const { CommandList, CommandGroups } = require("../src/commands");
const { onInteraction } = require("../src/events/onInteraction");
const {
  commandRegistrationData,
  getRegistrationCommandData,
} = require("../src/commands/slashCommands/registration");

test("registered slash commands identify their art or writing subcategory", () => {
  const registered = getRegistrationCommandData();
  assert.equal(registered.length, CommandList.length);
  assert.equal(
    new Set(registered.map((entry) => entry.name)).size,
    registered.length,
  );
  for (const entry of registered) {
    if (entry.name !== "help")
      assert.match(entry.name, /^[a-z0-9]+-[a-z0-9]+-[a-z0-9-]+$/);
    assert.ok(entry.name.length <= 32);
  }
  assert.ok(!registered.some((entry) => entry.name === "palette"));
  const group = CommandGroups.find((entry) => entry.name === "antiArtBlock");
  for (const section of group.subcategories) {
    for (const command of section.commands) {
      const original = command.data.toJSON();
      const definition = registered.find(
        (entry) => entry.name === original.name,
      );
      assert.equal(
        definition.description,
        `${section.emoji} ${section.name} · ${original.description}`,
      );
      assert.deepEqual(definition.options, original.options);
      assert.ok(definition.description.length <= 100);
      assert.equal(command.data.description, original.description);
    }
  }
  const help = CommandList.find((command) => command.data.name === "help");
  assert.deepEqual(
    registered.find((entry) => entry.name === "help"),
    help.data.toJSON(),
  );
});

test("the renamed help command routes to its handler", async () => {
  let response;
  await onInteraction({
    isAutocomplete: () => false,
    isStringSelectMenu: () => false,
    isButton: () => false,
    isChatInputCommand: () => true,
    commandName: "help",
    deferReply: async () => {},
    editReply: async (value) => {
      response = value;
    },
  });
  assert.ok(response.embeds[0].toJSON().fields.length);
});

test("long descriptions remain valid and do not split Unicode surrogate pairs", () => {
  const prefix = "🎨 Visual art · ";
  const count = 100 - prefix.length - 2;
  const description = "a".repeat(count) + "🎨" + "b".repeat(98 - count);
  const command = {
    data: new SlashCommandBuilder().setName("long").setDescription(description),
    run: async () => {},
  };
  const definition = commandRegistrationData(command, "🎨 Visual art");
  assert.ok(definition.description.startsWith(prefix));
  assert.ok(definition.description.endsWith("…"));
  assert.ok(definition.description.length <= 100);
  assert.doesNotMatch(
    definition.description,
    /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/,
  );
  assert.equal(command.data.description, description);
});
