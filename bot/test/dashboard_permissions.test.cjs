const assert = require("node:assert/strict");
const { test } = require("node:test");
const { PermissionFlagsBits } = require("discord.js");

require("ts-node/register");
require("tsconfig-paths/register");

const {
  DiscordGuildListError,
  fetchGuildList,
} = require("../src/dashboard/guildList");
const {
  requireLogin,
  respondToGuildListError,
  userCanManageGuild,
} = require("../src/dashboard/permissions");
const {
  DiscordTokenError,
  requestDiscordTokens,
} = require("../src/dashboard/discordTokens");

function response() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("Discord guild lookup retries a short rate limit with the bearer token", async (t) => {
  const guilds = [{ id: "guild", permissions: "32" }];
  let requests = 0;
  const fetch = t.mock.method(globalThis, "fetch", async (_url, options) => {
    assert.equal(options.headers.Authorization, "Bearer access-token");
    requests += 1;
    return requests === 1
      ? new Response("", { status: 429, headers: { "retry-after": "0" } })
      : Response.json(guilds);
  });
  assert.deepEqual(await fetchGuildList("access-token"), guilds);
  assert.equal(fetch.mock.callCount(), 2);
});

test("Discord guild lookup reports long and repeated rate limits without looping", async (t) => {
  let fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ retry_after: 12.5 }, { status: 429 }),
  );
  await assert.rejects(
    fetchGuildList("token"),
    (error) =>
      error instanceof DiscordGuildListError &&
      error.status === 429 &&
      error.retryAfterSeconds === 13,
  );
  assert.equal(fetch.mock.callCount(), 1);
  fetch.mock.restore();
  fetch = t.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response("", { status: 429, headers: { "retry-after": "0" } }),
  );
  await assert.rejects(
    fetchGuildList("token"),
    (error) =>
      error instanceof DiscordGuildListError &&
      error.status === 429 &&
      /still rate limiting/.test(error.message),
  );
  assert.equal(fetch.mock.callCount(), 2);
});

test("Discord guild lookup rejects invalid rate limits and unexpected responses", async (t) => {
  const fetch = t.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response("", { status: 429, headers: { "retry-after": "invalid" } }),
  );
  await assert.rejects(
    fetchGuildList("token"),
    (error) =>
      error instanceof DiscordGuildListError &&
      error.status === 429 &&
      error.retryAfterSeconds === undefined,
  );
  fetch.mock.mockImplementation(async () => new Response("", { status: 401 }));
  await assert.rejects(
    fetchGuildList("token"),
    (error) => error instanceof DiscordGuildListError && error.status === 401,
  );
  fetch.mock.mockImplementation(async () => Response.json({ guilds: [] }));
  await assert.rejects(fetchGuildList("token"), /response was invalid/);
});

test("Discord guild failures distinguish expired sessions, rate limits and upstream errors", async () => {
  let destroyed = false;
  const req = {
    session: {
      destroy: (callback) => {
        destroyed = true;
        callback();
      },
    },
  };
  const expired = response();
  assert.equal(
    respondToGuildListError(
      req,
      expired,
      new DiscordGuildListError("Expired", 401),
    ),
    true,
  );
  assert.equal(destroyed, true);
  assert.equal(expired.statusCode, 401);
  const limited = response();
  respondToGuildListError(
    req,
    limited,
    new DiscordGuildListError("Slow down", 429, 3),
  );
  assert.equal(limited.statusCode, 503);
  assert.deepEqual(limited.body, { error: "Slow down", retryAfterSeconds: 3 });
  const upstream = response();
  respondToGuildListError(
    req,
    upstream,
    new DiscordGuildListError("Unavailable", 500),
  );
  assert.equal(upstream.statusCode, 502);
  assert.equal(
    respondToGuildListError(req, response(), new Error("Other")),
    false,
  );
});

test("guild access accepts manager or administrator but rejects missing permissions", async (t) => {
  const guilds = [
    { id: "manager", permissions: String(PermissionFlagsBits.ManageGuild) },
    {
      id: "administrator",
      permissions: String(PermissionFlagsBits.Administrator),
    },
    { id: "member", permissions: "0" },
  ];
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json(guilds),
  );
  const req = {
    session: { user: { id: "permission-test-user" }, accessToken: "token" },
  };
  for (const id of ["manager", "administrator"])
    assert.equal(await userCanManageGuild(req, response(), id), true);
  const member = response();
  assert.equal(await userCanManageGuild(req, member, "member"), false);
  assert.equal(member.statusCode, 403);
  assert.match(member.body.error, /Manage Server/);
  const missing = response();
  assert.equal(await userCanManageGuild(req, missing, "missing"), false);
  assert.equal(missing.statusCode, 403);
  assert.match(missing.body.error, /do not have access/);
  assert.equal(fetch.mock.callCount(), 1);
});

test("login middleware requires both a session user and an access token", () => {
  let called = 0;
  for (const session of [
    {},
    { user: { id: "user" } },
    { accessToken: "token" },
  ]) {
    const res = response();
    requireLogin({ session }, res, () => called++);
    assert.equal(res.statusCode, 401);
  }
  requireLogin(
    { session: { user: { id: "user" }, accessToken: "token" } },
    response(),
    () => called++,
  );
  assert.equal(called, 1);
});

test("token exchange rejects upstream failures and incomplete credentials", async (t) => {
  const fetch = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("", { status: 401 }),
  );
  await assert.rejects(
    requestDiscordTokens(new URLSearchParams()),
    (error) => error instanceof DiscordTokenError && error.status === 401,
  );
  fetch.mock.mockImplementation(async () =>
    Response.json({
      access_token: "access",
      refresh_token: "",
      expires_in: 3600,
    }),
  );
  await assert.rejects(
    requestDiscordTokens(new URLSearchParams()),
    /invalid response/,
  );
});
