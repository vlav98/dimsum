import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonInteraction,
  ButtonStyle,
  MessageFlags,
} from "discord.js";
import { claimAdoption } from "../../storage";
import { resolveLocale, type SupportedLocale } from "../../i18n";
import { translate } from "../../i18n/messages";

export function adoptionButton(
  id: string,
  claimed = false,
  locale: SupportedLocale = "en-US",
) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`adopt-oc:${id}`)
      .setLabel(
        translate(locale, claimed ? "adoptionClaimedButton" : "adoptionButton"),
      )
      .setStyle(claimed ? ButtonStyle.Secondary : ButtonStyle.Success)
      .setDisabled(claimed),
  );
}

export async function adoptOC(
  interaction: ButtonInteraction,
  offerId: string,
): Promise<void> {
  const locale = resolveLocale(interaction.locale);
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  if (!interaction.guildId || interaction.message.id !== offerId) {
    await interaction.editReply(translate(locale, "adoptionInvalid"));
    return;
  }
  try {
    const result = await claimAdoption(offerId, interaction.guildId, {
      userId: interaction.user.id,
      username: interaction.user.username,
      displayName: interaction.user.globalName ?? interaction.user.username,
    });
    if (result.status === "missing") {
      await interaction.editReply(translate(locale, "adoptionMissing"));
      return;
    }
    if (result.status === "already-claimed") {
      await interaction.editReply(
        translate(
          locale,
          result.ownerId === interaction.user.id
            ? "adoptionOwnClaim"
            : "adoptionOtherClaim",
        ),
      );
      return;
    }
  } catch (error) {
    console.error("Could not claim OC adoption:", error);
    await interaction.editReply(translate(locale, "adoptionFailed"));
    return;
  }
  await interaction.editReply(translate(locale, "adoptionSuccess"));
  try {
    await interaction.message.edit({
      content: translate(locale, "adoptionClaimedBy", {
        userId: interaction.user.id,
      }),
      components: [adoptionButton(offerId, true, locale)],
      allowedMentions: { parse: [] },
    });
  } catch (error) {
    console.error(
      "OC adopted but the public message could not be updated:",
      error,
    );
    await interaction.followUp({
      content: translate(locale, "adoptionUpdateFailed"),
      flags: MessageFlags.Ephemeral,
    });
  }
}
