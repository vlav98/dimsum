import type { enUS } from "./en-US";

export const fr = {
  noPrompt: "Ce message ne contient aucune idée à enregistrer.",
  visibilityGuild:
    "Vous et les administrateurs de ce serveur pouvez la consulter dans le tableau de bord.",
  visibilityPrivate: "Vous seul pouvez la consulter dans le tableau de bord.",
  promptSaved: "Idée enregistrée. {visibility}",
  promptAlreadySaved: "Vous avez déjà enregistré cette idée.",
  saveFailed: "L'idée n'a pas pu être enregistrée. Veuillez réessayer.",
  promptMissing:
    "Cette idée enregistrée est introuvable dans votre bibliothèque.",
  displayFailed: "L'idée enregistrée n'a pas pu être affichée.",
  generationFailed: "La génération a échoué. Veuillez réessayer.",
  commandMissing: "Cette commande est introuvable. Veuillez réessayer.",
  saveButton: "Enregistrer l'idée",
  dailyChallengeTitle: "Défi d'écriture du jour | {date} UTC",
  dailyPromptTitle: "Idée d'histoire du jour | {date} UTC",
  dailyChallengeFooter:
    "Le même défi pour tout le monde aujourd'hui. Change à minuit UTC.",
  challengeTitle: "Un petit défi pour repartir de zéro",
  tagTitle: "Vos contraintes d'écriture",
  twistTitle: "Un changement de direction",
  namesTitle: "Des noms pour votre prochain personnage",
  storyTitle: "Votre histoire commence ici",
  storyDescription: "Dans {setting}, {trope}\n\n{mood}",
  storyUniverse: "Univers",
  storyMood: "Ambiance",
  storyTrope: "Thème",
  helpTitle: "✨ DimSum | Outils créatifs et communautaires",
  helpDescription:
    "Les générateurs utilisent des listes locales. Enregistrez vos idées avec le bouton prévu.",
  helpFooter:
    "Configurez le salon d'écriture avant de publier une idée de groupe.",
  helpEntry: "/aide — Parcourez les commandes de DimSum par catégorie",
  helpFailed: "L'aide n'a pas pu être chargée. Veuillez réessayer.",
} satisfies Record<keyof typeof enUS, string>;
