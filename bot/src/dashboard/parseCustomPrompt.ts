import { promptPoolKinds, type CustomPrompt } from "../storage/promptPools";

export function parseCustomPrompt(
  value: unknown,
): Omit<CustomPrompt, "id"> | null {
  if (!value || typeof value !== "object") return null;
  const entry = value as Record<string, unknown>;
  const kind = promptPoolKinds.find((candidate) => candidate === entry.kind);
  if (
    !kind ||
    typeof entry.content !== "string" ||
    typeof entry.enabled !== "boolean"
  )
    return null;
  const content = entry.content.trim();
  const short = kind === "tag" || kind === "personality";
  const hasControl = [...content].some((character) => {
    const code = character.charCodeAt(0);
    return (
      (code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 127
    );
  });
  if (
    !content ||
    content.length > (short ? 100 : 1000) ||
    hasControl ||
    (short && /[\r\n]/u.test(content))
  )
    return null;
  return { kind, content, enabled: entry.enabled };
}
