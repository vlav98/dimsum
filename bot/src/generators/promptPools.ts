import { getPromptPool, type PromptPoolKind } from "../storage/promptPools";
import { sample } from "./random";
import { generatePrompt, type StoryFilters } from "./story";
import type { SupportedLocale } from "../i18n";

export async function choosePoolValues(
  guildId: string | null | undefined,
  kind: PromptPoolKind,
  builtIn: readonly string[],
  count: number,
): Promise<string[]> {
  if (!guildId) return sample(builtIn, count);
  const { mode, entries } = await getPromptPool(guildId, kind);
  const custom = [...new Set(entries)];
  const builtIns = [...new Set(builtIn)].filter(
    (value) => !custom.includes(value),
  );
  if (mode === "builtin_custom") {
    const all = [...builtIns, ...custom];
    return sample(all, Math.min(count, all.length));
  }

  const chosen = custom.length
    ? sample(custom, Math.min(count, custom.length))
    : [];
  const remaining = Math.min(count - chosen.length, builtIns.length);
  return remaining ? [...chosen, ...sample(builtIns, remaining)] : chosen;
}

export async function generateGuildPrompt(
  guildId: string | null | undefined,
  filters: StoryFilters = {},
  locale: SupportedLocale = "en-US",
) {
  const embed = generatePrompt(filters, locale);
  if (!guildId || filters.universe || filters.mood || filters.trope)
    return embed;
  const builtIn = embed.data.description;
  if (!builtIn) throw new Error("Generated story idea has no description.");
  const [chosen] = await choosePoolValues(guildId, "idea", [builtIn], 1);
  if (chosen !== builtIn) {
    embed.setDescription(chosen);
    embed.setFields([]);
  }
  return embed;
}
