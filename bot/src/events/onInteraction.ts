import { Interaction, MessageFlags } from "discord.js";
import { help } from "../commands/slashCommands/administrationAndUtilities/help";
import { catalogue, findCommand } from "../commands/slashCommands/catalogue";
import { resolveLocale } from "../i18n";
import { translate } from "../i18n/messages";
import {
  saveGeneratedPrompt,
  showSavedPrompt,
} from "../features/savedPrompts/savedPrompts";
import { handleSavedPromptsButton } from "../commands/slashCommands/personalCreations/savedPrompts";
import { savedPromptKinds } from "../storage";
import { adoptOC } from "../features/adoptions/adoptions";
import { autocompleteSavedOC } from "../commands/slashCommands/personalCreations/adopt";
import {
  generateSelectedOC,
  updateOCOmissions,
} from "../commands/slashCommands/antiArtBlock/ocGenerator/selection";
import {
  handleChainStoryButton,
  handleChainStoryModal,
} from "../features/community/chainStories";
import { handleBlindBriefButton } from "../features/community/blindBriefs";

export const onInteraction = async (interaction: Interaction) => {
  if (interaction.isAutocomplete()) {
    const root = interaction.commandName;
    const name = catalogue.some((entry) => entry.path[0] === root)
      ? findCommand(
          root,
          interaction.options.getSubcommandGroup(false),
          interaction.options.getSubcommand(false),
        )?.id
      : root;
    if (name === "library-oc-adopt") {
      await autocompleteSavedOC(interaction);
    } else if (name === "game-oc-duel" || name === "game-oc-matchup") {
      await autocompleteSavedOC(interaction, "saved-oc:");
    } else {
      await interaction.respond([]);
    }
    return;
  }

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId.startsWith("oc-omit:")
  ) {
    await updateOCOmissions(interaction);
    return;
  }

  if (interaction.isButton()) {
    if (interaction.customId.startsWith("blindbrief:")) {
      await handleBlindBriefButton(interaction);
      return;
    }
    if (interaction.customId.startsWith("chainstory:")) {
      await handleChainStoryButton(interaction);
      return;
    }
    if (interaction.customId.startsWith("oc-generate:")) {
      await generateSelectedOC(interaction);
      return;
    }
    if (interaction.customId.startsWith("adopt-oc:")) {
      await adoptOC(
        interaction,
        interaction.customId.slice("adopt-oc:".length),
      );
      return;
    }
    if (interaction.customId.startsWith("saved-prompts:")) {
      await handleSavedPromptsButton(interaction);
      return;
    }
    if (
      interaction.customId === "save-generated-prompt" ||
      interaction.customId.startsWith("save-generated-prompt:")
    ) {
      const kindValue = interaction.customId.split(":")[1];
      const kind =
        savedPromptKinds.find((candidate) => candidate === kindValue) ??
        "other";
      await saveGeneratedPrompt(interaction, kind);
      return;
    }
    if (interaction.customId.startsWith("open-saved-prompt:")) {
      await showSavedPrompt(
        interaction,
        interaction.customId.slice("open-saved-prompt:".length),
      );
      return;
    }
  }

  if (interaction.isChatInputCommand()) {
    const root = interaction.commandName;
    const command =
      root === "help"
        ? help
        : catalogue.some((entry) => entry.path[0] === root)
          ? findCommand(
              root,
              interaction.options.getSubcommandGroup(false),
              interaction.options.getSubcommand(false),
            )?.command
          : findCommand(root)?.command;
    if (command) {
      await command.run(interaction);
    } else {
      await interaction.reply({
        content: translate(resolveLocale(interaction.locale), "commandMissing"),
        flags: MessageFlags.Ephemeral,
      });
    }
    return;
  }
  if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith("chainstory:")
  ) {
    await handleChainStoryModal(interaction);
  }
};
