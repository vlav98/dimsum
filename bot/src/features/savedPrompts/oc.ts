import type { SupportedLocale } from "../../i18n";
import { translate } from "../../i18n/messages";

export function savedOCName(content: string, locale: SupportedLocale): string {
  const name = content.match(/(?:^|\n)(?:Name|Nom):\s*([^\n]+)/)?.[1]?.trim();
  return name || translate(locale, "unnamedOC");
}

export function summarizeSavedOC(
  content: string,
  locale: SupportedLocale,
): string {
  const traits = content
    .split("\n")
    .map((line) => line.trim())
    .filter((line) =>
      /^(?:Personality|Flaw|Phobia|Aesthetic|Power \/ role|Secret|Gender|Species|Sexuality|Hair|Eyes|Life status|Personnalité|Défaut|Phobie|Esthétique|Pouvoir \/ rôle|Secret|Genre|Espèce|Sexualité|Cheveux|Yeux|État de vie):/.test(
        line,
      ),
    )
    .slice(0, 3);
  return [savedOCName(content, locale), ...traits].join(" — ").slice(0, 300);
}
