const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const { catalogue } = require("../src/commands/slashCommands/catalogue");
const {
  getRegistrationCommandData,
} = require("../src/commands/slashCommands/registration");
const { onInteraction } = require("../src/events/onInteraction");

test("hierarchy preserves commands, options and choice values with complete French metadata", () => {
  const definitions = getRegistrationCommandData();
  assert.deepEqual(
    definitions.map((entry) => entry.name),
    ["art", "community", "game", "library", "admin", "utility", "help"],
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
    const frenchNames = options.map((option) => option.name_localizations.fr);
    assert.equal(new Set(frenchNames).size, frenchNames.length);
    for (const option of options) {
      assert.ok(option.name_localizations.fr.length <= 32);
      assert.ok(option.description_localizations.fr.length <= 100);
      assert.ok(
        !options.some(
          (other) =>
            other !== option && other.name === option.name_localizations.fr,
        ),
      );
      if (option.options) verifySiblings(option.options);
      for (const choice of option.choices ?? [])
        assert.ok(choice.name_localizations.fr);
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
        current.choices?.map((choice) => choice.value),
        old.choices?.map((choice) => choice.value),
      );
      assert.equal(current.autocomplete, old.autocomplete);
    }
  }
  const reaction = definitions
    .find((entry) => entry.name === "admin")
    .options.find((entry) => entry.name === "reaction-roles").options[0];
  assert.equal(reaction.options.length, 22);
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
        getSubcommand: () => "prompt",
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
