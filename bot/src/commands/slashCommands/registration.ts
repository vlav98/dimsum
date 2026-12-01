import { Command } from "../../interfaces/Command";
import { antiArtBlockSubcategories } from "./antiArtBlock";
import { CommandList } from "./index";

export function commandRegistrationData(
  command: Command,
  subcategory?: string,
) {
  const definition = command.data.toJSON();
  if (!subcategory) return definition;

  const prefix = `${subcategory} · `;
  const available = 100 - prefix.length;
  const description =
    definition.description.length <= available
      ? definition.description
      : `${definition.description
          .slice(0, available - 1)
          .replace(/[\uD800-\uDBFF]$/, "")
          .trimEnd()}…`;
  return { ...definition, description: prefix + description };
}

export function getRegistrationCommandData() {
  const subcategories = new Map(
    antiArtBlockSubcategories.flatMap(({ name, emoji, commands }) =>
      commands.map((command) => [command, `${emoji} ${name}`] as const),
    ),
  );
  return CommandList.map((command) =>
    commandRegistrationData(command, subcategories.get(command)),
  );
}
