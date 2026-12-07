const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const { promptLists } = require("../src/data/promptLists");
const { onInteraction } = require("../src/events/onInteraction");
const { findCommand } = require("../src/commands/slashCommands/catalogue");
const { help } = require("../src/commands/slashCommands/help");
const {
  getRegistrationCommandData,
  getDashboardCatalogue,
} = require("../src/commands/slashCommands/registration");

async function browse(
  category,
  {
    locale = "en-US",
    channel = null,
    guildId = null,
    group = "resources",
  } = {},
) {
  let response;
  await onInteraction({
    isAutocomplete: () => false,
    isStringSelectMenu: () => false,
    isButton: () => false,
    isChatInputCommand: () => true,
    commandName: "art",
    locale,
    guildId,
    channel,
    options: {
      getSubcommandGroup: () => group,
      getSubcommand: () => "promptlists",
      getString: () => category,
    },
    reply: async (payload) => {
      response = payload;
    },
  });
  return response;
}

test("each category returns its requested links privately within Discord limits", async () => {
  for (const [category, count] of Object.entries({
    general: 30,
    fluff: 14,
    kissing: 6,
    angst: 9,
    au: 13,
  })) {
    const response = await browse(category, {
      guildId: "guild",
      channel: { isThread: () => false, nsfw: true },
    });
    const embed = response.embeds[0].toJSON();
    assert.equal(response.flags, 64);
    assert.deepEqual(response.allowedMentions, { parse: [] });
    assert.equal(promptLists[category].length, count);
    for (const { url } of promptLists[category])
      assert.ok(embed.description.includes(url), url);
    assert.ok(embed.description.length <= 4096);
    assert.ok(response.embeds[0].length <= 6000);
    assert.match(embed.footer.text, /mature themes/i);
  }
});

test("the explicitly adult link is restricted to age-restricted server channels and threads", async () => {
  const adult = promptLists.au.find((entry) => entry.adult).url;
  for (const settings of [
    {},
    { guildId: "guild", channel: { isThread: () => false, nsfw: false } },
    { guildId: "guild", channel: { isThread: () => true, parent: null } },
    {
      guildId: "guild",
      channel: { isThread: () => true, parent: { nsfw: false } },
    },
    { channel: { isThread: () => false, nsfw: true } },
  ]) {
    const response = await browse("au", settings);
    assert.ok(!JSON.stringify(response.embeds[0].toJSON()).includes(adult));
    assert.match(response.content, /age-restricted/);
  }
  for (const channel of [
    { isThread: () => false, nsfw: true },
    { isThread: () => true, parent: { nsfw: true } },
  ]) {
    const response = await browse("au", { guildId: "guild", channel });
    assert.ok(response.embeds[0].toJSON().description.includes(adult));
    assert.equal(response.content, undefined);
  }
});

test("browser localizes its framing and rejects invalid categories", async () => {
  const response = await browse("au", { locale: "fr" });
  const embed = response.embeds[0].toJSON();
  assert.equal(embed.title, "Listes d'idées d'univers alternatifs");
  assert.match(embed.footer.text, /anglais/);
  assert.match(response.content, /limite d'âge/);
  assert.equal(
    (await browse("fluff", { locale: "de" })).embeds[0].toJSON().title,
    "Fluff prompt lists",
  );
  const invalid = await browse("__proto__", { locale: "fr" });
  assert.equal(invalid.flags, 64);
  assert.match(invalid.content, /catégorie/);
});

test("command registration, dashboard and help expose the shared path", async () => {
  const command = getRegistrationCommandData()
    .find((entry) => entry.name === "art")
    .options.find((entry) => entry.name === "resources")
    .options.find((entry) => entry.name === "promptlists");
  assert.ok(command.description_localizations.fr);
  assert.ok(command.options[0].description_localizations.fr);
  assert.deepEqual(
    command.options[0].choices.map((choice) => choice.value),
    ["general", "fluff", "kissing", "angst", "au"],
  );
  for (const locale of ["en-US", "fr"]) {
    assert.ok(
      getDashboardCatalogue(locale).some(
        (entry) => entry.name === "art resources promptlists",
      ),
    );
    let response;
    await help.run({
      locale,
      deferReply: async () => {},
      editReply: async (payload) => {
        response = payload;
      },
    });
    const text = response.embeds[0]
      .toJSON()
      .fields.map((field) => field.value)
      .join("\n");
    assert.ok(text.includes("/art resources promptlists"));
    assert.ok(!text.includes("/art write promptlists"));
  }
  assert.equal(
    findCommand("art", "write", "promptlists"),
    findCommand("art", "resources", "promptlists"),
  );
  const previous = await browse("general", { group: "write" });
  const current = await browse("general");
  assert.deepEqual(previous.embeds[0].toJSON(), current.embeds[0].toJSON());
});
