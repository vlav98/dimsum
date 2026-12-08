import { AttachmentBuilder, SlashCommandBuilder } from "discord.js";
import { Command } from "../../../../interfaces/Command";
import { generateOC } from "../../../../generators/character/sheets";
import { generatePalette, renderPalette } from "../../../../generators/palette";
import { choosePoolValues } from "../../../../generators/promptPools";
import { personalities } from "../../../../data/generators/character";
import { resolveLocale } from "../../../../i18n";
import { translate } from "../../../../i18n/messages";
import {
  addCharacterVisibilityOptions,
  getCharacterVisibilityOptions,
} from "../../../characterVisibility";

export const ocArtVibe: Command = {
  data: addCharacterVisibilityOptions(
    new SlashCommandBuilder()
      .setName("ocvibe")
      .setDescription("Generate an OC concept, palette, and color script"),
  ),
  async run(interaction) {
    if (interaction.guildId) await interaction.deferReply();
    try {
      const { harmony, colors } = generatePalette(
        3 + Math.floor(Math.random() * 4),
      );
      const choices = interaction.guildId
        ? await choosePoolValues(
            interaction.guildId,
            "personality",
            personalities,
            2,
          )
        : undefined;
      const oc = generateOC(
        undefined,
        undefined,
        getCharacterVisibilityOptions(interaction),
        choices,
      );
      const fields = oc.toJSON().fields ?? [];
      oc.setTitle("OC art vibe")
        .setFields(
          fields.filter((field) =>
            [
              "Name",
              "Life status",
              "Personality",
              "Aesthetic",
              "Power / role",
            ].includes(field.name),
          ),
        )
        .addFields(
          {
            name: `${harmony} palette`,
            value: colors.map((color) => `\`${color}\``).join("  "),
          },
          {
            name: "Color script",
            value: `Use \`${colors[0]}\` for shadows or anchors, \`${colors[Math.floor(colors.length / 2)]}\` for the main shapes, and \`${colors[colors.length - 1]}\` for highlights or accents.`,
          },
        )
        .setColor(parseInt(colors[0].slice(1), 16))
        .setImage("attachment://palette.png");
      const result = {
        embeds: [oc],
        files: [
          new AttachmentBuilder(renderPalette(colors), { name: "palette.png" }),
        ],
        allowedMentions: { parse: [] },
      } satisfies import("discord.js").InteractionReplyOptions;
      if (interaction.guildId) await interaction.editReply(result);
      else await interaction.reply(result);
    } catch (error) {
      console.error("Could not generate an OC art vibe:", error);
      const content = translate(
        resolveLocale(interaction.locale),
        "generationFailed",
      );
      if (interaction.guildId) await interaction.editReply(content);
      else await interaction.reply({ content });
    }
  },
};
