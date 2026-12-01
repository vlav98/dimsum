import { CommandList } from "./index";
import type { Command } from "../../interfaces/Command";
import { commandDescriptionsFrench } from "../../i18n/locales/fr-commands";

type Path = readonly [root: string, group: string, subcommand: string];

const paths: Record<string, Path> = {
  "art-write-prompt": ["art", "write", "prompt"],
  "art-write-tag": ["art", "write", "tag"],
  "art-write-twist": ["art", "write", "twist"],
  "art-write-randomprompt": ["art", "write", "random-prompt"],
  "art-write-fanficprompt": ["art", "write", "fanfic-prompt"],
  "art-both-otpprompt": ["art", "write", "otp-prompt"],
  "art-draw-pose": ["art", "draw", "pose"],
  "art-draw-palette": ["art", "draw", "palette"],
  "art-draw-oc-vibe": ["art", "draw", "oc-vibe"],
  "art-draw-palette-challenge": ["art", "draw", "palette-challenge"],
  "art-draw-emoji-palette": ["art", "draw", "emoji-palette"],
  "art-both-ocgen": ["art", "character", "generate"],
  "art-both-name": ["art", "character", "name"],
  "art-both-emoji-oc": ["art", "character", "emoji"],
  "art-both-emoji-scene": ["art", "scene", "emoji"],
  "community-write-challenge": ["community", "write", "challenge"],
  "community-write-daily": ["community", "write", "daily"],
  "community-write-group-prompt": ["community", "write", "group-prompt"],
  "game-oc-duel": ["game", "oc", "duel"],
  "game-oc-matchup": ["game", "oc", "matchup"],
  "game-write-roulette": ["game", "writing", "roulette"],
  "library-oc-adopt": ["library", "oc", "adopt"],
  "library-prompt-saved": ["library", "prompt", "saved"],
  "admin-config-writing-channel": ["admin", "config", "writing-channel"],
  "admin-config-reactionroles": ["admin", "reaction-roles", "create"],
  "utility-fun-hello": ["utility", "fun", "hello"],
  "utility-fun-react": ["utility", "fun", "react"],
};

export interface CatalogueEntry {
  id: string;
  path: Path;
  french: string;
  command: Command;
}

export const catalogue: CatalogueEntry[] = CommandList.filter(
  (command) => command.data.name !== "help",
).map((command) => {
  const id = command.data.name;
  const path = paths[id];
  if (!path) throw new Error(`Missing command path for ${id}`);
  const french = commandDescriptionsFrench[id];
  if (!french) throw new Error(`Missing French command description for ${id}`);
  return { id, path, french, command };
});

export function findCommand(
  root: string,
  group?: string | null,
  subcommand?: string | null,
) {
  return catalogue.find(
    (entry) =>
      entry.id === root ||
      (entry.path[0] === root &&
        entry.path[1] === group &&
        entry.path[2] === subcommand),
  );
}
