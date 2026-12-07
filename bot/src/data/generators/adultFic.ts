export const adultFicThemes = ["romance", "intimacy", "fantasy"] as const;
export type AdultFicTheme = (typeof adultFicThemes)[number];

export const adultFicPrompts: readonly {
  theme: AdultFicTheme;
  text: string;
}[] = [
  {
    theme: "romance",
    text: "{B} and {A} share a shy first time. Bonus points if this shyness is very unexpected from one or both of them.",
  },
  {
    theme: "romance",
    text: "{A} and {B} book a luxury hotel suite for a romantic getaway. Describe the room and the quiet conversation they share before the scene fades to black.",
  },
  {
    theme: "romance",
    text: "It's {A}'s birthday. {A} and {B} decide to spend a lazy morning together instead of following their elaborate plans.",
  },
  {
    theme: "romance",
    text: "{A} and {B}'s first intimate evening is awkward but sweet. They pause to communicate, laugh about the mishaps, and decide together whether to try again.",
  },
  {
    theme: "romance",
    text: "{A} and {B} turn to each other for comfort in the midst of a difficult ordeal.",
  },
  {
    theme: "romance",
    text: "It's {B} and {A}'s anniversary. They each plan a private romantic surprise, only to discover that their plans overlap.",
  },
  {
    theme: "romance",
    text: "{B} hasn't dated anyone in a while and feels rusty. {A} suggests a practice date, but neither expected it to feel so genuine.",
  },
  { theme: "romance", text: "{A} sits on {B}'s lap." },
  {
    theme: "romance",
    text: "What's it gonna take to get these two skinny dipping???",
  },
  {
    theme: "intimacy",
    text: "{A} misses physical affection. {B} asks what would feel comforting, and they find small ways to be close.",
  },
  {
    theme: "intimacy",
    text: "{B} loves to cross-dress but has only done it in private. {A} discovers their secret penchant and shockingly loves it. Bonus points: {B} lets {A} dress them from head to toe.",
  },
  {
    theme: "intimacy",
    text: "{B} is sensitive to touch but finds it hard to explain. {A} makes space for a conversation about comfort and boundaries.",
  },
  { theme: "intimacy", text: "{A} helps {B} shave." },
  {
    theme: "intimacy",
    text: "{A} and {B} choose silk, satin or lace outfits for a special evening, discovering how differently they each define feeling confident.",
  },
  { theme: "intimacy", text: "{A} sexts {B} for the first time." },
  {
    theme: "intimacy",
    text: "{A}: Tell me what you need, {B}. We don't have to rush.",
  },
  {
    theme: "intimacy",
    text: "{A} and {B} want to roleplay but have different ideas about what they should play. They compromise and mesh their two fantasies.",
  },
  {
    theme: "intimacy",
    text: "{B} watches {A} dance at a party and asks to share one last dance somewhere quieter.",
  },
  { theme: "intimacy", text: "{A} teaches {B} something new in bed." },
  {
    theme: "intimacy",
    text: "{B} helps {A} lace a corset before a special evening. A simple question about the outfit turns into an unexpectedly personal conversation.",
  },
  {
    theme: "fantasy",
    text: "{B} discovers that {A} has been hiding a pair of fragile wings. How does this new vulnerability change the trust between them?",
  },
  {
    theme: "fantasy",
    text: "{A} can change their gender presentation through magic and flirts with {B} while trying a new look. How does {B} respond?",
  },
  {
    theme: "fantasy",
    text: "Genderswap time. Will it be {A} or {B}? (Maybe BOTH?)",
  },
  {
    theme: "fantasy",
    text: "{A} can switch genders at will. {B} likes whatever {A}'s got going.",
  },
];
