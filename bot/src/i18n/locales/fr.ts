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
  helpEntry: "/help — Parcourez les commandes de DimSum par catégorie",
  helpFailed: "L'aide n'a pas pu être chargée. Veuillez réessayer.",
  unnamedOC: "Personnage sans nom",
  adoptionButton: "Adopter ce personnage",
  adoptionClaimedButton: "Adopté",
  adoptionInvalid: "Cette proposition d'adoption est invalide.",
  adoptionMissing: "Cette proposition d'adoption est introuvable.",
  adoptionOwnClaim:
    "Vous avez déjà adopté ce personnage. Il reste à vous même si vous supprimez sa fiche enregistrée.",
  adoptionOtherClaim: "Une autre personne a déjà adopté ce personnage.",
  adoptionFailed: "Le personnage n'a pas pu être adopté. Veuillez réessayer.",
  adoptionSuccess:
    "Personnage adopté ! Retrouvez sa fiche avec /library prompt saved ou dans votre bibliothèque du tableau de bord.",
  adoptionClaimedBy: "Adopté par <@{userId}>",
  adoptionUpdateFailed:
    "Votre adoption est enregistrée, mais le message public n'a pas pu être mis à jour. Les autres adoptions restent bloquées.",
  adoptionGuildOnly: "Utilisez /library oc adopt dans un serveur.",
  adoptionSavedMissing:
    "Ce personnage enregistré est introuvable dans votre bibliothèque. Choisissez-en un avec l'option de personnage enregistré.",
  adoptionTitle: "Un personnage en quête d'une nouvelle histoire",
  adoptionSavedFooter:
    "La première adoption l'emporte. La personne d'origine conserve sa copie enregistrée.",
  adoptionNewFooter:
    "La première adoption l'emporte. La fiche sera enregistrée dans votre bibliothèque.",
  adoptionCreateFailed:
    "La proposition d'adoption n'a pas pu être créée. Veuillez réessayer.",
  savedAll: "Tous",
  savedPrevious: "Précédent",
  savedNext: "Suivant",
  savedDelete: "Supprimer",
  savedTitle: "Vos idées enregistrées",
  savedFilteredTitle: "Idées enregistrées : {kind}",
  savedEmpty: "Vous n'avez encore aucune idée enregistrée pour ce filtre.",
  savedFooter: "{kind} | Page {page} sur {total} | {date}",
  savedChooseFilter: "Choisissez un autre filtre pour consulter vos idées.",
  savedOtherOwner:
    "Ces idées enregistrées appartiennent à une autre personne. Utilisez /library prompt saved pour consulter les vôtres.",
  savedInvalid: "Ce contrôle est invalide. Relancez /library prompt saved.",
  savedDeleted: "Idée enregistrée supprimée.",
  savedAlreadyDeleted: "Cette idée a déjà été supprimée.",
  savedUpdateFailed:
    "Vos idées enregistrées n'ont pas pu être mises à jour. Relancez /library prompt saved.",
  savedLoadFailed: "Vos idées enregistrées n'ont pas pu être chargées.",
  matchupSavedMissing:
    "Ce personnage enregistré est introuvable. Choisissez-en un dans les suggestions ou saisissez une description.",
  rouletteTitle: "Roulette d'écriture",
  rouletteLocation: "Lieu",
  rouletteObject: "Objet",
  rouletteConstraint: "Contrainte absurde",
  matchupTitle: "Rencontre de personnages",
  matchupFirst: "Premier personnage",
  matchupSecond: "Second personnage",
  matchupSituation: "Situation",
  matchupFooter:
    "Aucun gagnant n'est désigné. Laissez les personnages et la communauté décider de la suite.",
  artChallengeTitle: "Dessinez avec cette palette",
  artChallengeDescription:
    "Créez une étude avec cette palette {harmony} et la référence dans le fil.\n\nRéférence masquée : {hide}\nDate limite : {end}\nPubliez votre travail dans le fil avant la date limite.",
  artChallengeColors: "Couleurs",
  artChallengePreparing:
    "Préparation du défi ; veuillez attendre son lancement.",
  artChallengePreparingReference: "Préparation de la référence",
  artChallengeVisible:
    "Référence visible jusqu'à {hide}. Publiez votre étude avant {end}.",
  artChallengeExpired:
    "Le défi n'a pas pu commencer avant la fin de la période d'observation.",
  artChallengeExpiredReply:
    "La période d'observation s'est terminée avant le lancement du défi : {url}",
  artChallengeStarted:
    "Défi lancé. Rejoignez le fil pour voir la référence et partager votre étude.",
  artChallengeStartedReply: "Défi lancé : {url}",
  artChallengeIncomplete: "Le défi n'a pas pu être complètement lancé.",
  artChallengeFailed:
    "Le défi de dessin n'a pas pu être lancé. Vérifiez Unsplash et les permissions du bot dans le salon.",
  artChallengeGuildOnly:
    "Utilisez cette commande dans un salon textuel ou d'annonces d'un serveur.",
  artChallengePermissions:
    "DimSum doit pouvoir voir et envoyer des messages, créer des fils publics, y envoyer des messages, lire l'historique, intégrer des liens et joindre des fichiers dans ce salon.",
  artChallengeNoKey: "La clé d'accès Unsplash n'est pas configurée.",
  artChallengeNoReference:
    "Aucune référence de pose trouvée sur Unsplash. Veuillez réessayer plus tard.",
  artChallengeHidden:
    "La période d'observation est terminée. Date limite : {end}.",
  artChallengeReferenceEnded: "Période d'observation terminée",
  artChallengeEnding:
    "La période d'observation est terminée. Le défi se termine plus tôt.",
  artChallengeSubmitBy:
    "La période d'observation est terminée. Publiez votre étude avant {end}.",
  artChallengeEndedEarly: "Ce défi s'est terminé plus tôt.",
  artChallengeManagerEnded:
    "Une personne responsable du serveur a terminé le défi plus tôt. Merci pour vos études !",
  artChallengeEnded:
    "La date limite est passée. Merci d'avoir partagé vos études !",
  artChallengeUpdated:
    "Une personne responsable du serveur a modifié les échéances. Date limite : {end}.",
  communityGuildMissing: "DimSum n'est pas présent sur ce serveur.",
  communityInvalidChannel:
    "Choisissez un salon textuel ou d'annonces de ce serveur.",
  communityBotPermissions:
    "DimSum doit pouvoir voir le salon d'écriture, y envoyer des messages et intégrer des liens.",
  communityGuildOnly: "Utilisez /community write groupprompt dans un serveur.",
  communityConfigure:
    "Demandez à une personne responsable du serveur de configurer un salon avec /admin config writingchannel ou le tableau de bord.",
  communityMemberPermissions:
    "Vous devez pouvoir voir le salon d'écriture configuré et y envoyer des messages.",
  communityTitle: "Une idée, mille histoires",
  communityFooter:
    "Publiez votre propre interprétation dans ce salon. Il n'y a pas de réponse unique.",
  communityPosted: "Idée communautaire publiée : {url}",
  communityFailed:
    "L'idée communautaire n'a pas pu être publiée. Demandez à une personne responsable de vérifier les permissions du salon.",
  writingChannelPermission:
    "Vous devez avoir la permission Gérer le serveur pour configurer un salon d'écriture.",
  writingChannelSaved:
    "Les idées communautaires seront publiées dans <#{channelId}>.",
  writingChannelFailed: "Le salon d'écriture n'a pas pu être enregistré.",
  poseTitle: "Référence de pose",
  poseCredit:
    "Photo de [{name}]({photographerUrl}) sur [Unsplash]({unsplashUrl}).",
  poseNoKey:
    "Les références de pose sont indisponibles : la clé d'accès Unsplash n'est pas configurée.",
  poseFetchFailed:
    "Impossible de récupérer une référence de pose sur Unsplash. Veuillez réessayer plus tard.",
  paletteTitle: "Palette {harmony}",
  paletteExpanded:
    "L'harmonie {harmony} nécessite {count} couleurs ; la palette a donc été agrandie.",
} satisfies Record<keyof typeof enUS, string>;
