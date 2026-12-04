import { EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { emojiGenres } from "../../../../data/generators/emojiArt";
import { generateEmojiOC } from "../../../../generators/emojiArt";
import { Command } from "../../../../interfaces/Command";

export const emojiOC: Command = {
  data: new SlashCommandBuilder()
    .setName("emoji")
    .setDescription("Design a character from a curated emoji roll")
    .addStringOption((option) =>
      option
        .setName("genre")
        .setDescription("Character genre (random if omitted)")
        .addChoices(...emojiGenres.map((value) => ({ name: value, value }))),
    )
    .addIntegerOption((option) =>
      option
        .setName("count")
        .setDescription("Number of emojis (3 or 4; random if omitted)")
        .addChoices({ name: "3", value: 3 }, { name: "4", value: 4 }),
    ),
  async run(interaction) {
    const { genre, prompts } = generateEmojiOC(
      interaction.options.getString("genre"),
      interaction.options.getInteger("count"),
    );
    const embed = new EmbedBuilder()
      .setTitle("Emoji OC challenge")
      .setDescription(
        `Design a **${genre}** character using ${prompts.map((prompt) => prompt.emoji).join(" + ")}.\n\n${prompts.map((prompt) => `**${prompt.name}:** ${prompt.emoji}`).join("\n")}`,
      );
    await interaction.reply({ embeds: [embed] });
  },
};
