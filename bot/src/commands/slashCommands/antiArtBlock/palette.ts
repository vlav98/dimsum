import {
  AttachmentBuilder,
  EmbedBuilder,
  SlashCommandBuilder,
} from "discord.js";
import {
  generatePalette,
  harmonies,
  renderPalette,
} from "../../../generators/palette";
import { Command } from "../../../interfaces/Command";

export const palette: Command = {
  data: new SlashCommandBuilder()
    .setName("art-draw-palette")
    .setDescription("Generate a harmonious color palette")
    .addIntegerOption((option) =>
      option
        .setName("count")
        .setDescription("Number of colors (2–8; random if omitted)")
        .setMinValue(2)
        .setMaxValue(8),
    )
    .addStringOption((option) =>
      option
        .setName("harmony")
        .setDescription("Color harmony (random if omitted)")
        .addChoices(...harmonies.map(({ name }) => ({ name, value: name }))),
    ),
  async run(interaction) {
    const requestedCount = interaction.options.getInteger("count");
    const selectedHarmony = interaction.options.getString("harmony");
    const minimum = Math.max(
      2,
      harmonies.find((entry) => entry.name === selectedHarmony)?.offsets
        .length ?? 2,
    );
    const { harmony, colors } = generatePalette(
      requestedCount ?? minimum + Math.floor(Math.random() * (9 - minimum)),
      selectedHarmony,
    );
    const embed = new EmbedBuilder()
      .setTitle(`${harmony} palette`)
      .setDescription(
        `${colors.map((color) => `\`${color}\``).join("  ")}${requestedCount !== null && colors.length > requestedCount ? `\n\n${harmony} needs ${colors.length} colors, so the palette was expanded.` : ""}`,
      )
      .setColor(parseInt(colors[0].slice(1), 16))
      .setImage("attachment://palette.png");
    const image = new AttachmentBuilder(renderPalette(colors), {
      name: "palette.png",
    });
    await interaction.reply({ embeds: [embed], files: [image] });
  },
};
