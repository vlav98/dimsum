import { EmbedBuilder } from "discord.js";
import { alternateUniverses } from "../data/generators/alternateUniverses";
import {
  apocalypsePrompts,
  type ApocalypseCategory,
} from "../data/generators/apocalypse";
import {
  mermaidPrompts,
  type MermaidCategory,
} from "../data/generators/mermaids";
import { pick } from "./random";

export function generateAlternateUniverse(includeMature = false) {
  const pool = alternateUniverses.filter(
    (universe) => !universe.mature || includeMature,
  );
  return new EmbedBuilder()
    .setTitle("Alternate universe idea")
    .setDescription(pick(pool).name);
}

export function generateApocalypsePrompt(category?: ApocalypseCategory) {
  const categories = category
    ? [apocalypsePrompts[category]]
    : Object.values(apocalypsePrompts);
  return generateThemedPrompt("Apocalypse AU prompt", categories);
}

export function generateMermaidPrompt(
  category?: MermaidCategory,
  includeMature = false,
) {
  if (category && mermaidPrompts[category].mature && !includeMature)
    throw new Error(
      "Mermaid horror prompts require an age-restricted channel.",
    );
  const categories = (
    category ? [mermaidPrompts[category]] : Object.values(mermaidPrompts)
  ).filter((entry) => !entry.mature || includeMature);
  return generateThemedPrompt("Mermaid AU prompt", categories);
}

function generateThemedPrompt(
  title: string,
  categories: readonly {
    name: string;
    prompts: readonly string[];
    mature?: boolean;
  }[],
) {
  const prompt = pick(
    categories.flatMap(({ name, prompts, mature }) =>
      prompts.map((text) => ({ text, category: name, mature })),
    ),
  );
  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(prompt.text)
    .addFields({ name: "Category", value: prompt.category });
  if (prompt.mature)
    embed.addFields({
      name: "Content warning",
      value: "Horror / threatening sirens (mature, non-explicit)",
    });
  return embed;
}
