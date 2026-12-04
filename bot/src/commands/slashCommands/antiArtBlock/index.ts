import { EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../generatedCommand";
import { RandomOCGenerator } from "./ocGenerator/randomOCGenerator";
import { fanficPrompt, randomPrompt } from "./randomPrompt";
import { twoCharPrompt } from "./twoCharPrompt";
import { pose } from "./pose";
import { palette } from "./palette";
import { ocArtVibe } from "./ocArtVibe";
import { drawThisInPalette } from "./drawThisInPalette";
import { emojiOC, emojiPalette, emojiScene } from "./emojiArt";
import { blindBrief, ocInterview } from "./creativeActivities";
import {
  moods,
  nameStyles,
  tropes,
  universes,
} from "../../../config/generatorOptions";
import { keywords, twists } from "../../../data/generators/writing";
import {
  generateNames,
  generatePrompt,
  pick,
  sample,
} from "../../../generators/writing";
import { resolveLocale } from "../../../i18n";
import {
  frenchKeywords,
  frenchTwists,
} from "../../../data/generators/fr/writing";
import { translate } from "../../../i18n/messages";

export const prompt = generatedCommand(
  new SlashCommandBuilder()
    .setName("idea")
    .setDescription("Find a starting scenario with optional writing filters")
    .addStringOption((option) =>
      option
        .setName("universe")
        .setDescription("Story universe")
        .addChoices(...universes.map((value) => ({ name: value, value }))),
    )
    .addStringOption((option) =>
      option
        .setName("mood")
        .setDescription("Emotional direction")
        .addChoices(...moods.map((value) => ({ name: value, value }))),
    )
    .addStringOption((option) =>
      option
        .setName("trope")
        .setDescription("Story trope")
        .addChoices(...tropes.map((value) => ({ name: value, value }))),
    ),
  "prompt",
  (interaction) =>
    generatePrompt(
      {
        universe: interaction.options.getString("universe"),
        mood: interaction.options.getString("mood"),
        trope: interaction.options.getString("trope"),
      },
      resolveLocale(interaction.locale),
    ),
);

export const tag = generatedCommand(
  new SlashCommandBuilder()
    .setName("tag")
    .setDescription("Draw evocative keywords as writing constraints")
    .addIntegerOption((option) =>
      option
        .setName("count")
        .setDescription("How many distinct tags (1–5)")
        .setMinValue(1)
        .setMaxValue(5),
    ),
  "tag",
  (interaction) =>
    new EmbedBuilder()
      .setTitle(translate(resolveLocale(interaction.locale), "tagTitle"))
      .setDescription(
        sample(
          resolveLocale(interaction.locale) === "fr"
            ? frenchKeywords
            : keywords,
          interaction.options.getInteger("count") ?? 3,
        )
          .map((value) => `• ${value}`)
          .join("\n"),
      ),
);

export const twist = generatedCommand(
  new SlashCommandBuilder()
    .setName("twist")
    .setDescription("Inject an unexpected twist into a work in progress"),
  "twist",
  (interaction) =>
    new EmbedBuilder()
      .setTitle(translate(resolveLocale(interaction.locale), "twistTitle"))
      .setDescription(
        pick(
          resolveLocale(interaction.locale) === "fr" ? frenchTwists : twists,
        ),
      ),
);

export const name = generatedCommand(
  new SlashCommandBuilder()
    .setName("name")
    .setDescription("Generate names or nicknames for a style")
    .addStringOption((option) =>
      option
        .setName("style")
        .setDescription("Name style or vibe")
        .addChoices(...nameStyles.map((value) => ({ name: value, value }))),
    )
    .addIntegerOption((option) =>
      option
        .setName("count")
        .setDescription("Number of distinct names (1–5)")
        .setMinValue(1)
        .setMaxValue(5),
    )
    .addBooleanOption((option) =>
      option
        .setName("nickname")
        .setDescription("Generate nicknames instead of full names"),
    ),
  "name",
  (interaction) =>
    new EmbedBuilder()
      .setTitle(translate(resolveLocale(interaction.locale), "namesTitle"))
      .setDescription(
        generateNames(
          interaction.options.getString("style"),
          interaction.options.getInteger("count") ?? 3,
          interaction.options.getBoolean("nickname") ?? false,
        ).join("\n"),
      ),
);

export const antiArtBlockSubcategories = [
  {
    name: "Writing",
    emoji: "✍️",
    commands: [prompt, tag, twist, randomPrompt, fanficPrompt],
  },
  {
    name: "Visual art",
    emoji: "🎨",
    commands: [pose, palette, ocArtVibe, drawThisInPalette, emojiPalette],
  },
  {
    name: "Both",
    emoji: "🎨✍️",
    commands: [
      name,
      twoCharPrompt,
      RandomOCGenerator,
      emojiOC,
      emojiScene,
      ocInterview,
      blindBrief,
    ],
  },
];

export const antiArtBlockCommands = antiArtBlockSubcategories.flatMap(
  (subcategory) => subcategory.commands,
);
