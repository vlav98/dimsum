export const mermaidCategories = [
  "general",
  "transformation",
  "horror",
] as const;

export type MermaidCategory = (typeof mermaidCategories)[number];

export const mermaidPrompts: Record<
  MermaidCategory,
  { name: string; mature: boolean; prompts: readonly string[] }
> = {
  general: {
    name: "Mermaid prompts",
    mature: false,
    prompts: [
      "Write about the differences between mermaids from different oceans and seas.",
      "The fishermen in the area have wondered for a long time why so many of their fishing nets keep coming up torn or even possibly cut. They get their answer when they suddenly have the culprit thrashing around in their net and not being able to free themself.",
      "Mermaids that are actually fighting back against the pollution of the oceans. Some of them care for the hurt animals, while others attack the oil tankers and platforms.",
      "Sometimes during storms the sound of the sea sounds suspiciously like singing.",
      "Divers find a mermaid that's trapped because her long hair got stuck.",
      "At first they thought a school of dolphins was playing around their boat. But when they look over the railing into the sea, almost human faces stare back at them.",
      "A little while ago the sirens would have scared her but now all she could feel was relief.",
    ],
  },
  transformation: {
    name: "Turning into a mermaid",
    mature: false,
    prompts: [
      "The human is an environmental activist trying to clean the ocean. Their fight for a cleaner place for everything that lives in the ocean doesn't go unnoticed by the mermaids and they want to show their appreciation and invite them into their world.",
      "A boat gets into trouble on the open sea. When the human falls overboard they think it's over for them, because they can't swim. But suddenly they can breathe under water and they realize that they are not alone.",
      "Their grandmother gave them a locket before she mysteriously left the family. After one too many fights with their parents they run away to their grandmother's favourite place - the ocean. There they find some people very interested in the locket they have.",
      "It's a common practice for mermaids to spend one year on land before returning to the sea forever. It's also common that they fall in love with humans and want to bring them with them.",
      "The human finds a shell on the beach that feels almost alive. When they go into the water to clean it, they fall over, suddenly missing their feet and legs.",
      "Being in love with a mermaid is like a long distance relationship and they don't want to spend another day separated from each other anymore. So they have to come up with a plan to live with each other.",
    ],
  },
  horror: {
    name: "Serenephobia / horror",
    mature: true,
    prompts: [
      "Mermaids were propagating rapidly and it became a real problem for the local fishermen.",
      "There were some hurtful stereotypes regarding mermaids and they would really like you to come to them, so they can tell you more about it.",
      "Media was really lying to you, when they sold you stories about beautiful humanoid creatures with amazing hair.",
      "Their impossibly sharp teeth weren't even the most horrifying thing about them.",
      "Catching a mermaid in a net was a really bad omen.",
      "There was nothing scarier than being trapped on a boat surrounded by hungry sirens.",
    ],
  },
};
