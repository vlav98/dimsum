export const dialogueThemes = [
  "general",
  "comfort",
  "fluff",
  "angst",
  "argument",
  "friendship",
  "soulmates",
] as const;

export const dialogueRatings = ["sfw", "mature"] as const;

export type DialogueTheme = (typeof dialogueThemes)[number];
export type DialogueRating = (typeof dialogueRatings)[number];

export interface DialoguePrompt {
  text: string;
  theme: DialogueTheme;
  rating: DialogueRating;
  warnings: string[];
}

export const dialoguePrompts: readonly DialoguePrompt[] = [
  {
    text: "The map has a room that our house doesn't. Shall we knock?",
    theme: "general",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "I ordered a replacement key, not a replacement kingdom.",
    theme: "general",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "Your future self left a parcel. They were very particular about the wrapping.",
    theme: "general",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "Before you say anything, the extra moon was not my idea.",
    theme: "general",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "You don't have to explain the whole day. We can start with choosing a mug.",
    theme: "comfort",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "I'll sit on the other end of the bench. Wave when you want company.",
    theme: "comfort",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "Your unfinished things can wait. I've told mine to keep them company.",
    theme: "comfort",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "Let's make tonight small enough to manage: soup, socks, one page.",
    theme: "comfort",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "I planted the crooked carrots by your window. You said they had personality.",
    theme: "fluff",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "There is a very serious vacancy for someone to taste this frosting.",
    theme: "fluff",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "You named every houseplant except this one. Are we waiting for its opinion?",
    theme: "fluff",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "I saved the first snowball of the year for you. It's mostly a puddle now.",
    theme: "fluff",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "I still leave room for your handwriting in the margins.",
    theme: "angst",
    rating: "sfw",
    warnings: ["separation"],
  },
  {
    text: "We practiced saying goodbye so often that I missed the real one.",
    theme: "angst",
    rating: "sfw",
    warnings: ["separation"],
  },
  {
    text: "The spare ticket is yours. I just don't know where to send it anymore.",
    theme: "angst",
    rating: "sfw",
    warnings: ["estrangement"],
  },
  {
    text: "I kept the promise. It just doesn't mean what it used to.",
    theme: "angst",
    rating: "sfw",
    warnings: ["relationship conflict"],
  },
  {
    text: "You volunteered my time and called it a compromise.",
    theme: "argument",
    rating: "sfw",
    warnings: ["conflict"],
  },
  {
    text: "We can't keep voting after everyone who disagrees has gone home.",
    theme: "argument",
    rating: "sfw",
    warnings: ["conflict"],
  },
  {
    text: "I asked for your opinion, not an announcement on my behalf.",
    theme: "argument",
    rating: "sfw",
    warnings: ["conflict"],
  },
  {
    text: "If this is our plan, why am I always hearing about it last?",
    theme: "argument",
    rating: "sfw",
    warnings: ["conflict"],
  },
  {
    text: "Our club has two members and eleven committees. I blame your stationery habit.",
    theme: "friendship",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "I brought a second umbrella. Getting lost with you requires equipment.",
    theme: "friendship",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "You can rehearse your grand entrance again, but the cat is getting bored.",
    theme: "friendship",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "We agreed to become mysterious, not to forget where we parked.",
    theme: "friendship",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "Everyone else's mark is a name. Why is mine your terrible soup recipe?",
    theme: "soulmates",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "Our clocks agree only when we're arguing. I think the universe has a sense of humor.",
    theme: "soulmates",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "The stars introduced us. We can take our time with the rest.",
    theme: "soulmates",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "Apparently destiny booked us the same library seat for the next sixty years.",
    theme: "soulmates",
    rating: "sfw",
    warnings: [],
  },
  {
    text: "The hearing is over. You can decide for yourself whether that door stays open.",
    theme: "comfort",
    rating: "mature",
    warnings: ["aftermath of abuse", "legal proceedings"],
  },
  {
    text: "We don't have to sort their belongings today. Tell me one thing you'd like to keep.",
    theme: "comfort",
    rating: "mature",
    warnings: ["bereavement"],
  },
  {
    text: "The memorial has my name spelled correctly. Nothing else about it feels like me.",
    theme: "angst",
    rating: "mature",
    warnings: ["war aftermath", "presumed death"],
  },
  {
    text: "I learned the visiting hours by heart. Now the gates are open and I don't know what to say.",
    theme: "angst",
    rating: "mature",
    warnings: ["imprisonment", "estrangement"],
  },
  {
    text: "You put my signature on an order I spent years refusing to give.",
    theme: "argument",
    rating: "mature",
    warnings: ["coercion", "abuse of authority"],
  },
  {
    text: "You call it a peace agreement, but you never asked the prisoners what they needed.",
    theme: "argument",
    rating: "mature",
    warnings: ["war aftermath", "imprisonment"],
  },
];
