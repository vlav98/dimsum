const assert = require("node:assert/strict");
const { test } = require("node:test");

require("ts-node/register");
require("tsconfig-paths/register");

const { resolveLocale } = require("../src/i18n");
const { challenges } = require("../src/data/generators/writing");
const { frenchChallenges } = require("../src/data/generators/fr/writing");
const { writingChallenge } = require("../src/generators/challenges");
const { translate } = require("../src/i18n/messages");
const { enUS } = require("../src/i18n/locales/en-US");
const { fr } = require("../src/i18n/locales/fr");
const { keywords, twists } = require("../src/data/generators/writing");
const {
  frenchKeywords,
  frenchTwists,
} = require("../src/data/generators/fr/writing");
const { frenchStory } = require("../src/data/generators/fr/story");
const { generatePrompt } = require("../src/generators/story");

test("resolves French and falls back to English", () => {
  assert.equal(resolveLocale("fr"), "fr");
  assert.equal(resolveLocale("en-US"), "en-US");
  assert.equal(resolveLocale("de"), "en-US");
  assert.equal(resolveLocale(undefined), "en-US");
});

test("translations interpolate values and reject missing parameters", () => {
  assert.equal(
    translate("fr", "promptSaved", { visibility: "Privé." }),
    "Idée enregistrée. Privé.",
  );
  assert.throws(
    () => translate("en-US", "promptSaved"),
    /Missing translation variable/,
  );
  assert.equal(frenchKeywords.length, keywords.length);
  assert.equal(frenchTwists.length, twists.length);
});

test("locale messages have matching keys and interpolation variables", () => {
  assert.deepEqual(Object.keys(fr).sort(), Object.keys(enUS).sort());
  for (const key of Object.keys(enUS)) {
    const variables = (text) =>
      [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
    assert.deepEqual(variables(fr[key]), variables(enUS[key]), key);
  }
});

test("daily challenges have aligned English and French entries", () => {
  assert.equal(frenchChallenges.length, challenges.length);
  for (let day = 0; day < challenges.length; day++) {
    const date = new Date(day * 86_400_000);
    assert.equal(writingChallenge(date), challenges[day]);
    assert.equal(writingChallenge(date, "fr"), frenchChallenges[day]);
  }
});

test("story prompts use localized templates without changing filter values", () => {
  const filters = { universe: "modern", mood: "cozy", trope: "found family" };
  const french = generatePrompt(filters, "fr").toJSON();
  assert.equal(french.title, "Votre histoire commence ici");
  assert.ok(
    frenchStory.worlds.modern.some((setting) =>
      french.description.startsWith(`Dans ${setting}, `),
    ),
  );
  assert.ok(french.description.endsWith(frenchStory.moods.cozy));
  assert.deepEqual(
    french.fields.map(({ name, value }) => [name, value]),
    [
      ["Univers", frenchStory.universeLabels.modern],
      ["Ambiance", frenchStory.moodLabels.cozy],
      ["Thème", frenchStory.tropeLabels["found family"]],
    ],
  );
  const english = generatePrompt(filters, "en-US").toJSON();
  assert.equal(english.title, "Your story starts here");
  assert.match(english.description, /^In .+,\s/);
  assert.deepEqual(
    english.fields.map(({ name, value }) => [name, value]),
    [
      ["Universe", "modern"],
      ["Mood", "cozy"],
      ["Trope", "found family"],
    ],
  );
});
