import {
  AutocompleteInteraction,
  EmbedBuilder,
  InteractionContextType,
  SlashCommandBuilder,
  MessageFlags,
} from "discord.js";
import { Command } from "../../../../interfaces/Command";
import { adoptionButton } from "../../../../features/adoptions/adoptions";
import { generateOC } from "../../../../generators/writing";
import { choosePoolValues } from "../../../../generators/promptPools";
import { personalities } from "../../../../data/generators/character";
import { nameStyles } from "../../../../config/generatorOptions";
import { promptText } from "../../../../features/savedPrompts/savedPrompts";
import { savedOCName } from "../../../../features/savedPrompts/oc";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";
import {
  addCharacterVisibilityOptions,
  getCharacterVisibilityOptions,
} from "../../../characterVisibility";
import {
  createAdoptionOffer,
  getSavedPromptForUser,
  listSavedPromptsForUser,
} from "../../../../storage";

export const adopt: Command = {
  data: addCharacterVisibilityOptions(
    new SlashCommandBuilder()
      .setName("adopt")
      .setDescription("Offer a new OC for the first member to adopt")
      .setContexts(InteractionContextType.Guild)
      .addStringOption((option) =>
        option
          .setName("saved_oc")
          .setDescription(
            "Offer one of your saved OCs instead of generating one",
          )
          .setAutocomplete(true),
      )
      .addStringOption((option) =>
        option
          .setName("style")
          .setDescription("Style for a newly generated OC")
          .addChoices(...nameStyles.map((value) => ({ name: value, value }))),
      ),
  ),
  run: async (interaction) => {
    const locale = resolveLocale(interaction.locale);
    if (!interaction.guildId || !interaction.guild) {
      await interaction.reply({
        content: translate(locale, "adoptionGuildOnly"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    await interaction.deferReply();
    try {
      const savedOCId = interaction.options.getString("saved_oc");
      const savedOC = savedOCId
        ? await getSavedPromptForUser(interaction.user.id, savedOCId)
        : null;
      if (savedOCId && (!savedOC || savedOC.kind !== "oc")) {
        await interaction.editReply(translate(locale, "adoptionSavedMissing"));
        return;
      }

      const embed = savedOC
        ? new EmbedBuilder()
            .setTitle(translate(locale, "adoptionTitle"))
            .setDescription(savedOC.content)
        : generateOC(
            interaction.options.getString("style"),
            undefined,
            getCharacterVisibilityOptions(interaction),
            await choosePoolValues(
              interaction.guildId,
              "personality",
              personalities,
              2,
            ),
          );
      embed.setTitle(translate(locale, "adoptionTitle")).setFooter({
        text: translate(
          locale,
          savedOC ? "adoptionSavedFooter" : "adoptionNewFooter",
        ),
      });
      const message = await interaction.fetchReply();
      await createAdoptionOffer({
        id: message.id,
        guildId: interaction.guildId,
        guildName: interaction.guild.name,
        content: promptText(embed.toJSON()),
        createdAt: new Date().toISOString(),
        claimedBy: null,
      });
      await interaction.editReply({
        embeds: [embed],
        components: [adoptionButton(message.id, false, locale)],
        allowedMentions: { parse: [] },
      });
    } catch (error) {
      console.error("Could not create an OC adoption offer:", error);
      await interaction.editReply(translate(locale, "adoptionCreateFailed"));
    }
  },
};

export async function autocompleteSavedOC(
  interaction: AutocompleteInteraction,
  valuePrefix = "",
): Promise<void> {
  const locale = resolveLocale(interaction.locale);
  try {
    const focused = interaction.options.getFocused().toLocaleLowerCase();
    const savedOCs = await listSavedPromptsForUser(interaction.user.id, "oc");
    const choices = savedOCs
      .map((savedOC) => {
        const label = savedOCName(savedOC.content, locale);
        return {
          name: `${label} · ${new Date(savedOC.createdAt).toLocaleDateString(locale)}`.slice(
            0,
            100,
          ),
          value: `${valuePrefix}${savedOC.id}`,
          searchText: `${label}\n${savedOC.content}`.toLocaleLowerCase(),
        };
      })
      .filter((choice) => !focused || choice.searchText.includes(focused))
      .slice(0, 25)
      .map(({ name, value }) => ({ name, value }));
    await interaction.respond(choices);
  } catch (error) {
    console.error("Could not autocomplete saved OCs:", error);
    await interaction.respond([]);
  }
}
