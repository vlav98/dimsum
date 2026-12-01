const assert = require("node:assert/strict");
const { test } = require("node:test");
const { PNG } = require("pngjs");

require("ts-node/register");
require("tsconfig-paths/register");

const { CommandList } = require("../src/commands");
const { generatePalette } = require("../src/generators/palette");

test("palettes have the requested number of distinct colors for each harmony", (t) => {
  const random = t.mock.method(Math, "random", () => 0);
  for (let count = 2; count <= 8; count++) {
    const harmonies =
      count === 2
        ? ["Monochromatic", "Complementary"]
        : [
            "Monochromatic",
            "Analogous",
            "Complementary",
            "Split-complementary",
            "Triadic",
          ];
    for (const [index, harmony] of harmonies.entries()) {
      random.mock.mockImplementation(() => (index + 0.1) / harmonies.length);
      const palette = generatePalette(count);
      assert.equal(palette.harmony, harmony);
      assert.equal(palette.colors.length, count);
      assert.equal(new Set(palette.colors).size, count);
      assert.ok(palette.colors.every((color) => /^#[0-9A-F]{6}$/.test(color)));
    }
  }
  assert.throws(() => generatePalette(1), RangeError);
  assert.throws(() => generatePalette(9), RangeError);
});

test("/palette responds with matching swatches and hex codes", async (t) => {
  const command = CommandList.find((entry) => entry.data.name === "palette");
  assert.ok(command);
  const option = command.data.toJSON().options[0];
  assert.equal(option.min_value, 2);
  assert.equal(option.max_value, 8);

  const random = t.mock.method(Math, "random", () => 0);
  for (const [count, expected, randomValue] of [
    [null, 2, 0],
    [null, 8, 0.999],
    [2, 2, 0.999],
    [8, 8, 0],
  ]) {
    random.mock.mockImplementation(() => randomValue);
    let response;
    await command.run({
      options: { getInteger: () => count, getString: () => null },
      reply: async (value) => {
        response = value;
      },
    });

    const embed = response.embeds[0].toJSON();
    const colors = embed.description.match(/#[0-9A-F]{6}/g);
    assert.equal(colors.length, expected);
    assert.equal(embed.image.url, "attachment://palette.png");
    const image = PNG.sync.read(response.files[0].attachment);
    assert.equal(response.files[0].name, "palette.png");
    colors.forEach((color, index) => {
      const x = Math.floor(((index + 0.5) * image.width) / colors.length);
      const pixel = (Math.floor(image.height / 2) * image.width + x) * 4;
      assert.equal(
        image.data
          .subarray(pixel, pixel + 3)
          .toString("hex")
          .toUpperCase(),
        color.slice(1),
      );
    });
  }
});

test("selected harmonies are honored and expand two-color requests when necessary", async (t) => {
  const command = CommandList.find((entry) => entry.data.name === "palette");
  const harmonies = command.data
    .toJSON()
    .options.find((option) => option.name === "harmony");
  assert.deepEqual(
    harmonies.choices.map((choice) => choice.value),
    [
      "Monochromatic",
      "Analogous",
      "Complementary",
      "Split-complementary",
      "Triadic",
    ],
  );
  t.mock.method(Math, "random", () => 0);
  for (const harmony of harmonies.choices) {
    let response;
    await command.run({
      options: { getInteger: () => 2, getString: () => harmony.value },
      reply: async (value) => {
        response = value;
      },
    });
    const embed = response.embeds[0].toJSON();
    assert.equal(embed.title, `${harmony.value} palette`);
    const expected = ["Analogous", "Split-complementary", "Triadic"].includes(
      harmony.value,
    )
      ? 3
      : 2;
    assert.equal(embed.description.match(/#[0-9A-F]{6}/g).length, expected);
    if (expected === 3) assert.match(embed.description, /expanded/);
    else assert.doesNotMatch(embed.description, /expanded/);
  }
  assert.throws(() => generatePalette(3, "unknown"), RangeError);
  let french;
  await command.run({
    locale: "fr",
    options: { getInteger: () => 2, getString: () => "Triadic" },
    reply: async (value) => {
      french = value;
    },
  });
  assert.equal(french.embeds[0].toJSON().title, "Palette Triadiques");
  assert.match(french.embeds[0].toJSON().description, /nécessite 3 couleurs/);
});

test("random palette size respects the selected harmony", async (t) => {
  const command = CommandList.find((entry) => entry.data.name === "palette");
  const random = t.mock.method(Math, "random", () => 0);
  for (const [value, expected] of [
    [0, 3],
    [0.999, 8],
  ]) {
    random.mock.mockImplementation(() => value);
    let response;
    await command.run({
      options: { getInteger: () => null, getString: () => "Triadic" },
      reply: async (result) => {
        response = result;
      },
    });
    assert.equal(
      response.embeds[0].toJSON().description.match(/#[0-9A-F]{6}/g).length,
      expected,
    );
  }
});
