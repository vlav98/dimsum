import { CommandList } from "./index";
import {
  ApplicationCommandOptionType,
  InteractionContextType,
  PermissionFlagsBits,
  type APIApplicationCommandBasicOption,
  type APIApplicationCommandOption,
  type APIApplicationCommandSubcommandGroupOption,
  type APIApplicationCommandSubcommandOption,
  type RESTPostAPIChatInputApplicationCommandsJSONBody,
} from "discord.js";
import { catalogue } from "./catalogue";
import {
  choiceFrench,
  groupFrench,
  helpFrench,
  numberedOptionsFrench,
  optionDescriptionsFrench,
  optionFrench,
  rootFrench,
  subcommandFrench,
} from "../../i18n/locales/fr-commands";
import {
  groupDescriptions,
  rootDescriptions,
} from "../../i18n/locales/en-US-commands";

export function getRegistrationCommandData() {
  const roots = new Map<
    string,
    RESTPostAPIChatInputApplicationCommandsJSONBody
  >();
  const groups = new Map<string, APIApplicationCommandSubcommandGroupOption>();
  for (const entry of catalogue) {
    const [rootName, groupName, subcommandName] = entry.path;
    let root = roots.get(rootName);
    if (!root) {
      root = {
        name: rootName,
        description: rootDescriptions[rootName],
        name_localizations: { fr: rootFrench[rootName][0] },
        description_localizations: { fr: rootFrench[rootName][1] },
        options: [],
        ...(rootName === "admin"
          ? {
              default_member_permissions: String(
                PermissionFlagsBits.ManageGuild,
              ),
              contexts: [InteractionContextType.Guild],
            }
          : {}),
      };
      roots.set(rootName, root);
    }
    const key = `${rootName}/${groupName}`;
    let group = groups.get(key);
    if (!group) {
      group = {
        type: ApplicationCommandOptionType.SubcommandGroup,
        name: groupName,
        description: groupDescriptions[groupName],
        name_localizations: { fr: groupFrench[groupName][0] },
        description_localizations: { fr: groupFrench[groupName][1] },
        options: [],
      };
      groups.set(key, group);
      root.options?.push(group);
    }
    const original = entry.command.data.toJSON();
    const subcommand: APIApplicationCommandSubcommandOption = {
      type: ApplicationCommandOptionType.Subcommand,
      name: subcommandName,
      description: original.description,
      name_localizations: { fr: subcommandFrench[subcommandName] },
      description_localizations: { fr: entry.french },
      options: (original.options ?? []).map(localizeOption),
    };
    group.options?.push(subcommand);
  }
  const help = CommandList.find((command) => command.data.name === "help");
  if (!help) throw new Error("Help command is missing.");
  return [
    ...roots.values(),
    {
      ...help.data.toJSON(),
      name_localizations: { fr: helpFrench.name },
      description_localizations: { fr: helpFrench.description },
    },
  ];
}

function localizeOption(
  option: APIApplicationCommandOption,
): APIApplicationCommandBasicOption {
  if (
    option.type === ApplicationCommandOptionType.Subcommand ||
    option.type === ApplicationCommandOptionType.SubcommandGroup
  )
    throw new Error(`Unexpected nested option: ${option.name}`);
  const numbered = option.name.match(/^(emoji|role)_(\d+)$/);
  const numberedTranslation = numbered
    ? numbered[1] === "emoji"
      ? numberedOptionsFrench.emoji
      : numberedOptionsFrench.role
    : undefined;
  const name =
    numbered && numberedTranslation
      ? `${numberedTranslation.name}_${numbered[2]}`
      : optionFrench[option.name];
  const description =
    numbered && numberedTranslation
      ? `${numberedTranslation.description} ${numberedOptionsFrench.association} ${numbered[2]}`
      : optionDescriptionsFrench[option.description];
  if (!name || !description)
    throw new Error(
      `Missing French option translation: ${option.name} (${option.description})`,
    );
  const localized = {
    ...option,
    name_localizations: { fr: name },
    description_localizations: { fr: description },
  };
  if ("choices" in localized && localized.choices) {
    return {
      ...localized,
      choices: localized.choices.map((choice) => {
        const french =
          choiceFrench[choice.name] ??
          (/^\d+$/.test(choice.name) ? choice.name : undefined);
        if (!french)
          throw new Error(`Missing French choice translation: ${choice.name}`);
        return { ...choice, name_localizations: { fr: french } };
      }),
    } as APIApplicationCommandBasicOption;
  }
  return localized;
}

export function getDashboardCatalogue(locale: "en-US" | "fr") {
  const definitions = getRegistrationCommandData();
  const localized = (
    name: string,
    localizations?: Record<string, string | null> | null,
  ) => (locale === "fr" ? (localizations?.fr ?? name) : name);
  const result = catalogue.map((entry) => {
    const [rootName, groupName, subcommandName] = entry.path;
    const root = definitions.find((definition) => definition.name === rootName);
    const group = root?.options?.find(
      (option): option is APIApplicationCommandSubcommandGroupOption =>
        option.type === ApplicationCommandOptionType.SubcommandGroup &&
        option.name === groupName,
    );
    const subcommand = group?.options?.find(
      (option) => option.name === subcommandName,
    );
    if (!root || !group || !subcommand)
      throw new Error(`Missing registered definition for ${entry.id}`);
    return {
      id: entry.id,
      name: [
        localized(root.name, root.name_localizations),
        localized(group.name, group.name_localizations),
        localized(subcommand.name, subcommand.name_localizations),
      ].join(" "),
      description: localized(
        subcommand.description,
        subcommand.description_localizations,
      ),
      category: localized(root.name, root.name_localizations),
      subcategory: localized(group.name, group.name_localizations),
      options: (subcommand.options ?? []).map((option) => ({
        ...option,
        name: localized(option.name, option.name_localizations),
        description: localized(
          option.description,
          option.description_localizations,
        ),
        ...("choices" in option && option.choices
          ? {
              choices: option.choices.map((choice) => ({
                ...choice,
                name: localized(choice.name, choice.name_localizations),
              })),
            }
          : {}),
      })),
    };
  });
  const help = definitions.find((definition) => definition.name === "help");
  if (!help) throw new Error("Help command is missing.");
  result.push({
    id: "help",
    name: localized(help.name, help.name_localizations),
    description: localized(help.description, help.description_localizations),
    category: localized("utility", { fr: rootFrench.utility[0] }),
    subcategory: localized("fun", { fr: groupFrench.fun[0] }),
    options: [],
  });
  return result;
}
