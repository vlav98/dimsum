import { EmbedBuilder, escapeMarkdown } from "discord.js";
import * as english from "../data/generators/creativeActivities";
import * as french from "../data/generators/fr/creativeActivities";
import type { SupportedLocale } from "../i18n";
import { translate } from "../i18n/messages";
import { pick, sample } from "./random";
import { generatePrompt } from "./story";

export function generateInterview(
  locale: SupportedLocale,
  name?: string | null,
  count = pick([3, 4]),
) {
  if (count !== 3 && count !== 4)
    throw new Error("Interviews require three or four questions.");
  const questions = sample(
    (locale === "fr" ? french : english).interviewQuestions,
    count,
  );
  return new EmbedBuilder()
    .setTitle(translate(locale, "interviewTitle"))
    .setDescription(
      `${translate(locale, "interviewInstructions", {
        name: name ? escapeMarkdown(name) : translate(locale, "interviewAnyOC"),
      })}\n\n${questions.map((question, index) => `${index + 1}. ${question}`).join("\n")}`,
    );
}

export function generateBlindBrief(
  locale: SupportedLocale,
  prompt?: EmbedBuilder,
) {
  return (prompt ?? generatePrompt({}, locale))
    .setTitle(translate(locale, "blindBriefTitle"))
    .setFooter({ text: translate(locale, "blindBriefPublicFooter") });
}

export function generateBlindConstraint(
  locale: SupportedLocale,
  index: number,
) {
  const constraints = (locale === "fr" ? french : english).blindConstraints;
  const constraint = constraints[index];
  if (!Number.isInteger(index) || !constraint)
    throw new Error("Unknown blind-brief constraint.");
  return new EmbedBuilder()
    .setTitle(translate(locale, "blindBriefSecretTitle"))
    .setDescription(constraint)
    .setFooter({ text: translate(locale, "blindBriefSecretFooter") });
}
