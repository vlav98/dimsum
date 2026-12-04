import { EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { generateEmojiScene } from "../../../../generators/emojiArt";
import { Command } from "../../../../interfaces/Command";

export const emojiScene: Command = {
  data: new SlashCommandBuilder()
    .setName("emojiscene")
    .setDescription("Compose a scene from setting, weather, and object emojis"),
  async run(interaction) {
    const { setting, weather, focus } = generateEmojiScene();
    const embed = new EmbedBuilder()
      .setTitle("Emoji scene challenge")
      .setDescription(
        `${setting.emoji} + ${weather.emoji} + ${focus.emoji}\n\nCreate an illustration or thumbnail of **${setting.label}**, with **${focus.label}** as the focal point.\n**Time / weather:** ${weather.label}`,
      );
    await interaction.reply({ embeds: [embed] });
  },
};
