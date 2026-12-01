import type { matchupChoices } from "../../../config/generatorOptions";

export const rouletteLocations = [
  "un jardin sur un toit",
  "une laverie à minuit",
  "un observatoire abandonné",
  "une librairie itinérante",
  "un train qui ne s'arrête jamais",
];

export const rouletteObjects = [
  "une tasse fêlée",
  "une clé étrangement chaude",
  "un parapluie accompagné d'un mot",
  "un bocal de petites grues en papier",
  "une horloge à treize heures",
];

export const rouletteConstraints = [
  "Chaque phrase doit mentionner une couleur différente.",
  "Une oie très autoritaire doit interrompre la scène deux fois.",
  "Personne n'a le droit de remarquer les meubles qui flottent.",
  "La personne qui raconte confond sans cesse métaphores et événements réels.",
  "Le personnage le plus raisonnable est une plante d'intérieur.",
];

export const situations = {
  debate:
    "Convainquez un conseil de chats parlants que les parapluies devraient être autorisés.",
  survival:
    "Trouvez un abri, de quoi manger et le chemin du retour dans une forêt dont les sentiers changent de place.",
  contest:
    "Remportez la chasse au trésor impossible d'une fête locale avec une seule carte très peu fiable.",
} satisfies Record<(typeof matchupChoices)[number]["value"], string>;

export const personalities = [
  "patient",
  "curieux",
  "têtu",
  "généreux",
  "observateur",
  "impulsif",
  "plein d'esprit",
  "idéaliste",
  "réservé",
  "ingénieux",
];

export const roles = [
  "un courrier qui livre les lettres que personne d'autre ne veut porter",
  "un archiviste qui restaure des cartes abîmées",
  "un médiateur malgré lui entre des quartiers rivaux",
  "un jardinier qui protège une serre communautaire",
  "un musicien qui recueille des chansons populaires oubliées",
];
