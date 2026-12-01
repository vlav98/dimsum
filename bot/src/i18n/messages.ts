import type { SupportedLocale } from "./index";
import { enUS } from "./locales/en-US";
import { fr } from "./locales/fr";

export function translate(
  locale: SupportedLocale,
  key: keyof typeof enUS,
  values: Record<string, string> = {},
): string {
  const template = (locale === "fr" ? fr : enUS)[key];
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    if (!(name in values))
      throw new Error(`Missing translation variable: ${name}`);
    return values[name];
  });
}
