// Section « Nos Métiers » (Karl, 29/11/2026, sa maquette) : 6 métiers en 3 x 2, photo + icône + titre + texte.
// Animation au défilement : chaque carte apparaît (photo dévoilée, icône qui saute, titre qui glisse, trait rouge qui se dessine).
// Clic = fenêtre de détail (points, prix) avec « Commander en ligne » (panier) ; bas : « Besoin d'une communication qui sort du lot ? ».
// Images tirées de la maquette ; logo Google et logos des réseaux sociaux retirés (marques).
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const I = (d) => `<svg viewBox="0 0 32 32" fill="none" stroke="#e8141c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const A = (id, nom, prix, mois) => ({ id, nom, prix, mois, service: id });
export const METIERS = [
  { k: "site", c: "Vitrine ou boutique en ligne", f: "Création web", g: 1, t: "Création de sites internet", p: "Site vitrine, e-commerce, réservation, commande en ligne…", prix: "dès 490 € HT",
    pts: ["Page d’accueil, formulaire de contact et 3 pages à vos couleurs : 490 €", "Avec commande en ligne et back-office : 990 € + 49 € / mois, zéro commission sur vos ventes", "Puis 29 € / mois (hébergement, maintenance, mises à jour) ; sur mesure : sur devis"], art: A("site-classique", "Site classique", 490, 29),
    i: I('<rect x="4" y="5" width="24" height="16" rx="2"/><path d="M12 27h8M16 21v6"/>') },
  { k: "marque", c: "De l'idée du nom à la charte complète", f: "Création web", g: 1, t: "Création de marque & charte graphique", p: "De l'idée de la marque à sa charte graphique complète, en passant par toutes les vérifications.", prix: "sur devis",
    pts: ["L'idée et le nom de votre marque", "Vérifications : première recherche d'antériorité, noms de domaine et comptes réseaux disponibles", "Accompagnement pour le dépôt à l'INPI (à votre nom) et les inscriptions", "Logo et charte graphique complète : couleurs, polices, déclinaisons"], art: A("marque", "Création de marque & charte graphique", 0, 0),
    i: I('<circle cx="16" cy="16" r="12"/><path d="M12 22V10h5a3.5 3.5 0 0 1 0 7h-5M16.5 17l4 5"/>') },
  { k: "seo", c: "Gagnez en visibilité sur Google", f: "Visibilité", g: 1, t: "Référencement Google & IA", p: "Soyez visible sur Google, Google Maps et sur les nouvelles recherches IA.", prix: "dès 99 € HT / mois",
    pts: ["Des pages par ville et par service", "Votre fiche Google soignée", "Présent aussi dans les réponses des assistants IA"], art: A("seo", "Référencement Google & IA", 0, 99),
    i: I('<path d="M5 27h22"/><rect x="7" y="18" width="4" height="7"/><rect x="14" y="13" width="4" height="12"/><rect x="21" y="8" width="4" height="17"/><path d="M6 13l7-6 4 3 8-6M21 4h4v4"/>') },
  { k: "articles", c: "Des articles qui tombent tout seuls", f: "Visibilité", g: 1, t: "Blog & articles SEO automatisés", p: "Publication régulière d'articles (actu, conseils, agenda, vie locale…) pour booster votre référencement.", prix: "dès 49 € HT / mois",
    pts: ["De vrais articles publiés régulièrement sur votre site", "Actu, agenda, conseils et vie locale de votre ville", "Plus de visites venues de Google, mois après mois"], art: A("articles", "Blog & articles SEO automatisés", 0, 49),
    i: I('<rect x="4" y="5" width="24" height="22" rx="2"/><path d="M8 10h16M8 15h7M8 19h7M8 23h7"/><rect x="18" y="14" width="6" height="9"/>') },
  { k: "atypique", c: "Des idées qui font parler de vous", f: "Atypique", g: 1, t: "Campagnes publicitaires originales & atypiques", p: "Opérations événementielles, lancements décalés, animations en point de vente, idées sur-mesure…", prix: "sur devis",
    pts: ["Ouvertures de commerces et lancements de produits", "Opérations qui font parler de vous", "Animations en boutique, idées sur-mesure"], art: A("atypique", "Campagnes originales & atypiques", 0, 0),
    i: I('<circle cx="15" cy="17" r="11"/><circle cx="15" cy="17" r="6.5"/><circle cx="15" cy="17" r="2"/><path d="M15 17L27 5M22 5h5v5"/>') },
  { k: "avis", c: "Plus d’étoiles, plus de clients", f: "Visibilité", t: "E-réputation & visibilité locale", p: "Avis Google collectés et suivis, fiche Google Business Profile créée et optimisée.", prix: "dès 29,90 € HT / mois",
    pts: ["Demande d'avis envoyée après chaque visite, réponses prêtes", "Fiche Google créée ou reprise : photos, horaires, publications", "Mieux placé sur la carte autour de chez vous"], art: A("avis", "E-réputation & visibilité locale", 0, 29.9),
    i: I('<path d="M16 4l3.6 7.4 8.2 1.2-5.9 5.7 1.4 8.1L16 22.6l-7.3 3.8 1.4-8.1-5.9-5.7 8.2-1.2z"/>') },
  { k: "jeu", c: "La roue des cadeaux par QR code", f: "Fidélisation", t: "Jeux-concours par QR code", p: "Un QR code au comptoir, une roue des cadeaux : vos clients jouent, laissent un avis et reviennent.", prix: "29,90 € HT / mois",
    pts: ["Un QR code au comptoir, vos clients jouent sur leur téléphone", "Plus d'avis Google et des clients qui reviennent", "Clé en main : affiche, lots, suivi"], art: A("jeu", "Jeux-concours par QR code", 0, 29.9),
    opts: [A("jeu-evt", "Jeux d'événements (Noël, Pâques, fête des mères…)", 0, 10)],
    i: I('<circle cx="16" cy="16" r="12"/><path d="M16 4v24M4 16h24M7.5 7.5l17 17M24.5 7.5l-17 17"/><circle cx="16" cy="16" r="3"/>') },
  { k: "vip", c: "Club VIP, carte de fidélité", f: "Fidélisation", t: "Espace VIP & fidélité", p: "Un espace VIP pour vos clients : carte de fidélité, offres anniversaire et avantages.", prix: "29,90 € HT / mois",
    pts: ["Carte de fidélité sur le téléphone", "Offres anniversaire envoyées toutes seules", "Espace VIP pour vos meilleurs clients"], art: A("vip", "Espace VIP & fidélité", 0, 29.9),
    i: I('<path d="M4 11l6 5 6-9 6 9 6-5-3 14H7z"/><path d="M7 25h18"/>') },
  { k: "pack", c: "Jeux + événements + espace VIP", f: "Fidélisation", t: "Formule complète fidélisation", p: "Les jeux-concours, tous les jeux d'événements de l'année et l'espace VIP, en une seule formule.", prix: "49,90 € HT / mois",
    pts: ["Jeux-concours par QR code toute l'année", "Tous les jeux d'événements compris", "L'espace VIP et la carte de fidélité"], art: A("pack-fid", "Formule complète : jeux + événements + espace VIP", 0, 49.9),
    i: I('<rect x="5" y="13" width="22" height="6" rx="1"/><path d="M7 19v9h18v-9M16 13v15M16 13c-2-5-8-6-8-2 0 2 4 2 8 2zM16 13c2-5 8-6 8-2 0 2-4 2-8 2z"/>') },
];
export const FAMILLES = [
  ["Création web", "Sites vitrines, e-commerce, commande en ligne, maintenance et animations de sites."],
  ["Référencement & visibilité", "SEO Google, référencement IA, articles automatisés, Google Maps et e-réputation."],
  ["Publicité & marketing", "Campagnes Google, Facebook, Instagram, email marketing et prospection B2B."],
  ["Communication atypique", "Campagnes décalées, ouvertures de commerces, lancements de produits et opérations commerciales."],
  ["Automatisations & IA", "Assistants virtuels, automatisation des tâches, relances et qualification des prospects."],
  ["Jeux & fidélisation", "Jeux-concours, roues digitales, tickets à gratter, clubs VIP et fidélité."],
];

const CSS = `.mz-hero{background:#fff;border-radius:24px;padding:34px 34px 30px;box-shadow:0 0 0 1px #eef0f6,0 14px 34px rgba(11,26,63,.06)}
.mz-h-sur{font:800 12.5px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d7141a;margin:0 0 12px}
.mz-hero .mz-h1{font:900 clamp(30px,3.3vw,46px)/1.08 Figtree,sans-serif!important;color:#0b1a3f;margin:0;letter-spacing:-.02em;text-transform:none!important;font-style:normal!important}.mz-hero .mz-h1 span{text-transform:none!important;display:block;color:#d7141a;font-style:italic;margin-top:8px;font-size:.62em}
.mz-h-px{list-style:none;padding:0;margin:24px 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.mz-h-px li{background:#f5f6fa;border-radius:14px;padding:12px 14px}.mz-h-px b{display:block;font:800 14px Figtree,sans-serif;color:#0b1a3f}.mz-h-px span{display:block;font:900 16px Figtree,sans-serif;color:#d7141a;margin-top:2px}
.mz-h-bt{display:flex;gap:12px;flex-wrap:wrap;margin-top:22px}.mz-h-b1,.mz-h-b2{text-decoration:none;font:800 15px Figtree,sans-serif;border-radius:999px;padding:13px 22px}.mz-h-b1{background:#0b1a3f;color:#fff}.mz-h-b1:hover{background:#d7141a}.mz-h-b2{color:#0b1a3f;box-shadow:inset 0 0 0 2px #0b1a3f}
@media (max-width:620px){.mz-hero{padding:24px 20px}.mz-h-px{grid-template-columns:1fr}}

.mz-grille{height:auto!important;max-height:none!important;min-height:0!important;align-items:start!important}
.mz-grille .mz-g,.mz-grille .mz-l{height:auto!important}
.mz-grille .mz-une{height:auto!important;display:flex!important;flex-direction:column!important;justify-content:flex-start!important}
.mz-grille .mz-une .mz-img{flex:none!important;height:auto!important}.mz-grille .mz-une .mz-img img{width:100%!important;height:auto!important;object-fit:contain!important;position:static!important}
.mz-grille .mz-une-b{flex:none!important;padding-top:4px!important}
.mz-gg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:4px 0 2px}
.mz-l .mz-gi{opacity:1!important;transform:none!important;display:grid!important;height:auto!important;min-height:0!important;width:auto!important;box-shadow:none!important}.mz-gi{display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:center;text-align:left;border:0;background:#f5f6fa;border-radius:14px;padding:8px 10px;cursor:pointer;font:inherit;color:#0b1a3f;transition:background .2s,transform .2s}
.mz-l .mz-gi:hover{background:#eef1f8!important;transform:translateY(-2px)!important}
.mz-gim{width:52px;height:52px;border-radius:10px;overflow:hidden;background:#fff}.mz-gim img{width:100%;height:100%;object-fit:cover;display:block}
.mz-l .mz-gtx{display:block!important;padding:0!important;text-align:left!important}.mz-l .mz-gtx b{display:block!important;font:800 15px/1.2 Figtree,sans-serif!important;padding:0!important;margin:0!important;color:#0b1a3f!important}.mz-l .mz-gtx small{display:block!important;font:500 12.5px/1.3 Figtree,sans-serif!important;color:#5b6478!important;margin:3px 0 0!important;padding:0!important}
.mz-grille .mz-g{display:flex!important;flex-direction:column!important;gap:0!important}.mz-grille .mz-g .mz-cap{margin-top:16px!important;width:auto!important;flex:none!important}.mz-grille{grid-template-columns:1.05fr 1fr!important}@media (max-width:980px){.mz-grille{grid-template-columns:1fr!important}}.mz-grille .mz-l{display:flex!important;flex-direction:column!important;align-self:stretch!important}.mz-grille .mz-gg{flex:1;grid-auto-rows:1fr}.mz-l .mz-gi{grid-template-columns:70px 1fr!important;background:#f5f6fa!important;border-radius:16px!important}.mz-gim{width:70px!important;height:70px!important;border-radius:12px!important}@media (max-width:980px){.mz-grille .mz-gg{grid-auto-rows:auto}.mz-l .mz-gi{grid-template-columns:56px 1fr!important}.mz-gim{width:56px!important;height:56px!important}}.mz-grille .mz-gg{gap:12px}.mz-l .mz-gi{padding:10px 12px!important}
@media (max-width:620px){.mz-gg{grid-template-columns:1fr}}

@media (max-width:980px){.mz-l .mz-lv{flex:none!important;height:300px!important;min-height:0!important}
.mz .mz-une-b .mz-une-t{white-space:normal!important;font-size:21px!important;padding:0 0 4px 18px!important}
.mz .mz-une-t svg{position:static!important;display:block;width:62%!important;height:10px!important;margin:8px 0 0 30%}
.mz-une-b{padding:12px 16px 16px 0!important}
.mz-l .mz-li{grid-template-columns:64px 1fr!important;gap:12px!important;padding:8px 2px!important}.mz-l .mz-lim{width:64px!important;height:44px!important}.mz-l .mz-ltx b{font-size:15px!important}.mz-l .mz-ltx small{font-size:12.5px!important;margin-top:2px!important}}
.mz .mz-une{justify-content:flex-start!important}
.mz-une-b{flex:1;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 26px 14px 0}
.mz .mz-une-b .mz-une-t{padding:0 0 12px 26px!important;flex:1}
.mz .mz-une .mz-une-b .mz-fl{position:static!important;margin:0!important;align-self:center;flex:none}
.mz .mz-une .mz-une-b .mz-une-t{font-size:clamp(20px,min(3.9vh,2.15vw),36px)!important;white-space:nowrap}
@media (min-width:981px){
.mt{padding:14px 0 18px!important}
.mz{height:calc(100vh - 92px - 32px);min-height:500px;max-height:900px}
.mz-g,.mz-l{height:100%;min-height:0}
.mz-une{height:100%}.mz-une .mz-img{min-height:0!important}
.mz-une-t{font-size:clamp(20px,3.4vh,32px)!important;line-height:1.15!important;padding:14px 26px 16px 24px!important}.mz .mz-une-t svg{bottom:2px!important}
.mz-une .mz-fl{bottom:20px!important}
.mz-l{padding:18px 20px 16px}.mz-lv{min-height:0}
.mz-lt{margin-bottom:10px;font-size:clamp(22px,3.4vh,32px)}
.mz-lb{margin-top:10px}.mz-b1{padding:11px 22px;font-size:17px}
.mz-cap{margin-top:10px;padding:12px 14px}.mz-cap-t b{font-size:17px}.mz-cap-l{margin-top:8px}.mz-cap-l input,.mz-cap-l button{padding:10px 14px}
.mz-cap-c{margin-top:7px}.mz-cap-n{margin-top:3px}
}
@media (min-width:981px) and (max-height:760px){.mz-cap-n{display:none}.mz-cap-t svg{display:none}}
.mz-cap{margin-top:14px;padding:16px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 2px #eef1f6}
.mz-cap-t{display:flex;align-items:center;gap:12px}.mz-cap-t svg{width:40px;flex:none;transform:rotate(-8deg)}
.mz-cap-t b{font:italic 900 19px/1.15 Figtree,sans-serif;color:#0b1a3f}
.mz-cap-l{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;margin-top:12px}
.mz-cap-l input{min-width:0;border:1.5px solid #d6dce8;border-radius:999px;padding:12px 16px;font:600 15px Figtree,sans-serif;color:#0b1a3f}
.mz-cap-l button{border:0;cursor:pointer;background:#e8141c;color:#fff;font:800 15px Figtree,sans-serif;padding:12px 18px;border-radius:999px;white-space:nowrap}.mz-cap-l button i{font-style:normal}
.mz-cap-c{display:flex;gap:8px;align-items:center;margin-top:10px;font:600 13px Figtree,sans-serif;color:#5b6478;cursor:pointer}
.mz-cap-n{display:block;margin-top:6px;font:600 12.5px Figtree,sans-serif;color:#9aa3b5}
.mz-cap-ok{margin:10px 0 0;font:800 15px Figtree,sans-serif;color:#1a8a4a}
@media (max-width:620px){.mz-cap-l{grid-template-columns:1fr}}
.mz-l{display:flex;flex-direction:column;background:#fff;border-radius:22px;box-shadow:0 14px 40px rgba(11,26,63,.12);padding:22px 22px 20px;min-height:0}
.mz-lt{position:relative;margin:0 0 14px;font:italic 900 clamp(24px,2.2vw,32px)/1 Figtree,sans-serif;color:#0b1a3f;width:fit-content}
.mz-lt:after{content:"";position:absolute;left:-4px;bottom:-9px;width:62%;height:4px;border-radius:4px;background:#e8141c;transform:rotate(-2deg)}
.mz-lv{position:relative;flex:1;min-height:320px;overflow:hidden;-webkit-mask:linear-gradient(transparent,#000 8%,#000 92%,transparent);mask:linear-gradient(transparent,#000 8%,#000 92%,transparent)}
.mz-lv{overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain}.mz-lv::-webkit-scrollbar{display:none}
@keyframes mz-defile{to{transform:translateY(-50%)}}
.mz-li{display:grid;grid-template-columns:96px 1fr;gap:16px;align-items:center;width:100%;background:none;border:0;border-bottom:1px solid #eceef3;padding:12px 4px;text-align:left;cursor:pointer;font:inherit;color:#0b1a3f}
.mz-lim{display:block;aspect-ratio:96/66;border-radius:12px;overflow:hidden;box-shadow:0 4px 12px rgba(11,26,63,.12)}.mz-lim img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .4s}
.mz-li:hover .mz-lim img{transform:scale(1.08)}.mz-li:hover b{color:#e8141c}
.mz-ltx b{display:block;font:800 17px/1.2 Figtree,sans-serif;transition:color .2s}.mz-ltx small{display:block;margin-top:4px;font:500 14px/1.35 Figtree,sans-serif;color:#5b6478}
.js-mt .mz-li{opacity:1!important;transform:none!important}
.mz-l .mz-li{display:grid!important;grid-template-columns:96px 1fr!important;gap:16px!important;align-items:center!important;flex-direction:row!important;box-shadow:none!important;border-radius:0!important;padding:12px 4px!important;background:none!important;overflow:visible!important}
.mz-l .mz-li:hover{transform:none!important}
.mz-l .mz-lim{width:96px;height:66px;aspect-ratio:auto}
.mz-l .mz-ltx b{padding:0!important;text-align:left!important}.mz-l .mz-ltx small{text-align:left}
.mz-b1 span,.mz-b2 span{text-align:left}
@media (max-width:520px){.mz-b1,.mz-b2{font-size:16px;padding:13px 18px}.mz-l .mz-li{grid-template-columns:76px 1fr!important}.mz-l .mz-lim{width:76px;height:54px}}
.mz-lb{display:grid;gap:10px;margin-top:16px}
.mz-b1,.mz-b2{display:grid;grid-template-columns:28px 1fr 20px;align-items:center;gap:12px;padding:14px 22px;border-radius:999px;font:800 18px Figtree,sans-serif;text-decoration:none;cursor:pointer;text-align:center;transition:transform .2s}
.mz-b1{background:linear-gradient(180deg,#f0222a,#c90e15);color:#fff;border:0;box-shadow:0 10px 22px rgba(215,20,26,.3)}
.mz-b2{background:#fff;color:#0b1a3f;border:2.5px solid #0b1a3f}
.mz-b1:hover,.mz-b2:hover{transform:translateY(-2px)}.mz-b1 svg,.mz-b2 svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mz-b1 i,.mz-b2 i{font-style:normal;font-size:20px}
@media (max-width:980px){.mz-lv{min-height:360px}}
@media (prefers-reduced-motion:reduce){.mz-lp{animation:none;position:static}.mz-lv{overflow:auto}}
.mz-icones .mz-c{grid-template-columns:58px 1fr!important;min-height:0!important;padding:16px 14px!important}
.mz-ic{width:58px;height:58px;border-radius:50%;background:#fff1f1;display:grid;place-items:center;transition:background .25s,transform .35s cubic-bezier(.2,1.6,.4,1)}
.mz-ic svg{width:30px;height:30px}
.mz-icones .mz-c:hover .mz-ic{background:#e8141c;transform:rotate(-8deg) scale(1.06)}.mz-icones .mz-c:hover .mz-ic svg *{stroke:#fff}
.mz-icones .mz-tx{border-left:0;margin-left:14px;padding-left:0}
.mz-tete{justify-content:center}
.mt h2.mz-h{margin:0;text-align:center}.mt h2.mz-h:before{display:none}
.mz-h1{display:block;font:italic 900 clamp(26px,3vw,46px)/1 Figtree,sans-serif;text-transform:uppercase;letter-spacing:-.01em;color:#0b1a3f}
.mz-h2{position:relative;display:inline-block;margin-top:14px;padding:6px 40px 14px;color:#fff;font:700 clamp(40px,5vw,78px)/1 Caveat,cursive;transform:rotate(-3deg);z-index:0}
.mt h2 .mz-h2 svg{position:absolute;left:0;top:0;right:auto;bottom:auto;width:100%;height:100%;z-index:-1}
.mz-h2:before,.mz-h2:after{content:"";position:absolute;top:30%;width:46px;height:40px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 46 40'%3E%3Cg stroke='%230b2a8a' stroke-width='4.5' stroke-linecap='round'%3E%3Cpath d='M6 6l14 8M2 22h22M8 36l14-8'/%3E%3C/g%3E%3C/svg%3E") center/contain no-repeat}
.mz-h2:before{left:-56px}.mz-h2:after{right:-56px;transform:scaleX(-1)}
.mz .mz-c{display:grid;grid-template-columns:84px 1fr;align-items:center;gap:0;padding:12px;min-height:108px}
.mz .mz-c .mz-img{aspect-ratio:1;border-radius:12px;width:84px}
.mz-tx{display:block;margin-left:12px;padding:2px 34px 2px 12px;border-left:2px solid #e6e9f0}
.mz .mz-c b{padding:0!important;font:800 clamp(15.5px,1.2vw,19px)/1.15 Figtree,sans-serif}
.mz-tx small{display:block;margin-top:6px;font:500 clamp(13px,.95vw,14.5px)/1.35 Figtree,sans-serif;color:#2a3550}
.mz .mz-c .mz-fl{width:32px;height:32px;font-size:15px;right:10px;bottom:10px}
.mz-d{gap:16px!important}
@media (max-width:520px){.mz .mz-c{grid-template-columns:76px 1fr;min-height:0;padding:10px}.mz .mz-c .mz-img{width:76px}.mz-tx{margin-left:10px;padding:2px 36px 2px 10px}.mz .mz-c .mz-fl{position:absolute;width:30px;height:30px;margin:0;right:10px;bottom:10px}.mz-d{grid-template-columns:1fr!important}.mz-h2:before,.mz-h2:after{display:none}}
.mz{display:grid;grid-template-columns:1.1fr 1fr;gap:24px;margin-top:0;align-items:stretch}
.mz-g{display:flex}
.mz-une{position:relative;display:flex;flex-direction:column;width:100%;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 14px 40px rgba(11,26,63,.12);text-decoration:none;color:#0b1a3f;transition:transform .3s,box-shadow .3s}
.mz-une:hover{transform:translateY(-4px);box-shadow:0 22px 50px rgba(11,26,63,.18)}
.mz-une .mz-img{display:block;flex:1;min-height:300px;overflow:hidden}.mz-une .mz-img{background:#fff;display:flex;align-items:flex-end}.mz-une{justify-content:center}.mz .mz-une .mz-fl{position:static!important;align-self:flex-end;margin:-12px 26px 0 0;flex:none}.mz-une .mz-img{flex:none!important;align-items:center!important}.mz-une .mz-img img{object-fit:contain;object-position:50% 50%;height:auto;max-height:100%}.mz-une:hover .mz-img img{transform:scale(1.03)}
.mz-une-t{position:relative;display:block;padding:22px 100px 30px 30px;font:italic 900 clamp(24px,2.5vw,38px)/1.12 Figtree,sans-serif;letter-spacing:-.01em}
.mz-une-t svg{position:absolute;left:30%;bottom:16px;width:45%;height:12px}
.mz-une .mz-fl{width:62px;height:62px;font-size:30px;right:26px;bottom:30px}
.mz-d{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.mz-c{position:relative;display:flex;flex-direction:column;text-align:left;background:#fff;border:0;padding:0 0 18px;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(11,26,63,.1);cursor:pointer;font:inherit;color:#0b1a3f;transition:transform .3s,box-shadow .3s}
.mz-c:hover{transform:translateY(-5px);box-shadow:0 20px 40px rgba(11,26,63,.16)}
.mz-img{display:block;overflow:hidden}.mz-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s cubic-bezier(.2,.8,.3,1)}
.mz-c .mz-img{aspect-ratio:16/10}
.mz-c:hover .mz-img img,.mz-une:hover .mz-img img{transform:scale(1.06)}
.mz-tag{align-self:flex-start;position:relative;z-index:2;margin:-16px 0 0 18px;background:#e8141c;color:#fff;font:800 12.5px Figtree,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:7px 14px;border-radius:999px}
.mz .mz-c b{display:block;padding:12px 70px 0 18px;font:800 clamp(16px,1.25vw,19px)/1.25 Figtree,sans-serif}
.mz-fl{position:absolute;right:16px;bottom:16px;width:42px;height:42px;border-radius:50%;background:#e8141c;color:#fff;display:grid;place-items:center;font:700 20px/1 Figtree,sans-serif;font-style:normal;box-shadow:0 6px 14px rgba(215,20,26,.35);transition:transform .3s cubic-bezier(.2,1.6,.4,1)}
.mz-c:hover .mz-fl,.mz-une:hover .mz-fl{transform:translateX(4px) scale(1.08)}
.js-mt .mz-c,.js-mt .mz-une{opacity:0;transform:translateY(30px);transition:opacity .6s,transform .6s}
.js-mt .mz-c.vu,.js-mt .mz-une.vu{opacity:1;transform:none}
@media (max-width:980px){.mz{grid-template-columns:1fr}.mz-une .mz-img{flex:none;aspect-ratio:785/482;min-height:0}}
@media (max-width:520px){.mz-d{gap:12px}.mz .mz-c b{padding:10px 12px 0;font-size:14.5px}.mz-tag{margin-left:10px;font-size:10.5px;padding:5px 10px}.mz-c .mz-fl{position:static;margin:10px 0 0 12px;width:34px;height:34px;font-size:16px}.mz-une-t{padding:18px 20px 24px;font-size:20px}.mz-une .mz-fl{display:none}}
.mt-rail{gap:0!important;padding:30px 30px 60px!important}
.mt-rail .mt-c{flex:0 0 clamp(240px,23vw,330px)!important;margin-right:-26px;z-index:1}
.mt-rail .mt-c:hover{z-index:5}
.mt-pola{display:flex;flex-direction:column;background:#fff;padding:12px 12px 16px;box-shadow:0 14px 34px rgba(11,26,63,.2);transform:translateY(var(--y)) rotate(var(--r));transition:transform .4s cubic-bezier(.2,1.4,.4,1),box-shadow .3s}
.mt-c:hover .mt-pola,.mt-c:focus-visible .mt-pola{transform:translateY(calc(var(--y) - 14px)) rotate(0deg) scale(1.06);box-shadow:0 26px 50px rgba(11,26,63,.3)}
.mt-pola .mt-img{aspect-ratio:5/4;overflow:hidden}
.mt-pola .mt-img img{width:100%;height:100%;object-fit:cover}
.mt-pola b{display:block;padding:14px 4px 0;text-align:center;font:800 clamp(15px,1.15vw,18px)/1.2 Figtree,sans-serif;color:#0b1a3f}
.js-mt .mt-rail .mt-c{opacity:0;transform:translateY(60px)}
.js-mt .mt-rail .mt-c.vu{opacity:1;transform:none}
@media (max-width:540px){.mt-rail .mt-c{flex-basis:62%!important;margin-right:-18px}}
.mt-cl{position:relative;margin-top:30px}
.mt-rail{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:34px 4px 30px;-ms-overflow-style:none;scrollbar-width:none;cursor:grab}
.mt-rail::-webkit-scrollbar{display:none}.mt-rail.tire{cursor:grabbing;scroll-snap-type:none;scroll-behavior:auto}
.mt-rail .mt-c{flex:0 0 calc((100% - 54px) / 4);scroll-snap-align:start;position:relative;background:none;box-shadow:none;border-radius:0;overflow:visible;padding:0}
.mt-rail .mt-c:hover{transform:none;box-shadow:none}
.mt-onglet{position:absolute;top:-28px;left:var(--o,18px);height:30px;padding:0 16px;border-radius:12px 12px 0 0;background:var(--c,#e8141c);color:#fff;font:800 13px/30px Figtree,sans-serif;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}
.mt-feuille{display:flex;flex-direction:column;height:100%;background:#fff;border-radius:0 18px 18px 18px;border-top:5px solid var(--c,#e8141c);box-shadow:0 12px 30px rgba(11,26,63,.13);overflow:hidden;transition:transform .35s cubic-bezier(.2,1.3,.4,1),box-shadow .3s}
.mt-c:hover .mt-feuille{transform:translateY(-8px) rotate(-.6deg);box-shadow:0 22px 40px rgba(11,26,63,.2)}
.mt-feuille .mt-img{aspect-ratio:517/240}
.mt-feuille b{padding:16px 18px 0!important;font-size:clamp(18px,1.4vw,22px)!important;text-align:left!important}
.mt-feuille .d{padding:8px 18px 0!important;font-size:clamp(14px,1.05vw,15.5px)!important;text-align:left!important;flex:1}
.mt-voir{padding:14px 18px 18px;font:800 14.5px Figtree,sans-serif;color:var(--c,#e8141c)}
.mt-c[data-f="Création web"]{--c:#e8141c;--o:18px}.mt-c[data-f="Visibilité"]{--c:#0b2a8a;--o:60px}.mt-c[data-f="Publicité"]{--c:#e8a400;--o:100px}.mt-c[data-f="Atypique"]{--c:#7b2ff7;--o:30px}.mt-c[data-f="Marketing"]{--c:#0e8a6a;--o:80px}.mt-c[data-f="Fidélisation"]{--c:#d63384;--o:50px}.mt-c[data-f="IA"]{--c:#1aa3d9;--o:110px}
.mt-nav{position:absolute;top:50%;z-index:3;width:50px;height:50px;border-radius:50%;border:0;background:#fff;color:#0b1a3f;font:400 34px/1 Figtree,sans-serif;box-shadow:0 8px 22px rgba(11,26,63,.22);cursor:pointer;transform:translateY(-50%);transition:background .2s,color .2s}
.mt-nav:hover{background:#e8141c;color:#fff}.mt-nav.p{left:-22px}.mt-nav.s{right:-22px}.mt-nav[disabled]{opacity:0;pointer-events:none}
.mt-prog{height:5px;border-radius:5px;background:#eef1f6;max-width:360px;margin:6px auto 0;overflow:hidden}.mt-prog i{display:block;height:100%;width:30%;background:#e8141c;border-radius:5px;transition:transform .2s}
.mt-aide{text-align:center;margin:10px 0 0;font:italic 700 14px Figtree,sans-serif;color:#7a8296}
@media (max-width:1100px){.mt-rail .mt-c{flex-basis:calc((100% - 36px) / 3)}}
@media (max-width:800px){.mt-rail .mt-c{flex-basis:calc((100% - 18px) / 2)}.mt-nav{display:none}}
@media (max-width:540px){.mt-rail .mt-c{flex-basis:82%}}
.js-mt .mt-rail .mt-c{transition-delay:var(--d)}
.mt{position:relative;background:#fff;padding:36px 0 60px;font-family:Figtree,system-ui,sans-serif;color:#0b1a3f;overflow:hidden}
.mt-in{max-width:1320px;margin:0 auto;padding:0 22px}
.mt-tete{display:flex;align-items:center;gap:40px;flex-wrap:wrap}
.mt h2{position:relative;margin:0 0 0 46px;font:italic 900 clamp(40px,4.6vw,70px)/1 Figtree,sans-serif;letter-spacing:-.02em}
.mt h2:before{content:"";position:absolute;left:-50px;top:10%;width:38px;height:44px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 44'%3E%3Cg stroke='%23e8141c' stroke-width='4.5' stroke-linecap='round'%3E%3Cpath d='M22 4l8 10M4 22h22M22 40l8-10'/%3E%3C/g%3E%3C/svg%3E") center/contain no-repeat}
.mt h2 svg{position:absolute;left:30%;bottom:-.22em;width:70%;height:.2em}
.mt-sous{margin:0;font:800 clamp(17px,1.8vw,28px)/1.2 Figtree,sans-serif}
.mt-sous u{text-decoration:none;background:linear-gradient(transparent 88%,#e8141c 88% 98%,transparent 98%)}
.mt-g{display:grid;grid-template-columns:repeat(5,1fr);gap:18px;margin-top:40px}
.mt-g2{display:grid;grid-template-columns:repeat(9,1fr);gap:12px;margin-top:22px}
.mt-c{display:flex;flex-direction:column;cursor:pointer;text-align:left;background:#fff;border:0;padding:0 0 16px;color:inherit;font:inherit;border-radius:18px;box-shadow:0 10px 28px rgba(11,26,63,.12);overflow:hidden;transition:box-shadow .25s,transform .25s}
.mt-c:hover{transform:translateY(-4px);box-shadow:0 18px 38px rgba(11,26,63,.18)}
.mt-img{position:relative;aspect-ratio:517/220;overflow:hidden}
.mt-g2 .mt-img{aspect-ratio:128/66}
.mt-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s cubic-bezier(.2,.8,.3,1)}
.mt-c:hover .mt-img img{transform:scale(1.07)}
.mt-ico{position:relative;z-index:2;width:58px;height:58px;margin:-30px 0 0 14px;border-radius:50%;background:#e8141c;border:4px solid #fff;display:grid;place-items:center;box-shadow:0 6px 14px rgba(215,20,26,.35)}
.mt-ico svg{width:30px;height:30px}.mt-ico svg *{stroke:#fff}
.mt-g2 .mt-ico{width:40px;height:40px;margin:-20px 0 0 10px;border-width:3px}.mt-g2 .mt-ico svg{width:21px;height:21px}
.mt-c b{display:block;padding:8px 16px 0;font:800 clamp(17px,1.35vw,21px)/1.15 Figtree,sans-serif;letter-spacing:-.01em}
.mt-c span.d{display:block;flex:1;padding:6px 16px 0;font:500 clamp(13px,1vw,15px)/1.4 Figtree,sans-serif;color:#2a3550}
.mt-g2 .mt-c{padding-bottom:12px}.mt-g2 .mt-c b{padding:6px 10px 0;font-size:clamp(13px,1vw,15.5px);text-align:center}.mt-g2 .mt-c span.d{padding:4px 10px 0;font-size:12px;text-align:center}
.mt-px{align-self:center;margin-top:12px;display:inline-flex;align-items:center;gap:10px;background:#e8141c;color:#fff;border-radius:999px;padding:8px 18px;font:800 clamp(13px,1vw,15px) Figtree,sans-serif;white-space:nowrap;transition:background .2s,transform .2s}
.mt-g2 .mt-px{padding:6px 10px;font-size:11.5px;gap:5px}
.mt-c:hover .mt-px{background:#c40f15;transform:scale(1.04)}
.mt-fin{display:flex;align-items:center;justify-content:center;gap:30px;flex-wrap:wrap;margin-top:56px}
.mt-q{position:relative;padding:14px 40px 18px;color:#fff;font:italic 900 clamp(20px,2vw,32px)/1.05 Figtree,sans-serif;text-align:center;transform:rotate(-4deg);z-index:0}
.mt-q svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.mt-fl{width:90px;height:40px}
.mt-bt{display:inline-flex;align-items:center;gap:14px;border:0;cursor:pointer;background:linear-gradient(180deg,#f0222a,#c90e15);color:#fff;text-decoration:none;font:800 clamp(18px,1.8vw,26px) Figtree,sans-serif;padding:15px 36px;border-radius:999px;box-shadow:0 14px 30px rgba(215,20,26,.35);transition:transform .2s}
.mt-bt.b{background:#fff;color:#0b1a3f;box-shadow:inset 0 0 0 3px #0b1a3f}
.mt-bt:hover{transform:translateY(-3px)}
.mt-bt svg{width:1.2em;height:1.2em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mt-vague{position:absolute;bottom:0;width:30%;height:110px;pointer-events:none}.mt-vague.g{left:0}.mt-vague.d{right:0;transform:scaleX(-1)}
/* familles */
.mtf{background:#f4f6fb;padding:60px 0;font-family:Figtree,sans-serif;color:#0b1a3f;scroll-margin-top:10px}
.mtf h2{margin:0;text-align:center;font:italic 900 clamp(28px,3vw,44px)/1.1 Figtree,sans-serif}
.mtf h2 u{text-decoration:none;background:linear-gradient(transparent 86%,#e8141c 86% 96%,transparent 96%)}
.mtf-g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:30px}
.mtf-c{background:#fff;border-radius:18px;padding:20px 22px;border-left:5px solid #e8141c;box-shadow:0 6px 18px rgba(11,26,63,.06)}
.mtf-c:nth-child(even){border-color:#0b2a8a}
.mtf-c b{display:block;font:800 19px Figtree,sans-serif}.mtf-c p{margin:6px 0 0;font:500 15px/1.5 Figtree,sans-serif;color:#2a3550}
.mtf-c button{margin-top:12px;border:0;background:none;padding:0;cursor:pointer;font:800 14px Figtree,sans-serif;color:#e8141c}
.mtf-bas{display:flex;justify-content:center;gap:16px;flex-wrap:wrap;margin-top:30px}
/* animation au défilement */
.js-mt .mt-c,.js-mt .mtf-c{opacity:0;transform:translateY(40px) scale(.96);transition:opacity .6s,transform .7s cubic-bezier(.2,1.2,.4,1)}
.js-mt .mt-c .mt-img{clip-path:inset(0 100% 0 0);transition:clip-path .9s .1s cubic-bezier(.7,0,.2,1)}
.js-mt .mt-c .mt-ico{transform:scale(0) rotate(-90deg);transition:transform .6s .55s cubic-bezier(.2,1.8,.4,1)}
.js-mt .mt-c .mt-px{opacity:0;transform:translateY(10px);transition:opacity .4s .75s,transform .4s .75s,background .2s}
.js-mt .mt-c.vu,.js-mt .mtf-c.vu{opacity:1;transform:none}
.js-mt .mt-c.vu:hover{transform:translateY(-4px)}
.js-mt .mt-c.vu .mt-img{clip-path:inset(0 0 0 0)}
.js-mt .mt-c.vu .mt-ico{transform:none}
.js-mt .mt-c.vu .mt-px{opacity:1;transform:none}
.js-mt .mt-tete,.js-mt .mt-fin{opacity:0;transform:translateY(24px);transition:opacity .7s,transform .7s}
.js-mt .mt-tete.vu,.js-mt .mt-fin.vu{opacity:1;transform:none}
.mt-c.vu .mt-ico svg{animation:mt-saute 3.6s 1.6s ease-in-out infinite}
@keyframes mt-saute{0%,86%,100%{transform:none}90%{transform:translateY(-4px) rotate(-8deg)}95%{transform:rotate(6deg)}}
/* fenêtre */
.mt-dlg{border:0;padding:0;border-radius:24px;width:min(680px,94vw);max-height:94vh;box-shadow:0 30px 80px rgba(11,26,63,.35);font-family:Figtree,sans-serif;color:#0b1a3f}
.mt-dlg::backdrop{background:rgba(11,26,63,.55);backdrop-filter:blur(3px)}
.mt-dlg[open]{animation:mt-ouvre .35s cubic-bezier(.2,1.2,.4,1)}@keyframes mt-ouvre{from{opacity:0;transform:translateY(30px) scale(.96)}}
.mt-dlg>img{width:100%;aspect-ratio:517/190;object-fit:cover;display:block}
.mt-dlg-c{padding:20px 26px 24px}
.mt-dlg h3{margin:0;font:900 26px/1.15 Figtree,sans-serif}
.mt-dlg p{margin:8px 0 0;font:500 15.5px/1.55 Figtree,sans-serif;color:#2a3550}
.mt-dlg ul{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:8px}
.mt-dlg li{position:relative;padding-left:28px;font:600 15px/1.45 Figtree,sans-serif}
.mt-dlg li:before{content:"";position:absolute;left:0;top:3px;width:18px;height:18px;border-radius:50%;background:#e8141c url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='%23fff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/12px no-repeat}
.mt-prix{margin-top:16px;padding-top:14px;border-top:1px solid #eef1f6;font:900 22px Figtree,sans-serif}.mt-prix small{font:600 13px Figtree,sans-serif;color:#5b6478;margin-left:8px}
.mt-act{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}
.mt-act button{border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;font:800 16px Figtree,sans-serif;padding:15px 16px;border-radius:999px}
.mt-cmd{background:#e8141c;color:#fff;box-shadow:0 10px 22px rgba(215,20,26,.3)}.mt-cmd:hover{background:#c40f15}
.mt-rap{background:#fff;color:#0b1a3f;box-shadow:inset 0 0 0 2.5px #0b1a3f}.mt-rap:hover{background:#0b1a3f;color:#fff}
.mt-act svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mt-form{display:none;margin-top:14px;background:#f4f6fb;border-radius:16px;padding:16px}
.mt-form.on{display:block;animation:mt-ouvre .3s}
.mt-form b{display:block;font:800 16px Figtree,sans-serif}.mt-form small{display:block;font:500 13.5px Figtree,sans-serif;color:#5b6478;margin-top:2px}
.mt-form .l{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.mt-form input,.mt-form select{width:100%;box-sizing:border-box;border:1.5px solid #d6dce8;border-radius:12px;padding:12px 14px;font:600 15px Figtree,sans-serif;color:#0b1a3f;background:#fff}
.mt-form .env{grid-column:1/-1;border:0;cursor:pointer;background:#0b1a3f;color:#fff;font:800 16px Figtree,sans-serif;padding:14px;border-radius:999px}
.mt-form .ok{display:none;font:800 16px Figtree,sans-serif;color:#1a8a4a;margin-top:10px}
.mt-x{position:absolute;right:12px;top:12px;width:38px;height:38px;border-radius:50%;border:0;background:#fff;cursor:pointer;font:700 22px/1 Figtree,sans-serif;color:#0b1a3f;box-shadow:0 4px 14px rgba(0,0,0,.2)}
@media (max-width:1200px){.mt-g{grid-template-columns:repeat(3,1fr)}.mt-g2{grid-template-columns:repeat(5,1fr)}}
@media (max-width:800px){.mt-g{grid-template-columns:1fr 1fr}.mt-g2{grid-template-columns:repeat(3,1fr)}.mtf-g{grid-template-columns:1fr 1fr}.mt h2{margin-left:40px}.mt-tete{gap:14px}}
@media (max-width:540px){.mt-g{grid-template-columns:1fr}.mt-g2{grid-template-columns:1fr 1fr}.mtf-g{grid-template-columns:1fr}.mt-act,.mt-form .l{grid-template-columns:1fr}.mt-fl{display:none}.mt{padding-bottom:90px}.mt-vague{height:60px}}
@media (prefers-reduced-motion:reduce){.js-mt .mt-c,.js-mt .mt-c *,.js-mt .mtf-c,.js-mt .mt-tete,.js-mt .mt-fin{transition:none!important;animation:none!important;opacity:1!important;transform:none!important;clip-path:none!important}}
`;

export function metiersCorps(icones = false) {
  const brosse = `<svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path fill="#e8141c" d="M14 34 C90 18 220 22 320 14 C420 8 500 10 584 6 L574 24 L594 34 L576 46 L592 58 L570 66 L588 80 L566 90 L580 100 C480 106 380 102 290 108 C190 114 100 106 22 110 L34 98 L10 90 L28 80 L6 70 L26 60 L4 50 L24 44 Z"/></svg>`;
  const caddie = '<svg viewBox="0 0 24 24"><path d="M2 3h3l2.5 12h11l2.5-8H7"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/></svg>';
  const tel = '<svg viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>';
  const vague = `<svg viewBox="0 0 500 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 Q200 50 500 110 L0 110Z" fill="#0b2a8a"/><path d="M0 40 Q200 58 470 110 L0 110Z" fill="#fff"/><path d="M0 62 Q180 76 400 110 L0 110Z" fill="#e8141c"/></svg>`;
  const IMG = (k) => (k === "seo" || k === "pub") ? `met-${k}2` : k === "site" ? "met-site-k" : k === "pack" ? "met-vip" : `met-${k}`;
  const carte = (m, n) => `<button type="button" class="mt-c" data-n="${n}" data-f="${esc(m.f)}" style="--d:${(n % 4) * 0.09}s;--r:${[-4, 3, -2, 4, -3, 2][n % 6]}deg;--y:${[30, 0, 40, 10, 34, 4][n % 6]}px"><span class="mt-pola"><span class="mt-img"><img src="/visuel/photo/met-${m.k}.webp?v=1" alt="" loading="lazy"></span><b>${esc(m.t)}</b></span></button>`;
  const capForm = `<form class="mz-cap"><div class="mz-cap-t"><svg viewBox="0 0 40 30" aria-hidden="true"><rect x="3" y="4" width="34" height="23" rx="3" fill="none" stroke="#e8141c" stroke-width="2.6"/><path d="M4 6l16 12L36 6" fill="none" stroke="#e8141c" stroke-width="2.6" stroke-linejoin="round"/></svg><b>Laissez-nous votre numéro,<br>on vous rappelle&nbsp;!</b></div>
<div class="mz-cap-l"><input name="tel" type="tel" placeholder="Votre téléphone" required maxlength="30" pattern="[0-9 +.()-]{8,}" aria-label="Votre téléphone"><input name="email" type="email" placeholder="Votre e-mail (facultatif)" maxlength="120" aria-label="Votre e-mail (facultatif)"><input name="site_web" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true"><button type="submit">C'est parti <i>→</i></button></div>
<label class="mz-cap-c"><input type="checkbox" name="lettre" value="oui"> Je veux aussi recevoir vos idées et astuces par e-mail</label>
<small class="mz-cap-n">Gratuit, sans engagement. Karl vous rappelle vite.</small><p class="mz-cap-ok" hidden>✔ Nous avons bien reçu votre message. Merci !</p></form>`;
  const grands = METIERS.map((m, n) => [m, n]).filter(([m]) => m.g), petits = METIERS.map((m, n) => [m, n]).filter(([m]) => !m.g);
  return `<section class="mt" id="nos-metiers"><div class="mt-in">

<div class="mz${icones === true ? " mz-icones" : ""}${(icones === "grille" || icones === "grille2") ? " mz-grille" : ""}${icones === "grille2" ? " mz-g2" : ""}"><div class="mz-g">${icones === "grille2" ? `<div class="mz-hero"><p class="mz-h-sur">Agence de com' &amp; marketing 100 % française</p><h1 class="mz-h1">Votre communication mérite de décoller.<span>Même avec un petit budget.</span></h1><ul class="mz-h-px"><li><b>Site internet</b><span>dès 490 € HT</span></li><li><b>Commande en ligne</b><span>sans commission</span></li><li><b>Jeux &amp; fidélité</b><span>29,90 € HT / mois</span></li></ul><div class="mz-h-bt"><a class="mz-h-b1" href="/panier">Voir nos offres et prix</a><a class="mz-h-b2" href="/realisations">Nos réalisations</a></div></div>` : `<a class="mz-une" href="/contact?message=${encodeURIComponent("Bonjour, je veux une communication atypique ! ")}"><span class="mz-img"><img src="/visuel/photo/chien2.webp?v=1" alt="La mascotte Kokoricool, un petit chien blanc en béret et lunettes de soleil, transat et jus de goyave"></span><span class="mz-une-b"><span class="mz-une-t">Non mais sans déconner,<br>le président de la République<br>a les mêmes lunettes que moi&nbsp;!!<svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path d="M4 10 C80 3 200 2 296 6" fill="none" stroke="#e8141c" stroke-width="5" stroke-linecap="round"/></svg></span><i class="mz-fl">→</i></span></a>`}${(icones === "grille" || icones === "grille2") ? capForm : ""}</div>
${(icones === "grille" || icones === "grille2") ? `<div class="mz-l mz-gr"><h3 class="mz-lt">Ce qu'on sait faire</h3><div class="mz-gg">${METIERS.map((m, n) => `<button type="button" class="mt-c mz-gi" data-n="${n}"><span class="mz-gim"><img src="/visuel/photo/${IMG(m.k)}.webp?v=1" alt="" loading="lazy"></span><span class="mz-gtx"><b>${esc(m.t)}</b><small>${esc(m.c)}</small></span></button>`).join("")}</div></div>` : icones === "liste" ? `<div class="mz-l"><h3 class="mz-lt">Ce qu'on sait faire</h3><div class="mz-lv"><div class="mz-lp">${[0].map((r) => METIERS.map((m, n) => `<button type="button" class="mt-c mz-li" data-n="${n}"${r ? ' aria-hidden="true" tabindex="-1"' : ""}><span class="mz-lim"><img src="/visuel/photo/${IMG(m.k)}.webp?v=1" alt="" loading="lazy"></span><span class="mz-ltx"><b>${esc(m.t)}</b><small>${esc(m.c)}</small></span></button>`).join("")).join("")}</div></div>${capForm}</div>` : `<div class="mz-d">${METIERS.map((m, n) => `<button type="button" class="mt-c mz-c" data-n="${n}">${icones === true ? `<span class="mz-ic">${m.i}</span>` : `<span class="mz-img"><img src="/visuel/photo/${IMG(m.k)}.webp?v=1" alt="" loading="lazy"></span>`}<span class="mz-tx"><b>${esc(m.t)}</b><small>${esc(m.c)}</small></span><i class="mz-fl">→</i></button>`).join("")}</div>`}</div>
</div></section>

<dialog class="mt-dlg" id="mt-dlg"><button class="mt-x" type="button" aria-label="Fermer">×</button><img alt=""><div class="mt-dlg-c"><h3></h3><p class="mt-d"></p><ul></ul><div class="mt-prix"></div>
<div class="mt-act"><button class="mt-cmd" type="button">${caddie}<span>Commander en ligne</span></button><button class="mt-rap" type="button">${tel}Être rappelé</button></div>
<form class="mt-form"><b>On vous rappelle, gratuitement.</b><small>Laissez votre numéro : Karl vous appelle, vous explique tout, et vous commandez ensuite en ligne si ça vous plaît.</small>
<div class="l"><input name="nom" placeholder="Votre prénom et nom" required maxlength="80"><input name="tel" type="tel" placeholder="Votre téléphone" required maxlength="30" pattern="[0-9 +.()-]{8,}"><input name="entreprise" placeholder="Votre entreprise (facultatif)" maxlength="100"><select name="creneau"><option>Peu importe le moment</option><option>Plutôt le matin</option><option>Plutôt l'après-midi</option><option>Plutôt en fin de journée</option></select><input name="site_web" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true"><button class="env" type="submit">Je veux être rappelé</button></div><div class="ok">✔ Nous avons bien reçu votre message. Merci !</div></form></div></dialog>
<style>${CSS}</style>
<script>(function(){var S=document.getElementById('nos-metiers');if(!S)return;var M=${JSON.stringify(METIERS.map(({ i, opts, ...r }) => r))};
if('IntersectionObserver' in window){document.documentElement.classList.add('js-mt');var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vu');if(e.target.classList.contains('mt-rail'))e.target.querySelectorAll('.mt-c').forEach(function(c){c.classList.add('vu')});io.unobserve(e.target)}})},{threshold:.2});document.querySelectorAll('.mt-tete,.mt-fin,.mz-c,.mz-une').forEach(function(x){io.observe(x)})}
var R=S.querySelector('.mt-rail');if(R){var P=S.querySelector('.mt-nav.p'),N=S.querySelector('.mt-nav.s'),G=S.querySelector('.mt-prog i');
function pas(){var c=R.querySelector('.mt-c');return c?c.offsetWidth+18:300}
function maj(){var m=R.scrollWidth-R.clientWidth;P.disabled=R.scrollLeft<5;N.disabled=R.scrollLeft>m-5;var f=R.clientWidth/R.scrollWidth;G.style.width=(f*100)+'%';G.style.transform='translateX('+(m?R.scrollLeft/m*(1/f-1)*100:0)+'%)'}
P.onclick=function(){R.scrollBy({left:-pas(),behavior:'smooth'})};N.onclick=function(){R.scrollBy({left:pas(),behavior:'smooth'})};R.addEventListener('scroll',maj,{passive:true});addEventListener('resize',maj);maj();
var x0=0,s0=0,bouge=false,bas=false;R.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;bas=true;bouge=false;x0=e.clientX;s0=R.scrollLeft});
addEventListener('pointermove',function(e){if(!bas)return;var dx=e.clientX-x0;if(Math.abs(dx)>6){bouge=true;R.classList.add('tire')}if(bouge)R.scrollLeft=s0-dx});
addEventListener('pointerup',function(){if(!bas)return;bas=false;if(bouge){R.classList.remove('tire');var p=pas();R.scrollTo({left:Math.round(R.scrollLeft/p)*p,behavior:'smooth'})}});
R.addEventListener('click',function(e){if(bouge){e.stopPropagation();e.preventDefault();bouge=false}},true);}
var CP=document.querySelector('.mz-cap');if(CP)CP.onsubmit=function(e){e.preventDefault();var d=new FormData(CP),o={};d.forEach(function(v,k){o[k]=v});o.nom='Rappel rapide';o.service='Rappel (bloc accueil)';o.creneau=o.lettre?'Lettre : oui':'';var b=CP.querySelector('button');b.disabled=true;
fetch('/api/rappel',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)}).then(function(r){if(!r.ok)throw 0;CP.querySelector('.mz-cap-l').hidden=true;CP.querySelector('.mz-cap-c').hidden=true;CP.querySelector('.mz-cap-ok').hidden=false}).catch(function(){b.disabled=false;alert('Oups, vérifiez votre numéro et réessayez.')})};
var LV=document.querySelector('.mz-lv');if(LV&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var pz=0,acc=LV.scrollTop,dern=0,fini=0;
LV.addEventListener('mouseenter',function(){pz=1});LV.addEventListener('mouseleave',function(){pz=0;acc=LV.scrollTop});
LV.addEventListener('wheel',function(){dern=Date.now()},{passive:true});LV.addEventListener('touchstart',function(){dern=Date.now()+2000},{passive:true});
(function f(){var max=LV.scrollHeight-LV.clientHeight;if(!fini&&!pz&&Date.now()-dern>2500){acc+=.45;if(acc>=max){acc=max;fini=1}LV.scrollTop=acc}else acc=LV.scrollTop;if(!fini)requestAnimationFrame(f)})();}
var D=document.getElementById('mt-dlg'),F=D.querySelector('.mt-form'),cur=null,serv='';
function ouvrir(m,rap){cur=m;serv=m?m.t:rap;D.querySelector('.mt-dlg>img').style.display=m?'':'none';if(m)D.querySelector('.mt-dlg>img').src='/visuel/photo/met-'+m.k+'.webp?v=1';
D.querySelector('h3').textContent=m?m.t:rap;D.querySelector('.mt-d').textContent=m?m.p:'Dites-nous comment vous joindre : on vous appelle pour en parler, sans engagement.';
D.querySelector('ul').innerHTML=m?m.pts.map(function(x){return '<li>'+x.replace(/</g,'&lt;')+'</li>'}).join(''):'';
D.querySelector('.mt-prix').style.display=m?'':'none';if(m)D.querySelector('.mt-prix').innerHTML=(m.prix==='sur devis'?'Sur devis':m.prix.charAt(0).toUpperCase()+m.prix.slice(1))+'<small>prix annoncé avant, sans surprise</small>';
D.querySelector('.mt-act').style.display=m?'':'none';D.querySelector('.mt-cmd span').textContent=m&&(m.art.prix||m.art.mois)?'Commander en ligne':'Ajouter au panier (devis)';
F.classList.toggle('on',!m);F.querySelector('.ok').style.display='none';F.querySelector('.l').style.display='';
if(D.showModal)D.showModal();else D.setAttribute('open','')}
document.querySelectorAll('.mt-c').forEach(function(c){c.onclick=function(){ouvrir(M[+c.dataset.n])}});
document.querySelectorAll('[data-rappel]').forEach(function(b){b.onclick=function(){ouvrir(null,b.getAttribute('data-rappel'))}});
D.querySelector('.mt-x').onclick=function(){D.close()};D.addEventListener('click',function(e){if(e.target===D)D.close()});
D.querySelector('.mt-rap').onclick=function(){F.classList.add('on');F.querySelector('input').focus()};
D.querySelector('.mt-cmd').onclick=function(){var t=this;if(window.kkPanier&&cur){kkPanier.ajouter(cur.art);t.querySelector('span').textContent='✔ Ajouté, direction le panier';setTimeout(function(){location.href='/panier'},700)}else location.href='/panier'};
F.onsubmit=function(e){e.preventDefault();var d=new FormData(F),o={};d.forEach(function(v,k){o[k]=v});o.service=serv;try{o.panier=(JSON.parse(localStorage.getItem('kk_panier')||'[]')).map(function(x){return x.nom}).join(', ')}catch(_){}
var b=F.querySelector('.env');b.disabled=true;b.textContent='Envoi…';fetch('/api/rappel',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)}).then(function(r){if(!r.ok)throw 0;F.querySelector('.l').style.display='none';F.querySelector('.ok').style.display='block'}).catch(function(){b.disabled=false;b.textContent='Je veux être rappelé';alert('Oups, ça n’est pas parti. Réessayez ou écrivez-nous via la page Contact.')})};
})();</script>`;
}
