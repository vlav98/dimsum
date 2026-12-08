import {
  randomizeEyeColor,
  randomizeGender,
  randomizeHairColor,
  randomizeHairLength,
  randomizeHeterochromia,
  randomizeSexuality,
  randomizeSpecies,
} from "./index";
import { Heterochromia } from "../../types/character/eyeColors";
import { lifeStatuses } from "../../config/generatorOptions";
import { generateNames } from "../names";
import { pick } from "../random";
import type { CharacterOptions } from "./types";
import { randomizeNumberOfHairColours } from "./randomHairColor";

const hexColor = (value: number): string =>
  `#${value.toString(16).padStart(6, "0").toUpperCase()}`;

function randomHexColor(): number {
  return Math.floor(Math.random() * 0x1000000);
}

export function characterTraits(
  style: string | undefined,
  options: CharacterOptions,
  visibility: { name: boolean; lifeStatus: boolean },
) {
  const name = visibility.name ? (options.name ?? generateNames(style)[0]) : "";
  const gender = options.gender ?? randomizeGender();
  const species =
    options.species ?? (style === "modern" ? "Human" : randomizeSpecies());
  const sexuality = options.sexuality ?? randomizeSexuality();
  const hairColor =
    options.hairColor ??
    (options.randomHex
      ? Array.from({ length: randomizeNumberOfHairColours() }, () =>
          hexColor(randomHexColor()),
        ).join(", ")
      : randomizeHairColor().join(", "));
  const hairLength = options.hairLength ?? randomizeHairLength();
  const lifeStatus = visibility.lifeStatus
    ? (options.lifeStatus ?? pick(lifeStatuses))
    : "";
  let heterochromia: Heterochromia | "Custom";
  let eyeColor: string;
  if (options.eyeColor) {
    eyeColor = options.eyeColor;
    heterochromia =
      options.heterochromia === null || options.heterochromia === undefined
        ? "Custom"
        : options.heterochromia
          ? Heterochromia.YES
          : Heterochromia.NO;
  } else {
    const eyeType =
      options.heterochromia === null || options.heterochromia === undefined
        ? randomizeHeterochromia()
        : options.heterochromia
          ? Heterochromia.YES
          : Heterochromia.NO;
    heterochromia = eyeType;
    if (options.randomHex) {
      const first = randomHexColor();
      if (eyeType === Heterochromia.YES) {
        let second = Math.floor(Math.random() * 0xffffff);
        if (second >= first) second++;
        eyeColor = `${hexColor(first)} & ${hexColor(second)}`;
      } else {
        eyeColor = hexColor(first);
      }
    } else {
      const colors = randomizeEyeColor(eyeType);
      eyeColor = Array.isArray(colors) ? colors.join(" & ") : colors;
    }
  }

  return {
    name,
    gender,
    species,
    sexuality,
    hairColor,
    hairLength,
    eyeColor,
    heterochromia,
    lifeStatus,
  };
}
