export type PromptListCategory =
  "general" | "fluff" | "kissing" | "angst" | "au";

type PromptList = { title: string; url: string; adult?: true };

export const promptLists: Record<PromptListCategory, PromptList[]> = {
  general: [
    {
      title: "List of prompt tags",
      url: "https://wholelottaprompts.tumblr.com/post/630544994061664256/these-are-general-prompts-tags-if-you-are-looking",
    },
    {
      title: "Master prompt list",
      url: "https://creativepromptsforwriting.tumblr.com/post/642950535717224448/master-prompt-list",
    },
    {
      title: "Prompt list 1",
      url: "https://renecdote.tumblr.com/post/636996703513427968/prompt-list-1",
    },
    {
      title: "Sensory prompts",
      url: "https://headspace-hotel.tumblr.com/post/618949768808448001/sensory-prompts",
    },
    {
      title: "Character hang out locations",
      url: "https://50-item-writing-prompts.tumblr.com/post/180946384075/50-hangout-locations-for-character-building",
    },
    {
      title: "Dialogue prompts",
      url: "https://wishiwasanavenger-archive.tumblr.com/post/190717812149/prompt-list-2?is_related_post=1",
    },
    {
      title: "Prompt list 2",
      url: "https://wishiwasanavenger-archive.tumblr.com/post/190047246564/prompt-list",
    },
    {
      title: "Drabble prompt list",
      url: "https://imaginetheotp.tumblr.com/post/188820476205/drabble-list-2",
    },
    {
      title: "Good fucking tropes",
      url: "https://sohotthateveryonedied.tumblr.com/post/188778446058/good-fuckin-tropes",
    },
    {
      title: "Fake family",
      url: "https://ayzenigma.tumblr.com/post/186745489070/fake-family",
    },
    {
      title: "Horror concepts",
      url: "https://kaleido-scopophobia.tumblr.com/post/187055767176/concepts-to-use-in-horror",
    },
    {
      title: "Hero/Villain prompts",
      url: "https://otp-prompts-for-you.tumblr.com/post/181672508190/villain-hero-prompts",
    },
    {
      title: "779 writing prompts",
      url: "https://dottie-wan-kenobi.tumblr.com/post/183101787717/779-writing-prompts",
    },
    {
      title: "Prompt list 3",
      url: "https://ships4you.tumblr.com/post/155331948325/prompt-list",
    },
    {
      title: "Drabble challenge",
      url: "https://katie-girl-2.tumblr.com/post/143272225898/drabble-challenge-1-150",
    },
    {
      title: "Writing prompts",
      url: "https://the-moon-dust-writings.tumblr.com/post/172517655192/writing-prompts-i-am-not-here-to-kill-you-im",
    },
    {
      title: "Sick character prompts",
      url: "https://wholelottaprompts.tumblr.com/post/631061666378973185/caring-for-someone-sick-and-reluctant-prompts-you",
    },
    {
      title: "Christmas writing prompts",
      url: "https://smackingtalk.tumblr.com/post/168085192516/christmas-writing-prompts-hey-so-since-its",
    },
    {
      title: "Festive prompt list",
      url: "https://vampiricallyinclined.tumblr.com/post/167696802748/holiday-prompts-list",
    },
    {
      title: "OTP alphabet challenge",
      url: "https://uhmmmsweetie.tumblr.com/post/172330329580/30-day-otp-alphabet-challenge-for-30-days-create",
    },
    {
      title: "30 day OTP writing challenge",
      url: "https://eliaswrites.tumblr.com/post/618801797528748032/30-day-otp-writing-challenge",
    },
    {
      title: "Dialogue prompts 2",
      url: "https://promptedintowriting.tumblr.com/post/186723739073/dialogue-prompt-list-long-list",
    },
    {
      title: "Teaching ideas",
      url: "https://love-me-a-good-prompt.tumblr.com/post/629210317981974528/teaching-ideas",
    },
    {
      title: "Sentence starters",
      url: "https://honeyboychangbin.tumblr.com/post/182200474739/sentence-starters",
    },
    {
      title: "50 Dialogue prompts compilation",
      url: "https://a-cure-for-writers-block.tumblr.com/post/173967940047/50-dialogue-prompts-compilation-1",
    },
    {
      title: "Fic Titles: Alphabet A - C",
      url: "https://creativepromptsforwriting.tumblr.com/post/659428926811226112/fic-titles-alphabet-a-c",
    },
    {
      title: "OTP with children prompts",
      url: "https://youneedsomeprompts.tumblr.com/post/662109628412411904/prompts-about-a-couple-with-children",
    },
    {
      title: "Writing prompts - masterlist",
      url: "https://youneedsomeprompts.tumblr.com/post/649273592928944128/masterlist",
    },
    {
      title: "Prompts & Tropes, oh my!",
      url: "https://stinastar.tumblr.com/post/649104907552636928/prompts-tropes-oh-my",
    },
    {
      title: "Writing prompt list",
      url: "https://make-me-imagine.tumblr.com/post/653272946266292224/prompt-list",
    },
  ],
  fluff: [
    {
      title: "Comforting/soothing dialogue prompts",
      url: "https://whumpster-dumpster.tumblr.com/post/181240528387/comfortingsoothing-dialogue-prompts-its-going",
    },
    {
      title: "Hand holding",
      url: "https://creativepromptsforwriting.tumblr.com/post/643393616417554432/hand-holding",
    },
    {
      title: "Touching",
      url: "https://creativepromptsforwriting.tumblr.com/post/646663448366858240/touching",
    },
    {
      title: "Hug prompts",
      url: "https://vhsmeme.tumblr.com/post/180399525793/hug-prompts",
    },
    {
      title: "Displays of affection",
      url: "https://sohotthateveryonedied.tumblr.com/post/190297301558",
    },
    {
      title: "Domestic OTP prompts",
      url: "https://imaginetheotp.tumblr.com/post/166414401325/domestic-otp-prompts",
    },
    {
      title: "Hugs",
      url: "https://creativepromptsforwriting.tumblr.com/post/644660730557317120/hugs",
    },
    {
      title: "30 days of domestic fluff",
      url: "https://melonmachinery.tumblr.com/post/130275833173/30-days-of-domestic-love",
    },
    {
      title: "100 ways to say I love you",
      url: "https://blondetins.tumblr.com/post/125868124867/100-ways-to-say-i-love-you",
    },
    {
      title: "100 ways to say I love you list 2",
      url: "https://thoughtlessinspirationss.tumblr.com/post/159035501896/100-ways-to-say-i-love-you-1-you-are",
    },
    {
      title: "Fluff prompt list",
      url: "https://wayfaring----stranger.tumblr.com/post/186040990132/fluff-prompt-list",
    },
    {
      title: "Physical affection prompt list",
      url: "https://promptingyou.tumblr.com/post/627653378566209536/physical-affection-prompts",
    },
    {
      title: "Soft writing prompts",
      url: "https://malabuj.tumblr.com/post/655749972121288704/soft-writing-prompts",
    },
    {
      title: "20 OTP with children prompts",
      url: "https://youneedsomeprompts.tumblr.com/post/662109628412411904/prompts-about-a-couple-with-children",
    },
  ],
  kissing: [
    {
      title: "Types of kisses",
      url: "https://lotors.co.vu/post/173953180369/types-of-kisses-i-slow-and-drawn-out-kisses",
    },
    {
      title: "50 types of kisses",
      url: "https://kashimalin-fanfiction.tumblr.com/post/178524845380/50-types-of-kisses-writing-prompts",
    },
    {
      title: "15 different kisses",
      url: "https://writing-prompts-list.tumblr.com/post/83998368224/15-prompts-pt-3-different-kisses",
    },
    {
      title: "Kisses",
      url: "https://creativepromptsforwriting.tumblr.com/post/644114402285584384/kisses",
    },
    {
      title: "Kissing prompt list",
      url: "https://hellsdemonictrinity.tumblr.com/post/171885474505/a-kissing-prompt-list",
    },
    {
      title: "Small details for fictional kisses",
      url: "https://renecdote.tumblr.com/post/667059256724520960",
    },
  ],
  angst: [
    {
      title: "50 angsty questions prompt list",
      url: "https://prompt-dealer.tumblr.com/post/614052132384112640/50-angsty-questions-prompt-list",
    },
    {
      title: "Angst/fluff prompt list",
      url: "https://hellsdemonictrinity.tumblr.com/post/160523410875/angstfluff-prompt-list",
    },
    {
      title: "Oxygen mask whump",
      url: "https://whumpster-dumpster.tumblr.com/post/185605952802/hi-i-really-love-your-blog-have-you-any-prompts",
    },
    {
      title: "Drugged prompts",
      url: "https://whumpster-dumpster.tumblr.com/post/189461798757/got-any-drug-whump-like-the-whumper-wants-the",
    },
    {
      title: "Healing magic whump",
      url: "https://swoodthis.tumblr.com/post/186605820019/i-always-see-the-whump-community-hating-on-healing",
    },
    {
      title: "Angst/horror prompts",
      url: "https://snake-noodles.tumblr.com/post/176196126762/150-angsthorror-prompts",
    },
    {
      title: "A shit ton of angsty prompts",
      url: "https://screnwriter.tumblr.com/post/651441755525365760/a-shit-ton-of-angsty-prompts",
    },
    {
      title: "100 angst/argument prompts",
      url: "https://a-cure-for-writers-block.tumblr.com/post/624595306422714368/100-more-angstargument-prompts",
    },
    {
      title: "100 Dialogue prompts - angst edition",
      url: "https://a-cure-for-writers-block.tumblr.com/post/178135603030/100-dialogue-prompts-angst-edition",
    },
  ],
  au: [
    {
      title: "AU prompts master list of lists",
      url: "https://perfectlyrose.tumblr.com/post/101118660910/au-prompts-masterlist-of-lists",
    },
    {
      title: "AU list A - Z",
      url: "https://alternateuniverseotp.tumblr.com/post/178152946646/au-list-a-z",
    },
    {
      title: "Ways to meet",
      url: "https://prompt-dealer.tumblr.com/post/165406701664/prompt-list-ways-to-meet",
    },
    {
      title: "Master list of soulmate AU's",
      url: "https://r-evolve-art.tumblr.com/post/144380748003/master-list-of-soulmate-aus",
    },
    {
      title: "Soulmate AU story ideas",
      url: "https://imaginetheotp.tumblr.com/post/143769161275/soulmate-au-story-ideas",
    },
    {
      title: "OTP zombie apocalypse AU",
      url: "https://the-moon-dust-writings.tumblr.com/post/175715901313/otp-zombie-apocalypse-au",
    },
    {
      title: "Vampire AU prompts smut/fluff list",
      url: "https://alloveroliver.tumblr.com/post/184120345963/vampire-au-prompts-smutfluff-list",
      adult: true,
    },
    {
      title: "Soulmate AU's",
      url: "https://otppromptuniverse-blog.tumblr.com/post/171210267116/soulmate-aus",
    },
    {
      title: "Roommates prompts",
      url: "https://creativepromptsforwriting.tumblr.com/post/641202667369168896/roommates-prompts",
    },
    {
      title: "Mythical creatures prompts",
      url: "https://sassycassieshipsimaginesprefs.tumblr.com/post/187297498829/mythical-creature-promptsaus",
    },
    {
      title: "Arranged marriage AU",
      url: "https://dresupi.tumblr.com/post/182992301514/arranged-marriage-prompts",
    },
    {
      title: "AU ideas",
      url: "https://creativepromptsforwriting.tumblr.com/post/636962547463061504/au-ideas",
    },
    {
      title: "Enemies to lovers part 2",
      url: "https://malabu.tumblr.com/post/657189494633709568/prompts-enemies-to-lovers-part-2",
    },
  ],
};
