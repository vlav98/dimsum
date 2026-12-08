import { EmbedBuilder } from "discord.js";
import { universes, moods, tropes } from "../config/generatorOptions";
import {
  worlds,
  moodDirections,
  tropeDirections,
} from "../data/generators/story";
import { choose, pick } from "./random";
import type { SupportedLocale } from "../i18n";
import { frenchStory } from "../data/generators/fr/story";
import { translate } from "../i18n/messages";

export type StoryFilters = {
  universe?: string | null;
  mood?: string | null;
  trope?: string | null;
};

export function generatePrompt(
  filters: StoryFilters = {},
  locale: SupportedLocale = "en-US",
) {
  const universe = choose(universes, filters.universe);
  const mood = choose(moods, filters.mood);
  const trope = choose(tropes, filters.trope);
  const setting = pick(
    locale === "fr" ? frenchStory.worlds[universe] : worlds[universe],
  );
  const tropeText =
    locale === "fr" ? frenchStory.tropes[trope] : tropeDirections[trope];
  const moodText =
    locale === "fr" ? frenchStory.moods[mood] : moodDirections[mood];
  return new EmbedBuilder()
    .setTitle(translate(locale, "storyTitle"))
    .setDescription(
      translate(locale, "storyDescription", {
        setting,
        trope: `${tropeText[0].toLowerCase()}${tropeText.slice(1)}`,
        mood: moodText,
      }),
    )
    .addFields(
      {
        name: translate(locale, "storyUniverse"),
        value:
          locale === "fr" ? frenchStory.universeLabels[universe] : universe,
        inline: true,
      },
      {
        name: translate(locale, "storyMood"),
        value: locale === "fr" ? frenchStory.moodLabels[mood] : mood,
        inline: true,
      },
      {
        name: translate(locale, "storyTrope"),
        value: locale === "fr" ? frenchStory.tropeLabels[trope] : trope,
        inline: true,
      },
    );
}
