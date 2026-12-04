import { EmbedBuilder } from "discord.js";
import * as english from "../data/generators/worldbuilding";
import * as french from "../data/generators/fr/worldbuilding";
import type { SupportedLocale } from "../i18n";
import { translate } from "../i18n/messages";
import { pick } from "./random";

export function generateFaction(locale: SupportedLocale = "en-US") {
  const data = locale === "fr" ? french : english;
  return new EmbedBuilder()
    .setTitle(translate(locale, "loreFactionTitle"))
    .setDescription(pick(data.factionGroups))
    .addFields(
      {
        name: translate(locale, "lorePurpose"),
        value: pick(data.factionPurposes),
      },
      {
        name: translate(locale, "loreSymbol"),
        value: pick(data.factionSymbols),
      },
      {
        name: translate(locale, "loreTension"),
        value: pick(data.factionTensions),
      },
    );
}

export function generateArtifact(locale: SupportedLocale = "en-US") {
  const data = locale === "fr" ? french : english;
  return new EmbedBuilder()
    .setTitle(translate(locale, "loreArtifactTitle"))
    .setDescription(pick(data.artifactObjects))
    .addFields(
      {
        name: translate(locale, "loreMaterial"),
        value: pick(data.artifactMaterials),
      },
      {
        name: translate(locale, "loreEffect"),
        value: pick(data.artifactEffects),
      },
      {
        name: translate(locale, "loreWantedBy"),
        value: pick(data.artifactSeekers),
      },
    );
}

export function generateLocation(locale: SupportedLocale = "en-US") {
  const data = locale === "fr" ? french : english;
  return new EmbedBuilder()
    .setTitle(translate(locale, "loreLocationTitle"))
    .addFields(
      {
        name: translate(locale, "lorePlaceType"),
        value: pick(data.locationTypes),
      },
      {
        name: translate(locale, "loreAtmosphere"),
        value: pick(data.locationAtmospheres),
      },
      {
        name: translate(locale, "loreDetail"),
        value: pick(data.locationDetails),
      },
    );
}
