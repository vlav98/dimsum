const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const {
  syncCommands,
  guildCommandData,
  parseSyncArgs,
  selectCommandDefinitions,
} = require("../src/commands/syncCommands");

test("sync can target approved root commands without updating other roots", async () => {
  const options = parseSyncArgs([
    "--global",
    "--only=art",
    "--apply",
    "--allow-update=1",
  ]);
  const definitions = selectCommandDefinitions(
    [
      { name: "art", description: "Art" },
      { name: "community", description: "Community" },
      { name: "help", description: "Help" },
    ],
    options.only,
  );
  const calls = [];
  await syncCommands(
    {
      get: async () => [
        { id: "1", name: "art", type: 1 },
        { id: "2", name: "community", type: 1 },
        { id: "3", name: "unrelated", type: 1 },
      ],
      patch: async (route) => calls.push(route),
      post: async () => assert.fail("unexpected creation"),
      delete: async () => assert.fail("unexpected deletion"),
    },
    "/commands",
    definitions,
    options.approvedIds,
    options.apply,
  );
  assert.deepEqual(calls, ["/commands/1"]);
  await assert.rejects(
    syncCommands(
      { get: async () => [{ id: "1", name: "art", type: 1 }] },
      "/commands",
      definitions,
      new Set(),
      true,
    ),
    /No commands were changed/,
  );
});

test("sync selection validates flags and names before any request", () => {
  const definitions = [
    { name: "art", description: "Art" },
    { name: "community", description: "Community" },
  ];
  assert.deepEqual(
    selectCommandDefinitions(definitions, new Set()),
    definitions,
  );
  const options = parseSyncArgs(["--guild", "--only=art", "--only=community"]);
  assert.equal(options.scope, "guild");
  assert.deepEqual(
    selectCommandDefinitions(definitions, options.only),
    definitions,
  );
  assert.throws(
    () => selectCommandDefinitions(definitions, new Set(["unknown"])),
    /Unknown command root/,
  );
  for (const args of [
    [],
    ["--global", "--guild"],
    ["--global", "--only="],
    ["--global", "--only=art,community"],
    ["--global", "--only=art", "--delete-legacy=1"],
    ["--global", "--unknown"],
  ])
    assert.throws(() => parseSyncArgs(args));
});

test("sync previews and requires explicit approval before changing any existing command", async () => {
  const calls = [];
  const rest = {
    get: async () => [
      { id: "1", name: "help", type: 1 },
      { id: "2", name: "unrelated", type: 1 },
      { id: "3", name: "art", type: 2 },
      { id: "4", name: "art-write-prompt", type: 1 },
    ],
    post: async (route, body) => calls.push(["post", route, body]),
    patch: async (route, body) => calls.push(["patch", route, body]),
    delete: async (route) => calls.push(["delete", route]),
  };
  const definitions = [
    { name: "help", description: "Help" },
    { name: "art", description: "Art" },
  ];
  await syncCommands(rest, "/commands", definitions, new Set(), false);
  assert.deepEqual(calls, []);
  await assert.rejects(
    syncCommands(rest, "/commands", definitions, new Set(), true),
    /No commands were changed/,
  );
  assert.deepEqual(calls, []);
  await assert.rejects(
    syncCommands(rest, "/commands", definitions, new Set(["1", "2"]), true),
    /not a matching command/,
  );
  assert.deepEqual(calls, []);
  await syncCommands(rest, "/commands", definitions, new Set(["1"]), true);
  assert.deepEqual(
    calls.map(([method, route]) => [method, route]),
    [
      ["patch", "/commands/1"],
      ["post", "/commands"],
    ],
  );
  calls.length = 0;
  await assert.rejects(
    syncCommands(
      rest,
      "/commands",
      definitions,
      new Set(["1"]),
      true,
      new Set(["2"]),
    ),
    /Not an identified legacy command/,
  );
  assert.deepEqual(calls, []);
  await syncCommands(
    rest,
    "/commands",
    definitions,
    new Set(["1"]),
    true,
    new Set(["4"]),
  );
  assert.deepEqual(
    calls.map(([method, route]) => [method, route]),
    [
      ["patch", "/commands/1"],
      ["post", "/commands"],
      ["delete", "/commands/4"],
    ],
  );
});

test("sync refuses malformed lists and duplicate desired names", async () => {
  const rest = {
    get: async () => [{ id: "1", name: "help" }],
    post: async () => assert.fail("unexpected write"),
    patch: async () => assert.fail("unexpected write"),
    delete: async () => assert.fail("unexpected write"),
  };
  await assert.rejects(
    syncCommands(rest, "/commands", [], new Set(), true),
    /invalid command/,
  );
  rest.get = async () => [];
  await assert.rejects(
    syncCommands(
      rest,
      "/commands",
      [{ name: "help" }, { name: "help" }],
      new Set(),
      true,
    ),
    /Duplicate command/,
  );
});

test("guild registration removes fields that Discord only permits globally", () => {
  const result = guildCommandData({
    name: "admin",
    description: "Admin",
    contexts: [0],
    integration_types: [0],
    dm_permission: false,
    default_member_permissions: "32",
  });
  assert.equal(result.default_member_permissions, "32");
  assert.equal("contexts" in result, false);
  assert.equal("integration_types" in result, false);
  assert.equal("dm_permission" in result, false);
});
