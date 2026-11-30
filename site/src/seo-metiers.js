// Pages métiers « nationales » (Karl, 30/11/2026 : être trouvé partout en France, sur Google et dans ChatGPT).
// Chaque page : réponse courte en tête, ce qui coince, la recette avec les VRAIS prix du catalogue, questions fréquentes (+ données FAQPage).
// Aucun chiffre inventé, aucune marque concurrente citée.
const P = {
  site: ["Site classique", "490 € HT, puis 29 € HT / mois"],
  commande: ["Site + commande en ligne", "990 € HT, puis 49 € HT / mois, zéro commission sur vos ventes"],
  seo: ["Option Référencement Google", "99 € HT / mois"],
  articles: ["Option Articles SEO automatisés", "49 € HT / mois"],
  avis: ["E-réputation & visibilité locale", "29,90 € HT / mois"],
  jeu: ["Jeux-concours par QR code", "29,90 € HT / mois (+ 10 € pour les jeux d'événements)"],
  vip: ["Espace VIP & fidélité", "29,90 € HT / mois"],
  pack: ["Formule complète : jeux + événements + espace VIP", "49,90 € HT / mois"],
};

export const METIERS_SEO = {
  restaurants: {
    h1: "Site internet et communication pour restaurant et pizzeria",
    titre: "Site internet restaurant & pizzeria pas cher, commande en ligne sans commission",
    desc: "Site de restaurant dès 490 € HT, commande en ligne sans commission sur vos ventes, avis Google et jeux-concours pour faire revenir vos clients. Prix annoncés avant.",
    court: "Pour un restaurant ou une pizzeria, Kokoricool crée un site à vos couleurs dès 490 € HT (puis 29 € HT / mois), ou un site avec commande en ligne à 990 € HT (puis 49 € HT / mois) sans commission sur vos ventes. On ajoute de quoi récolter des avis Google et faire revenir vos clients avec des jeux-concours par QR code.",
    soucis: ["Les plateformes de livraison prennent une commission sur chaque commande.", "Les clients choisissent sur Google Maps : peu d'avis, c'est moins de couverts.", "Les soirs creux, la salle reste vide alors que vos clients habitués sont tout près."],
    recette: ["commande", "avis", "jeu", "seo"],
    pourquoi: "Kokoricool est née chez des restaurateurs : Speedy Pizz & Co, notre pizzeria, utilise nos outils au quotidien. On sait ce que coûte une commission et ce que vaut un avis.",
    faq: [
      ["Combien coûte un site internet pour un restaurant ?", "Chez Kokoricool, un site de restaurant coûte 490 € HT à la création, puis 29 € HT par mois pour l'hébergement, la maintenance et les mises à jour. Avec la commande en ligne, c'est 990 € HT puis 49 € HT par mois."],
      ["La commande en ligne prend-elle une commission ?", "Non. Vous payez votre site et son abonnement, c'est tout : aucune commission sur vos ventes, contrairement aux plateformes de livraison."],
      ["Comment avoir plus d'avis Google pour mon restaurant ?", "Deux solutions : un jeu-concours par QR code au comptoir, où vos clients jouent sur leur téléphone et sont invités à laisser un avis (29,90 € HT par mois), ou l'offre E-réputation, qui demande un avis après chaque visite et soigne votre fiche Google (29,90 € HT par mois)."],
      ["Combien de temps pour avoir mon site ?", "Dès que nous avons vos textes, photos et votre carte, nous créons le site et vous le validez avant la mise en ligne. Deux allers-retours de corrections sont compris."],
    ],
  },
  artisans: {
    h1: "Site internet pour artisan : être trouvé et appelé près de chez vous",
    titre: "Création de site internet pour artisan, prix annoncé : 490 € HT",
    desc: "Site internet d'artisan dès 490 € HT, référencement Google local, avis clients : être trouvé quand on cherche un artisan près de chez soi. Prix annoncés avant.",
    court: "Pour un artisan, Kokoricool crée un site professionnel dès 490 € HT (puis 29 € HT / mois) : vos travaux en photos, vos zones d'intervention, un formulaire de demande de devis. En option, le référencement Google à 99 € HT / mois vous fait apparaître quand un client cherche votre métier dans votre secteur.",
    soucis: ["Les clients comparent avant d'appeler : sans site ni avis, ils appellent le voisin.", "Les sites de mise en relation revendent vos contacts à plusieurs artisans.", "Pas le temps de s'occuper de sa com entre deux chantiers."],
    recette: ["site", "seo", "avis", "articles"],
    pourquoi: "Nous travaillons avec un réseau d'artisans (Yellow Travaux) : nous savons qu'un artisan veut des demandes de devis sérieuses, pas un site compliqué à gérer.",
    faq: [
      ["Combien coûte un site internet pour un artisan ?", "490 € HT à la création, puis 29 € HT par mois (hébergement, sécurité, mises à jour). Le prix est annoncé avant, sans surprise."],
      ["Comment être trouvé sur Google dans ma ville ?", "Avec une fiche Google soignée, des avis clients et des pages qui parlent de votre métier dans vos villes d'intervention. C'est l'option Référencement Google, 99 € HT par mois."],
      ["Puis-je modifier mon site moi-même ?", "Oui : vous avez un espace pour changer vos textes et vos photos, et ajouter des réalisations."],
      ["Le nom de domaine m'appartient-il ?", "Oui. Il est enregistré à votre nom (environ 10 € par an) : il reste à vous, même si vous arrêtez l'abonnement."],
    ],
  },
  commerces: {
    h1: "Communication pour commerce de proximité : faire revenir vos clients",
    titre: "Jeux-concours QR code, fidélité et avis Google pour commerçants",
    desc: "Commerçants : jeux-concours par QR code, carte de fidélité sur téléphone, avis Google et site internet. Dès 29,90 € HT / mois, sans engagement. Prix annoncés avant.",
    court: "Pour un commerce de proximité, Kokoricool installe un jeu-concours par QR code (29,90 € HT / mois) qui fait revenir les clients et récolte des avis Google, un espace VIP avec carte de fidélité sur téléphone (29,90 € HT / mois), ou les deux avec les jeux d'événements dans la formule complète à 49,90 € HT / mois. Sans engagement.",
    soucis: ["Un client satisfait revient… quand il y pense.", "Les avis Google font la différence avec la boutique d'à côté.", "Les cartes de fidélité en carton se perdent."],
    recette: ["pack", "jeu", "vip", "avis", "site"],
    pourquoi: "Nos jeux-concours et notre espace VIP reposent sur ZeBooster, la plateforme que nous avons créée pour les commerçants.",
    faq: [
      ["Comment fonctionne le jeu-concours par QR code ?", "Le client flashe le QR code au comptoir, joue sur son téléphone et peut gagner un lot choisi par vous. Il est invité à laisser un avis Google : vous gagnez des avis et des clients qui reviennent."],
      ["Combien ça coûte ?", "29,90 € HT par mois pour les jeux-concours, 29,90 € HT pour l'espace VIP, ou 49,90 € HT pour la formule complète avec tous les jeux d'événements (Noël, Pâques, fête des mères…). Sans engagement."],
      ["Faut-il une application ?", "Non. Tout se passe dans le navigateur du téléphone, rien à installer pour vos clients."],
      ["Puis-je arrêter quand je veux ?", "Oui, ces abonnements sont sans engagement et résiliables à tout moment, avec effet à la fin du mois."],
    ],
  },
  immobilier: {
    h1: "Site internet et visibilité pour agence immobilière",
    titre: "Site internet agence immobilière, pages par ville et référencement local",
    desc: "Agences immobilières : site à vos couleurs dès 490 € HT, pages par ville et référencement Google pour recevoir des mandats vendeurs. Prix annoncés avant.",
    court: "Pour une agence immobilière, Kokoricool crée un site dès 490 € HT (puis 29 € HT / mois) et ajoute le référencement Google (99 € HT / mois) et des articles automatiques sur le marché local (49 € HT / mois) pour apparaître quand un propriétaire cherche à vendre dans votre secteur.",
    soucis: ["Les vendeurs choisissent l'agence qu'ils trouvent en premier sur Google.", "Les portails d'annonces coûtent cher et mettent toutes les agences côte à côte.", "Écrire régulièrement sur son marché local prend du temps."],
    recette: ["site", "seo", "articles", "avis"],
    pourquoi: "Nous construisons les outils d'un réseau immobilier (Yellow Immo) : nous connaissons l'importance des mandats vendeurs et des pages par ville.",
    faq: [
      ["Combien coûte un site pour une agence immobilière ?", "490 € HT à la création, puis 29 € HT par mois. Les options référencement (99 € HT / mois) et articles (49 € HT / mois) s'ajoutent si vous le souhaitez."],
      ["Comment recevoir plus de demandes d'estimation ?", "Avec des pages par ville et par quartier, une fiche Google soignée, des avis clients et un formulaire d'estimation simple sur votre site."],
      ["Les articles sont-ils écrits automatiquement ?", "Oui, des articles de conseils et d'actualité locale sont publiés régulièrement sur votre site, sans que vous ayez à les écrire."],
      ["Peut-on afficher nos annonces ?", "Oui, c'est possible sur un site sur mesure : nous vous faisons un devis, avec un prix annoncé avant."],
    ],
  },
  hebergements: {
    h1: "Site de réservation pour gîte, chambre d'hôtes et hébergement insolite",
    titre: "Site internet pour gîte et hébergement : réservations en direct",
    desc: "Gîtes, chambres d'hôtes, hébergements insolites : site à vos couleurs dès 490 € HT, avis Google et visibilité pour recevoir des réservations en direct, sans commission.",
    court: "Pour un gîte, une chambre d'hôtes ou un hébergement insolite, Kokoricool crée un site dès 490 € HT (puis 29 € HT / mois) avec de belles photos, vos disponibilités et un formulaire de réservation, pour recevoir des réservations en direct sans commission. Les avis Google et le référencement font le reste.",
    soucis: ["Les plateformes de réservation prennent une commission sur chaque nuit.", "Les voyageurs vérifient les avis et les photos avant de réserver.", "Sans site, impossible de fidéliser les clients qui reviennent."],
    recette: ["site", "avis", "seo", "articles"],
    pourquoi: "Nous gérons nous-mêmes des Hébergements insolites à Vendôme : leur site et leurs réservations, c'est nous.",
    faq: [
      ["Combien coûte un site pour un gîte ?", "490 € HT à la création, puis 29 € HT par mois pour l'hébergement, la maintenance et les mises à jour."],
      ["Puis-je recevoir des réservations sans commission ?", "Oui : les réservations faites sur votre site vous arrivent en direct, sans commission prélevée par Kokoricool."],
      ["Mon calendrier Airbnb ou Booking peut-il être affiché ?", "C'est possible par un lien de calendrier (iCal) : on en parle ensemble avant, et si c'est en plus de la formule, le prix est annoncé avant."],
      ["Comment avoir plus d'avis ?", "Avec l'offre E-réputation (29,90 € HT / mois) : demande d'avis après chaque séjour et fiche Google soignée."],
    ],
  },
};

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function corpsMetierSeo(cle, nomMetier) {
  const m = METIERS_SEO[cle]; if (!m) return null;
  const corps = `<section class="hero"><div class="wrap"><p class="fil"><a href="/">Accueil</a> › ${esc(nomMetier)}</p><p class="sur">${esc(nomMetier)} · partout en France</p><h1>${esc(m.h1)}</h1>
<p class="intro">${esc(m.court)}</p><p><a class="btn" href="/panier">Voir les offres et commander</a> <a class="btn" style="background:#fff;color:var(--bleu);box-shadow:inset 0 0 0 2px var(--bleu)" href="/contact?metier=${cle}">Être rappelé</a></p></div></section>
<section><div class="wrap"><h2>Ce qui coince, en général</h2><ul class="points">${m.soucis.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
<h2>Notre recette, prix compris</h2><div class="grille">${m.recette.map((k) => `<a class="carte" href="/panier"><b>${esc(P[k][0])}</b><span>${esc(P[k][1])}</span></a>`).join("")}</div>
<p style="margin-top:14px;color:var(--doux)">Prix hors taxes, annoncés avant. Détail et commande en ligne sur <a href="/panier">Nos offres</a>. Conditions : <a href="/cgv">CGV</a>.</p>
<h2>Pourquoi nous ?</h2><p>${esc(m.pourquoi)} Kokoricool est une agence de communication 100 % française basée à Vendôme (Loir-et-Cher), qui travaille avec des clients partout en France, à distance.</p>
<h2>Questions fréquentes</h2>${m.faq.map(([q, r]) => `<h3 style="font-size:18px;margin:18px 0 4px">${esc(q)}</h3><p>${esc(r)}</p>`).join("")}
<p style="margin-top:26px"><a class="btn" href="/contact?metier=${cle}">Parlons de votre projet</a></p></div></section>`;
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: m.faq.map(([q, r]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: r } })) };
  return { corps, titre: `${m.titre} · Kokoricool`, desc: m.desc, faq };
}
