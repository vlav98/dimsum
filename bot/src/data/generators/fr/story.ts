import type {
  moods,
  tropes,
  universes,
} from "../../../config/generatorOptions";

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
