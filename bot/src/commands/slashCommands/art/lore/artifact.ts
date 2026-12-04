import { SlashCommandBuilder } from "discord.js";
import { generatedCommand } from "../../../generatedCommand";
import { generateArtifact } from "../../../../generators/worldbuilding";
import { resolveLocale } from "../../../../i18n";

export const artifact = generatedCommand(
  new SlashCommandBuilder()
    .setName("artifact")
    .setDescription(
      "Discover a notable object, its material, unusual effect and who wants it",
    ),
  "other",
  (interaction) => generateArtifact(resolveLocale(interaction.locale)),
);
