import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { Command } from "../../../interfaces/Command";
import { generatedCommand } from "../../generatedCommand";
import { generateMatchup, generateRoulette } from "../../../generators/writing";
import { savePromptButton } from "../../../components/common/promptButtons/promptButtons";
import { getSavedPromptForUser } from "../../../storage";
import { matchupChoices } from "../../../config/generatorOptions";
import { resolveLocale, type SupportedLocale } from "../../../i18n";
import { translate } from "../../../i18n/messages";
import { summarizeSavedOC } from "../../../features/savedPrompts/oc";

const savedOCPrefix = "saved-oc:";

class SavedOCUnavailableError extends Error {}

async function resolveDuelCharacter(
  userId: string,
  value: string | null,
  locale: SupportedLocale,
): Promise<string | null> {
  if (!value?.startsWith(savedOCPrefix)) return value;
  const savedOC = await getSavedPromptForUser(
    userId,
    value.slice(savedOCPrefix.length),
  );
  if (!savedOC || savedOC.kind !== "oc") {
    throw new SavedOCUnavailableError(translate(locale, "matchupSavedMissing"));
  }
  return summarizeSavedOC(savedOC.content, locale);
}

function matchupCommand(commandName: string) {
  const data = new SlashCommandBuilder()
    .setName(commandName)
    .setDescription(
      "Put two OCs in a hypothetical situation; you decide the outcome",
    )
    .addStringOption((option) =>
      option
        .setName("first")
        .setDescription(
          "First OC's description or one of your saved OCs; leave blank to generate",
        )
        .setAutocomplete(true)
        .setMaxLength(300),
    )
    .addStringOption((option) =>
      option
        .setName("second")
        .setDescription(
          "Second OC's description or one of your saved OCs; leave blank to generate",
        )
        .setAutocomplete(true)
        .setMaxLength(300),
    )
    .addStringOption((option) =>
      option
        .setName("situation")
        .setDescription("Type of encounter")
        .addChoices(...matchupChoices),
    );

  const command: Command = {
    data,
    run: async (interaction: ChatInputCommandInteraction) => {
      await interaction.deferReply();
      const locale = resolveLocale(interaction.locale);
      try {
        const [first, second] = await Promise.all([
          resolveDuelCharacter(
            interaction.user.id,
            interaction.options.getString("first"),
            locale,
          ),
          resolveDuelCharacter(
            interaction.user.id,
            interaction.options.getString("second"),
            locale,
          ),
        ]);
        await interaction.editReply({
          embeds: [
            generateMatchup(
              first,
              second,
              interaction.options.getString("situation"),
              locale,
            ),
          ],
          components: [savePromptButton("matchup", locale)],
          allowedMentions: { parse: [] },
        });
      } catch (error) {
        if (error instanceof SavedOCUnavailableError) {
          await interaction.editReply(error.message);
          return;
        }
        console.error(`Could not run /${commandName}:`, error);
        await interaction.editReply(translate(locale, "generationFailed"));
      }
    },
  };
  return command;
}

export const ocDuel = matchupCommand("duel");
export const matchup = matchupCommand("matchup");
export const roulette = generatedCommand(
  new SlashCommandBuilder()
    .setName("roulette")
    .setDescription(
      "Mix a trope, location, object, and absurd writing constraint",
    ),
  "roulette",
  (interaction) => generateRoulette(resolveLocale(interaction.locale)),
);
export const serverGamesCommands = [ocDuel, matchup, roulette];
