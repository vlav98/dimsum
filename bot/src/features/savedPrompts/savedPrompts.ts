import { ButtonInteraction, MessageFlags } from "discord.js";
import {
  getSavedPromptForUser,
  savePrompt,
  SavedPromptKind,
} from "../../storage";
import { resolveLocale } from "../../i18n";
import { translate } from "../../i18n/messages";
import { choiceFrench } from "../../i18n/locales/fr-commands";
import type { SupportedLocale } from "../../i18n";

export const promptKindLabels: Record<SavedPromptKind, string> = {
  random: "Random prompt",
  fanfic: "Fanfic prompt",
  otp: "OTP prompt",
  oc: "OC generator",
  other: "Other",
  prompt: "Story prompt",
  tag: "Tags",
  twist: "Plot twist",
  name: "Names",
  challenge: "Writing challenge",
  group: "Group prompt",
  roulette: "Writing roulette",
  matchup: "OC matchup",
};

export function promptKindLabel(
  kind: SavedPromptKind,
  locale: SupportedLocale,
): string {
  const label = promptKindLabels[kind];
  if (locale !== "fr") return label;
  const french = choiceFrench[label];
  if (!french) throw new Error(`Missing French prompt kind: ${kind}`);
  return french;
}

export function promptText(embed: {
  title?: string | null;
  description?: string | null;
  fields?: readonly { name: string; value: string }[];
}): string {
  return [
    embed.title,
    embed.description,
    ...(embed.fields ?? []).map(({ name, value }) => `${name}: ${value}`),
  ]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 6000);
}

export async function saveGeneratedPrompt(
  interaction: ButtonInteraction,
  kind: SavedPromptKind,
): Promise<void> {
  const locale = resolveLocale(interaction.locale);
  const embed = interaction.message.embeds[0];
  if (!embed) {
    await interaction.reply({
      content: translate(locale, "noPrompt"),
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const content = promptText(embed);
  if (!content) {
    await interaction.reply({
      content: translate(locale, "noPrompt"),
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  try {
    const saved = await savePrompt({
      id: `${interaction.user.id}:${interaction.message.id}`,
      sourceMessageId: interaction.message.id,
      userId: interaction.user.id,
      username: interaction.user.username,
      displayName: interaction.user.globalName ?? interaction.user.username,
      guildId: interaction.guildId,
      guildName: interaction.guild?.name ?? null,
      kind,
      content,
      createdAt: new Date().toISOString(),
    });

    const visibility = translate(
      locale,
      interaction.guildId ? "visibilityGuild" : "visibilityPrivate",
    );
    await interaction.editReply(
      saved
        ? translate(locale, "promptSaved", { visibility })
        : translate(locale, "promptAlreadySaved"),
    );
  } catch (error) {
    console.error("Could not save generated prompt:", error);
    await interaction.editReply(translate(locale, "saveFailed"));
  }
}

export async function showSavedPrompt(
  interaction: ButtonInteraction,
  promptId: string,
): Promise<void> {
  const locale = resolveLocale(interaction.locale);
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  try {
    const prompt = await getSavedPromptForUser(interaction.user.id, promptId);
    if (!prompt) {
      await interaction.editReply(translate(locale, "promptMissing"));
      return;
    }

    const firstChunkLength = 1800;
    const firstChunk = prompt.content.slice(0, firstChunkLength);
    const title = `${promptKindLabel(prompt.kind, locale)} · ${new Date(
      prompt.createdAt,
    ).toLocaleDateString(locale)}`;
    await interaction.editReply(`${title}\n\n${firstChunk}`);

    const remaining = prompt.content.slice(firstChunk.length);
    for (const chunk of splitText(remaining, 1900)) {
      await interaction.followUp({
        content: chunk,
        flags: MessageFlags.Ephemeral,
      });
    }
  } catch (error) {
    console.error("Could not display saved prompt:", error);
    await interaction.editReply(translate(locale, "displayFailed"));
  }
}

function splitText(text: string, limit: number): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + limit, text.length);
    const lastCodeUnit = text.charCodeAt(end - 1);
    if (end < text.length && lastCodeUnit >= 0xd800 && lastCodeUnit <= 0xdbff) {
      end -= 1;
    }
    chunks.push(text.slice(start, end));
    start = end;
  }
  return chunks;
}
