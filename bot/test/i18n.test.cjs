const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const { resolveLocale } = require("../src/i18n");
const { challenges } = require("../src/data/generators/writing");
const { frenchChallenges } = require("../src/i18n/scheduled");
const { writingChallenge } = require("../src/generators/challenges");

test("resolves French and falls back to English", () => {
  assert.equal(resolveLocale("fr"), "fr");
  assert.equal(resolveLocale("en-US"), "en-US");
  assert.equal(resolveLocale("de"), "en-US");
  assert.equal(resolveLocale(undefined), "en-US");
});

test("daily challenges have aligned English and French entries", () => {
  assert.equal(frenchChallenges.length, challenges.length);
  for (let day = 0; day < challenges.length; day++) {
    const date = new Date(day * 86_400_000);
    assert.equal(writingChallenge(date), challenges[day]);
    assert.equal(writingChallenge(date, "fr"), frenchChallenges[day]);
  }
});
