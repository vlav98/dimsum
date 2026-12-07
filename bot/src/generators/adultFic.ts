import { EmbedBuilder, escapeMarkdown } from "discord.js";
import {
  adultFicPrompts,
  type AdultFicTheme,
} from "../data/generators/adultFic";
import { pick } from "./random";

export function generateAdultFic(
  theme?: AdultFicTheme,
  first?: string | null,
  second?: string | null,
) {
  const prompt = pick(
    adultFicPrompts.filter((entry) => !theme || entry.theme === theme),
  );
  const names = {
    A: escapeMarkdown(first?.trim().replace(/\s+/g, " ") || "Character A"),
    B: escapeMarkdown(second?.trim().replace(/\s+/g, " ") || "Character B"),
  };
  const text = prompt.text.replace(
    /\{(A|B)\}/g,
    (_, key: "A" | "B") => `**${names[key]}**`,
  );
  return new EmbedBuilder()
    .setTitle("Adult fic prompt")
    .setDescription(text)
    .addFields(
      { name: "Theme", value: prompt.theme },
      {
        name: "18+ only",
        value: "All characters are consenting adults. Non-explicit prompt.",
      },
    );
}
