const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const {
  adultFicPrompts,
  adultFicThemes,
} = require("../src/data/generators/adultFic");
const { generateAdultFic } = require("../src/generators/adultFic");
const { onInteraction } = require("../src/events/onInteraction");
const { help } = require("../src/commands/slashCommands/help");
const {
  getRegistrationCommandData,
  getDashboardCatalogue,
} = require("../src/commands/slashCommands/registration");
const { guildCommandData } = require("../src/commands/syncCommands");

async function invoke({
  locale = "en-US",
  guildId = "guild",
  channel = { isThread: () => false, nsfw: true },
  adults = true,
  theme = null,
  first = null,
  second = null,
} = {}) {
  let response;
  let deferred = false;
  await onInteraction({
    isAutocomplete: () => false,
    isStringSelectMenu: () => false,
    isButton: () => false,
    isChatInputCommand: () => true,
    commandName: "nsfw",
    guildId,
    channel,
    locale,
    options: {
      getSubcommandGroup: () => "fic",
      getSubcommand: () => "prompt",
      getBoolean: () => adults,
      getString: (name) => ({ theme, first, second })[name],
    },
    reply: async (payload) => {
      assert.equal(payload.flags, 64);
      response = payload;
    },
    deferReply: async (payload) => {
      assert.equal(payload.flags, 64);
      deferred = true;
    },
    editReply: async (payload) => {
      response = payload;
    },
  });
  return { response, deferred };
}

test("only the separate NSFW root is natively age-restricted and guild-only", () => {
  const definitions = getRegistrationCommandData();
  const root = definitions.find((definition) => definition.name === "nsfw");
  assert.equal(root.nsfw, true);
  assert.deepEqual(root.contexts, [0]);
  assert.equal(guildCommandData(root).nsfw, true);
  assert.equal("contexts" in guildCommandData(root), false);
  assert.ok(
    definitions
      .filter((definition) => definition.name !== "nsfw")
      .every((definition) => !definition.nsfw),
  );
  const command = root.options.find((group) => group.name === "fic").options[0];
  assert.equal(command.name, "prompt");
  assert.equal(command.options[0].name, "adults");
  assert.equal(command.options[0].required, true);
  assert.deepEqual(
    command.options
      .find((option) => option.name === "theme")
      .choices.map((choice) => choice.value),
    [...adultFicThemes],
  );
});

test("fic generation selects within the requested theme and safely fills character names", (t) => {
  const random = t.mock.method(Math, "random");
  for (const theme of [undefined, ...adultFicThemes]) {
    const pool = adultFicPrompts.filter(
      (prompt) => !theme || prompt.theme === theme,
    );
    for (const [roll, expected] of [
      [0, pool[0]],
      [0.999999, pool.at(-1)],
    ]) {
      random.mock.mockImplementation(() => roll);
      const embed = generateAdultFic(theme).toJSON();
      assert.equal(embed.fields[0].value, expected.theme);
      assert.equal(
        embed.description,
        expected.text
          .replace(/\{A\}/g, "**Character A**")
          .replace(/\{B\}/g, "**Character B**"),
      );
      assert.match(embed.fields[1].value, /consenting adults/);
      assert.ok(embed.description.length <= 4096);
    }
  }
  random.mock.mockImplementation(() => 0);
  const embed = generateAdultFic("romance", "A_*{B}\nTest", "B_*").toJSON();
  assert.ok(embed.description.includes("{B}"));
  assert.ok(!embed.description.includes("\n"));
  assert.ok(embed.description.includes("B\\_\\*"));
  assert.equal(/<\/?strong>/.test(JSON.stringify(adultFicPrompts)), false);
  assert.equal(
    /age.?play|regress|underage|aphrodisiac|sex pollen|non.?con/i.test(
      JSON.stringify(adultFicPrompts),
    ),
    false,
  );
});

test("adult fic never generates in DMs, normal channels or unresolved-parent threads", async (t) => {
  t.mock.method(Math, "random", () =>
    assert.fail("Must not generate a prompt"),
  );
  for (const options of [
    { guildId: null },
    { channel: null },
    { channel: { isThread: () => false, nsfw: false } },
    { channel: { isThread: () => true, parent: { nsfw: false } } },
    { channel: { isThread: () => true, parent: null } },
  ]) {
    const { response, deferred } = await invoke(options);
    assert.equal(deferred, false);
    assert.equal(response.embeds, undefined);
    assert.match(response.content, /age-restricted/);
  }
});

test("adult confirmation and valid themes are required even in age-restricted channels", async () => {
  for (const adults of [false, null]) {
    const { response, deferred } = await invoke({ adults });
    assert.equal(deferred, false);
    assert.equal(response.embeds, undefined);
    assert.match(response.content, /adults:true/);
  }
  const { response, deferred } = await invoke({ theme: "__proto__" });
  assert.equal(deferred, false);
  assert.equal(response.embeds, undefined);
  assert.match(response.content, /romance, intimacy or fantasy/);
});

test("eligible fic results are private, English-only and have no save or public-sharing controls", async (t) => {
  t.mock.method(Math, "random", () => 0);
  for (const locale of ["en-US", "fr", "de"]) {
    for (const channel of [
      { isThread: () => false, nsfw: true },
      { isThread: () => true, parent: { nsfw: true } },
    ]) {
      const { response, deferred } = await invoke({
        locale,
        channel,
        theme: "fantasy",
        first: "@everyone",
        second: "Vale",
      });
      assert.equal(deferred, true);
      const embed = response.embeds[0].toJSON();
      assert.equal(embed.title, "Adult fic prompt");
      assert.match(embed.description, /Vale/);
      assert.match(embed.description, /@everyone/);
      assert.equal(embed.fields[0].value, "fantasy");
      assert.deepEqual(response.allowedMentions, { parse: [] });
      assert.equal(response.components, undefined);
    }
  }
});

test("help and dashboard show command metadata without exposing any adult prompt text", async () => {
  for (const locale of ["en-US", "fr"]) {
    const entry = getDashboardCatalogue(locale).find(
      (entry) => entry.id === "nsfw-fic-prompt",
    );
    assert.equal(entry.name, "nsfw fic prompt");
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
      embed.fields.some(
        (field) =>
          field.name.includes("/nsfw") &&
          field.value.includes("/nsfw fic prompt"),
      ),
    );
    assert.ok(response.embeds[0].length <= 6000);
    for (const prompt of adultFicPrompts) {
      assert.ok(!JSON.stringify({ entry, embed }).includes(prompt.text));
    }
  }
});
