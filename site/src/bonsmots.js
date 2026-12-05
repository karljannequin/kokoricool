// ===== Les petits messages positifs glissés entre les actus de la Gazette (Karl, 04/12/2026) =====
// Règle : uniquement des faits vérifiés, chacun avec sa source officielle. Jamais de chiffre inventé.
// Pour en ajouter : une ligne [emoji, type, texte, nom de la source, lien de la source].
export const BONS_MOTS = [
  // Conseils du quotidien (Karl, 05/12/2026 : « des trucs vrais »), chacun avec sa source officielle
  ["🪟", "Le conseil du jour", "Au réveil, on ouvre les fenêtres ! Aérer son logement au moins 10 minutes par jour, même en hiver, renouvelle l'air intérieur.", "ADEME (Agence de la transition écologique)", "https://agirpourlatransition.ademe.fr/particuliers/maison/qualite-lair-interieur"],
  ["🌡️", "Le conseil du jour", "19 °C dans les pièces à vivre et un peu moins dans les chambres : c'est la température conseillée pour être bien chez soi sans gaspiller.", "ADEME (Agence de la transition écologique)", "https://agirpourlatransition.ademe.fr/particuliers/maison/economies-denergie/bien-chauffer-logement"],
  ["🔌", "Le conseil du jour", "Les appareils laissés en veille consomment de l'électricité pour rien : une multiprise à interrupteur, et on éteint tout d'un geste.", "ADEME (Agence de la transition écologique)", "https://agirpourlatransition.ademe.fr/particuliers/maison/economies-denergie"],
  ["🧼", "Le conseil du jour", "Se laver les mains au savon pendant 30 secondes, plusieurs fois par jour : le geste simple qui protège le mieux des virus de l'hiver.", "Santé publique France", "https://www.santepubliquefrance.fr/"],
  ["☀️", "Le conseil du jour", "Prendre la lumière du jour le matin aide notre horloge interne à se régler : on dort mieux le soir. Une petite marche après le petit-déjeuner ?", "Inserm", "https://www.inserm.fr/dossier/sommeil/"],
  ["🚶", "Le conseil du jour", "Pas besoin de tout faire d'un coup : 10 minutes de marche, trois fois dans la journée, ça compte aussi pour bouger plus.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/bouger-plus"],
  ["🥶", "Le conseil du jour", "Quand il fait froid, on pense aux voisins âgés ou isolés : un coup de fil ou une visite, ça fait toujours du bien.", "Ministère de la Santé (grand froid)", "https://sante.gouv.fr/"],
  ["🚶", "Le saviez-vous ?", "30 minutes d'activité physique par jour, comme une bonne marche, c'est ce que conseillent les autorités de santé pour les adultes.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/bouger-plus"],
  ["💪", "Le saviez-vous ?", "L'Organisation mondiale de la santé recommande aux adultes 150 à 300 minutes d'activité modérée par semaine. Une balade au bord du Loir, ça compte !", "Organisation mondiale de la santé", "https://www.who.int/fr/news-room/fact-sheets/detail/physical-activity"],
  ["🧒", "Le saviez-vous ?", "Pour les enfants et les ados, c'est au moins 60 minutes d'activité physique par jour. Vélo, foot, cache-cache : tout est bon.", "Organisation mondiale de la santé", "https://www.who.int/fr/news-room/fact-sheets/detail/physical-activity"],
  ["🍎", "Le saviez-vous ?", "Au moins 5 fruits et légumes par jour : frais, surgelés ou en conserve, ils comptent tous.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/manger-mieux"],
  ["🥜", "Le saviez-vous ?", "Une petite poignée de fruits à coque sans sel ajouté (noix, noisettes, amandes) par jour fait partie des repères d'une alimentation équilibrée.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/manger-mieux"],
  ["🫘", "Le saviez-vous ?", "Les légumes secs (lentilles, pois chiches, haricots) sont conseillés au moins 2 fois par semaine.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/manger-mieux"],
  ["🪑", "Le défi du jour", "Assis depuis longtemps ? Les autorités de santé conseillent de se lever et de bouger quelques minutes au moins toutes les 2 heures.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/bouger-plus"],
  ["🪜", "Le défi du jour", "Aujourd'hui, on prend l'escalier plutôt que l'ascenseur ? C'est de l'activité physique qui compte dans la journée.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/bouger-plus"],
  ["😴", "Le saviez-vous ?", "Un adulte a besoin en moyenne de 7 à 9 heures de sommeil par nuit. Ce soir, on se couche un peu plus tôt ?", "Inserm", "https://www.inserm.fr/dossier/sommeil/"],
  ["💧", "Le saviez-vous ?", "La seule boisson indispensable, c'est l'eau, à volonté, au cours et en dehors des repas.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/manger-mieux"],
  ["🧠", "Le saviez-vous ?", "L'activité physique régulière réduit le risque de dépression et d'anxiété, et améliore la qualité du sommeil.", "Organisation mondiale de la santé", "https://www.who.int/fr/news-room/fact-sheets/detail/physical-activity"],
  ["❤️", "Le saviez-vous ?", "Bouger régulièrement réduit le risque de maladies cardiovasculaires, de diabète de type 2 et de certains cancers.", "Organisation mondiale de la santé", "https://www.who.int/fr/news-room/fact-sheets/detail/physical-activity"],
  ["🌞", "Le saviez-vous ?", "Après le solstice d'hiver, autour du 21 décembre, les jours recommencent à rallonger. Le meilleur reste à venir !", "Institut de mécanique céleste (IMCCE)", "https://www.imcce.fr/"],
  ["🐦", "Le saviez-vous ?", "Le rouge-gorge est l'un des rares oiseaux à chanter aussi en plein hiver. Tendez l'oreille au jardin !", "LPO (Ligue pour la protection des oiseaux)", "https://www.lpo.fr/"],
  ["🦔", "Le saviez-vous ?", "Le hérisson hiberne pendant l'hiver : un tas de feuilles au fond du jardin peut lui servir de refuge.", "LPO (Ligue pour la protection des oiseaux)", "https://www.lpo.fr/"],
  ["🌳", "Le saviez-vous ?", "Les espaces verts et la nature près de chez soi sont associés à une meilleure santé physique et mentale.", "Organisation mondiale de la santé (Europe)", "https://www.who.int/europe/fr"],
  ["🚲", "Le défi du jour", "Un petit trajet ? On le fait à pied ou à vélo : c'est bon pour la santé, le porte-monnaie et l'air de la ville.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/bouger-plus"],
  ["🍳", "Le défi du jour", "Ce soir, on cuisine maison avec des produits de saison du marché ? Fait maison, c'est meilleur et souvent moins cher.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/manger-mieux"],
  ["📵", "Le défi du jour", "Une heure sans écran avant de dormir : c'est un des conseils des spécialistes pour mieux trouver le sommeil.", "Inserm", "https://www.inserm.fr/dossier/sommeil/"],
  ["🤝", "Le défi du jour", "Un petit bonjour au voisin, un merci au commerçant : ça ne coûte rien et ça fait la journée de quelqu'un.", "La Gazette vendômoise", ""],
  ["📞", "Le défi du jour", "Et si on appelait aujourd'hui quelqu'un qu'on n'a pas eu au téléphone depuis longtemps ?", "La Gazette vendômoise", ""],
  ["🛍️", "Le défi du jour", "Acheter chez un commerçant du coin, c'est faire vivre sa ville. La Fédération du Commerce Vendômois propose même des chèques cadeaux locaux.", "Fédération du Commerce Vendômois", "https://achetezvendomois.fr/"],
  ["🏰", "Fierté vendômoise", "Le maréchal de Rochambeau, héros de l'indépendance américaine aux côtés de George Washington, est né à Vendôme en 1725. Sa statue veille place Saint-Martin.", "Ville de Vendôme", "https://www.vendome.eu/"],
  ["📚", "Fierté vendômoise", "Honoré de Balzac a été élève au collège des Oratoriens de Vendôme de 1807 à 1813. Il en a tiré son roman Louis Lambert.", "Office de tourisme de Vendôme", "https://www.vendome-tourisme.fr/"],
  ["⛪", "Fierté vendômoise", "L'abbaye de la Trinité de Vendôme a été fondée au XIe siècle. Son clocher roman, séparé de l'église, est l'un des plus remarquables de France.", "Base Mérimée (ministère de la Culture)", "https://pop.culture.gouv.fr/"],
  ["🌹", "Fierté du coin", "Le poète Pierre de Ronsard est né en 1524 au manoir de la Possonnière, à Couture-sur-Loir, à deux pas du Vendômois.", "Base Mérimée (ministère de la Culture)", "https://pop.culture.gouv.fr/"],
  ["🚄", "Fierté vendômoise", "Grâce à la gare TGV Vendôme – Villiers-sur-Loir, Paris est à moins d'une heure de train.", "SNCF Connect", "https://www.sncf-connect.com/"],
  ["🏯", "Fierté vendômoise", "Les ruines du château de Vendôme, sur la colline, offrent une des plus belles vues sur la ville et la vallée du Loir.", "Office de tourisme de Vendôme", "https://www.vendome-tourisme.fr/"],
  ["🍇", "Fierté du coin", "La vallée du Loir a ses vins d'appellation : coteaux-du-vendômois, coteaux-du-loir et jasnières.", "INAO", "https://www.inao.gouv.fr/"],
  ["🍏", "De saison", "Décembre : pommes, poires, clémentines, kiwis, choux, poireaux, carottes et courges sont de saison. Direction le marché !", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/manger-mieux/la-fabrique-a-menus/calendrier-des-fruits-et-legumes-de-saison"],
  ["🥕", "De saison", "En hiver, les légumes racines (carottes, navets, panais, betteraves) sont à leur meilleur prix et pleins de saveur.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/manger-mieux/la-fabrique-a-menus/calendrier-des-fruits-et-legumes-de-saison"],
  ["📖", "Bon plan", "L'inscription dans les médiathèques des Territoires vendômois permet d'emprunter livres, BD et films près de chez vous.", "Territoires vendômois", "https://www.territoiresvendomois.fr/"],
  ["🌿", "Le saviez-vous ?", "Marcher dehors à la lumière du jour, surtout le matin, aide l'horloge interne et favorise un meilleur sommeil le soir.", "Inserm", "https://www.inserm.fr/dossier/sommeil/"],
  ["🧘", "Le défi du jour", "Trois grandes respirations lentes, maintenant : inspirez par le nez, soufflez doucement. Ça va mieux, non ?", "La Gazette vendômoise", ""],
  ["🎶", "Le saviez-vous ?", "Vendôme a sa scène conventionnée, L'Hectare, qui programme théâtre, danse, cirque et musique toute l'année.", "L'Hectare", "https://www.lhectare.fr/"],
  ["🫶", "Le saviez-vous ?", "Le Vendômois compte des dizaines d'associations actives : sport, culture, solidarité… Il y en a forcément une pour vous dans la Gazette.", "Journal officiel des associations", "https://www.journal-officiel.gouv.fr/pages/associations-recherche/"],
  ["🌅", "Le défi du jour", "Ce week-end, on va voir le coucher du soleil depuis les hauteurs du château ? L'heure exacte est dans les petits bonheurs du jour.", "La Gazette vendômoise", ""],
  ["🍵", "Le saviez-vous ?", "Les autorités de santé conseillent de limiter les boissons sucrées : un verre d'eau aromatisé avec une rondelle de citron, c'est tout aussi rafraîchissant.", "Manger Bouger (Santé publique France)", "https://www.mangerbouger.fr/manger-mieux"]
];

// Le message du jour, à la position n : tourne chaque jour, jamais deux fois le même dans la page
export function bonMot(jour, n) {
  return BONS_MOTS[(jour * 3 + n) % BONS_MOTS.length];
}
