import { Command } from "../../interfaces/Command";
import * as art from "./art";
import * as community from "./community";
import * as game from "./game";
import * as library from "./library";
import * as admin from "./admin";
import * as utility from "./utility";
import * as nsfw from "./nsfw";
import { help } from "./help";

type CommandGroup = {
  name: string;
  commands: Command[];
  subcategories?: { name: string; emoji?: string; commands: Command[] }[];
};

export function getCommandSections(group: CommandGroup) {
  if (!group.subcategories)
    return [{ name: undefined, emoji: undefined, commands: group.commands }];
  const sections = new Map<
    string,
    { name: string; emoji?: string; commands: Command[] }
  >();
  for (const command of group.commands) {
    const subcategory = group.subcategories.find((section) =>
      section.commands.includes(command),
    );
    const name = subcategory?.name ?? "Other";
    const section = sections.get(name) ?? {
      name,
      emoji: subcategory?.emoji,
      commands: [],
    };
    section.commands.push(command);
    sections.set(name, section);
  }
  return [...sections.values()];
}

// Presentation groups remain independent of Discord's command paths.
const artSubcategories = [
  {
    name: "Writing",
    emoji: "✍️",
    commands: [
      art.prompt,
      art.tag,
      art.twist,
      art.randomPrompt,
      art.fanficPrompt,
    ],
  },
  {
    name: "Visual art",
    emoji: "🎨",
    commands: [
      art.pose,
      art.palette,
      art.ocArtVibe,
      art.drawThisInPalette,
      art.emojiPalette,
    ],
  },
  {
    name: "Both",
    emoji: "🎨✍️",
    commands: [
      art.name,
      art.twoCharPrompt,
      art.RandomOCGenerator,
      art.emojiOC,
      art.emojiScene,
      art.ocInterview,
      art.blindBrief,
      art.promptListCommand,
      art.dialogue,
      art.au,
      art.faction,
      art.artifact,
      art.location,
    ],
  },
];

export const CommandGroups: CommandGroup[] = [
  {
    name: "antiArtBlock",
    commands: artSubcategories.flatMap((subcategory) => subcategory.commands),
    subcategories: artSubcategories,
  },
  {
    name: "Productivity & sharing",
    commands: [
      community.challenge,
      community.daily,
      community.groupPrompt,
      community.chainStory,
    ],
  },
  {
    name: "Server games",
    commands: [game.ocDuel, game.matchup, game.roulette],
  },
  {
    name: "Managing personal creations",
    commands: [library.adopt, library.savedPrompts],
  },
  {
    name: "Administration & utilities",
    commands: [
      admin.writingChannelCommand,
      admin.reactionRoles,
      help,
      utility.Hello,
      utility.react,
    ],
  },
  {
    name: "Adult fiction (18+)",
    commands: [nsfw.ficPrompt],
  },
];

export const CommandList: Command[] = CommandGroups.flatMap(
  (group) => group.commands,
);
