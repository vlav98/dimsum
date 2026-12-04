import { ButtonInteraction, MessageFlags } from "discord.js";
import { randomInt } from "node:crypto";
import { generateBlindConstraint } from "../../generators/creativeActivities";
import { blindConstraints } from "../../data/generators/creativeActivities";
import { resolveLocale, type SupportedLocale } from "../../i18n";
import { translate } from "../../i18n/messages";
import { assignBlindConstraint } from "../../storage/blindBriefs";

export async function getBlindBriefSecret(
  locale: SupportedLocale,
  briefId: string,
  userId: string,
) {
  const index = await assignBlindConstraint(
    briefId,
    userId,
    randomInt(blindConstraints.length),
  );
  return generateBlindConstraint(locale, index);
}

export async function handleBlindBriefButton(interaction: ButtonInteraction) {
  const locale = resolveLocale(interaction.locale);
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  try {
    const match = interaction.customId.match(/^blindbrief:secret:(\d{17,20})$/);
    if (!interaction.guildId || !match) {
      await interaction.editReply(translate(locale, "blindBriefUnavailable"));
      return;
    }
    await interaction.editReply({
      embeds: [
        await getBlindBriefSecret(locale, match[1], interaction.user.id),
      ],
      allowedMentions: { parse: [] },
    });
  } catch (error) {
    console.error("Could not deliver blind-brief constraint:", error);
    await interaction.editReply(translate(locale, "blindBriefSecretFailed"));
  }
}
