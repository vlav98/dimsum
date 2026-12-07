import { EmbedBuilder, MessageFlags, SlashCommandBuilder } from "discord.js";
import { Command } from "../../interfaces/Command";
import { resolveLocale } from "../../i18n";
import { translate } from "../../i18n/messages";

const rootEmojis: Record<string, string> = {
  art: "🎨",
  community: "📅",
  game: "🎲",
  library: "📚",
  admin: "⚙️",
  utility: "✨",
  nsfw: "🔞",
};

export const help: Command = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Browse DimSum's commands by theme"),
  run: async (interaction) => {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    try {
      const { catalogue } = await import("./catalogue");
      const locale = resolveLocale(interaction.locale);
      const embed = new EmbedBuilder()
        .setTitle(translate(locale, "helpTitle"))
        .setDescription(translate(locale, "helpDescription"))
        .setFooter({
          text: translate(locale, "helpFooter"),
        });
      for (const root of [
        ...new Set(catalogue.map((entry) => entry.path[0])),
      ]) {
        const label = `${rootEmojis[root]} /${root}`;
        let chunk = "";
        for (const entry of catalogue.filter((item) => item.path[0] === root)) {
          const description =
            locale === "fr" ? entry.french : entry.command.data.description;
          const line = `/${entry.path.join(" ")} — ${description}`;
          if (chunk && chunk.length + line.length + 1 > 1024) {
            embed.addFields({ name: label, value: chunk });
            chunk = "";
          }
          chunk += `${chunk ? "\n" : ""}${line}`;
        }
        if (root === "utility") {
          const line = translate(locale, "helpEntry");
          if (chunk.length + line.length + 1 > 1024) {
            embed.addFields({ name: label, value: chunk });
            chunk = "";
          }
          chunk += `${chunk ? "\n" : ""}${line}`;
        }
        if (chunk) embed.addFields({ name: label, value: chunk });
      }
      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error("Could not display command help:", error);
      await interaction.editReply(
        translate(resolveLocale(interaction.locale), "helpFailed"),
      );
    }
  },
};
