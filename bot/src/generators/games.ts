import { EmbedBuilder } from "discord.js";
import { matchupChoices, tropes } from "../config/generatorOptions";
import {
  rouletteLocations,
  rouletteObjects,
  rouletteConstraints,
  situations,
} from "../data/generators/games";
import { personalities, roles } from "../data/generators/character";
import { generateNames } from "./names";
import { choose, pick } from "./random";
import * as frenchGames from "../data/generators/fr/games";
import { frenchStory } from "../data/generators/fr/story";
import { translate } from "../i18n/messages";
import type { SupportedLocale } from "../i18n";

export function generateRoulette(locale: SupportedLocale = "en-US") {
  const trope = pick(tropes);
  const locations =
    locale === "fr" ? frenchGames.rouletteLocations : rouletteLocations;
  const objects =
    locale === "fr" ? frenchGames.rouletteObjects : rouletteObjects;
  const constraints =
    locale === "fr" ? frenchGames.rouletteConstraints : rouletteConstraints;
  return new EmbedBuilder()
    .setTitle(translate(locale, "rouletteTitle"))
    .addFields(
      {
        name: translate(locale, "storyTrope"),
        value: locale === "fr" ? frenchStory.tropeLabels[trope] : trope,
      },
      {
        name: translate(locale, "rouletteLocation"),
        value: pick(locations),
      },
      {
        name: translate(locale, "rouletteObject"),
        value: pick(objects),
      },
      {
        name: translate(locale, "rouletteConstraint"),
        value: pick(constraints),
      },
    );
}

export function generateMatchup(
  first?: string | null,
  second?: string | null,
  situation?: string | null,
  locale: SupportedLocale = "en-US",
) {
  const names = generateNames("fantasy", 2);
  const scenario = choose(
    matchupChoices.map((choice) => choice.value),
    situation,
  );

  return new EmbedBuilder()
    .setTitle(translate(locale, "matchupTitle"))
    .addFields(
      {
        name: translate(locale, "matchupFirst"),
        value:
          first ||
          `${names[0]}: ${pick(locale === "fr" ? frenchGames.personalities : personalities)}; ${pick(locale === "fr" ? frenchGames.roles : roles)}.`,
      },
      {
        name: translate(locale, "matchupSecond"),
        value:
          second ||
          `${names[1]}: ${pick(locale === "fr" ? frenchGames.personalities : personalities)}; ${pick(locale === "fr" ? frenchGames.roles : roles)}.`,
      },
      {
        name: translate(locale, "matchupSituation"),
        value: (locale === "fr" ? frenchGames.situations : situations)[
          scenario
        ],
      },
    )
    .setFooter({
      text: translate(locale, "matchupFooter"),
    });
}
