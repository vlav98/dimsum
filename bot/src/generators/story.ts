import { EmbedBuilder } from "discord.js";
import { universes, moods, tropes } from "../config/generatorOptions";
import {
  worlds,
  moodDirections,
  tropeDirections,
} from "../data/generators/story";
import { choose, pick } from "./random";
import type { SupportedLocale } from "../i18n";
import { frenchStory } from "../i18n/scheduled";

export function generatePrompt(
  filters: {
    universe?: string | null;
    mood?: string | null;
    trope?: string | null;
  } = {},
  locale: SupportedLocale = "en-US",
) {
  const universe = choose(universes, filters.universe);
  const mood = choose(moods, filters.mood);
  const trope = choose(tropes, filters.trope);
  const setting = pick(
    locale === "fr" ? frenchStory.worlds[universe] : worlds[universe],
  );
  if (locale === "fr") {
    return new EmbedBuilder()
      .setTitle("Votre histoire commence ici")
      .setDescription(
        `Dans ${setting}, ${frenchStory.tropes[trope][0].toLowerCase()}${frenchStory.tropes[trope].slice(1)}\n\n${frenchStory.moods[mood]}`,
      )
      .addFields(
        {
          name: "Univers",
          value: frenchStory.universeLabels[universe],
          inline: true,
        },
        { name: "Ambiance", value: frenchStory.moodLabels[mood], inline: true },
        { name: "Thème", value: frenchStory.tropeLabels[trope], inline: true },
      );
  }
  return new EmbedBuilder()
    .setTitle("Your story starts here")
    .setDescription(
      `In ${setting}, ${tropeDirections[trope][0].toLowerCase()}${tropeDirections[trope].slice(1)}\n\n${moodDirections[mood]}`,
    )
    .addFields(
      { name: "Universe", value: universe, inline: true },
      { name: "Mood", value: mood, inline: true },
      { name: "Trope", value: trope, inline: true },
    );
}
