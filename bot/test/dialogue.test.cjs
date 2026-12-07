const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const {
  dialoguePrompts,
  dialogueThemes,
  dialogueRatings,
} = require("../src/data/generators/dialogue");
const { generateDialogue } = require("../src/generators/dialogue");
const { onInteraction } = require("../src/events/onInteraction");
const { help } = require("../src/commands/slashCommands/help");
const {
  getRegistrationCommandData,
  getDashboardCatalogue,
} = require("../src/commands/slashCommands/registration");

async function runDialogue({
  theme = null,
  rating = null,
  locale = "en-US",
  channel = null,
  guildId = null,
} = {}) {
  let response;
  let deferred = false;
  await onInteraction({
    isAutocomplete: () => false,
    isStringSelectMenu: () => false,
    isButton: () => false,
    isChatInputCommand: () => true,
    commandName: "art",
    locale,
    channel,
    guildId,
    options: {
      getSubcommandGroup: () => "resources",
      getSubcommand: () => "dialogue",
      getString: (name) => (name === "theme" ? theme : rating),
    },
    deferReply: async (options) => {
      assert.equal(options?.flags, undefined);
      deferred = true;
    },
    reply: async (payload) => {
      response = payload;
    },
    editReply: async (payload) => {
      assert.equal(deferred, true);
      response = payload;
    },
  });
  return { response, deferred };
}

test("dialogue selects only the requested theme and rating, including both ends of each pool", (t) => {
  const random = t.mock.method(Math, "random");
  for (const rating of dialogueRatings) {
    for (const theme of [undefined, ...dialogueThemes]) {
      const pool = dialoguePrompts.filter(
        (prompt) =>
          prompt.rating === rating && (!theme || prompt.theme === theme),
      );
      if (!pool.length) {
        assert.equal(generateDialogue(theme, rating), undefined);
        continue;
      }
      for (const [roll, expected] of [
        [0, pool[0]],
        [0.999999, pool.at(-1)],
      ]) {
        random.mock.mockImplementation(() => roll);
        const embed = generateDialogue(theme, rating).toJSON();
        assert.equal(embed.description, expected.text);
        assert.equal(embed.fields[0].value, expected.theme);
        assert.equal(
          embed.fields[2].value,
          expected.warnings.join(", ") || "None",
        );
        assert.match(embed.footer.text, /Original DimSum/);
      }
    }
  }
});

test("dialogue defaults to SFW and preserves English content for French interactions", async (t) => {
  t.mock.method(Math, "random", () => 0);
  for (const locale of ["en-US", "fr", "de"]) {
    const { response } = await runDialogue({ locale, theme: "comfort" });
    const embed = response.embeds[0].toJSON();
    assert.equal(
      embed.description,
      dialoguePrompts.find((prompt) => prompt.theme === "comfort").text,
    );
    assert.equal(embed.fields[1].value, "SFW");
    assert.deepEqual(response.allowedMentions, { parse: [] });
    const button = response.components[0].toJSON().components[0];
    assert.equal(button.custom_id, "save-generated-prompt:other");
    assert.equal(
      button.label,
      locale === "fr" ? "Enregistrer l'idée" : "Save prompt",
    );
  }
  const { response } = await runDialogue({
    guildId: "guild",
    channel: { isThread: () => false, nsfw: true },
  });
  assert.equal(response.embeds[0].toJSON().fields[1].value, "SFW");
});

test("mature requests are blocked privately outside age-restricted server channels", async () => {
  for (const settings of [
    {},
    { guildId: "guild" },
    { channel: { isThread: () => false, nsfw: true } },
    { guildId: "guild", channel: { isThread: () => false, nsfw: false } },
    { guildId: "guild", channel: { isThread: () => true, parent: null } },
    {
      guildId: "guild",
      channel: { isThread: () => true, parent: { nsfw: false } },
    },
  ]) {
    const { response, deferred } = await runDialogue({
      ...settings,
      rating: "mature",
    });
    assert.equal(deferred, false);
    assert.equal(response.flags, 64);
    assert.equal(response.embeds, undefined);
    assert.match(response.content, /age-restricted/);
  }
});

test("mature prompts in age-restricted channels and threads show warnings", async () => {
  for (const channel of [
    { isThread: () => false, nsfw: true },
    { isThread: () => true, parent: { nsfw: true } },
  ]) {
    const { response } = await runDialogue({
      channel,
      guildId: "guild",
      theme: "angst",
      rating: "mature",
    });
    const embed = response.embeds[0].toJSON();
    assert.equal(embed.fields[0].value, "angst");
    assert.equal(embed.fields[1].value, "Mature (non-explicit)");
    assert.notEqual(embed.fields[2].value, "None");
    assert.equal(response.components.length, 1);
  }
});

test("invalid filters and empty combinations give explicit responses without unsafe fallbacks", async () => {
  for (const options of [{ theme: "__proto__" }, { rating: "unknown" }]) {
    const { response } = await runDialogue(options);
    assert.equal(response.flags, 64);
    assert.match(response.content, /valid/);
    assert.equal(response.embeds, undefined);
  }
  const { response } = await runDialogue({
    theme: "fluff",
    rating: "mature",
    guildId: "guild",
    channel: { isThread: () => false, nsfw: true },
  });
  assert.match(response.content, /No prompts match/);
  assert.equal(response.embeds, undefined);
  assert.equal(response.components, undefined);
});

test("help, dashboard and registration include dialogue without exposing its mature text", async () => {
  const command = getRegistrationCommandData()
    .find((entry) => entry.name === "art")
    .options.find((entry) => entry.name === "resources")
    .options.find((entry) => entry.name === "dialogue");
  assert.deepEqual(
    command.options.map((option) => option.name),
    ["theme", "rating"],
  );
  for (const locale of ["en-US", "fr"]) {
    const entry = getDashboardCatalogue(locale).find(
      (entry) => entry.id === "art-resources-dialogue",
    );
    assert.equal(entry.name, "art resources dialogue");
    let response;
    await help.run({
      locale,
      deferReply: async () => {},
      editReply: async (payload) => {
        response = payload;
      },
    });
    const embed = response.embeds[0].toJSON();
    assert.ok(
      embed.fields.some((field) =>
        field.value.includes("/art resources dialogue"),
      ),
    );
    assert.ok(response.embeds[0].length <= 6000);
    const metadata = JSON.stringify({ entry, embed, command });
    for (const prompt of dialoguePrompts.filter(
      (prompt) => prompt.rating === "mature",
    ))
      assert.ok(!metadata.includes(prompt.text));
  }
});
