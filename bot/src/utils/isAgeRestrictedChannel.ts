import type { ChatInputCommandInteraction } from "discord.js";

export function isAgeRestrictedChannel(
  interaction: Pick<ChatInputCommandInteraction, "channel" | "guildId">,
) {
  const { channel, guildId } = interaction;
  return (
    !!guildId &&
    !!channel &&
    (channel.isThread()
      ? channel.parent?.nsfw === true
      : "nsfw" in channel && channel.nsfw === true)
  );
}
