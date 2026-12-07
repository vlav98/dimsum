export const apocalypseCategories = [
  "natural",
  "manmade",
  "supernatural",
  "romance",
] as const;

export type ApocalypseCategory = (typeof apocalypseCategories)[number];

export const apocalypsePrompts: Record<
  ApocalypseCategory,
  { name: string; prompts: readonly string[] }
> = {
  natural: {
    name: "Natural causes",
    prompts: [
      "A major impact of asteroids, meteorites, etc. on Earth (look at the poor dinosaurs).",
      "A natural disaster, not caused by humans, triggers other disasters.",
      "A near impact knocks our planet out of orbit and therefore changes our distance to the moon and the sun.",
    ],
  },
  manmade: {
    name: "Man-made causes",
    prompts: [
      "Overpopulation leads to world hunger and/or disease.",
      "Climate change destroys entire habitats, causing mass migration and a change in the world's ecosystem.",
      "Mankind is oppressed by technology such as AI, as in Person of Interest or I, Robot.",
      "The rich and/or corporations oppress the lower and middle classes, which could lead to a civil war.",
      "World War 3, possibly connected to a nuclear war.",
      "An epidemic attacks everyone or only specific groups of people, perhaps with a cure that has disastrous side effects.",
      "Important technology suddenly collapses. How would the world cope if the internet stopped working from one second to the next, or electricity became unreliable?",
      "A small organization, perhaps a group of hackers, cracks the theory of everything. Their knowledge makes it possible to overthrow society by overpowering all governments.",
    ],
  },
  supernatural: {
    name: "Supernatural causes",
    prompts: [
      "A zombie apocalypse with a twist: a different kind of monster, or an old forgotten deity returning to reclaim its rule.",
      "A second Flood, with no rainbow happy ending in sight.",
      "A disease with a supernatural cause.",
      "Superheroes turn into supervillains after having to save an ungrateful world one too many times.",
    ],
  },
  romance: {
    name: "Post-apocalyptic romance",
    prompts: [
      '"How can we be sure that our feelings are real? Not just all that trauma affecting us?"',
      "They met in the camp the survivors built after the apocalypse. Theirs was the first wedding taking place in the new world.",
      "\"Why do you think we belong together? Because we've been through so much together? Because we're the only ones left? I don't know if that's enough for me.\"",
      "They had promised themselves to stay together till the end. When both of them survive, they have to decide if that promise still stands.",
      "After the apocalypse, it had become much more of a priority to find people that share the same values and morals.",
      "There had been an underlying attraction between them long before the world became a shit show. Now they decide to finally see if it's worth it to act on it.",
      "Surviving the apocalypse while pregnant was a big deal as is. Searching the world with a small child in tow to find its father is something else.",
      "Their children often ask what life was like before the apocalypse. Their stories tend to vary.",
    ],
  },
};
