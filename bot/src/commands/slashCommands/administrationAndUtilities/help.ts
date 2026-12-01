import { EmbedBuilder, MessageFlags, SlashCommandBuilder } from "discord.js";
import { Command } from "../../../interfaces/Command";

const sectionEmojis: Record<string, string> = {
  Other: "✨",
  "Productivity & sharing": "📅",
  "Server games": "🎲",
  "Managing personal creations": "📚",
  "Administration & utilities": "⚙️",
};

export const help: Command = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Browse DimSum's commands by theme"),
  run: async (interaction) => {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    try {
      const { CommandGroups, getCommandSections } = await import("../index");
      const embed = new EmbedBuilder()
        .setTitle("✨ DimSum | Creative & community tools")
        .setDescription(
          "Generated writing tools use curated local lists, not an external AI service. Use Save prompt to keep an idea.",
        )
        .addFields(
          CommandGroups.flatMap((group) =>
            getCommandSections(group).map((section) => ({
              name: `${section.emoji ?? sectionEmojis[section.name ?? group.name] ?? "✨"} ${
                section.name ? `${group.name} · ${section.name}` : group.name
              }`,
              value: section.commands
                .map(
                  (command) =>
                    `/${command.data.name} — ${command.data.description}`,
                )
                .join("\n"),
            })),
          ),
        )
        .setFooter({
          text: "Configure /admin-config-writing-channel before /community-write-group-prompt. Adopted OCs appear under /library-prompt-saved kind:oc.",
        });
      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error("Could not display command help:", error);
      await interaction.editReply(
        "Command help could not be loaded. Please try again.",
      );
    }
  },
};
