const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  ChannelType,
  MessageFlags,
  PermissionFlagsBits,
  PermissionsBitField,
} = require("discord.js");

require("ts-node/register");
require("tsconfig-paths/register");

const {
  reactionRoles,
} = require("../src/commands/slashCommands/admin/reactionroles/create");
const { findReactionRoleMessage } = require("../src/storage");
const { setupTestDatabase } = require("./testDatabase.cjs");

function makeInteraction({
  inGuild = true,
  canManage = true,
  emojis = {},
  roles = {},
  client = {},
} = {}) {
  const replies = [];
  const interaction = {
    guildId: inGuild ? "guild-1" : null,
    inGuild: () => inGuild,
    memberPermissions: new PermissionsBitField(
      canManage ? PermissionFlagsBits.ManageGuild : 0n,
    ),
    client,
    options: {
      getString: (name) =>
        name === "message" ? "  Choose a role  " : (emojis[name] ?? null),
      getRole: (name) => roles[name] ?? null,
      getChannel: () => ({ id: "channel-1" }),
    },
    reply: async (value) => replies.push(value),
    deferReply: async (value) => replies.push(value),
    editReply: async (value) => replies.push(value),
  };
  return { interaction, replies };
}

function makeGuildClient({ react } = {}) {
  const roleId = "123456789012345678";
  const role = {
    id: roleId,
    guild: { id: "guild-1" },
    managed: false,
    position: 1,
    permissions: new PermissionsBitField(0n),
  };
  const events = [];
  const message = {
    id: "message-1",
    react: react ?? (async (emoji) => events.push(["react", emoji])),
    delete: async () => events.push(["delete"]),
  };
  const channel = {
    id: "channel-1",
    type: ChannelType.GuildText,
    permissionsFor: () =>
      new PermissionsBitField([
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.AddReactions,
      ]),
    send: async (payload) => {
      events.push(["send", payload]);
      return message;
    },
  };
  const guild = {
    channels: { cache: new Map([[channel.id, channel]]) },
    members: {
      me: {
        permissions: new PermissionsBitField(PermissionFlagsBits.ManageRoles),
        roles: { highest: { position: 2 } },
      },
    },
    roles: { cache: new Map([[role.id, role]]) },
  };
  return {
    client: { guilds: { cache: new Map([["guild-1", guild]]) } },
    role,
    events,
  };
}

test("reaction-role command rejects DMs and users without Manage Server", async () => {
  for (const [options, expected] of [
    [{ inGuild: false }, /in a server/],
    [{ canManage: false }, /Manage Server/],
  ]) {
    const { interaction, replies } = makeInteraction(options);
    await reactionRoles.run(interaction);
    assert.equal(replies.length, 1);
    assert.match(replies[0].content, expected);
    assert.equal(replies[0].flags, MessageFlags.Ephemeral);
  }
});

test("reaction-role command rejects incomplete or absent emoji-role mappings", async () => {
  for (const [options, expected] of [
    [{}, /at least one/],
    [{ emojis: { emoji_2: "👍" } }, /Mapping 2 needs both/],
    [{ roles: { role_3: { id: "role" } } }, /Mapping 3 needs both/],
  ]) {
    const { interaction, replies } = makeInteraction(options);
    await reactionRoles.run(interaction);
    assert.equal(replies.length, 1);
    assert.match(replies[0].content, expected);
    assert.equal(replies[0].flags, MessageFlags.Ephemeral);
  }
});

test("reaction-role command removes an incomplete message if reacting fails", async () => {
  const { client, role, events } = makeGuildClient({
    react: async () => {
      throw new Error("Cannot add reaction");
    },
  });
  const { interaction, replies } = makeInteraction({
    client,
    emojis: { emoji_1: "👍" },
    roles: { role_1: role },
  });
  await reactionRoles.run(interaction);
  assert.deepEqual(replies, [
    { flags: MessageFlags.Ephemeral },
    "Cannot add reaction",
  ]);
  assert.deepEqual(events, [
    ["send", { content: "Choose a role", allowedMentions: { parse: [] } }],
    ["delete"],
  ]);
});

test("reaction-role command publishes and persists a valid mapping", async (t) => {
  t.after(await setupTestDatabase());
  const { client, role, events } = makeGuildClient();
  const { interaction, replies } = makeInteraction({
    client,
    emojis: { emoji_1: "👍" },
    roles: { role_1: role },
  });
  await reactionRoles.run(interaction);
  assert.deepEqual(replies, [
    { flags: MessageFlags.Ephemeral },
    "Reaction-role message created in <#channel-1>.",
  ]);
  assert.deepEqual(events, [
    ["send", { content: "Choose a role", allowedMentions: { parse: [] } }],
    ["react", "👍"],
  ]);
  const saved = await findReactionRoleMessage("message-1");
  assert.equal(saved.guildId, "guild-1");
  assert.equal(saved.channelId, "channel-1");
  assert.equal(saved.content, "Choose a role");
  assert.deepEqual(saved.mappings, [{ emoji: "👍", roleId: role.id }]);
});
