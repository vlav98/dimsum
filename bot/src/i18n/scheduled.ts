import type { moods, tropes, universes } from "../config/generatorOptions";
import type { SupportedLocale } from "./index";

export const scheduledMessages = {
  "en-US": {
    challenge: "Daily writing challenge",
    prompt: "Daily story prompt",
    save: "Save prompt",
  },
  fr: {
    challenge: "Défi d'écriture du jour",
    prompt: "Idée d'histoire du jour",
    save: "Enregistrer l'idée",
  },
} satisfies Record<
  SupportedLocale,
  { challenge: string; prompt: string; save: string }
>;

export const frenchStory = {
  worlds: {
    fantasy: [
      "une cité flottante qui perd de l'altitude",
      "une bibliothèque dont les livres se souviennent de leurs lecteurs",
      "une ville frontalière où la magie ne fonctionne plus",
    ],
    modern: [
      "le dernier train du soir pendant une panne de courant",
      "un café de quartier sur le point de fermer",
      "un appartement partagé le jour du déménagement",
    ],
    "sci-fi": [
      "une station spatiale qui reçoit les appels de détresse de demain",
      "une colonie dont l'IA de navigation a disparu",
      "un vaisseau de recherche en orbite autour d'une lune inconnue",
    ],
    historical: [
      "une ville côtière qui attend sa première ligne de chemin de fer",
      "une cour royale qui prépare un bal masqué",
      "une auberge isolée pendant une tempête hivernale",
    ],
    supernatural: [
      "une ville où les ombres arrivent avec un jour de retard",
      "un musée qui n'ouvre ses portes qu'aux fantômes",
      "un phare qui guide les souvenirs perdus",
    ],
  } satisfies Record<(typeof universes)[number], readonly string[]>,
  moods: {
    hopeful:
      "Donnez-leur une petite raison de croire que les choses peuvent changer.",
    cozy: "Gardez des enjeux personnels et donnez de l'importance à un petit geste de gentillesse.",
    mysterious: "Ajoutez un indice qu'aucun des personnages ne peut expliquer.",
    dramatic:
      "Forcez-les à choisir entre deux promesses qu'ils comptaient tenir.",
    adventurous: "Donnez-leur une échéance et un chemin inconnu à suivre.",
  } satisfies Record<(typeof moods)[number], string>,
  tropes: {
    "enemies to lovers":
      "Deux rivaux doivent coopérer et découvrent que leurs pires suppositions sur l'autre étaient fausses.",
    "hurt/comfort":
      "Une personne cache un échec douloureux jusqu'à ce qu'un compagnon inattendu le remarque et lui propose son aide.",
    "found family":
      "Un groupe d'inconnus doit décider de se protéger mutuellement ou de suivre des chemins séparés.",
    "fake relationship":
      "Deux connaissances prétendent former un couple pour préserver une couverture inoffensive.",
    "second chances":
      "Deux anciens amis se retrouvent avec une promesse inachevée entre eux.",
    "secret identity":
      "Un inconnu familier laisse derrière lui les indices d'une seconde vie.",
  } satisfies Record<(typeof tropes)[number], string>,
  universeLabels: {
    fantasy: "fantastique",
    modern: "contemporain",
    "sci-fi": "science-fiction",
    historical: "historique",
    supernatural: "surnaturel",
  } satisfies Record<(typeof universes)[number], string>,
  moodLabels: {
    hopeful: "plein d'espoir",
    cozy: "réconfortant",
    mysterious: "mystérieux",
    dramatic: "dramatique",
    adventurous: "aventureux",
  } satisfies Record<(typeof moods)[number], string>,
  tropeLabels: {
    "enemies to lovers": "ennemis devenus amoureux",
    "hurt/comfort": "blessure et réconfort",
    "found family": "famille choisie",
    "fake relationship": "fausse relation",
    "second chances": "seconde chance",
    "secret identity": "identité secrète",
  } satisfies Record<(typeof tropes)[number], string>,
};

export const frenchChallenges = [
  "Écrivez une scène de moins de 150 mots sans utiliser le verbe « être ».",
  "Écrivez 100 mots de dialogue dans lesquels aucun personnage ne répond directement à une question.",
  "Décrivez un lieu familier en 120 mots en utilisant l'ouïe et le toucher, mais pas la vue.",
  "Écrivez une histoire complète en exactement six phrases. La dernière doit changer le sens de la première.",
  "Écrivez des excuses de 150 mots sans utiliser les mots « pardon » ou « désolé ».",
  "Consacrez huit minutes à une scène qui commence par un coup inattendu à la porte.",
  "Écrivez 100 mots du point de vue d'un objet qui a changé de propriétaire.",
  "Écrivez des retrouvailles en moins de 200 mots sans expliquer pourquoi les personnages se sont séparés.",
  "Écrivez une scène en 12 répliques sans incises de dialogue.",
  "Écrivez une scène de 100 mots où le temps contredit l'humeur du personnage.",
  "Décrivez le secret d'un personnage uniquement à travers le contenu de son sac, en moins de 150 mots.",
  "Écrivez deux versions d'une même scène de 80 mots : l'une pleine d'espoir, l'autre mystérieuse.",
] as const;
