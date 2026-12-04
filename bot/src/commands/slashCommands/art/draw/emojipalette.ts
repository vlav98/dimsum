import {
  AttachmentBuilder,
  EmbedBuilder,
  SlashCommandBuilder,
} from "discord.js";
import { generateEmojiPalette } from "../../../../generators/emojiArt";
import { renderPalette } from "../../../../generators/palette";
import { Command } from "../../../../interfaces/Command";

export const emojiPalette: Command = {
  data: new SlashCommandBuilder()
    .setName("emojipalette")
    .setDescription("Get an emoji-inspired palette and color constraint"),
  async run(interaction) {
    const { emojis, colors } = generateEmojiPalette();
    const embed = new EmbedBuilder()
      .setTitle(`Emoji palette: ${emojis.join(" + ")}`)
      .setDescription(
        `**${emojis[0]} main colors:** ${colors
          .slice(0, 3)
          .map((color) => `\`${color}\``)
          .join("  ")}\n**${emojis[1]} accent colors:** ${colors
          .slice(3)
          .map((color) => `\`${color}\``)
          .join(
            "  ",
          )}\n\nChallenge: use the main colors for roughly 70% of your artwork and the accent colors for 30%.`,
      )
      .setColor(parseInt(colors[0].slice(1), 16))
      .setImage("attachment://palette.png");
    await interaction.reply({
      embeds: [embed],
      files: [
        new AttachmentBuilder(renderPalette([...colors]), {
          name: "palette.png",
        }),
      ],
    });
  },
};
