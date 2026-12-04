import { createPromptCommand } from "./randomprompt";

export const fanficPrompt = createPromptCommand(
  "fanficprompt",
  "Generates a fanfic prompt with AO3-style tags",
  "Random Fanfic Prompt Generator",
  "fanfic",
);
