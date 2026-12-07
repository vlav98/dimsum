const assert = require("node:assert/strict");
const { test } = require("node:test");
const { resolve } = require("node:path");
const childProcess = require("node:child_process");

require("ts-node/register");
require("tsconfig-paths/register");

const { deploy } = require("../src/deployment/deploy");

test("deployment rebuilds and waits, previews, then syncs only selected approved roots", () => {
  for (const scope of ["--guild", "--global"]) {
    const calls = [];
    deploy(
      [
        scope,
        "--only=art",
        "--only=community",
        "--allow-update=1",
        "--allow-update=2",
      ],
      (args) => calls.push(args),
    );
    const sync = [
      "compose",
      "exec",
      "-T",
      "dimsum",
      "node",
      "bot/prod/sync-commands.js",
      scope,
      "--only=art",
      "--only=community",
      "--allow-update=1",
      "--allow-update=2",
    ];
    assert.deepEqual(calls, [
      ["compose", "up", "--build", "--wait", "dimsum"],
      sync,
      [...sync, "--apply"],
    ]);
  }
});

test("deployment rejects broad, malformed or deletion requests before invoking Docker", () => {
  for (const args of [
    [],
    ["--global"],
    ["--global", "--only=unknown"],
    ["--global", "--only=art", "--delete-legacy=1"],
    ["--global", "--delete-legacy=1"],
    ["--global", "--only=art", "--apply"],
    ["--global", "--only=art", "--allow-update=invalid"],
  ]) {
    assert.throws(() => deploy(args, () => assert.fail("Docker must not run")));
  }
});

test("deployment stops on build, preview or apply failure without claiming success", () => {
  for (const failAt of [1, 2, 3]) {
    let calls = 0;
    const error = new Error("Docker step failed");
    assert.throws(
      () =>
        deploy(["--global", "--only=art", "--allow-update=1"], () => {
          calls++;
          if (calls === failAt) throw error;
        }),
      (actual) => actual === error,
    );
    assert.equal(calls, failAt);
  }
});

test("Docker runs from the repository root without a shell and command failures propagate", (t) => {
  const calls = [];
  const spawn = t.mock.method(
    childProcess,
    "spawnSync",
    (command, args, options) => {
      calls.push({ command, args, options });
      return { status: 0 };
    },
  );
  const args = ["--global", "--only=art", "--allow-update=1"];
  deploy(args);
  assert.equal(calls.length, 3);
  for (const call of calls) {
    assert.equal(call.command, "docker");
    assert.equal(call.options.cwd, resolve(__dirname, "../.."));
    assert.equal(call.options.stdio, "inherit");
    assert.equal(call.options.shell, undefined);
  }
  for (const result of [
    { status: 1 },
    { status: null, signal: "SIGTERM" },
    { error: new Error("Docker not found") },
  ]) {
    let attempts = 0;
    spawn.mock.mockImplementation(() => {
      attempts++;
      return result;
    });
    assert.throws(() => deploy(args), /failed|Docker not found/);
    assert.equal(attempts, 1);
  }
});
