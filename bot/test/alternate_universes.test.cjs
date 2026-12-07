const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const {
  alternateUniverses,
} = require("../src/data/generators/alternateUniverses");
const {
  generateAlternateUniverse,
  generateApocalypsePrompt,
  generateMermaidPrompt,
} = require("../src/generators/alternateUniverses");
const {
  apocalypseCategories,
  apocalypsePrompts,
} = require("../src/data/generators/apocalypse");
const {
  mermaidCategories,
  mermaidPrompts,
} = require("../src/data/generators/mermaids");
const { onInteraction } = require("../src/events/onInteraction");
const { help } = require("../src/commands/slashCommands/help");
const {
  getDashboardCatalogue,
} = require("../src/commands/slashCommands/registration");

async function roll({
  channel = null,
  guildId = null,
  locale = "en-US",
  setting = null,
  category = null,
} = {}) {
  let response;
  await onInteraction({
    isAutocomplete: () => false,
    isStringSelectMenu: () => false,
    isButton: () => false,
    isChatInputCommand: () => true,
    commandName: "art",
    channel,
    guildId,
    locale,
    options: {
      getSubcommandGroup: () => "resources",
      getSubcommand: () => "au",
      getString: (name) => (name === "setting" ? setting : category),
    },
    deferReply: async () => {},
    editReply: async (payload) => {
      response = payload;
    },
    reply: async (payload) => {
      response = payload;
    },
  });
  return response;
}

test("apocalypse prompts stay within the selected category and sample the full unfiltered pool", (t) => {
  const random = t.mock.method(Math, "random");
  for (const category of [undefined, ...apocalypseCategories]) {
    const categories = category
      ? [apocalypsePrompts[category]]
      : Object.values(apocalypsePrompts);
    const pool = categories.flatMap(({ name, prompts }) =>
      prompts.map((text) => ({ text, name })),
    );
    for (let index = 0; index < pool.length; index++) {
      random.mock.mockImplementation(() => (index + 0.5) / pool.length);
      const embed = generateApocalypsePrompt(category).toJSON();
      assert.equal(embed.description, pool[index].text);
      assert.equal(embed.fields[0].value, pool[index].name);
      assert.ok(embed.description.length <= 4096);
      assert.ok(
        !alternateUniverses.some((entry) => entry.name === embed.description),
      );
    }
  }
});

test("AU setting and category route to saveable English apocalypse prompts, never unrelated AU names", async (t) => {
  t.mock.method(Math, "random", () => 0);
  for (const locale of ["en-US", "fr", "de"]) {
    for (const category of [null, ...apocalypseCategories]) {
      const response = await roll({
        locale,
        setting: "apocalypse",
        category,
      });
      const selected = apocalypsePrompts[category ?? "natural"];
      const embed = response.embeds[0].toJSON();
      assert.equal(embed.title, "Apocalypse AU prompt");
      assert.equal(embed.description, selected.prompts[0]);
      assert.equal(embed.fields[0].value, selected.name);
      assert.deepEqual(response.allowedMentions, { parse: [] });
      assert.equal(
        response.components[0].toJSON().components[0].custom_id,
        "save-generated-prompt:other",
      );
    }
  }
});

test("invalid or incomplete AU filters return private guidance instead of a random fallback", async () => {
  for (const options of [
    { category: "romance" },
    { setting: "coffee" },
    { setting: "apocalypse", category: "unknown" },
    { setting: "apocalypse", category: "__proto__" },
    { setting: "apocalypse", category: "transformation" },
    { setting: "mermaid", category: "romance" },
    { setting: "mermaid", category: "__proto__" },
  ]) {
    const response = await roll(options);
    assert.equal(response.flags, 64);
    assert.equal(response.embeds, undefined);
    assert.match(response.content, /setting:apocalypse/);
  }
});
test("AU rolls reach every eligible name without source markers, duplicate weighting or scenarios", (t) => {
  const random = t.mock.method(Math, "random");
  assert.equal(
    new Set(alternateUniverses.map((entry) => entry.name)).size,
    alternateUniverses.length,
  );
  for (const includeMature of [false, true]) {
    const pool = alternateUniverses.filter(
      (entry) => !entry.mature || includeMature,
    );
    for (let index = 0; index < pool.length; index++) {
      random.mock.mockImplementation(() => (index + 0.5) / pool.length);
      const embed = generateAlternateUniverse(includeMature).toJSON();
      assert.equal(embed.description, pool[index].name);
      assert.equal(embed.fields, undefined);
      assert.ok(!embed.description.includes("(x"));
    }
  }
});

test("mature AU names are excluded from DMs, normal channels and threads with unknown parents", async (t) => {
  const pool = alternateUniverses.filter((entry) => !entry.mature);
  const random = t.mock.method(Math, "random");
  for (const settings of [
    {},
    { guildId: "guild" },
    { channel: { isThread: () => false, nsfw: true } },
    { guildId: "guild", channel: { isThread: () => false, nsfw: false } },
    {
      guildId: "guild",
      channel: { isThread: () => true, parent: { nsfw: false } },
    },
    { guildId: "guild", channel: { isThread: () => true, parent: null } },
  ]) {
    for (let index = 0; index < pool.length; index++) {
      random.mock.mockImplementation(() => (index + 0.5) / pool.length);
      const response = await roll(settings);
      assert.equal(response.embeds[0].toJSON().description, pool[index].name);
      assert.ok(
        !alternateUniverses.find(
          (entry) => entry.name === response.embeds[0].data.description,
        ).mature,
      );
    }
  }
});

test("adult and disturbing AU names require age-restricted server channels or their threads", async (t) => {
  const restricted = [
    "Friends with benefits AU",
    "Brothel AU",
    "Cult AU",
    "Dead/Death AU",
    "Horror AU",
    "Kidnapper/Kidnapped AU",
    "Omegaverse AU",
    "Porn Star AU",
    "Prostitute AU",
    "Serial Killer AU",
    "Stalker AU",
    "Stripper AU",
    "War AU",
    "Yandere AU",
  ];
  const random = t.mock.method(Math, "random");
  const safePool = alternateUniverses.filter((entry) => !entry.mature);
  for (const name of restricted) {
    assert.ok(!safePool.some((entry) => entry.name === name), name);
    const index = alternateUniverses.findIndex((entry) => entry.name === name);
    assert.ok(index >= 0, name);
    random.mock.mockImplementation(
      () => (index + 0.5) / alternateUniverses.length,
    );
    for (const channel of [
      { isThread: () => false, nsfw: true },
      { isThread: () => true, parent: { nsfw: true } },
    ]) {
      const response = await roll({ channel, guildId: "guild" });
      assert.equal(response.embeds[0].toJSON().description, name);
    }
  }
});

test("AU responses stay English, are saveable and appear under shared resources", async (t) => {
  t.mock.method(Math, "random", () => 0);
  for (const locale of ["en-US", "fr", "de"]) {
    const response = await roll({ locale });
    assert.equal(response.embeds[0].toJSON().description, "Roommates AU");
    assert.deepEqual(response.allowedMentions, { parse: [] });
    assert.equal(
      response.components[0].toJSON().components[0].custom_id,
      "save-generated-prompt:other",
    );
  }
  for (const locale of ["en-US", "fr"]) {
    const entry = getDashboardCatalogue(locale).find(
      (entry) => entry.id === "art-resources-au",
    );
    assert.equal(entry.name, "art resources au");
    const setting = entry.options.find((option) => option.name === "setting");
    const category = entry.options.find((option) => option.name === "category");
    assert.deepEqual(
      setting.choices.map((choice) => choice.value),
      ["apocalypse", "mermaid"],
    );
    assert.deepEqual(
      category.choices.map((choice) => choice.value),
      [...apocalypseCategories, ...mermaidCategories],
    );
    let response;
    await help.run({
      locale,
      deferReply: async () => {},
      editReply: async (payload) => {
        response = payload;
      },
    });

    assert.ok(
      response.embeds[0]
        .toJSON()
        .fields.some((field) => field.value.includes("/art resources au")),
    );
    assert.ok(response.embeds[0].length <= 6000);
  }
});

test("mermaid generation isolates each category and never selects horror without age-restricted eligibility", (t) => {
  const random = t.mock.method(Math, "random");
  for (const includeMature of [false, true]) {
    for (const category of [undefined, ...mermaidCategories]) {
      if (category === "horror" && !includeMature) {
        assert.throws(() => generateMermaidPrompt(category), /age-restricted/);
        continue;
      }
      const categories = category
        ? [mermaidPrompts[category]]
        : Object.values(mermaidPrompts).filter(
            (entry) => !entry.mature || includeMature,
          );
      const pool = categories.flatMap(({ name, mature, prompts }) =>
        prompts.map((text) => ({ name, mature, text })),
      );
      for (let index = 0; index < pool.length; index++) {
        random.mock.mockImplementation(() => (index + 0.5) / pool.length);
        const embed = generateMermaidPrompt(category, includeMature).toJSON();
        assert.equal(embed.description, pool[index].text);
        assert.equal(embed.fields[0].value, pool[index].name);
        assert.ok(embed.description.length <= 4096);
        assert.equal(
          embed.fields.some((field) => field.name === "Content warning"),
          pool[index].mature,
        );
      }
    }
  }
});

test("mermaid settings return saveable English prompts for every locale", async (t) => {
  t.mock.method(Math, "random", () => 0);
  for (const locale of ["en-US", "fr", "de"]) {
    for (const category of [null, "general", "transformation"]) {
      const response = await roll({ locale, setting: "mermaid", category });
      const embed = response.embeds[0].toJSON();
      assert.equal(embed.title, "Mermaid AU prompt");
      assert.equal(
        embed.description,
        mermaidPrompts[category ?? "general"].prompts[0],
      );
      assert.deepEqual(response.allowedMentions, { parse: [] });
      assert.equal(
        response.components[0].toJSON().components[0].custom_id,
        "save-generated-prompt:other",
      );
    }
  }
});

test("mermaid horror requests fail privately outside age-restricted channels, while unfiltered rolls stay safe", async (t) => {
  const random = t.mock.method(Math, "random");
  const pool = [
    ...mermaidPrompts.general.prompts,
    ...mermaidPrompts.transformation.prompts,
  ];
  for (const settings of [
    {},
    { guildId: "guild" },
    { channel: { isThread: () => false, nsfw: true } },
    { guildId: "guild", channel: { isThread: () => false, nsfw: false } },
    {
      guildId: "guild",
      channel: { isThread: () => true, parent: { nsfw: false } },
    },
    { guildId: "guild", channel: { isThread: () => true, parent: null } },
  ]) {
    const response = await roll({
      ...settings,
      setting: "mermaid",
      category: "horror",
    });
    assert.equal(response.flags, 64);
    assert.equal(response.embeds, undefined);
    assert.match(response.content, /age-restricted/);
    for (let index = 0; index < pool.length; index++) {
      random.mock.mockImplementation(() => (index + 0.5) / pool.length);
      const safe = await roll({ ...settings, setting: "mermaid" });
      assert.equal(safe.embeds[0].toJSON().description, pool[index]);
    }
  }
});

test("age-restricted channels and their threads allow mermaid horror and keep its warning on save", async (t) => {
  t.mock.method(Math, "random", () => 0.999999);
  const { promptText } = require("../src/features/savedPrompts/savedPrompts");
  for (const channel of [
    { isThread: () => false, nsfw: true },
    { isThread: () => true, parent: { nsfw: true } },
  ]) {
    for (const category of [null, "horror"]) {
      const response = await roll({
        guildId: "guild",
        channel,
        setting: "mermaid",
        category,
      });
      const embed = response.embeds[0].toJSON();
      assert.equal(embed.description, mermaidPrompts.horror.prompts.at(-1));
      assert.equal(embed.fields[0].value, mermaidPrompts.horror.name);
      assert.match(promptText(embed), /Content warning:.*mature/);
    }
  }
});
