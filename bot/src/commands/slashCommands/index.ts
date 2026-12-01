import { Command } from "../../interfaces/Command";
import { administrationAndUtilitiesCommands } from "./administrationAndUtilities";
import {
  antiArtBlockCommands,
  antiArtBlockSubcategories,
} from "./antiArtBlock";
import { personalCreationsCommands } from "./personalCreations";
import { productivityAndSharingCommands } from "./productivityAndSharing";
import { serverGamesCommands } from "./serverGames";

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

export const CommandGroups: CommandGroup[] = [
  {
    name: "antiArtBlock",
    commands: antiArtBlockCommands,
    subcategories: antiArtBlockSubcategories,
  },
  { name: "Productivity & sharing", commands: productivityAndSharingCommands },
  { name: "Server games", commands: serverGamesCommands },
  { name: "Managing personal creations", commands: personalCreationsCommands },
  {
    name: "Administration & utilities",
    commands: administrationAndUtilitiesCommands,
  },
];

export const CommandList: Command[] = CommandGroups.flatMap(
  (group) => group.commands,
);
