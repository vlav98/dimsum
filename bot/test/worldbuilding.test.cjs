const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const {
  generateFaction,
  generateArtifact,
  generateLocation,
} = require("../src/generators/worldbuilding");
const english = require("../src/data/generators/worldbuilding");
const french = require("../src/data/generators/fr/worldbuilding");
const { onInteraction } = require("../src/events/onInteraction");
const { help } = require("../src/commands/slashCommands/help");
const {
  getDashboardCatalogue,
} = require("../src/commands/slashCommands/registration");

const cases = [
  {
    name: "faction",
    generate: generateFaction,
    descriptionPool: "factionGroups",
    pools: ["factionPurposes", "factionSymbols", "factionTensions"],
    labels: {
      "en-US": ["Purpose", "Signature symbol / motif", "Internal tension"],
      fr: ["But", "Symbole / motif distinctif", "Tension interne"],
    },
  },
  {
    name: "artifact",
    generate: generateArtifact,
    descriptionPool: "artifactObjects",
    pools: ["artifactMaterials", "artifactEffects", "artifactSeekers"],
    labels: {
      "en-US": ["Material", "Quirk / effect", "Who wants it"],
      fr: ["Matière", "Particularité / effet", "Qui le convoite"],
    },
  },
  {
    name: "location",
    generate: generateLocation,
    pools: ["locationTypes", "locationAtmospheres", "locationDetails"],
    labels: {
      "en-US": ["Place type", "Atmosphere", "One notable detail"],
      fr: ["Type de lieu", "Ambiance", "Un détail marquant"],
    },
  },
];

test("lore generators roll the requested fields from localized curated pools", (t) => {
  const random = t.mock.method(Math, "random");
  for (const [locale, data] of [
    ["en-US", english],
    ["fr", french],
  ]) {
    for (const { generate, descriptionPool, pools, labels } of cases) {
      const results = [];
      for (const roll of [0, 0.999999]) {
        random.mock.mockImplementation(() => roll);
        const embed = generate(locale).toJSON();
        assert.deepEqual(
          embed.fields.map(({ name }) => name),
          labels[locale],
        );
        for (let index = 0; index < pools.length; index++)
          assert.ok(data[pools[index]].includes(embed.fields[index].value));
        if (descriptionPool)
          assert.ok(data[descriptionPool].includes(embed.description));
        results.push(embed);
      }
      assert.notDeepEqual(results[0], results[1]);
    }
  }
});

test("hierarchical lore commands return public saveable embeds and fall back to English", async () => {
  for (const { name, labels } of cases) {
    for (const locale of ["en-US", "fr", "de"]) {
      let response;
      await onInteraction({
        isAutocomplete: () => false,
        isStringSelectMenu: () => false,
        isButton: () => false,
        isChatInputCommand: () => true,
        commandName: "art",
        locale,
        options: {
          getSubcommandGroup: () => "lore",
          getSubcommand: () => name,
        },
        deferReply: async (options) => assert.equal(options?.flags, undefined),
        editReply: async (payload) => {
          response = payload;
        },
      });
      assert.deepEqual(
        response.embeds[0].toJSON().fields.map(({ name }) => name),
        labels[locale === "fr" ? "fr" : "en-US"],
      );
      assert.deepEqual(response.allowedMentions, { parse: [] });
      assert.equal(
        response.components[0].toJSON().components[0].custom_id,
        "save-generated-prompt:other",
      );
    }
  }
});

test("help and the dashboard expose the lore group without translating command paths", async () => {
  for (const locale of ["en-US", "fr"]) {
    let response;
    await help.run({
      locale,
      deferReply: async () => {},
      editReply: async (payload) => {
        response = payload;
      },
    });
    const helpText = response.embeds[0]
      .toJSON()
      .fields.map((field) => field.value)
      .join("\n");
    const dashboard = getDashboardCatalogue(locale);
    for (const { name } of cases) {
      assert.ok(helpText.includes(`/art lore ${name} — `));
      const entry = dashboard.find(
        (command) => command.id === `art-lore-${name}`,
      );
      assert.equal(entry.name, `art lore ${name}`);
      assert.equal(entry.category, "art");
      assert.equal(entry.subcategory, "lore");
    }
    assert.ok(response.embeds[0].length <= 6000);
  }
});
