const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const {
  catalogue,
  findCommand,
} = require("../src/commands/slashCommands/catalogue");
const {
  getRegistrationCommandData,
} = require("../src/commands/slashCommands/registration");
const { onInteraction } = require("../src/events/onInteraction");

test("each canonical slash path resolves to its dedicated handler module", () => {
  for (const entry of catalogue) {
    const handler = require(
      `../src/commands/slashCommands/${entry.path.join("/")}`,
    );
    assert.ok(
      Object.values(handler).includes(entry.command),
      entry.path.join(" "),
    );
  }
});

test("requested command paths are present and the old scene path still routes", () => {
  const expected = [
    "art write idea",
    "art write tag",
    "art write twist",
    "art draw pose",
    "art draw palette",
    "art draw ocvibe",
    "art draw palettechallenge",
    "art draw emojipalette",
    "art draw emojiscene",
    "art write oc",
    "art character name",
    "art character emoji",
    "art character interview",
    "art write blindbrief",
    "art lore faction",
    "art lore artifact",
    "art lore location",
    "community write challenge",
    "community write daily",
    "community write groupprompt",
    "community write chainstory",
    "game oc duel",
    "game writing roulette",
    "library oc adopt",
    "library prompt saved",
    "admin config writingchannel",
    "admin reactionroles create",
  ];
  const paths = new Set(catalogue.map((entry) => entry.path.join(" ")));
  for (const path of expected) assert.ok(paths.has(path), path);
  assert.equal(
    findCommand("art", "draw", "emojiscene").id,
    "art-both-emoji-scene",
  );
  assert.equal(findCommand("art", "scene", "emoji").id, "art-both-emoji-scene");
});

test("hierarchy keeps English names while localizing descriptions and preserving option values", () => {
  const definitions = getRegistrationCommandData();
  assert.deepEqual(
    definitions.map((entry) => entry.name),
    ["art", "community", "game", "library", "admin", "utility", "nsfw", "help"],
  );
  assert.equal(
    definitions.find((entry) => entry.name === "admin")
      .default_member_permissions,
    "32",
  );
  assert.deepEqual(
    definitions.find((entry) => entry.name === "admin").contexts,
    [0],
  );
  function verifySiblings(options) {
    assert.ok(options.length <= 25);
    const names = options.map((option) => option.name);
    assert.equal(new Set(names).size, names.length);
    for (const option of options) {
      assert.equal(option.name_localizations ?? null, null);
      assert.ok(option.name.length <= 32);
      assert.ok(option.description_localizations.fr.length <= 100);
      if (option.options) verifySiblings(option.options);
      for (const choice of option.choices ?? [])
        assert.equal(choice.name_localizations ?? null, null);
    }
  }
  verifySiblings(definitions);
  const commandSize = (entry) =>
    ["name", "description"].reduce(
      (sum, key) =>
        sum +
        Math.max(
          (entry[key] ?? "").length,
          ...Object.values(entry[`${key}_localizations`] ?? {}).map(
            (value) => (value ?? "").length,
          ),
        ),
      0,
    ) +
    (typeof entry.value === "string" ? entry.value.length : 0) +
    (entry.options ?? []).reduce(
      (sum, option) => sum + commandSize(option),
      0,
    ) +
    (entry.choices ?? []).reduce((sum, choice) => sum + commandSize(choice), 0);
  for (const entry of definitions) assert.ok(commandSize(entry) <= 8000);
  for (const entry of catalogue) {
    assert.ok(entry.path.every((part) => !part.includes("-")));
    assert.equal(entry.command.data.name, entry.path[2]);
    assert.equal(findCommand(entry.id).command, entry.command);
    const [rootName, groupName, subcommandName] = entry.path;
    const root = definitions.find((definition) => definition.name === rootName);
    const group = root.options.find((option) => option.name === groupName);
    const subcommand = group.options.find(
      (option) => option.name === subcommandName,
    );
    assert.equal(subcommand.description, entry.command.data.description);
    const oldOptions = entry.command.data.toJSON().options ?? [];
    assert.equal(subcommand.options.length, oldOptions.length);
    for (let index = 0; index < oldOptions.length; index++) {
      const old = oldOptions[index];
      const current = subcommand.options[index];
      assert.equal(current.name, old.name);
      assert.equal(current.type, old.type);
      assert.deepEqual(
        current.choices?.map((choice) => choice.name),
        old.choices?.map((choice) => choice.name),
      );
      assert.deepEqual(
        current.choices?.map((choice) => choice.value),
        old.choices?.map((choice) => choice.value),
      );
      assert.equal(current.autocomplete, old.autocomplete);
    }
  }
  const reaction = definitions
    .find((entry) => entry.name === "admin")
    .options.find((entry) => entry.name === "reactionroles").options[0];
  assert.equal(reaction.options.length, 22);
});

test("new and previously registered emoji scene paths invoke the same handler", async () => {
  for (const [group, subcommand] of [
    ["draw", "emojiscene"],
    ["draw", "emoji-scene"],
    ["scene", "emoji"],
  ]) {
    let response;
    await onInteraction({
      isAutocomplete: () => false,
      isStringSelectMenu: () => false,
      isButton: () => false,
      isChatInputCommand: () => true,
      commandName: "art",
      options: {
        getSubcommandGroup: () => group,
        getSubcommand: () => subcommand,
      },
      reply: async (value) => {
        response = value;
      },
    });
    assert.equal(response.embeds[0].toJSON().title, "Emoji scene challenge");
  }
});

test("routes hierarchical and legacy paths and resolves interaction locale", async () => {
  for (const commandName of ["art", "art-write-prompt"]) {
    let response;
    await onInteraction({
      isAutocomplete: () => false,
      isStringSelectMenu: () => false,
      isButton: () => false,
      isChatInputCommand: () => true,
      commandName,
      locale: "fr",
      options: {
        getSubcommandGroup: () => "write",
        getSubcommand: () => "idea",
        getString: () => null,
      },
      deferReply: async () => {},
      editReply: async (value) => {
        response = value;
      },
    });

    assert.equal(
      response.embeds[0].toJSON().title,
      "Votre histoire commence ici",
    );
    assert.equal(
      response.components[0].toJSON().components[0].label,
      "Enregistrer l'idée",
    );
  }
});

test("previous hierarchical paths remain routable during migration", () => {
  for (const [path, id] of [
    [["art", "write", "prompt"], "art-write-prompt"],
    [["art", "character", "generate"], "art-both-ocgen"],
    [["community", "write", "group-prompt"], "community-write-group-prompt"],
    [["admin", "config", "writing-channel"], "admin-config-writing-channel"],
    [["admin", "reaction-roles", "create"], "admin-config-reactionroles"],
  ]) {
    assert.equal(findCommand(...path).id, id);
  }
});

test("guild-only hierarchical commands still reject direct-message use", async () => {
  let response;
  await onInteraction({
    isAutocomplete: () => false,
    isStringSelectMenu: () => false,
    isButton: () => false,
    isChatInputCommand: () => true,
    commandName: "library",
    guildId: null,
    guild: null,
    options: {
      getSubcommandGroup: () => "oc",
      getSubcommand: () => "adopt",
    },
    reply: async (value) => {
      response = value;
    },
  });
  assert.match(response.content, /server/);
  assert.equal(response.flags, 64);
});
