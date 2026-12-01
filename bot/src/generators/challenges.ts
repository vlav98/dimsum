import { challenges } from "../data/generators/writing";
import { pick } from "./random";
import type { SupportedLocale } from "../i18n";
import { frenchChallenges } from "../data/generators/fr/writing";

export function writingChallenge(
  date?: Date,
  locale: SupportedLocale = "en-US",
): string {
  const localizedChallenges = locale === "fr" ? frenchChallenges : challenges;
  if (!date) return pick(localizedChallenges);
  const day = Math.floor(date.getTime() / 86_400_000);
  if (!Number.isFinite(day)) throw new Error("A valid date is required.");
  return localizedChallenges[
    ((day % localizedChallenges.length) + localizedChallenges.length) %
      localizedChallenges.length
  ];
}
