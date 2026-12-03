/* Les noms affichés partout dans l'espace membre. Un seul endroit à
   modifier quand l'offre ou l'outil changent de nom. */

export const MARQUE = 'ACE Club'

// L'offre, telle qu'elle figure sur la page de vente : le programme de
// 10 jours pour vendre son premier site.
export const OFFRE = 'Programme 10 jours'

// La durée du programme, telle que la page de vente l'annonce. Elle reste
// dans les textes de l'espace (« ton workshop de 10 jours ») : ne pas la
// confondre avec les jours du workshop ci-dessous.
export const JOURS_PROGRAMME = 10

// Le workshop « Atelier » : un jour 0 ouvert à tous, puis 7 jours. Le jour 1
// s'ouvre à l'inscription, puis un jour de plus à chaque minuit chez l'élève.
// C'est la base qui compte les jours (workshop_jour, plafond 7) : ce nombre
// ne sert qu'à l'affichage des compteurs (« Jour 3 / 7 »).
export const JOURS_WORKSHOP = 7

// Le logiciel IA partenaire, dans lequel l'élève construit ses sites.
// Il est nommé dans l'espace membre ; la page de vente dit « logiciel IA partenaire ».
// Écrit pour se lire dans une phrase : « colle ce prompt dans Base44 ».
export const OUTIL = 'Base44'

// Ce que l'élève construit pendant le workshop : son app de travail dans
// Base44. Écrit pour se lire après « ton » : « ton app Atelier prend forme ».
export const APP = 'app Atelier'

// Le coach IA n'a pas de lien ici : l'élève le construit au jour 1 du
// workshop, dans son app Atelier, et le branche lui-même sur WhatsApp.

// L'accompagnement ACE Club, proposé dans l'espace membre.
// [À VALIDER avec le client : à quel moment et comment]. Aujourd'hui la
// carte apparaît quand tous les jours du workshop sont ouverts, ou quand
// tous les modules de la formule sont vus.
// Le texte se règle dans le back-office (onglet Accompagnement, table
// prochaines_etapes) ; ces valeurs ne servent que si la base n'a rien.
// Aucun prix, aucun chiffre de revenus, aucune promesse de gain.
export const ACCOMPAGNEMENT = {
  eyebrow: 'Accompagnement ACE Club',
  titre: "Rejoins l'accompagnement ACE Club",
  texte: "[À FOURNIR : ce que contient l'accompagnement, en deux ou trois phrases]",
  bouton: "Rejoindre l'accompagnement",
  lien: '', // [À FOURNIR]
}
