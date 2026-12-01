export type SupportedLocale = "en-US" | "fr";

export function resolveLocale(locale?: string | null): SupportedLocale {
  return locale?.toLowerCase() === "fr" ? "fr" : "en-US";
}
