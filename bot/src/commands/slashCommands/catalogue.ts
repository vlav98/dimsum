import { CommandList } from "./index";
import type { Command } from "../../interfaces/Command";
import { commandDescriptionsFrench } from "../../i18n/locales/fr-commands";
import { help } from "./help";
import { Hello, react } from "./utility";
import { reactionRoles, writingChannelCommand } from "./admin";
import {
  prompt,
  tag,
  twist,
  name,
  RandomOCGenerator,
  randomPrompt,
  fanficPrompt,
  twoCharPrompt,
  pose,
  palette,
  ocArtVibe,
  drawThisInPalette,
  emojiOC,
  emojiPalette,
  emojiScene,
  blindBrief,
  ocInterview,
  artifact,
  faction,
  location,
  promptListCommand,
  dialogue,
  au,
} from "./art";
import { chainStory, challenge, daily, groupPrompt } from "./community";
import { ocDuel, matchup, roulette } from "./game";
import { adopt, savedPrompts } from "./library";
import { ficPrompt } from "./nsfw";

type Path = readonly [root: string, group: string, subcommand: string];

const definitions: { id: string; path: Path; command: Command }[] = [
  {
    id: "nsfw-fic-prompt",
    path: ["nsfw", "fic", "prompt"],
    command: ficPrompt,
  },
  {
    id: "art-resources-au",
    path: ["art", "resources", "au"],
    command: au,
  },
  {
    id: "art-resources-dialogue",
    path: ["art", "resources", "dialogue"],
    command: dialogue,
  },
  {
    id: "art-resources-promptlists",
    path: ["art", "resources", "promptlists"],
    command: promptListCommand,
  },
  {
    id: "art-lore-faction",
    path: ["art", "lore", "faction"],
    command: faction,
  },
  {
    id: "art-lore-artifact",
    path: ["art", "lore", "artifact"],
    command: artifact,
  },
  {
    id: "art-lore-location",
    path: ["art", "lore", "location"],
    command: location,
  },
  {
    id: "art-character-interview",
    path: ["art", "character", "interview"],
    command: ocInterview,
  },
  {
    id: "art-write-blindbrief",
    path: ["art", "write", "blindbrief"],
    command: blindBrief,
  },
  {
    id: "community-write-chainstory",
    path: ["community", "write", "chainstory"],
    command: chainStory,
  },
  { id: "art-write-prompt", path: ["art", "write", "idea"], command: prompt },
  { id: "art-write-tag", path: ["art", "write", "tag"], command: tag },
  { id: "art-write-twist", path: ["art", "write", "twist"], command: twist },
  {
    id: "art-write-randomprompt",
    path: ["art", "write", "randomprompt"],
    command: randomPrompt,
  },
  {
    id: "art-write-fanficprompt",
    path: ["art", "write", "fanficprompt"],
    command: fanficPrompt,
  },
  {
    id: "art-both-otpprompt",
    path: ["art", "write", "otpprompt"],
    command: twoCharPrompt,
  },
  { id: "art-draw-pose", path: ["art", "draw", "pose"], command: pose },
  {
    id: "art-draw-palette",
    path: ["art", "draw", "palette"],
    command: palette,
  },
  {
    id: "art-draw-oc-vibe",
    path: ["art", "draw", "ocvibe"],
    command: ocArtVibe,
  },
  {
    id: "art-draw-palette-challenge",
    path: ["art", "draw", "palettechallenge"],
    command: drawThisInPalette,
  },
  {
    id: "art-draw-emoji-palette",
    path: ["art", "draw", "emojipalette"],
    command: emojiPalette,
  },
  {
    id: "art-both-ocgen",
    path: ["art", "write", "oc"],
    command: RandomOCGenerator,
  },
  { id: "art-both-name", path: ["art", "character", "name"], command: name },
  {
    id: "art-both-emoji-oc",
    path: ["art", "character", "emoji"],
    command: emojiOC,
  },
  {
    id: "art-both-emoji-scene",
    path: ["art", "draw", "emojiscene"],
    command: emojiScene,
  },
  {
    id: "community-write-challenge",
    path: ["community", "write", "challenge"],
    command: challenge,
  },
  {
    id: "community-write-daily",
    path: ["community", "write", "daily"],
    command: daily,
  },
  {
    id: "community-write-group-prompt",
    path: ["community", "write", "groupprompt"],
    command: groupPrompt,
  },
  { id: "game-oc-duel", path: ["game", "oc", "duel"], command: ocDuel },
  { id: "game-oc-matchup", path: ["game", "oc", "matchup"], command: matchup },
  {
    id: "game-write-roulette",
    path: ["game", "writing", "roulette"],
    command: roulette,
  },
  { id: "library-oc-adopt", path: ["library", "oc", "adopt"], command: adopt },
  {
    id: "library-prompt-saved",
    path: ["library", "prompt", "saved"],
    command: savedPrompts,
  },
  {
    id: "admin-config-writing-channel",
    path: ["admin", "config", "writingchannel"],
    command: writingChannelCommand,
  },
  {
    id: "admin-config-reactionroles",
    path: ["admin", "reactionroles", "create"],
    command: reactionRoles,
  },
  {
    id: "utility-fun-hello",
    path: ["utility", "fun", "hello"],
    command: Hello,
  },
  {
    id: "utility-fun-react",
    path: ["utility", "fun", "react"],
    command: react,
  },
];

export interface CatalogueEntry {
  id: string;
  path: Path;
  french: string;
  command: Command;
}

const byCommand = new Map(definitions.map((entry) => [entry.command, entry]));
if (
  byCommand.size !== definitions.length ||
  !CommandList.includes(help) ||
  definitions.length !== CommandList.length - 1 ||
  new Set(definitions.map((entry) => entry.id)).size !== definitions.length
)
  throw new Error("Command catalogue does not match the command list.");

export const catalogue: CatalogueEntry[] = CommandList.filter(
  (command) => command !== help,
).map((command) => {
  const definition = byCommand.get(command);
  if (!definition)
    throw new Error(`Missing command path for ${command.data.name}`);
  const { id, path } = definition;
  if (command.data.name !== path[2])
    throw new Error(`Command name does not match path for ${id}`);
  const french = commandDescriptionsFrench[id];
  if (!french) throw new Error(`Missing French command description for ${id}`);
  return { id, path, french, command };
});

const previousPaths: Record<string, string> = {
  "art/write/promptlists": "art-resources-promptlists",
  "art/write/prompt": "art-write-prompt",
  "art/write/random-prompt": "art-write-randomprompt",
  "art/write/fanfic-prompt": "art-write-fanficprompt",
  "art/write/otp-prompt": "art-both-otpprompt",
  "art/draw/oc-vibe": "art-draw-oc-vibe",
  "art/draw/palette-challenge": "art-draw-palette-challenge",
  "art/draw/emoji-palette": "art-draw-emoji-palette",
  "art/draw/emoji-scene": "art-both-emoji-scene",
  "art/scene/emoji": "art-both-emoji-scene",
  "art/character/generate": "art-both-ocgen",
  "community/write/group-prompt": "community-write-group-prompt",
  "admin/config/writing-channel": "admin-config-writing-channel",
  "admin/reaction-roles/create": "admin-config-reactionroles",
};

export function findCommand(
  root: string,
  group?: string | null,
  subcommand?: string | null,
) {
  const previousId = previousPaths[[root, group, subcommand].join("/")];
  return catalogue.find(
    (entry) =>
      entry.id === previousId ||
      entry.id === root ||
      (entry.path[0] === root &&
        entry.path[1] === group &&
        entry.path[2] === subcommand),
  );
}
