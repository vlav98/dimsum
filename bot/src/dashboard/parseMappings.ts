import type { ReactionRoleMapping } from "../storage";

export function parseMappings(value: unknown): ReactionRoleMapping[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 10) {
    return null;
  }
  const mappings: ReactionRoleMapping[] = [];
  for (const entry of value) {
    if (
      !entry ||
      typeof entry !== "object" ||
      !("emoji" in entry) ||
      !("roleId" in entry) ||
      typeof entry.emoji !== "string" ||
      typeof entry.roleId !== "string"
    ) {
      return null;
    }
    mappings.push({ emoji: entry.emoji, roleId: entry.roleId });
  }
  return mappings;
}
