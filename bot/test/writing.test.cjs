const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const {
  Collection,
  ChannelType,
  PermissionsBitField,
  PermissionFlagsBits,
} = require("discord.js");
const { CommandList, CommandGroups } = require("../src/commands");
const {
  catalogue,
  findCommand,
} = require("../src/commands/slashCommands/catalogue");
const { help } = require("../src/commands/slashCommands/help");
const { onInteraction } = require("../src/events/onInteraction");
const {
  generateNames,
  generateOC,
  generatePrompt,
  writingChallenge,
} = require("../src/generators/writing");
const storage = require("../src/storage");
const { setupTestDatabase } = require("./testDatabase.cjs");

async function invoke(name, values = {}, context = {}) {
  let response;
  const command = name === "help" ? help : findCommand(name)?.command;
  assert.ok(command, `/${name} is registered`);
  const reply = async (value) => {
    response = value;
  };
  await command.run({
    options: {
      getString: (key) => values[key] ?? null,
      getInteger: (key) => values[key] ?? null,
      getBoolean: (key) => values[key] ?? null,
      getChannel: (key) => ({ id: values[key] }),
    },
    user: { id: "writer", username: "writer", globalName: "Writer" },
    deferReply: async () => {},
    editReply: reply,
    reply,
    ...context,
  });
  return response;
}

async function withStore(run) {
  const cleanup = await setupTestDatabase();
  try {
    await run();
  } finally {
    await cleanup();
  }
}

test("story filters affect scenarios and OC sections keep the requested traits", () => {
  const prompt = generatePrompt({
    universe: "modern",
    mood: "cozy",
    trope: "found family",
  }).toJSON();
  assert.match(
    prompt.description,
    /last train|neighborhood cafe|shared apartment/,
  );
  assert.match(prompt.description, /strangers/);
  assert.match(prompt.description, /small act of kindness/);
  assert.deepEqual(
    prompt.fields.map((field) => field.value),
    ["modern", "cozy", "found family"],
  );
  const full = generateOC("modern", "full").toJSON();
  for (const field of [
    "Personality",
    "Flaw",
    "Phobia",
    "Aesthetic",
    "Power / role",
    "Secret",
    "Eyes",
    "Hair",
  ]) {
    assert.ok(full.fields.some((entry) => entry.name === field));
  }
  const partial = generateOC("fantasy", "personality").toJSON();
  assert.deepEqual(
    partial.fields.map((field) => field.name),
    ["Personality", "Flaw", "Phobia"],
  );
  const customized = generateOC("modern", "full", {
    name: "Mira",
    gender: "non-binary",
    sexuality: "pansexual",
    eyeColor: "blue and green",
    lifeStatus: "undead",
  }).toJSON();
  const customizedFields = Object.fromEntries(
    customized.fields.map(({ name, value }) => [name, value]),
  );
  assert.equal(customizedFields.Name, "Mira");
  assert.equal(customizedFields.Gender, "non-binary");
  assert.equal(customizedFields.Sexuality, "pansexual");
  assert.equal(
    customizedFields["Eyes"],
    "Color: blue and green\nHeterochromia: Custom",
  );
  assert.equal(customizedFields["Life status"], "undead");
  const withoutName = generateOC("modern", "full", {
    name: "Hidden Name",
    omit: "name, personality",
  }).toJSON();
  assert.doesNotMatch(withoutName.description, /Hidden Name/);
  assert.ok(!withoutName.fields.some((field) => field.name === "Name"));
  assert.ok(!withoutName.fields.some((field) => field.name === "Personality"));
  assert.ok(withoutName.fields.some((field) => field.name === "Gender"));
  assert.match(
    withoutName.fields.find((field) => field.name === "Hair").value,
    /Color: [^\n]+\nLength:/,
  );
  const names = generateNames("modern", 5);
  assert.equal(new Set(names).size, 5);
  const nicknames = generateNames("poetic", 5, true);
  assert.equal(new Set(nicknames).size, 5);
});

test("new generators return saveable results and themed help fits Discord limits", async () => {
  for (const [command, options, kind] of [
    ["art-write-prompt", { universe: "fantasy" }, "prompt"],
    ["art-both-ocgen", { section: "background" }, "oc"],
    ["art-write-tag", { count: 5 }, "tag"],
    ["art-write-twist", {}, "twist"],
    [
      "art-both-name",
      { style: "mysterious", count: 5, nickname: true },
      "name",
    ],
    ["community-write-challenge", {}, "challenge"],
    ["community-write-daily", {}, "challenge"],
    ["game-write-roulette", {}, "roulette"],
    [
      "game-oc-duel",
      {
        first: "Aster the gardener",
        second: "Vale the archivist",
        situation: "debate",
      },
      "matchup",
    ],
    ["game-oc-matchup", {}, "matchup"],
  ]) {
    const response = await invoke(command, options);
    assert.ok(response.embeds[0].toJSON().title);
    assert.equal(
      response.components[0].toJSON().components[0].custom_id,
      `save-generated-prompt:${kind}`,
    );
    if (command === "art-write-tag")
      assert.equal(
        new Set(response.embeds[0].toJSON().description.split("\n")).size,
        5,
      );
    if (command === "game-oc-duel") {
      const embed = response.embeds[0].toJSON();
      assert.equal(embed.fields[0].value, options.first);
      assert.equal(embed.fields[1].value, options.second);
      assert.match(embed.fields[2].value, /talking cats/);
      assert.match(embed.footer.text, /No winner/);
    }
  }
  const commands = catalogue.map((entry) => ({
    id: entry.id,
    data: entry.command.data.toJSON(),
  }));
  assert.equal(
    new Set(commands.map((command) => command.id)).size,
    commands.length,
  );
  for (const name of ["game-oc-duel", "game-oc-matchup"]) {
    const options = commands.find((command) => command.id === name).data
      .options;
    for (const optionName of ["first", "second"]) {
      assert.equal(
        options.find((option) => option.name === optionName).autocomplete,
        true,
      );
    }
  }
  assert.equal(
    CommandGroups.flatMap((group) => group.commands).length,
    CommandList.length,
  );
  const help = (await invoke("help")).embeds[0].toJSON();
  assert.ok(help.fields.every((field) => field.value.length <= 1024));
  assert.ok(help.fields.length <= 25);
  assert.ok(
    help.title.length +
      help.description.length +
      help.footer.text.length +
      help.fields.reduce(
        (sum, field) => sum + field.name.length + field.value.length,
        0,
      ) <=
      6000,
  );
  const lines = help.fields.flatMap((field) => field.value.split("\n"));
  for (const entry of catalogue) {
    assert.equal(
      lines.filter((line) => line.startsWith(`/${entry.path.join(" ")} — `))
        .length,
      1,
      `/${entry.path.join(" ")} should appear exactly once`,
    );
  }
  assert.ok(lines.some((line) => line.startsWith("/help — ")));
});

test("help uses English command names with French descriptions and falls back to English", async () => {
  const french = (
    await invoke("help", {}, { locale: "fr" })
  ).embeds[0].toJSON();
  assert.match(french.title, /Outils créatifs/);
  assert.match(
    french.fields.map((field) => field.value).join("\n"),
    /\/art write idea — Créez une idée/,
  );
  const fallback = (
    await invoke("help", {}, { locale: "de" })
  ).embeds[0].toJSON();
  assert.match(
    fallback.fields.map((field) => field.value).join("\n"),
    /\/art write idea/,
  );
});

test("daily challenges are stable throughout a UTC day and change at its boundary", () => {
  const early = new Date("2026-11-25T00:00:00Z");
  const late = new Date("2026-11-25T23:59:59Z");
  assert.equal(writingChallenge(early), writingChallenge(late));
  assert.equal(
    writingChallenge(early),
    writingChallenge(new Date("2026-11-25T01:00:00+01:00")),
  );
  assert.notEqual(
    writingChallenge(late),
    writingChallenge(new Date("2026-11-26T00:00:00Z")),
  );
});

test("concurrent adoption claims remain exclusive after save deletion", async () => {
  await withStore(async () => {
    await storage.setGuildPrefix("guild", "??");
    await storage.savePrompt({
      id: "existing:save",
      userId: "existing",
      sourceMessageId: "save",
      username: "existing",
      displayName: "Existing",
      guildId: null,
      guildName: null,
      kind: "oc",
      content: "An existing OC",
      createdAt: "2026-01-01T00:00:00Z",
    });
    assert.equal(await storage.getGuildPrefix("guild"), "??");
    assert.equal(
      (await storage.listSavedPromptsForUser("existing"))[0].kind,
      "oc",
    );
    const offer = {
      id: "offer",
      guildId: "guild",
      guildName: "Guild",
      content: "An OC sheet",
      createdAt: new Date().toISOString(),
      claimedBy: null,
    };
    await storage.createAdoptionOffer(offer);
    const user = (id) => ({ userId: id, username: id, displayName: id });
    assert.equal(
      (
        await storage.claimAdoption(
          "offer",
          "different-guild",
          user("outsider"),
        )
      ).status,
      "missing",
    );
    const claims = await Promise.all([
      storage.claimAdoption("offer", "guild", user("first")),
      storage.claimAdoption("offer", "guild", user("second")),
    ]);
    assert.deepEqual(claims.map((claim) => claim.status).sort(), [
      "already-claimed",
      "claimed",
    ]);
    const winner = claims[0].status === "claimed" ? "first" : "second";
    const loser = winner === "first" ? "second" : "first";
    assert.equal(
      (await storage.listSavedPromptsForUser(winner, "oc")).length,
      1,
    );
    assert.equal((await storage.listSavedPromptsForUser(loser)).length, 0);
    await storage.deleteSavedPromptForUser(winner, `${winner}:offer`);
    assert.equal(
      (await storage.claimAdoption("offer", "guild", user(loser))).status,
      "already-claimed",
    );
    const response = await invoke("library-prompt-saved", { kind: "tag" });
    assert.ok(response.components.length <= 5);
    assert.ok(
      response.components.every((row) => row.toJSON().components.length <= 5),
    );
    assert.ok(
      response.components
        .flatMap((row) => row.toJSON().components)
        .some((button) => button.custom_id.includes(":filter:writer:tag:")),
    );
    const tag = await invoke("art-write-tag", { count: 2 });
    await onInteraction({
      customId: "save-generated-prompt:tag",
      isAutocomplete: () => false,
      isStringSelectMenu: () => false,
      isButton: () => true,
      message: { id: "tag-message", embeds: [tag.embeds[0].toJSON()] },
      guildId: "guild",
      guild: { name: "Guild" },
      user: { id: "writer", username: "writer", globalName: null },
      deferReply: async () => {},
      editReply: async () => {},
    });
    assert.equal(
      (await storage.listSavedPromptsForUser("writer", "tag")).length,
      1,
    );
  });
});

test("adoption button routing saves the offered sheet and disables further public claims", async () => {
  await withStore(async () => {
    const response = await invoke(
      "library-oc-adopt",
      { style: "fantasy" },
      {
        guildId: "guild",
        guild: { name: "Guild" },
        fetchReply: async () => ({ id: "offer-message" }),
      },
    );
    assert.equal(
      response.components[0].toJSON().components[0].custom_id,
      "adopt-oc:offer-message",
    );
    let confirmation;
    let publicUpdate;
    const click = {
      customId: "adopt-oc:offer-message",
      isAutocomplete: () => false,
      isStringSelectMenu: () => false,
      isButton: () => true,
      guildId: "guild",
      user: { id: "claimant", username: "claimant", globalName: null },
      message: {
        id: "offer-message",
        edit: async (value) => {
          publicUpdate = value;
        },
      },
      deferReply: async () => {},
      editReply: async (value) => {
        confirmation = value;
      },
    };
    await onInteraction(click);
    assert.match(confirmation, /OC adopted/);
    assert.equal(
      publicUpdate.components[0].toJSON().components[0].disabled,
      true,
    );
    const saves = await storage.listSavedPromptsForUser("claimant", "oc");
    assert.match(saves[0].content, /Personality/);
    await onInteraction({
      ...click,
      user: { id: "late", username: "late", globalName: null },
    });
    assert.match(confirmation, /Someone else/);
    assert.equal((await storage.listSavedPromptsForUser("late")).length, 0);
  });
});

test("saved OC autocomplete only offers the caller's OCs and adoption copies the sheet", async () => {
  await withStore(async () => {
    const saveOC = (userId, messageId, name) =>
      storage.savePrompt({
        id: `${userId}:${messageId}`,
        sourceMessageId: messageId,
        userId,
        username: userId,
        displayName: userId,
        guildId: null,
        guildName: null,
        kind: "oc",
        content: `Original character sheet\n\n${name} | fantasy | Full sheet\n\nName: ${name}\n\nGender: non-binary`,
        createdAt: new Date().toISOString(),
      });
    await saveOC("owner", "saved-oc", "Aurora");
    await saveOC("someone-else", "private-oc", "Aurora's twin");
    await storage.savePrompt({
      id: "owner:saved-fr",
      sourceMessageId: "saved-fr",
      userId: "owner",
      username: "owner",
      displayName: "Owner",
      guildId: null,
      guildName: null,
      kind: "oc",
      content: "Fiche de personnage\n\nNom: Aurore\n\nPersonnalité: curieuse",
      createdAt: new Date().toISOString(),
    });

    let frenchChoices;
    await onInteraction({
      isAutocomplete: () => true,
      commandName: "library-oc-adopt",
      locale: "fr",
      options: { getFocused: () => "aurore" },
      user: { id: "owner" },
      respond: async (value) => {
        frenchChoices = value;
      },
    });
    assert.match(frenchChoices[0].name, /^Aurore/);
    assert.equal(frenchChoices[0].value, "owner:saved-fr");
    const frenchDuel = await invoke(
      "game-oc-duel",
      {
        first: "saved-oc:owner:saved-fr",
        second: "Custom character",
        situation: "debate",
      },
      { locale: "fr", user: { id: "owner", username: "owner" } },
    );
    const frenchFields = frenchDuel.embeds[0].toJSON().fields;
    assert.match(frenchFields[0].value, /Aurore — Personnalité: curieuse/);
    assert.equal(frenchFields[1].value, "Custom character");
    assert.equal(
      frenchDuel.components[0].toJSON().components[0].label,
      "Enregistrer l'idée",
    );

    let choices;
    await onInteraction({
      isAutocomplete: () => true,
      commandName: "library-oc-adopt",
      options: { getFocused: () => "aurora" },
      user: { id: "owner" },
      respond: async (value) => {
        choices = value;
      },
    });
    assert.deepEqual(
      choices.map(({ value }) => value),
      ["owner:saved-oc"],
    );

    let duelChoices;
    await onInteraction({
      isAutocomplete: () => true,
      commandName: "game-oc-duel",
      options: { getFocused: () => "aurora" },
      user: { id: "owner" },
      respond: async (value) => {
        duelChoices = value;
      },
    });
    assert.deepEqual(
      duelChoices.map(({ value }) => value),
      ["saved-oc:owner:saved-oc"],
    );
    for (const [commandName, group, subcommand, expected] of [
      ["library", "oc", "adopt", "owner:saved-oc"],
      ["game", "oc", "duel", "saved-oc:owner:saved-oc"],
      ["game", "oc", "matchup", "saved-oc:owner:saved-oc"],
    ]) {
      let actual;
      await onInteraction({
        isAutocomplete: () => true,
        commandName,
        options: {
          getSubcommandGroup: () => group,
          getSubcommand: () => subcommand,
          getFocused: () => "aurora",
        },
        user: { id: "owner" },
        respond: async (value) => {
          actual = value;
        },
      });
      assert.deepEqual(
        actual.map(({ value }) => value),
        [expected],
      );
    }

    const inaccessible = await invoke(
      "library-oc-adopt",
      { saved_oc: "owner:saved-oc", show_name: false, show_life_status: false },
      {
        user: { id: "someone-else", username: "someone-else" },
        guildId: "guild",
        guild: { name: "Guild" },
      },
    );
    assert.match(inaccessible, /could not be found in your library/);

    const inaccessibleDuel = await invoke(
      "game-oc-duel",
      { first: "saved-oc:someone-else:private-oc" },
      {
        user: { id: "owner", username: "owner", globalName: "Owner" },
      },
    );
    assert.match(inaccessibleDuel, /could not be found in your library/);

    const duel = await invoke(
      "game-oc-duel",
      {
        first: "saved-oc:owner:saved-oc",
        second: "A rival with a paper map",
        situation: "debate",
      },
      {
        user: { id: "owner", username: "owner", globalName: "Owner" },
      },
    );
    const duelFields = Object.fromEntries(
      duel.embeds[0].toJSON().fields.map(({ name, value }) => [name, value]),
    );
    assert.match(duelFields["First OC"], /Aurora/);
    assert.match(duelFields["First OC"], /Gender: non-binary/);
    assert.equal(duelFields["Second OC"], "A rival with a paper map");

    const response = await invoke(
      "library-oc-adopt",
      { saved_oc: "owner:saved-oc", show_name: false, show_life_status: false },
      {
        user: { id: "owner", username: "owner", globalName: "Owner" },
        guildId: "guild",
        guild: { name: "Guild" },
        fetchReply: async () => ({ id: "saved-oc-offer" }),
      },
    );
    assert.match(response.embeds[0].toJSON().description, /Name: Aurora/);
    assert.match(
      response.embeds[0].toJSON().footer.text,
      /original owner keeps their saved copy/i,
    );

    let confirmation;
    await onInteraction({
      customId: "adopt-oc:saved-oc-offer",
      isAutocomplete: () => false,
      isStringSelectMenu: () => false,
      isButton: () => true,
      guildId: "guild",
      user: { id: "adopter", username: "adopter", globalName: "Adopter" },
      message: { id: "saved-oc-offer", edit: async () => {} },
      deferReply: async () => {},
      editReply: async (value) => {
        confirmation = value;
      },
    });

    assert.match(confirmation, /OC adopted/);
    assert.match(
      (await storage.listSavedPromptsForUser("adopter", "oc"))[0].content,
      /Name: Aurora/,
    );
    assert.equal(
      (await storage.listSavedPromptsForUser("owner", "oc")).length,
      2,
    );
  });
});

test("new adoption offers honor OC visibility options", async () => {
  await withStore(async () => {
    for (const show of [false, true]) {
      const response = await invoke(
        "library-oc-adopt",
        show ? { show_name: true, show_life_status: true } : {},
        {
          guildId: "guild",
          guild: { name: "Guild" },
          fetchReply: async () => ({ id: `offer-${show}` }),
        },
      );
      const fields = response.embeds[0].toJSON().fields;
      assert.equal(
        fields.some(({ name }) => name === "Name"),
        show,
      );
      assert.equal(
        fields.some(({ name }) => name === "Life status"),
        show,
      );
    }
  });
});

test("community prompts require manager configuration and respect posting-channel access", async () => {
  await withStore(async () => {
    let posted;
    let canPost = false;
    const channel = {
      id: "writing",
      type: ChannelType.GuildText,
      guild: { members: { fetch: async () => ({ id: "writer" }) } },
      permissionsFor: (member) =>
        new PermissionsBitField(
          member.id === "bot"
            ? [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.EmbedLinks,
              ]
            : canPost
              ? [
                  PermissionFlagsBits.ViewChannel,
                  PermissionFlagsBits.SendMessages,
                ]
              : [],
        ),
      send: async (value) => {
        posted = value;
        return { url: "https://discord.com/channels/guild/writing/message" };
      },
    };
    const client = {
      guilds: {
        cache: new Collection([
          [
            "guild",
            {
              members: { me: { id: "bot" } },
              channels: { cache: new Collection([["writing", channel]]) },
            },
          ],
        ]),
      },
    };
    const context = {
      guildId: "guild",
      client,
      memberPermissions: new PermissionsBitField(0n),
    };
    assert.match(
      await invoke("community-write-group-prompt", {}, context),
      /dedicated channel/,
    );
    assert.equal(posted, undefined);
    const denied = await invoke(
      "admin-config-writing-channel",
      { channel: "writing" },
      context,
    );
    assert.match(denied.content, /Manage Server/);
    assert.equal(await storage.getWritingChannel("guild"), null);
    await invoke(
      "admin-config-writing-channel",
      { channel: "writing" },
      {
        ...context,
        memberPermissions: new PermissionsBitField(
          PermissionFlagsBits.ManageGuild,
        ),
      },
    );
    assert.equal(await storage.getWritingChannel("guild"), "writing");
    assert.match(
      await invoke("community-write-group-prompt", {}, context),
      /need access/,
    );
    assert.equal(posted, undefined);
    canPost = true;
    assert.match(
      await invoke("community-write-group-prompt", {}, context),
      /Community prompt posted/,
    );
    assert.equal(
      posted.components[0].toJSON().components[0].custom_id,
      "save-generated-prompt:group",
    );
    assert.deepEqual(posted.allowedMentions, { parse: [] });
    assert.match(
      await invoke(
        "community-write-group-prompt",
        {},
        { ...context, locale: "fr" },
      ),
      /Idée communautaire publiée/,
    );
    assert.equal(posted.embeds[0].toJSON().title, "Une idée, mille histoires");
    assert.match(posted.embeds[0].toJSON().description, /^Dans /);
    assert.equal(
      posted.components[0].toJSON().components[0].label,
      "Enregistrer l'idée",
    );
    await storage.setWritingChannel("guild", null);
    assert.equal(await storage.getWritingChannel("guild"), null);
  });
});
