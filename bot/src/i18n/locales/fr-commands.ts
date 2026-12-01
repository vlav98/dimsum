export const rootFrench: Record<string, [string, string]> = {
  art: ["art", "Outils créatifs et personnages"],
  community: ["communauté", "Activités créatives de la communauté"],
  game: ["jeu", "Jeux pour les personnages et l'écriture"],
  library: ["bibliothèque", "Vos créations et idées enregistrées"],
  admin: ["admin", "Administration du serveur"],
  utility: ["utilitaire", "Utilitaires et divertissement"],
};

export const helpFrench = {
  name: "aide",
  description: "Parcourez les commandes de DimSum par catégorie",
};

export const numberedOptionsFrench = {
  emoji: { name: "émoji", description: "Émoji de réaction" },
  role: { name: "rôle", description: "Rôle attribué" },
  association: "pour l'association",
};

export const commandDescriptionsFrench: Record<string, string> = {
  "art-write-prompt": "Créez une idée de départ avec des filtres d'écriture",
  "art-write-tag": "Tirez des mots-clés comme contraintes d'écriture",
  "art-write-twist": "Ajoutez un rebondissement inattendu à votre histoire",
  "art-write-randomprompt": "Générez une idée d'histoire aléatoire",
  "art-write-fanficprompt":
    "Générez une idée de fanfiction avec des tags façon AO3",
  "art-both-otpprompt": "Générez une idée pour deux personnages",
  "art-draw-pose": "Obtenez une photo de pose pour référence",
  "art-draw-palette": "Générez une palette de couleurs harmonieuse",
  "art-draw-oc-vibe": "Générez un concept de personnage et une palette",
  "art-draw-palette-challenge":
    "Lancez un défi de dessin chronométré dans un fil",
  "art-draw-emoji-palette":
    "Obtenez une palette et une contrainte inspirées d'émojis",
  "art-both-ocgen": "Générez un personnage ou une fiche détaillée",
  "art-both-name": "Générez des noms ou des surnoms",
  "art-both-emoji-oc": "Créez un personnage à partir d'émojis",
  "art-both-emoji-scene": "Composez une scène à partir d'émojis",
  "community-write-challenge": "Essayez un petit défi d'écriture",
  "community-write-daily": "Défi d'écriture du jour, renouvelé à minuit UTC",
  "community-write-group-prompt":
    "Publiez une idée d'histoire dans le salon d'écriture du serveur",
  "game-oc-duel": "Imaginez une rencontre entre deux personnages",
  "game-oc-matchup": "Imaginez une rencontre entre deux personnages",
  "game-write-roulette":
    "Mélangez un thème, un lieu, un objet et une contrainte",
  "library-oc-adopt": "Proposez un personnage à adopter",
  "library-prompt-saved":
    "Parcourez, filtrez et supprimez vos idées enregistrées",
  "admin-config-writing-channel":
    "Définissez le salon d'écriture communautaire",
  "admin-config-reactionroles":
    "Créez un message qui attribue des rôles par réaction",
  "utility-fun-hello": "Recevez une salutation",
  "utility-fun-react": "Ajoutez une réaction",
};

export const groupFrench: Record<string, [string, string]> = {
  write: ["écrire", "Outils d'écriture"],
  draw: ["dessiner", "Outils pour le dessin"],
  character: ["personnage", "Création de personnages"],
  scene: ["scène", "Création de scènes"],
  oc: ["personnage", "Activités autour des personnages"],
  writing: ["écriture", "Jeux d'écriture"],
  prompt: ["idée", "Idées enregistrées"],
  config: ["configuration", "Configuration du serveur"],
  "reaction-roles": ["rôles-réaction", "Rôles attribués par réaction"],
  fun: ["divertissement", "Commandes de divertissement"],
};

export const subcommandFrench: Record<string, string> = {
  prompt: "idée",
  tag: "mot-clé",
  twist: "rebondissement",
  "random-prompt": "idée-aléatoire",
  "fanfic-prompt": "idée-fanfiction",
  "otp-prompt": "idée-duo",
  pose: "pose",
  palette: "palette",
  "oc-vibe": "ambiance-personnage",
  "palette-challenge": "défi-palette",
  "emoji-palette": "palette-émoji",
  generate: "générer",
  name: "nom",
  emoji: "émoji",
  challenge: "défi",
  daily: "quotidien",
  "group-prompt": "idée-groupe",
  duel: "duel",
  matchup: "rencontre",
  roulette: "roulette",
  adopt: "adopter",
  saved: "enregistrées",
  "writing-channel": "salon-écriture",
  create: "créer",
  hello: "bonjour",
  react: "réagir",
};

export const optionFrench: Record<string, string> = {
  universe: "univers",
  mood: "ambiance",
  trope: "thème",
  count: "nombre",
  shipname: "couple",
  harmony: "harmonie",
  view_minutes: "minutes_observation",
  submit_minutes: "minutes_création",
  style: "style",
  nickname: "surnom",
  character1: "personnage1",
  character2: "personnage2",
  name: "nom",
  gender: "genre",
  sexuality: "sexualité",
  species: "espèce",
  hair_color: "couleur_cheveux",
  hair_length: "longueur_cheveux",
  eye_color: "couleur_yeux",
  life_status: "état_vie",
  heterochromia: "hétérochromie",
  random_hex: "hex_aléatoire",
  section: "section",
  omit: "omettre",
  genre: "genre",
  first: "premier",
  second: "second",
  situation: "situation",
  saved_oc: "personnage_enregistré",
  kind: "type",
  page: "page",
  channel: "salon",
  message: "message",
  yourname: "votre_nom",
  emoji: "émoji",
};

export const optionDescriptionsFrench: Record<string, string> = {
  "Story universe": "Univers de l'histoire",
  "Emotional direction": "Ambiance émotionnelle",
  "Story trope": "Thème de l'histoire",
  "How many distinct tags (1–5)": "Nombre de mots-clés distincts (1–5)",
  "Ship name to generate a prompt for":
    "Nom du couple pour lequel générer une idée",
  "Number of colors (2–8; random if omitted)":
    "Nombre de couleurs (2–8 ; aléatoire si omis)",
  "Color harmony (random if omitted)":
    "Harmonie des couleurs (aléatoire si omis)",
  "Reference viewing time in minutes (default 10)":
    "Durée d'observation en minutes (10 par défaut)",
  "Submission time after viewing ends (default 60)":
    "Délai de création après observation en minutes (60 par défaut)",
  "Name style or vibe": "Style ou ambiance des noms",
  "Number of distinct names (1–5)": "Nombre de noms distincts (1–5)",
  "Generate nicknames instead of full names":
    "Générer des surnoms plutôt que des noms complets",
  "first character name": "Nom du premier personnage",
  "second character name": "Nom du second personnage",
  "Set a name; otherwise one is generated":
    "Définir un nom ; sinon il sera généré",
  "Set a gender; otherwise one is randomized":
    "Définir un genre ; sinon il sera aléatoire",
  "Set a sexuality; otherwise one is randomized":
    "Définir une sexualité ; sinon elle sera aléatoire",
  "Set a species; otherwise one is randomized":
    "Définir une espèce ; sinon elle sera aléatoire",
  "Set a hair color; otherwise one is randomized":
    "Définir la couleur des cheveux ; sinon elle sera aléatoire",
  "Set a hair length; otherwise one is randomized":
    "Définir la longueur des cheveux ; sinon elle sera aléatoire",
  "Set an eye color; otherwise one is randomized":
    "Définir la couleur des yeux ; sinon elle sera aléatoire",
  "Set a life status; otherwise one is randomized":
    "Définir l'état de vie ; sinon il sera aléatoire",
  "Choose whether the character has two different eye colors":
    "Choisir si le personnage a les yeux de couleurs différentes",
  "Use random hex colors for unspecified hair and eyes":
    "Utiliser des couleurs hexadécimales aléatoires pour les cheveux et les yeux",
  "Generate a full sheet or one part":
    "Générer une fiche complète ou une partie",
  "Character name and setting style":
    "Style du nom et de l'univers du personnage",
  "Choose properties to leave out before generating":
    "Choisir les propriétés à omettre avant la génération",
  "Character genre (random if omitted)":
    "Genre du personnage (aléatoire si omis)",
  "Number of emojis (3 or 4; random if omitted)":
    "Nombre d'émojis (3 ou 4 ; aléatoire si omis)",
  "First OC's description or one of your saved OCs; leave blank to generate":
    "Description du premier personnage ou personnage enregistré ; vide pour générer",
  "Second OC's description or one of your saved OCs; leave blank to generate":
    "Description du second personnage ou personnage enregistré ; vide pour générer",
  "Type of encounter": "Type de rencontre",
  "Offer one of your saved OCs instead of generating one":
    "Proposer un personnage enregistré plutôt que d'en générer un",
  "Style for a newly generated OC": "Style du personnage à générer",
  "Filter by generator type": "Filtrer par type de génération",
  "Saved prompt number within this filter":
    "Numéro de l'idée enregistrée dans ce filtre",
  "Where the community group prompt will publish":
    "Salon où publier l'idée de groupe",
  "Where to post the reaction-role message":
    "Salon du message de rôles par réaction",
  "Text to post above the role reactions":
    "Texte à publier au-dessus des réactions de rôles",
  "Returns a greeting.": "Recevoir une salutation",
  "Put your message here.": "Saisir votre message",
  "Put your emoji here.": "Saisir votre émoji",
};

export const choiceFrench: Record<string, string> = {
  fantasy: "fantastique",
  modern: "contemporain",
  "sci-fi": "science-fiction",
  historical: "historique",
  supernatural: "surnaturel",
  hopeful: "plein d'espoir",
  cozy: "réconfortant",
  mysterious: "mystérieux",
  dramatic: "dramatique",
  adventurous: "aventureux",
  "enemies to lovers": "ennemis devenus amoureux",
  "hurt/comfort": "blessure et réconfort",
  "found family": "famille choisie",
  "fake relationship": "fausse relation",
  "second chances": "seconde chance",
  "secret identity": "identité secrète",
  Monochromatic: "Monochromatique",
  Analogous: "Analogues",
  Complementary: "Complémentaires",
  "Split-complementary": "Complémentaires adjacentes",
  Triadic: "Triadiques",
  poetic: "poétique",
  full: "complet",
  personality: "personnalité",
  appearance: "apparence",
  background: "histoire",
  gothic: "gothique",
  "Absurd debate": "Débat absurde",
  "Forest survival": "Survie en forêt",
  "Festival contest": "Concours de festival",
  "All kinds": "Tous les types",
  "Random prompt": "Idée aléatoire",
  "Fanfic prompt": "Idée de fanfiction",
  "OTP prompt": "Idée de duo",
  "OC generator": "Générateur de personnage",
  Other: "Autre",
  "Story prompt": "Idée d'histoire",
  Tags: "Mots-clés",
  "Plot twist": "Rebondissement",
  Names: "Noms",
  "Writing challenge": "Défi d'écriture",
  "Group prompt": "Idée de groupe",
  "Writing roulette": "Roulette d'écriture",
  "OC matchup": "Rencontre de personnages",
};
