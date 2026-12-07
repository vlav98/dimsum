import { EmbedBuilder } from "discord.js";
import {
  dialoguePrompts,
  type DialogueRating,
  type DialogueTheme,
} from "../data/generators/dialogue";
import { pick } from "./random";

export function generateDialogue(
  theme?: DialogueTheme,
  rating: DialogueRating = "sfw",
) {
  const candidates = dialoguePrompts.filter(
    (prompt) => prompt.rating === rating && (!theme || prompt.theme === theme),
  );
  if (!candidates.length) return undefined;
  const prompt = pick(candidates);
  return new EmbedBuilder()
    .setTitle("Dialogue prompt")
    .setDescription(prompt.text)
    .addFields(
      { name: "Theme", value: prompt.theme, inline: true },
      {
        name: "Rating",
        value: prompt.rating === "sfw" ? "SFW" : "Mature (non-explicit)",
        inline: true,
      },
      { name: "Content warnings", value: prompt.warnings.join(", ") || "None" },
    )
    .setFooter({
      text: "Original DimSum prompt | Write or draw the scene. English only.",
    });
}
