// Moteur du média : articles par ville, infos proposées, météo, robot de sources.
export const SCHEMA_MEDIA = [
  `CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, slug TEXT NOT NULL,
    rubrique TEXT NOT NULL DEFAULT 'actu', titre TEXT NOT NULL, chapo TEXT, texte TEXT,
    source_nom TEXT, source_url TEXT, emoji TEXT, statut TEXT NOT NULL DEFAULT 'a_valider',
    origine TEXT NOT NULL DEFAULT 'saisie', fb_texte TEXT, cree_le TEXT NOT NULL DEFAULT (datetime('now')), publie_le TEXT,
    UNIQUE (ville, slug))`,
  `CREATE INDEX IF NOT EXISTS articles_pub ON articles(ville, statut, publie_le)`,
  `CREATE TABLE IF NOT EXISTS infos_proposees (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, texte TEXT NOT NULL, contact TEXT,
    cree_le TEXT NOT NULL DEFAULT (datetime('now')), statut TEXT NOT NULL DEFAULT 'nouvelle')`,
  `CREATE TABLE IF NOT EXISTS cache (cle TEXT PRIMARY KEY, valeur TEXT, expire INTEGER)`,
];

export const RUBRIQUES = { faitsdivers: "À la une · faits divers, urgences, événements importants", sorties: "Sorties & événements", pratique: "Vie quotidienne", parler: "Ça fait parler !", commerces: "Commerces & entreprises", bonsplans: "Bons plans", sport: "Sport local", emploi: "Emploi & immobilier", carnet: "Les petits bonheurs", tribunal: "Au tribunal", agri: "Terres de chez nous", quiz: "Le quiz de la semaine", photos: "Vos photos", savoir: "Secrets d'ici", actu: "Actualités locales", bonnes: "Bonnes nouvelles", maires: "La mairie a la parole" };
const COULEURS = { faitsdivers: "rouge", carnet: "vert", tribunal: "bleu", agri: "vert", quiz: "jaune", photos: "rouge", bonsplans: "jaune", parler: "rouge", savoir: "jaune", actu: "bleu", sorties: "rouge", bonnes: "vert", commerces: "jaune", pratique: "bleu", sport: "vert", emploi: "jaune", maires: "bleu" };
const EMOJI = { faitsdivers: "🚨", carnet: "🎂", tribunal: "⚖️", agri: "🌾", quiz: "❓", photos: "📸", bonsplans: "💰", parler: "🔥", savoir: "👀", actu: "📰", sorties: "🎭", bonnes: "🌟", commerces: "🛍️", pratique: "🚧", sport: "⚽", emploi: "💼", maires: "🎙️" };
export const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const slugify = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "article";

function depuis(d) {
  const h = (Date.now() - new Date(d + "Z").getTime()) / 36e5;
  if (h < 1) return "à l'instant"; if (h < 24) return `il y a ${Math.round(h)} h`; if (h < 48) return "hier";
  return `il y a ${Math.round(h / 24)} jours`;
}

// La une de la page ville, construite depuis les articles publiés (si aucun : la maquette reste)
// Tampon Kokoricool sur chaque photo (Karl, 24/11/2026) : « ACTU · CHÂTEAUDUN », « SORTIE · BROU »… sur une vraie photo de la commune
const NOMS_VILLES = {};
const ALENTOURS = {}, FONDS = {};
let nomsCharges = 0;
async function chargerNoms(env) { if (Date.now() - nomsCharges > 3e5) { nomsCharges = Date.now(); for (const r of (await env.DB.prepare("SELECT * FROM villes").all()).results) { NOMS_VILLES[r.slug] = r.nom; FONDS[r.slug] = (() => { try { const j = JSON.parse(r.fond); return typeof j === "object" && j ? j : { "*": String(j) }; } catch (e) { return r.fond ? { "*": r.fond } : {}; } })(); ALENTOURS[r.slug] = String(r.alentours || "").split(",").map((x) => x.trim()).filter(Boolean); } } }
const sansAccM = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// La commune dont parle l'article : une commune voisine citée dans le titre, sinon la ville
const lieuDe = (a) => { const t = sansAccM(a.titre + " " + (a.chapo || "")); return (ALENTOURS[a.ville] || []).filter((c) => c !== "Dunois").find((c) => new RegExp("\\b" + sansAccM(c).replace(/[^a-z]+/g, ".?") + "\\b").test(t)) || NOMS_VILLES[a.ville] || ""; };
// ===== Plan B des visuels (Karl, 24/11/2026) : plus de photos hasardeuses. Un visuel Kokoricool maison par rubrique et par commune :
// couleur de la rubrique, grand pictogramme du sujet, nom de la commune en filigrane, tampon « RUBRIQUE · COMMUNE ». Toujours dans le thème.
const PICTOS = [[/carburant|essence|gazole|faire le plein/, "⛽"], [/rappel|frigo|alimentaire/, "⚠️"], [/foot|ligue|but\b|stade/, "⚽"], [/rugby/, "🏉"], [/basket/, "🏀"], [/volley/, "🏐"], [/handball/, "🤾"], [/tennis/, "🎾"], [/velo|cycl/, "🚴"], [/marathon|trail|footing|course a pied|corrida|semi.?marathon/, "🏃"], [/natation|piscine|nageu/, "🏊"], [/judo|karate|boxe/, "🥋"],
  [/noel|sapin|pere noel/, "🎄"], [/halloween|citrouille/, "🎃"], [/paques/, "🐣"], [/concert|musique|harmonie|chorale|fanfare|orchestre|chanson/, "🎵"], [/theatre|spectacle|humour|comedie/, "🎭"], [/cinema|film/, "🎬"], [/expo|peinture|artiste|galerie|pastel|poterie/, "🎨"], [/livre|lecture|mediatheque|bibliotheque|conference/, "📚"], [/marche|brocante|vide.?grenier/, "🧺"], [/fete|festival|carnaval|bal\b/, "🎉"],
  [/ecole|college|lycee|eleve|scolaire|etudiant/, "🎒"], [/jeune|enfant|bebe|creche/, "🧒"], [/seniors?\\b|ehpad|\\baines\\b|retraite/, "👵"], [/hopital|sante|medecin|pharmacie|soin|infirm/, "🩺"], [/pompier|incendie/, "🚒"], [/gendarm|police/, "🚓"], [/accident|route|circulation|travaux|chantier|voirie/, "🚧"],
  [/avion|aero|base aerienne|escadrille|pilote/, "✈️"], [/train|gare|bus|transport/, "🚆"], [/carburant|essence|gazole|plein/, "⛽"], [/rappel|frigo|alimentaire/, "⚠️"], [/restaurant|cuisine|repas|chef\b|gastronom/, "🍽️"], [/boulang|pain|patiss/, "🥖"], [/commerce|boutique|magasin|entreprise|ouvre|ouverture|reprise|economi/, "🏪"], [/emploi|recrut|job|metier/, "💼"],
  [/conseil municipal|mairie|maire|elu|budget|deliberation/, "🏛️"], [/association|\\bassos?\\b|benevol|solidar|entraide|don\b/, "🤝"], [/chateau|patrimoine|monument|eglise|histoire/, "🏰"], [/agricul|ferme|recolte|ble\b|tracteur/, "🌾"], [/nature|jardin|arbre|parc|environnement|eau|riviere|loir/, "🌳"], [/chien|chat|animal|animaux/, "🐾"], [/hommage|ceremonie|souvenir|commemor/, "🎖️"], [/meteo|pluie|neige|froid|chaleur/, "🌦️"]];
const pictoDe = (a) => { let t = sansAccM(a.titre + " " + (a.chapo || "") + " " + (a.motcles || "")); for (const n of [NOMS_VILLES[a.ville], ...(ALENTOURS[a.ville] || [])]) if (n) t = t.split(sansAccM(n)).join(" "); for (const [re, e] of PICTOS) if (re.test(t)) return e; return EMOJI[a.rubrique] || "📰"; };
// Le mot fort de l'article (« PATINOIRE », « FOUGA »…) : premier mot-clé court, sinon le mot le plus parlant du titre
const VIDES_M = new Set("avec dans pour plus tous toute cette leur vous nous sont elle mais apres avant chez entre comme quoi quel quelle sera faire fait deux trois votre notre bien tout tres encore depuis".split(" "));
const motFort = (a) => {
  const k = String(a.motcles || "").split(/[,;]/).map((x) => x.trim()).find((x) => x && x.length <= 13 && !/\s/.test(x));
  if (k) return k;
  const lieu = sansAccM(lieuDe(a));
  const mots = String(a.titre || "").replace(/[«»"!?:.,;()…'’]/g, " ").split(/\s+/).filter((x) => x.length >= 5 && x.length <= 13 && !VIDES_M.has(sansAccM(x)) && !lieu.includes(sansAccM(x)));
  return mots.sort((x, y) => y.length - x.length)[0] || MOT_RUB[a.rubrique] || "Actu";
};
const hashS = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const affiche = (a, cls = "", typo = false) => {
  const lieu = lieuDe(a), v = hashS(a.slug || a.titre) % 3;
  const tamp = `<span class="kk-tampon"><i>${esc(MOT_RUB[a.rubrique] || "Actu")}</i><b>${esc(lieu)}</b></span>`;
  // L'image de la ville (choisie par Karl, réglage « fond » de la ville) avec le titre de l'article posé dessus
  // Une image par rubrique si Karl l'a fournie (réglage « fond » : {"*": "...", "actu": "...", "sport": "..."}), sinon l'image générale de la ville
  // Plusieurs images possibles par rubrique (elles tournent) ; « |i » = l'étiquette rubrique + ville est déjà dessinée sur l'image (format carré de Karl)
  // 1) L'illustration propre au sujet (générée sans texte), charte « magazine » posée par-dessus (modèle validé par Karl le 25/11/2026) :
  //    logo Kokoricool en haut à gauche, famille en haut à droite, grand titre blanc en bas, trait rouge + commune, « Illustration IA »
  // GABARIT DE RÉFÉRENCE (Karl, 25/11/2026) : seuls changent la photo, la rubrique, le titre et la ville. Positions et tailles fixes (voir ville.html, « .gab »)
  if (/^art\/ill[23]?-/.test(a.image || "") && !typo) return `<div class="kk-affiche gab g2 r-${esc(a.rubrique || "actu")} ${cls}" style="--img:url('/visuel/${esc(a.image)}')" aria-hidden="true"><span class="g-logo"><span class="lk-b">Kokor</span><span class="lk-i">ı<span class="lk-d">${DETAILS.hautparleur}</span></span><span class="lk-r">cool</span></span><span class="g-fam">${esc(NOM_FAM[a.rubrique] || "L'actu")}</span><span class="g-titre">${esc(a.titre)}</span><span class="g-ville"><i></i>${esc(lieu)}</span></div>`;
  const fd = FONDS[a.ville] || {}, choix = [].concat(fd[a.rubrique] || fd["*"] || []), brut = choix.length ? choix[hashS(a.slug || a.titre) % choix.length] : "";
  const integre = /\|i$/.test(brut), img = brut.replace(/\|i$/, "");
  if (img && !typo && lieu === NOMS_VILLES[a.ville]) return `<div class="kk-affiche photo r-${esc(a.rubrique || "actu")} ${integre ? "integre" : "p" + v} ${cls}" style="--img:url('/visuel/${esc(img)}')" aria-hidden="true">${integre ? "" : tamp}<span class="ka-titre">${esc(a.titre)}</span></div>`;
  const mf = motFort(a);
  return `<div class="kk-affiche r-${esc(a.rubrique || "actu")} v${v} ${cls}" aria-hidden="true"><span class="ka-ville">${esc(lieu)}</span><span class="ka-mot" style="--n:${mf.length + (/!|\?/.test(a.titre) ? 2 : 0)}">${esc(mf)}${/!|\?/.test(a.titre) ? "&nbsp;!" : ""}</span>${tamp}</div>`;
};
const MOT_RUB = { actu: "Actu", sorties: "Sortie", sport: "Sport", commerces: "Commerce", bonsplans: "Bon plan", pratique: "Pratique", parler: "Ça fait parler", savoir: "Secrets d'ici", emploi: "Emploi", faitsdivers: "Info", carnet: "Carnet", bonnes: "Bonne nouvelle", maires: "La mairie", tribunal: "Justice", agri: "Agri", quiz: "Jeu", photos: "Photo" };
const tampon = (a) => { const m = String(a.image_credit || "").match(/^([^·]{2,40}) · Photo/); const lieu = m ? m[1].trim() : NOMS_VILLES[a.ville] || ""; return `<span class="kk-tampon"><i>${esc(MOT_RUB[a.rubrique] || "Actu")}</i><b>${esc(lieu)}</b></span>`; };
// Entête de famille (modèle de Karl, 25/11/2026) : le logo Kokoricool + la famille dans une étiquette bleue penchée
const NOM_FAM = { actu: "L'actu", parler: "Ça fait parler !", maires: "La mairie a la parole", sorties: "Agenda Sorties", savoir: "Secrets d'ici", commerces: "Commerces", pratique: "Vie pratique", bonsplans: "Bons plans", sport: "Sport", emploi: "Emploi & immobilier", bonnes: "Bonnes nouvelles", faitsdivers: "À la une", carnet: "Petits bonheurs", tribunal: "Au tribunal", agri: "Terres de chez nous", quiz: "Jeux", photos: "Vos photos" };
// L'icône posée sur le « i » change selon la famille (Karl, 25/11/2026) ; le mégaphone reste celui du logo principal
const R = 'fill="#d7141a"';
const ICONES_FAM = {
  sorties: `<svg viewBox="0 0 24 24" ${R}><rect x="2" y="5" width="20" height="17" rx="3"/><rect x="6" y="1.5" width="2.6" height="6" rx="1.3"/><rect x="15.4" y="1.5" width="2.6" height="6" rx="1.3"/><g fill="#fff"><rect x="5" y="11" width="3" height="2.6" rx=".6"/><rect x="10.5" y="11" width="3" height="2.6" rx=".6"/><rect x="16" y="11" width="3" height="2.6" rx=".6"/><rect x="5" y="16" width="3" height="2.6" rx=".6"/><rect x="10.5" y="16" width="3" height="2.6" rx=".6"/><rect x="16" y="16" width="3" height="2.6" rx=".6"/></g></svg>`,
  maires: `<svg viewBox="0 0 24 24" ${R}><rect x="8" y="1.5" width="8" height="13" rx="4"/><path d="M5 11a7 7 0 0 0 14 0h-2.2a4.8 4.8 0 0 1-9.6 0z"/><rect x="10.9" y="17" width="2.2" height="4"/><rect x="7.5" y="20.5" width="9" height="2" rx="1"/></svg>`,
  quiz: `<svg viewBox="0 0 24 24" ${R}><rect x="2.5" y="9" width="19" height="5" rx="1.2"/><rect x="4" y="14" width="16" height="8.5" rx="1.2"/><rect x="11" y="9" width="2" height="13.5" fill="#fff"/><path d="M12 9C9 3 4.5 4.5 6 7.5c.8 1.4 3.5 1.5 6 1.5zm0 0c3-6 7.5-4.5 6-1.5-.8 1.4-3.5 1.5-6 1.5z"/></svg>`,
  entraide: `<svg viewBox="0 0 24 24" ${R}><path d="M12 21.5 3.6 13.4A5.3 5.3 0 0 1 12 6.6a5.3 5.3 0 0 1 8.4 6.8z"/></svg>`,
  rdv: `<svg viewBox="0 0 24 24" ${R}><path d="M3 9h18a9 9 0 0 1-18 0z"/><rect x="2" y="7" width="20" height="2.2" rx="1.1"/><path d="M7 17.5 5 22.5h2l2-4.2zm10 0 2 5h-2l-2-4.2z"/><path d="M9 5.5c0-1.5 1.5-1.5 1.5-3M13.5 5.5c0-1.5 1.5-1.5 1.5-3" stroke="#d7141a" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`,
};
ICONES_FAM.bonnes = ICONES_FAM.entraide;
Object.assign(ICONES_FAM, {
  commerces: `<svg viewBox="0 0 24 24" ${R}><path d="M5 8h14l-1.2 13.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9" fill="none" stroke="#d7141a" stroke-width="2" stroke-linecap="round"/></svg>`,
  actu: `<svg viewBox="0 0 24 24" ${R}><path d="M3 4h14v15a2 2 0 0 0 2 2H5a2 2 0 0 1-2-2z"/><path d="M18 8h3v11a2 2 0 0 1-4 0V8z"/><g fill="#fff"><rect x="5.5" y="7" width="9" height="3" rx=".5"/><rect x="5.5" y="12" width="9" height="1.6" rx=".5"/><rect x="5.5" y="15.5" width="6" height="1.6" rx=".5"/></g></svg>`,
  parler: `<svg viewBox="0 0 24 24" ${R}><path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-5 4.5V17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><g fill="#fff"><circle cx="8" cy="10" r="1.5"/><circle cx="12" cy="10" r="1.5"/><circle cx="16" cy="10" r="1.5"/></g></svg>`,
  bonsplans: `<svg viewBox="0 0 24 24" ${R}><path d="M3 12.6V4a1 1 0 0 1 1-1h8.6a1 1 0 0 1 .7.3l7.4 7.4a1 1 0 0 1 0 1.4l-8.6 8.6a1 1 0 0 1-1.4 0L3.3 13.3a1 1 0 0 1-.3-.7z"/><circle cx="8" cy="8" r="1.8" fill="#fff"/></svg>`,
  pratique: `<svg viewBox="0 0 24 24" ${R}><circle cx="12" cy="12" r="10"/><g fill="#fff"><circle cx="12" cy="7.3" r="1.5"/><rect x="10.7" y="10" width="2.6" height="8" rx="1.2"/></g></svg>`,
  sport: `<svg viewBox="0 0 24 24" ${R}><circle cx="12" cy="12" r="10"/><path d="M12 7l3.8 2.8-1.5 4.4H9.7L8.2 9.8z" fill="#fff"/></svg>`,
  savoir: `<svg viewBox="0 0 24 24" ${R}><path d="M3 21V9l3-2v3h2V6l4-3 4 3v4h2V7l3 2v12h-7v-4a2 2 0 0 0-4 0v4z"/></svg>`,
  faitsdivers: `<svg viewBox="0 0 24 24" ${R}><path d="M12 2.5 22.5 21h-21z"/><g fill="#fff"><rect x="10.8" y="9" width="2.4" height="6.5" rx="1.1"/><circle cx="12" cy="18" r="1.3"/></g></svg>`,
  emploi: `<svg viewBox="0 0 24 24" ${R}><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8.5 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2" fill="none" stroke="#d7141a" stroke-width="2"/><rect x="2" y="12" width="20" height="1.6" fill="#fff"/></svg>`,
});
export const enteteFamille = (rub, cls = "") => `<div class="fam-entete ${cls}"><span class="fe-logo"><span class="lk-b">Kokor</span><span class="lk-i">ı<span class="lk-d">${ICONES_FAM[rub] || DETAILS.hautparleur}</span></span><span class="lk-r">cool</span></span><span class="fe-nom">${esc(NOM_FAM[rub] || (RUBRIQUES[rub] || "L'actu").split(" · ")[0])}</span></div>`;
// Les premières lignes accrocheuses de l'article, sous la miniature (Karl, 25/11/2026)
const extrait = (a) => { const t = String(a.chapo || "").trim() || String(a.texte || "").replace(/^#+ .*$/gm, " ").replace(/\s+/g, " ").trim(); return t.length > 260 ? t.slice(0, 259).replace(/\s\S*$/, "") + "…" : t; };
const vignette = (a, cls = "") => `<div class="visuel img ${cls}">${affiche(a)}</div>`;
export async function blocUne(env, ville) {
  await chargerNoms(env);
  // L'actu d'abord (Karl, 24/11/2026) : la une et « Les dernières infos » = actualité ; l'histoire et le patrimoine vont dans leur rangée.
  const r = (await env.DB.prepare("SELECT * FROM articles WHERE ville = ? AND statut = 'publie' ORDER BY (rubrique = 'savoir'), publie_le DESC LIMIT 16").bind(ville).all()).results;
  if (!r.length) return null;
  // Média positif : un sujet anxiogène ne fait jamais la grande une
  const ANXIO = /avc|cancer|maladie|mort|décès|deces|accident|agression|violence|drame|incendie|risque|danger|alerte|grève|greve|fermeture|liquidation/i;
  const iu = r.findIndex((a) => !ANXIO.test(a.titre + " " + (a.chapo || "")));
  if (iu > 0) r.unshift(r.splice(iu, 1)[0]);
  const [g, ...reste] = r, cote = reste.slice(0, 6), fil = reste.slice(6, 9);
  // Une rangée par famille, chacune avec ses visuels (les familles qui ont des articles)
  // Les rangées suivent EXACTEMENT le menu du haut (Karl, 25/11/2026)
  const MENU = [
    ["actu", "L'actu", `/${ville}/rubrique-actu`, ["actu", "faitsdivers", "pratique", "commerces", "bonsplans", "bonnes", "savoir", "carnet", "agri", "tribunal", "photos", "quiz"]],
    ["parler", "Ça fait parler !", `/${ville}/rubrique-parler`, ["parler"]],
    ["maires", "La mairie a la parole", `/${ville}/rubrique-maires`, ["maires"]],
    ["sorties", "Agenda Sorties", `/${ville}/rubrique-sorties`, ["sorties"]],
    ["quiz", "Jeux", `/${ville}/jeux`, null, "🎰 La roulette Kokoricool et le quiz du jour : chaque jour une nouvelle chance de gagner !"],
    ["rdv", "Rendez-vous Kokoricool", `/${ville}/rendez-vous`, null, "🍖 Les p'tits barbecs Koko · 🚶 On va kokorimarcher ? · 🎸 Les Bœufs Kokoricool : on se retrouve pour de vrai !"],
    ["entraide", "Entraide", `/${ville}/entraide`, null, "🤝 Un coup de main entre voisins, en un clic."],
    ["emploi", "Emploi", `/${ville}/rubrique-emploi`, ["emploi"]],
    ["sport", "Sport", `/${ville}/rubrique-sport`, ["sport"]],
  ];
  const rangs = [];
  for (const [f, nom, lien, rubs, promo] of MENU) {
    let ar = [];
    if (rubs) ar = (await env.DB.prepare(`SELECT * FROM articles WHERE ville = ? AND statut = 'publie' AND rubrique IN (${rubs.map(() => "?").join(",")}) ORDER BY publie_le DESC LIMIT 8`).bind(ville, ...rubs).all()).results;
    rangs.push([f, ar, nom, lien, promo || (rubs && !ar.length ? "Les premiers articles arrivent très vite." : "")]);
  }
  const nomR = (a) => (RUBRIQUES[a.rubrique] || "Actualité").split(" · ")[0];
  const lab = (a) => `<span class="lab ${COULEURS[a.rubrique] || "bleu"}">${esc(EMOJI[a.rubrique] || "📰")} ${esc(nomR(a))}</span>`;
  // ⚡ L'actu en swipe : les dernières infos en cartes photo à faire glisser du doigt (comme des stories)
  const swipe = r.slice(0, 12);
  const blocSwipe = `<div class="swipe"><div class="swipe-tete"><h2><span class="sw-tel">⚡ L'actu en swipe</span><span class="sw-pc">⚡ Les dernières infos</span></h2><div class="swipe-fleches"><button type="button" aria-label="Précédent" onclick="this.closest('.swipe').querySelector('.swipe-piste').scrollBy({left:-460,behavior:'smooth'})">←</button><button type="button" aria-label="Suivant" onclick="this.closest('.swipe').querySelector('.swipe-piste').scrollBy({left:460,behavior:'smooth'})">→</button></div></div>
    <div class="swipe-piste">${swipe.map((a, i) => `<a class="swipe-carte avec-ext" href="/${ville}/${a.slug}"><div class="sc-vis">${affiche(a)}</div><h3 class="sc-titre">${esc(a.titre)}</h3><p class="sc-ext">${esc(extrait(a))}</p></a>`).join("")}</div></div>`;
  // 📱 Le fil du téléphone (Karl, 24/11/2026) : sous le swipe, un grand visuel carré par article, les uns sous les autres (style Instagram)
  const tous = (await env.DB.prepare("SELECT * FROM articles WHERE ville = ? AND statut = 'publie' ORDER BY publie_le DESC LIMIT 40").bind(ville).all()).results.filter((a) => !swipe.some((s) => s.id === a.id));
  const filTel = `<div class="fil-tel"><h2 class="fil-tel-t">📰 Tout le fil</h2>${tous.map((a, i) => `<a class="fil-carte" href="/${ville}/${a.slug}"><div class="visuel img">${affiche(a, "", i % 3 === 2)}</div><div class="fil-txt">${lab(a)}<h3>${esc(a.titre)}</h3><p class="sc-ext">${esc(extrait(a))}</p><span class="heure2">${depuis(a.publie_le)} · Lire →</span></div></a>`).join("")}</div>`;
  return `<section class="une wrap" id="une">${blocSwipe}${filTel}<div class="une-grid">
    <a class="article-big" href="/${ville}/${g.slug}"><div class="visuel img">${affiche(g)}</div><h1>${esc(g.titre)}</h1><p class="chapo">${esc(g.chapo || "")}</p>
    <div class="meta">${g.source_nom ? `<span>Source : ${esc(g.source_nom)}</span><span>·</span>` : ""}<span>${depuis(g.publie_le)}</span><span class="lire">Lire la suite →</span></div></a>
    <div class="cote"><p class="cote-tit">🔴 Les dernières infos</p>${cote.map((a) => `<a class="ligne-info" href="/${ville}/${a.slug}"><span class="mini-img">${affiche(a, "mini")}</span><div>${lab(a)}<h3>${esc(a.titre)}</h3><span class="heure2">${depuis(a.publie_le)}</span></div></a>`).join("")}</div>
  </div>${fil.length ? `<div class="fil"><h2>À ne pas manquer</h2><div class="fil-grid">${fil.map((a) => `<a class="fil-item" href="/${ville}/${a.slug}">${vignette(a, "fil-img")}${lab(a)}<h3>${esc(a.titre)}</h3><p>${depuis(a.publie_le)}</p></a>`).join("")}</div></div>` : ""}
  ${rangs.map(([f, ar, nom, lien, promo]) => `<div class="famille fam-${COULEURS[f] || "bleu"}"><div class="famille-tete"><h2 class="fam-titre"><span class="ft-ico">${ICONES_FAM[f] || DETAILS.hautparleur}</span>${esc(nom)}</h2><a href="${lien}">${ar.length ? "Tout voir →" : "Y aller →"}</a></div>${ar.length ? `<div class="fil-grid fam-piste">${ar.map((a) => `<a class="fil-item" href="/${ville}/${a.slug}">${vignette(a, "fil-img")}<h3>${esc(a.titre)}</h3><p class="sc-ext">${esc(extrait(a))}</p></a>`).join("")}</div>` : `<a class="fam-promo" href="${lien}">${esc(promo)}<span>→</span></a>`}</div>`).join("")}</section>`;
}

// Page d'un article
export async function pageArticle(env, ville, slug, gabarit) {
  await chargerNoms(env);
  const a = await env.DB.prepare("SELECT * FROM articles WHERE ville = ? AND slug = ? AND statut = 'publie'").bind(ville, slug).first();
  if (!a) return null;
  const liees = (await env.DB.prepare("SELECT slug, titre, rubrique FROM articles WHERE ville = ? AND statut = 'publie' AND slug != ? ORDER BY (rubrique = ?) DESC, publie_le DESC LIMIT 4").bind(ville, slug, a.rubrique).all()).results;
  const corps = `<section class="wrap" style="padding-block:28px;max-width:820px"><p><a href="/${ville}" style="color:var(--rouge);font-weight:700">← Toute l'actualité</a></p>
    <p class="sur" style="margin-top:14px"><a href="/${ville}/rubrique-${esc(a.rubrique)}">${esc((RUBRIQUES[a.rubrique] || "Actualité").split(" · ")[0])}</a></p><h1 style="font-size:clamp(28px,3.6vw,42px);margin:8px 0 12px">${esc(a.titre)}</h1>
    <figure class="art-img">${affiche(a, "grand")}</figure>${/^art\/ill/.test(a.image || "") ? `<p class="art-leg">Image d’illustration générée par IA, ce n’est pas une photo de l’événement.</p>` : ""}
    ${a.chapo ? `<p class="chapo" style="font-weight:600">${esc(a.chapo)}</p>` : ""}
    <div style="display:grid;gap:12px;margin-top:16px;font-size:17px">${corpsArticle(a.texte)}</div>
    <p class="meta" style="margin-top:18px">${a.source_url ? `Source : <a href="${esc(a.source_url)}" target="_blank" rel="noopener" style="text-decoration:underline">${esc(a.source_nom || a.source_url)}</a> · ` : a.source_nom ? `Source : ${esc(a.source_nom)} · ` : ""}Publié ${depuis(a.publie_le)}</p>
    ${a.origine === "robot:veille" && a.source_url ? `<div class="origine">📰 <b>Info d'origine :</b> ${esc(a.source_nom || "un confrère")}. <a href="${esc(a.source_url)}" target="_blank" rel="noopener">Lire leur article →</a></div>` : ""}
    <div class="partage"><b>Partagez avec vos proches</b><div>
      <a class="p-fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=__URL__">Facebook</a>
      <a class="p-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(a.titre + " ")}__URL__">WhatsApp</a>
      <a class="p-sms" href="sms:?&body=${encodeURIComponent(a.titre + " ")}__URL__">SMS</a>
      <button type="button" class="p-copie" onclick="navigator.clipboard&&navigator.clipboard.writeText(location.href);this.textContent='Lien copié ✓'">Copier le lien</button></div></div>
    <!--AVIS-->
    ${liees.length ? `<div class="liees"><h2>À lire aussi</h2>${liees.map((x) => `<a href="/${ville}/${x.slug}"><span>${esc(EMOJI[x.rubrique] || "📰")} ${esc((RUBRIQUES[x.rubrique] || "Actualité").split(" · ")[0])}</span><b>${esc(x.titre)}</b></a>`).join("")}</div>` : ""}</section>`;
  const desc = String(a.chapo || a.texte || "").replace(/\s+/g, " ").slice(0, 158);
  const ld = { "@context": "https://schema.org", "@type": "NewsArticle", headline: a.titre.slice(0, 110), description: desc, datePublished: String(a.publie_le || a.cree_le).replace(" ", "T") + "Z", dateModified: String(a.publie_le || a.cree_le).replace(" ", "T") + "Z", inLanguage: "fr-FR", mainEntityOfPage: "__ORIGIN__/" + ville + "/" + slug, image: a.image ? ["__ORIGIN__/visuel/" + a.image] : ["__ORIGIN__/img/logo-media-complet.webp"], author: { "@type": "Organization", name: "Rédaction Kokoricool" }, publisher: { "@type": "NewsMediaOrganization", name: "Kokoricool", logo: { "@type": "ImageObject", url: "__ORIGIN__/img/logo-media-complet.webp" } } };
  const tete = `<title>${esc(a.titre)} · Kokoricool</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="__ORIGIN__/${ville}/${slug}"><meta property="og:title" content="${esc(a.titre)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:url" content="__ORIGIN__/${ville}/${slug}"><meta property="og:image" content="__ORIGIN__/${a.image ? "visuel/" + esc(a.image) : "img/logo-media-complet.webp"}"><meta property="og:site_name" content="Kokoricool"><meta name="twitter:card" content="summary_large_image"><meta property="article:published_time" content="${esc(ld.datePublished)}"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;
  return gabarit.replace(/<meta name="description"[^>]*>/, "").replace(/<!--UNE-->[\s\S]*?<!--\/UNE-->/, corps).replace(/<title>[^<]*<\/title>/, tete);
}

// Météo du jour (Open-Meteo, gratuit, sans clé), mise en cache 3 h
const CIEL = (c) => (c === 0 ? "☀️" : c <= 3 ? "⛅" : c <= 48 ? "🌫️" : c <= 67 ? "🌧️" : c <= 77 ? "❄️" : c <= 82 ? "🌦️" : "⛈️");
export async function meteo(env, lat, lon) {
  const cle = `meteo:${lat},${lon}`;
  try {
    const c = await env.DB.prepare("SELECT valeur FROM cache WHERE cle = ? AND expire > ?").bind(cle, Date.now()).first();
    if (c) return c.valeur;
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=Europe%2FParis&forecast_days=1`);
    if (!r.ok) return "";
    const j = await r.json();
    const v = `<span class="meteo" title="Météo du jour">${CIEL(j.daily.weathercode[0])} ${Math.round(j.daily.temperature_2m_min[0])}° / ${Math.round(j.daily.temperature_2m_max[0])}°</span>`;
    await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES (?,?,?)").bind(cle, v, Date.now() + 3 * 3600e3).run();
    return v;
  } catch (e) { return ""; }
}

// Aide à la rédaction : l'IA gratuite de Cloudflare reformule une info brute en brève positive et sobre
const MODELES_IA = ["@cf/meta/llama-4-scout-17b-16e-instruct", "@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/google/gemma-3-12b-it", "@cf/meta/llama-3.3-70b-instruct-fp8-fast"];
let modeleIA = null;
// Texte d'article : paragraphes, intertitres « ## » et listes « - »
// Liens dans les listes (Karl, 05/12/2026 : « pas de liens dedans, inutile ») : [texte](/vendome/…) ou [texte](https://…)
const liensMd = (x) => esc(x).replace(/\[([^\]]+)\]\((\/[^)\s]*|https?:\/\/[^)\s]+)\)/g, (m, a, u) => `<a href="${u}"${u.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${a}</a>`);
export function corpsArticle(t) {
  return String(t || "").replace(/\r/g, "").replace(/[ \t]+(#{2,3} )/g, "\n\n$1").replace(/([^\n])[ \t]+- (?=[A-ZÀ-Ý0-9])/g, "$1\n- ").replace(/^(#{2,3} [^\n]{3,60}?[a-zéèàù!?])[ \t]+(?=[A-ZÀ-Ý])([^\n]*)/gm, (m, a, b) => (m.length > 90 ? a + "\n" + b : m)).split(/\n{2,}|\n(?=## )/).map((bloc) => {
    const lignes = bloc.split("\n").map((x) => x.trim()).filter(Boolean).filter((x) => !/^[-•*]?\s*(info d.origine|infos? d.origine|source|sources)\s*:/i.test(x)); if (!lignes.length) return "";
    let h = "";
    if (/^#{1,3} /.test(lignes[0])) h = `<h2 class="inter">${esc(lignes.shift().replace(/^#+ /, ""))}</h2>`;
    const liste = lignes.filter((x) => /^[-•] /.test(x)), autres = lignes.filter((x) => !/^[-•] /.test(x));
    if (autres.length) h += `<p>${liensMd(autres.join(" "))}</p>`;
    if (liste.length) h += `<ul class="pratique-l">${liste.map((x) => `<li>${liensMd(x.replace(/^[-•] /, ""))}</li>`).join("")}</ul>`;
    return h;
  }).join("");
}
// Budget IA quotidien (audit du 25/11/2026) : le quota gratuit de Workers AI est de 10 000 neurones par jour,
// le rattrapage du 24/11 en a consommé 7 254. On s'arrête avant de le dépasser (coût supplémentaire visé : 0 €).
export const BUDGET_IA_JOUR = 9000; // texte prioritaire ; images de la banque : 3 neuves max par passage
export async function iaDisponible(env, cout = 1) {
  const cle = "ia:" + new Date().toISOString().slice(0, 10);
  const r = await env.DB.prepare("INSERT INTO cache (cle, valeur, expire) VALUES (?, ?, ?) ON CONFLICT(cle) DO UPDATE SET valeur = CAST(valeur AS INTEGER) + ? RETURNING valeur").bind(cle, String(cout), Date.now() + 3 * 864e5, cout).first();
  return Number(r && r.valeur) <= BUDGET_IA_JOUR;
}
// 100 % factuel (Karl, 05/12/2026) : un texte de l'IA est refusé s'il contient un nombre (date, heure, prix, année, chiffre)
// absent de la source qu'on lui a donnée. Retourne la liste des nombres inventés (vide = OK).
export function chiffresInventes(ia, source) {
  const nums = (t) => (String(t || "").replace(/(\d)[\s\u202f\u00a0.](?=\d{3}\b)/g, "$1").match(/\d+(?:[.,]\d+)?/g) || []).map((n) => n.replace(",", ".").replace(/^0+(?=\d)/, ""));
  const src = new Set(nums(source)); for (const n of [...src]) { if (n.includes(".")) n.split(".").forEach((x) => src.add(x.replace(/^0+(?=\d)/, ""))); }
  const txt = ia ? `${ia.titre || ""} ${ia.chapo || ""} ${ia.texte || ""}` : "";
  return [...new Set(nums(txt).filter((n) => n !== "1" && !src.has(n) && !src.has(n.split(".")[0])))];
}

// Passé / futur (Karl, 09/12/2026 : « avant la date de l'événement, toujours au futur ; un bilan seulement après ») :
// vrai si le texte cite une date encore à venir (par rapport à refISO) ET parle comme d'un événement terminé.
const MOIS_N = { janvier: 1, fevrier: 2, février: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, août: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12, décembre: 12 };
const BILAN = /\b(r[ée]ussie?s?|(un|une) (vrai|beau|belle|franc|grand|grande|joli|jolie)? ?(succ[èe]s|r[ée]ussite)|a (rassembl[ée]|r[ée]uni|attir[ée]|connu|ravi|s[ée]duit|fait le plein|battu son plein)|ont (pu|profit[ée]|d[ée]couvert|appr[ée]ci[ée]|[ée]t[ée] nombreux|particip[ée]|r[ée]pondu pr[ée]sent)|s'est (bien |tr[èe]s bien )?(d[ée]roul[ée]e?|tenue?|pass[ée]e?)|a eu lieu|[ée]taient au rendez-vous|le bilan|bilan positif)\b/i;
export function passeTropTot(ia, refISO) {
  const t = typeof ia === "string" ? ia : `${ia?.titre || ""} ${ia?.chapo || ""} ${ia?.texte || ""}`;
  if (!BILAN.test(t)) return false;
  const ref = new Date(String(refISO || new Date().toISOString()).slice(0, 10) + "T00:00:00Z");
  const re = /\b(\d{1,2})(?:er)? (janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[ûu]t|septembre|octobre|novembre|d[ée]cembre)(?: (20\d\d))?/gi;
  let m;
  while ((m = re.exec(t))) {
    const mo = MOIS_N[m[2].toLowerCase()]; if (!mo) continue;
    let an = m[3] ? +m[3] : ref.getUTCFullYear();
    if (!m[3] && mo < ref.getUTCMonth() + 1 - 6) an++;
    const d = new Date(Date.UTC(an, mo - 1, +m[1]));
    if (d > ref) return true;
  }
  return false;
}
export async function rediger(env, brut, opts = {}) {
  if (!env.AI) return null;
  if (!(await iaDisponible(env, opts.long ? 90 : 45))) { console.log("IA : budget du jour atteint"); return null; }
  const consigne = "Tu es rédacteur pour Kokoricool Vendôme (Kokoricool), le média local bienveillant. À partir de l'information fournie (et uniquement elle, n'invente rien), écris un article en français. TEMPS DES VERBES (règle absolue) : un événement dont la date n'est pas encore passée s'écrit TOUJOURS AU FUTUR (« aura lieu », « vous attend », « se tiendra ») : jamais de bilan (« réussi », « a rassemblé », « s'est déroulé », « succès ») avant la date ; un bilan seulement après la date, et seulement si la source le donne. TON GAZETTE (Karl, 04/12/2026) : bienveillant, chaleureux, valorisant, un brin flatteur pour la ville, ses habitants, ses commerçants, ses associations et ses élus ; on met en avant ce qui est beau, utile, réussi (exemple d'angle : « un bel exemple de réhabilitation qui fait revivre le patrimoine et crée des emplois »). Titre affirmatif, clair et positif, JAMAIS de question provocatrice ni de pique (interdit : « Et si c'était chez vous ? », « Mais que reste-t-il… ? », « Aurait-on pu l'éviter ? », « Fallait-il vraiment… ? »), aucune ironie, aucun sous-entendu ; ne termine jamais par une question aux lecteurs ni par « Dites-le en commentaire ». VOIX (Karl, 05/12/2026) : proche, simple et avec une pointe de malice bienveillante, comme un voisin qui raconte une bonne nouvelle au comptoir ; des détails PRÉCIS tirés des sources (un nom de rue, une date, un geste, un chiffre réel) plutôt que des adjectifs. Mots BANNIS (trop « rédaction automatique ») : trésor caché, trésor, incontournable, féerique, magique, pépite, joyau, écrin, perle, havre, à ne pas manquer, à couper le souffle, véritable, haut en couleur, sublime, sans précédent. Titres naturels, comme on parle, pas de formule toute faite. Interdits absolus : tout racisme, toute discrimination (origine, religion, sexe, handicap, orientation, âge, apparence) et toute moquerie d'une personne. Si le sujet est grave (blessés, décès, violences, faits divers), titre sérieux et sobre, factuel. Règles absolues : le titre et le texte reposent uniquement sur les faits fournis ; jamais d'accusation ni de sous-entendu contre une personne nommée ; pas de mots comme drame, horreur, choc, scandale ; pas de détails sur des blessés ou des victimes ; jamais de nom d'une personne jugée ou mise en cause. Puis un chapô d'une phrase avec les faits, et un texte qui donne les faits et, si l'info le permet, la position de la mairie ou du responsable. Écris aussi le message Facebook (2 ou 3 phrases courtes, chaleureuses, qui donnent envie de lire l'article, sans question polémique). Réponds uniquement en JSON : {\"titre\":\"...\",\"chapo\":\"...\",\"texte\":\"...\",\"facebook\":\"...\",\"rubrique\":\"actu|commerces|sorties|emploi|bonsplans|pratique|parler|savoir|sport|faitsdivers|carnet|bonnes|maires|tribunal|agri|quiz|photos\"}";
  const LONG = "Puis un chapô de deux phrases qui donne l'essentiel. Puis l'article, dont la LONGUEUR S'ADAPTE À LA MATIÈRE RÉELLE (jamais de remplissage, jamais de phrase creuse, jamais de généralité ajoutée pour allonger) : peu de faits = brève de 70 à 150 mots ; une vraie actualité locale = 180 à 350 mots ; seulement si les sources sont riches et détaillées = dossier de 400 à 800 mots. Au-delà de 250 mots, découpe en parties séparées par une ligne vide, chacune commençant par un intertitre court seul sur sa ligne précédé de « ## ». Donne tous les faits utiles des textes fournis : qui, quoi, où, quand, combien, ce que ça change pour les habitants, les propos des personnes publiques reformulés au style indirect avec leur nom et leur fonction. Si les faits contiennent des dates, lieux, horaires, prix ou contacts, ajoute une partie « ## En pratique » avec une ligne par info, chaque ligne commençant par « - ». Termine par une question aux lecteurs. Dans le JSON, les retours à la ligne du texte s'écrivent \\n.";
  const consigneFinale = opts.long ? consigne.replace(/Puis un chapô d'une phrase avec les faits, un texte de 3 à 5 phrases[^.]*\.[^.]*\./, LONG) : consigne;
  try {
    // Modèles gratuits de Cloudflare (quota offert chaque jour) : on prend le premier qui répond, les anciens étant retirés au fil du temps
    let r = null;
    for (const mod of modeleIA ? [modeleIA] : MODELES_IA) {
      try { r = await env.AI.run(mod, { messages: [{ role: "system", content: consigneFinale }, { role: "user", content: String(brut).slice(0, opts.long ? 12000 : 4000) }], max_tokens: opts.long ? 2600 : 1400 }); modeleIA = mod; break; }
      catch (e) { console.log("IA : modèle " + mod + " indisponible : " + String(e).slice(0, 120)); if (modeleIA) { modeleIA = null; return rediger(env, brut); } }
    }
    if (!r) return null;
    const rep = typeof r.response === "object" && r.response ? r.response : null;
    const ok = (o) => { if (o && passeTropTot(o)) { console.log("IA : bilan d'un événement à venir, refusé"); return null; } return o; };
    if (rep && rep.titre) return ok(rep);
    const m = String(r.response || "").match(/\{[\s\S]*\}/);
    if (!m) { console.log("IA : pas de JSON", String(r.response || "").slice(0, 200)); return null; }
    try { return ok(JSON.parse(m[0])); } catch (e) { return ok(JSON.parse(m[0].replace(/[\u0000-\u001f]+/g, " "))); }
  } catch (e) { console.log("IA : erreur", String(e).slice(0, 200)); return null; }
}

// ===== Robot « Ça ouvre » : annonces légales officielles (BODACC, données ouvertes, gratuit, sans clé) =====
// Vie privée : jamais le nom d'une personne physique, ni son numéro de rue, ni sa nationalité.
SCHEMA_MEDIA.push(`CREATE TABLE IF NOT EXISTS entreprises (
  id TEXT PRIMARY KEY, ville TEXT NOT NULL, type TEXT NOT NULL, nom TEXT NOT NULL, activite TEXT, rue TEXT,
  date_annonce TEXT NOT NULL, cree_le TEXT NOT NULL DEFAULT (datetime('now')))`);
SCHEMA_MEDIA.push(`CREATE INDEX IF NOT EXISTS entreprises_ville ON entreprises(ville, date_annonce)`);

const J = (v) => { try { return typeof v === "string" ? JSON.parse(v) : v || {}; } catch (e) { return {}; } };
const propre = (t) => String(t || "").replace(/\s+/g, " ").trim();
const courte = (t) => { t = propre(t).split(/ ?[:;(] ?| - | \. /)[0]; t = t.length > 90 ? t.slice(0, 88).replace(/\s\S*$/, "") + "…" : t; return t ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : t; };
const majuscule = (t) => { t = propre(t); return t ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : t; };

export async function robotBodacc(env, ville, nomOfficiel) {
  const ou = encodeURIComponent(`ville="${nomOfficiel}" and familleavis in ("creation","vente","collective","radiation") and dateparution >= "${new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)}"`);
  const r = await fetch(`https://bodacc-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/annonces-commerciales/records?where=${ou}&order_by=dateparution%20desc&limit=100`);
  if (!r.ok) return { ok: false, statut: r.status };
  const d = await r.json();
  let ajout = 0;
  for (const a of d.results || []) {
    const pers = J(a.listepersonnes).personne || {};
    const etab = (() => { const e = J(a.listeetablissements).etablissement; return Array.isArray(e) ? e[0] || {} : e || {}; })();
    const pm = pers.typePersonne === "pm";
    // Fermetures et procédures : uniquement les sociétés (jamais une personne physique), et seulement les faits utiles
    let type = a.familleavis === "vente" ? "reprise" : "ouverture";
    if (a.familleavis === "collective" || a.familleavis === "radiation") {
      if (!pm) continue;
      if (a.familleavis === "radiation") {
        if (/office/i.test(J(a.radiationaurcs).commentaire || "")) continue; // radiation d'office = simple ménage administratif
        type = "fermeture";
      } else {
        const ju = J(a.jugement), nat = String(ju.nature || "");
        if (!/^Jugement d'ouverture/i.test(nat) && !/plan de (redressement|sauvegarde|cession)/i.test(nat)) continue;
        type = /liquidation/i.test(nat) ? "liquidation" : /sauvegarde/i.test(nat) ? "sauvegarde" : /cession/i.test(nat) ? "cession" : "redressement";
      }
    }
    // Nom affichable : dénomination de la société, ou nom commercial ; sinon on ne publie pas (entrepreneur individuel sans enseigne)
    const nom = propre(pm ? pers.denomination || pers.nomCommercial || etab.enseigne : pers.nomCommercial || etab.enseigne);
    if (!nom) continue;
    // « Ça ouvre » = commerces et activités utiles aux habitants : on écarte sociétés civiles, holdings et gestion de patrimoine
    if (/^(sci|sc |holding|sas holding)\b/i.test(nom) || /acquisition|holding|prise de participation|gestion de patrimoine|propri[ée]t[ée] de tous biens|location de biens immobiliers/i.test(etab.activite || "")) continue;
    const ad = etab.adresse || {};
    const rue = propre([ad.typeVoie, ad.nomVoie].filter(Boolean).join(" "));
    const res = await env.DB.prepare("INSERT OR IGNORE INTO entreprises (id, ville, type, nom, activite, rue, date_annonce) VALUES (?,?,?,?,?,?,?)")
      .bind(String(a.id), ville, type, nom.slice(0, 120), courte(etab.activite), rue.slice(0, 120), a.dateparution).run();
    ajout += res.meta?.changes || 0;
  }
  return { ok: true, lus: (d.results || []).length, ajout };
}

// Bloc « Ça ouvre, ça change » sur la page de la ville
const ETIQ = { ouverture: "🎉 Nouveau", reprise: "🔄 Reprise", fermeture: "👋 Fermeture", liquidation: "⚠️ Liquidation judiciaire", redressement: "🛠️ Redressement judiciaire · l'activité continue", sauvegarde: "🛟 Procédure de sauvegarde · l'activité continue", cession: "🔄 Cession décidée par le tribunal" };
export async function blocOuvertures(env, ville, nomVille) {
  const r = (await env.DB.prepare("SELECT * FROM entreprises WHERE ville = ? ORDER BY date_annonce DESC LIMIT 8").bind(ville).all()).results;
  if (!r.length) return "";
  const d = (s) => new Date(s).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  return `<section class="bloc" id="ouvertures"><div class="bloc-tete"><h2>Ils ouvrent, ils ferment à ${esc(nomVille || ville)}</h2><a href="/${ville}/nouvelles-entreprises">Tout voir →</a></div>
    <div class="ouv-grid">${r.map((e) => `<div class="ouv"><span class="ouv-type ${e.type}">${ETIQ[e.type] || e.type}</span><b>${esc(e.nom)}</b><span>${esc(e.activite || "")}</span><small>${e.rue ? esc(e.rue) + " · " : ""}${d(e.date_annonce)}</small></div>`).join("")}</div>
    <p class="note-src">Source : annonces légales officielles (BODACC). <a href="/${ville}/nouvelles-entreprises">Vous êtes concerné ? Complétez votre fiche gratuitement.</a></p></section>`;
}

export async function pageEntreprises(env, ville, gabarit, nomVille) {
  const r = (await env.DB.prepare("SELECT * FROM entreprises WHERE ville = ? ORDER BY date_annonce DESC LIMIT 100").bind(ville).all()).results;
  const d = (s) => new Date(s).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const corps = `<section class="wrap" style="padding-block:28px"><p><a href="/${ville}" style="color:var(--rouge);font-weight:700">← Toute l'actualité</a></p>
    <h1 style="font-size:clamp(26px,3.4vw,38px);margin:10px 0">Ils ouvrent, ils ferment à ${esc(nomVille)}</h1>
    <p class="chapo">Créations, reprises, fermetures et procédures judiciaires des entreprises, d'après les annonces légales officielles, mises à jour chaque jour. Un redressement ou une sauvegarde ne signifie pas une fermeture : l'activité continue.</p>
    <div class="ouv-grid" style="margin-top:18px">${r.map((e) => `<div class="ouv"><span class="ouv-type ${e.type}">${ETIQ[e.type] || e.type}</span><b>${esc(e.nom)}</b><span>${esc(e.activite || "")}</span><small>${e.rue ? esc(e.rue) + " · " : ""}${d(e.date_annonce)}</small></div>`).join("") || "<p>Rien pour l'instant.</p>"}</div>
    <p class="note-src" style="margin-top:16px">Source : BODACC (Bulletin officiel des annonces civiles et commerciales), données publiques. Nous ne publions ni le nom des entrepreneurs individuels, ni leur adresse précise. Une erreur, une demande de retrait ? Écrivez-nous via « Proposer une info ».</p></section>`;
  return gabarit.replace(/<!--UNE-->[\s\S]*?<!--\/UNE-->/, corps).replace(/<title>[^<]*<\/title>/, `<title>Nouvelles entreprises à ${esc(nomVille)} · Kokoricool</title>`);
}

// ===== Bandeau « Ils nous aident à vous informer » (partenaires payants de la ville) =====
SCHEMA_MEDIA.push(`CREATE TABLE IF NOT EXISTS partenaires (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, nom TEXT NOT NULL, activite TEXT, emoji TEXT, url TEXT,
  actif INTEGER NOT NULL DEFAULT 1, jusqu_au TEXT, ordre INTEGER NOT NULL DEFAULT 0, cree_le TEXT NOT NULL DEFAULT (datetime('now')))`);
export const PLACES_PARTENAIRES = 6;
export async function blocPartenaires(env, ville) {
  const r = (await env.DB.prepare("SELECT * FROM partenaires WHERE ville = ? AND actif = 1 AND (jusqu_au IS NULL OR jusqu_au >= date('now')) ORDER BY ordre, id LIMIT ?").bind(ville, PLACES_PARTENAIRES).all()).results;
  const libres = PLACES_PARTENAIRES - r.length;
  return `<div class="parts" aria-label="Partenaires"><div class="wrap"><span class="parts-titre"><b>Ils nous aident à vous informer</b>Allez chez eux, merci !</span>
    <div class="parts-liste">${r.map((p) => `<a class="part" href="${esc(p.url || "#")}" ${p.url ? 'target="_blank" rel="noopener sponsored"' : ""}><i>${esc(p.emoji || "🏪")}</i><span>${esc(p.nom)}${p.activite ? `<small>${esc(p.activite)}</small>` : ""}</span></a>`).join("")}
    ${libres > 0 ? `<a class="part vide" href="#commerces"><i>＋</i><span>Votre commerce ici<small>${libres} place${libres > 1 ? "s" : ""} libre${libres > 1 ? "s" : ""}</small></span></a>` : ""}</div></div></div>`;
}


// ===== « Les élus ont la parole » : chaque maire a un lien personnel, il s'exprime quand il veut =====
// Le texte arrive en brouillon : Karl (directeur de la publication) le publie d'un clic. Rien n'est modifié sans l'accord du maire.
SCHEMA_MEDIA.push(`CREATE TABLE IF NOT EXISTS maires (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, commune TEXT NOT NULL, nom TEXT NOT NULL,
  fonction TEXT NOT NULL DEFAULT 'Maire', jeton TEXT NOT NULL UNIQUE, actif INTEGER NOT NULL DEFAULT 1,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')))`);

export async function blocMaires(env, ville, nomVille) {
  const r = (await env.DB.prepare("SELECT slug, titre, chapo, source_nom, publie_le FROM articles WHERE ville = ? AND rubrique = 'maires' AND COALESCE(origine,'') NOT LIKE 'robot%' AND statut = 'publie' ORDER BY publie_le DESC LIMIT 3").bind(ville).all()).results;
  const cartes = r.length ? r.map((a) => `<a class="carte" href="/${ville}/${a.slug}"><div class="visuel bleu">🎙️</div><h3>${esc(a.titre)}</h3><p>${esc(a.source_nom || "")} · ${depuis(a.publie_le)}</p></a>`).join("")
    : `<div class="carte" style="grid-column:1/-1;padding:18px"><h3>🎙️ La parole est aux élus de ${esc(nomVille)} et des environs</h3><p>Maire, adjoints, opposition, conseillers départementaux, député : chaque élu du secteur a ici le même espace pour parler directement aux habitants de ses projets et de ses propositions. Ici, tout le monde a la parole, avec le sourire et dans le respect.</p></div>`;
  return `<section class="bloc" id="maires"><div class="bloc-tete"><h2>🎙️ Chez Kokoricool, les élus ont la parole</h2></div><div class="grille">${cartes}</div></section>`;
}

const PAGE_MAIRE = (titre, corps) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(titre)} · Kokoricool</title>
<style>body{margin:0;font-family:system-ui,sans-serif;background:#eef3fc;color:#1d2742}.w{max-width:720px;margin:0 auto;padding:28px 16px}.c{background:#fff;border-radius:22px;padding:22px;margin-bottom:16px}h1{color:#003087;font-size:26px;margin:0 0 6px}h2{font-size:18px;color:#003087}.n{color:#5f6b88;font-size:14.5px}
label{display:block;font-weight:700;margin:12px 0 6px}input,textarea{width:100%;box-sizing:border-box;border:1.5px solid #dfe5f0;border-radius:14px;padding:12px;font:inherit}textarea{min-height:220px}button{margin-top:14px;background:#e30613;color:#fff;border:0;border-radius:999px;padding:13px 24px;font-weight:800;font-size:16px;cursor:pointer}
.ok{background:#e8f7ee;color:#17693a;border-radius:14px;padding:14px;font-weight:700}li{margin:6px 0}.p{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12.5px;font-weight:700;background:#fff4d6;color:#8a6200}.p.e{background:#e8f7ee;color:#17693a}</style></head><body><div class="w">${corps}</div></body></html>`;

// « La mairie a la parole » (Karl, 04/12/2026) : publication immédiate, la mairie modifie ou retire elle-même ses textes,
// voit le nombre de lecteurs ; Karl reçoit une alerte et peut retirer d'un clic (il reste directeur de la publication).
export async function pageMaire(env, jeton, envoye, editSlug) {
  const m = await env.DB.prepare("SELECT * FROM maires WHERE jeton = ? AND actif = 1").bind(jeton).first();
  if (!m) return null;
  try { await env.DB.prepare("ALTER TABLE articles ADD COLUMN lus INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {}
  const deja = (await env.DB.prepare("SELECT id, titre, texte, statut, slug, cree_le, lus FROM articles WHERE ville = ? AND origine = ? AND statut IN ('publie','a_valider') ORDER BY cree_le DESC LIMIT 30").bind(m.ville, "maire:" + m.id).all()).results;
  const ed = editSlug ? deja.find((a) => a.slug === editSlug) : null;
  const msg = { ok: "✅ C'est en ligne ! Votre texte est publié sur Kokoricool Vendôme.", modif: "✅ Votre texte est modifié.", retire: "Votre texte est retiré de Kokoricool Vendôme.", trop: "Vous avez déjà envoyé 5 textes cette heure-ci : réessayez un peu plus tard.", photo: "✅ Votre portrait est en ligne sur Kokoricool Vendôme.", photo0: "Votre portrait est retiré.", photoko: "Photo refusée : JPG, PNG ou WEBP de moins de 6 Mo." }[envoye] || "";
  return PAGE_MAIRE("La mairie a la parole", `<div class="c" style="border-top:6px solid;border-image:linear-gradient(90deg,#000091 33%,#fff 33% 66%,#e1000f 66%) 1"><p class="n">🏛️ Kokoricool Vendôme · <b style="color:#e1000f">● En direct de votre mairie</b></p><h1 style="color:#000091">Bonjour ${esc(m.nom)}</h1>
    <p>Cet espace est celui de la <b>mairie de ${esc(m.commune)}</b>. Parlez aux habitants <b>autant que vous voulez, quand vous voulez</b> : actualités, événements, infos pratiques. Votre texte est <b>publié tout de suite</b>, tel quel, sous votre nom. Vous pouvez le modifier ou le retirer à tout moment.</p>
    <p class="n">Astuce : ajoutez cette page à l'écran d'accueil de votre téléphone. Ce lien est personnel : ne le transmettez pas.</p></div>
    ${msg ? `<div class="c ok">${msg}</div>` : ""}
    ${m.fonction === "Mairie" ? "" : `<div class="c"><h2>📸 Votre portrait dans « Les maires ont la parole »</h2><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">${m.photo ? `<img src="/visuel/${esc(m.photo)}" alt="" style="width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid #000091">` : `<span style="width:96px;height:96px;border-radius:50%;background:#eef1fb;display:grid;place-items:center;font-size:40px">🏛️</span>`}<form method="post" enctype="multipart/form-data" style="flex:1;min-width:220px"><p class="n" style="margin:0 0 6px">Envoyez votre photo officielle (une photo dont vous avez les droits). Elle s'affiche en rond, avec votre nom et votre commune.</p><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required><button>${m.photo ? "Changer ma photo" : "Mettre ma photo"}</button></form>${m.photo ? `<form method="post"><input type="hidden" name="sansphoto" value="1"><button style="background:none;color:#e1000f;padding:0;font-size:14px">Retirer ma photo</button></form>` : ""}</div></div>`}
    <div class="c"><h2>${ed ? "Modifier votre texte" : "Nouveau message aux habitants"}</h2><form method="post">${ed ? `<input type="hidden" name="edit" value="${esc(ed.slug)}">` : `
      <label for="ty">C'est…</label><select id="ty" name="type" style="width:100%;border:1.5px solid #dfe5f0;border-radius:14px;padding:12px;font:inherit"><option value="actu">📣 Une actualité de la commune</option><option value="evenement">📅 Un événement (fête, marché, loto, réunion…) : il va aussi dans l'agenda</option><option value="pratique">🚧 Une info pratique (travaux, route fermée, horaires, coupure…)</option></select>
      <label for="d">Date de l'événement ou des travaux (facultatif)</label><input id="d" name="date" type="date">`}
      <label for="t">Titre</label><input id="t" name="titre" maxlength="140" required value="${ed ? esc(ed.titre) : ""}" placeholder="Ex. : Les travaux de la place reprennent lundi">
      <label for="x">Votre texte</label><textarea id="x" name="texte" maxlength="6000" required placeholder="Votre message aux habitants… (vous pouvez coller un texte déjà publié ailleurs)">${ed ? esc(ed.texte) : ""}</textarea>
      <p class="n">Pas de propos visant une personne nommée. Dans les 6 mois avant une élection, seulement des infos pratiques et des événements (code électoral).</p>
      <button>${ed ? "Enregistrer" : "Publier maintenant"}</button>${ed ? ` <a href="?" style="margin-left:10px">Annuler</a>` : ""}</form></div>
    ${deja.length ? `<div class="c"><h2>Vos textes sur Kokoricool Vendôme</h2><ul style="list-style:none;padding:0">${deja.map((a) => `<li style="border-bottom:1px solid #eef1f6;padding:10px 0"><span class="p e">En ligne</span> <a href="/${m.ville}/${a.slug}">${esc(a.titre)}</a><br><span class="n">👀 ${a.lus || 0} lecteur${(a.lus || 0) > 1 ? "s" : ""} · <a href="?edit=${esc(a.slug)}">Modifier</a> · </span><form method="post" style="display:inline" onsubmit="return confirm('Retirer ce texte de Kokoricool Vendôme ?')"><input type="hidden" name="retirer" value="${esc(a.slug)}"><button style="background:none;color:#e1000f;padding:0;margin:0;font-size:14px;font-weight:700">Retirer</button></form></li>`).join("")}</ul></div>` : ""}`);
}

export async function recevoirMaire(env, jeton, f) {
  const m = await env.DB.prepare("SELECT * FROM maires WHERE jeton = ? AND actif = 1").bind(jeton).first();
  if (!m) return null;
  const orig = "maire:" + m.id;
  const ph = f.get("photo");
  if (ph && typeof ph === "object" && ph.size) {
    if (ph.size > 6e6 || !/^image\/(jpeg|png|webp)$/.test(ph.type)) return { m, ok: false, etat: "photoko" };
    try { await env.DB.prepare("ALTER TABLE maires ADD COLUMN photo TEXT").run(); } catch (e) {}
    const cle = `photo/maire-${m.id}-${Date.now().toString(36)}`;
    await env.IMAGES.put(cle, await ph.arrayBuffer(), { httpMetadata: { contentType: ph.type } });
    await env.DB.prepare("UPDATE maires SET photo = ? WHERE id = ?").bind(cle, m.id).run();
    return { m, ok: true, etat: "photo", titre: "Nouvelle photo", slug: "" };
  }
  if (f.get("sansphoto")) { try { await env.DB.prepare("UPDATE maires SET photo = NULL WHERE id = ?").bind(m.id).run(); } catch (e) {} return { m, ok: true, etat: "photo0" }; }
  const ret = String(f.get("retirer") || "");
  if (ret) { await env.DB.prepare("UPDATE articles SET statut = 'retire' WHERE ville = ? AND slug = ? AND origine = ?").bind(m.ville, ret, orig).run(); return { m, ok: true, etat: "retire" }; }
  const titre = String(f.get("titre") || "").trim().slice(0, 140), texte = String(f.get("texte") || "").trim().slice(0, 6000);
  if (!titre || !texte) return { m, ok: false };
  const edit = String(f.get("edit") || "");
  if (edit) { await env.DB.prepare("UPDATE articles SET titre = ?, texte = ? WHERE ville = ? AND slug = ? AND origine = ?").bind(titre, texte, m.ville, edit, orig).run(); return { m, ok: true, etat: "modif", titre, slug: edit }; }
  const type = ["actu", "evenement", "pratique"].includes(String(f.get("type"))) ? String(f.get("type")) : "actu", date = /^\d{4}-\d\d-\d\d$/.test(String(f.get("date") || "")) ? String(f.get("date")) : null;
  const recent = await env.DB.prepare("SELECT COUNT(*) n FROM articles WHERE origine = ? AND cree_le > datetime('now', '-1 hour')").bind(orig).first();
  if (recent.n >= 5) return { m, ok: false, etat: "trop" };
  let slug = slugify(titre); if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(m.ville, slug).first()) slug += "-" + Date.now().toString(36);
  await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, emoji, statut, origine, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,datetime('now'))")
    .bind(m.ville, slug, "maires", titre, `La mairie de ${m.commune} s'adresse aux habitants.`, texte, (m.fonction === "Mairie" ? `Mairie de ${m.commune}` : `Mairie de ${m.commune} · ${m.nom}, ${m.fonction.toLowerCase()}`), type === "evenement" ? "📅" : type === "pratique" ? "🚧" : "📣", "publie", orig).run();
  if (type === "evenement" && date)
    try { await env.DB.prepare("INSERT OR IGNORE INTO evenements (url, ville, titre, date_debut, date_fin, commune, horaires, source, detail) VALUES (?,?,?,?,?,?,?,?,1)").bind(`/${m.ville}/${slug}`, m.ville, titre.slice(0, 200), date, date, m.commune, "Annoncé par la mairie", "Mairie de " + m.commune).run(); } catch (e) {}
  // Retrait en un clic depuis le mail d'alerte de Karl
  const cle = crypto.randomUUID().replace(/-/g, "");
  await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES (?,?,?)").bind("eluok:" + cle, JSON.stringify({ ville: m.ville, slug, type, date, commune: m.commune, titre }), Date.now() + 60 * 864e5).run();
  return { m, ok: true, etat: "ok", titre, cle, slug };
}


// ===== Le logo qui vit avec l'actu : le détail sur le « i » change selon la une (Karl, 23/11/2026) =====
const DETAILS = {
  pin: `<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 1a10 10 0 0 0-10 10c0 7 10 18 10 18s10-11 10-18A10 10 0 0 0 12 1z" fill="#e30613"/><circle cx="12" cy="11" r="4" fill="#fff"/></svg>`,
  hautparleur: `<svg viewBox="0 0 34 30" aria-hidden="true"><g transform="rotate(-22 17 15)"><rect x="3" y="11" width="6" height="9" rx="1.5" fill="#e30613"/><path d="M9 11l13-7v23l-13-7z" fill="#e30613"/><path d="M25.5 11c1.6 1.4 1.6 7.6 0 9M28.5 8c3.4 3 3.4 12 0 15" stroke="#e30613" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></svg>`,
  guillemets: `<svg viewBox="0 0 30 26" aria-hidden="true"><path d="M3 2h24a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H13l-7 5v-5H3a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#e30613"/><circle cx="9" cy="11" r="2.2" fill="#fff"/><circle cx="15" cy="11" r="2.2" fill="#fff"/><circle cx="21" cy="11" r="2.2" fill="#fff"/></svg>`,
  ballon: `<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11.5" fill="#fff" stroke="#e30613" stroke-width="2.4"/><path d="M13 7.5l5 3.6-1.9 5.9H9.9L8 11.1z" fill="#e30613"/><path d="M13 7.5V2M18 11.1l5-1.6M16.1 17l3.2 4.4M9.9 17l-3.2 4.4M8 11.1l-5-1.6" stroke="#e30613" stroke-width="1.8"/></svg>`,
  epi: `<svg viewBox="0 0 22 30" aria-hidden="true"><path d="M11 29V10" stroke="#e30613" stroke-width="2.2" stroke-linecap="round"/><g fill="#e30613"><ellipse cx="11" cy="5" rx="3" ry="4.5"/><ellipse cx="6.5" cy="11" rx="2.6" ry="4" transform="rotate(-30 6.5 11)"/><ellipse cx="15.5" cy="11" rx="2.6" ry="4" transform="rotate(30 15.5 11)"/><ellipse cx="6.5" cy="18" rx="2.6" ry="4" transform="rotate(-30 6.5 18)"/><ellipse cx="15.5" cy="18" rx="2.6" ry="4" transform="rotate(30 15.5 18)"/></g></svg>`,
  eclair: `<svg viewBox="0 0 20 30" aria-hidden="true"><path d="M13 1L2 17h7l-3 12L18 12h-7z" fill="#e30613"/></svg>`,
  sapin: `<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 2l5 7h-3l5 7h-3l5 7H3l5-7H5l5-7H7z" fill="#e30613"/><rect x="10" y="23" width="4" height="5" fill="#e30613"/></svg>`,
};
const DETAIL_PAR_RUBRIQUE = { faitsdivers: "hautparleur", parler: "guillemets", maires: "guillemets", sport: "ballon", agri: "epi" };

// Logo FIXE (décision de Karl, 23/11/2026) : toujours le haut-parleur. Ne jamais changer la marque sans son accord.
export async function logoDetail(env, ville) {
  return DETAILS.hautparleur;
}
export const LOGO_DETAILS = DETAILS;


// ===== Page d'une rubrique : tous les articles publiés de cette famille =====
const VIDE = { sport: "Les crampons sont prêts, les premiers résultats arrivent très vite.", tribunal: "Pas d'audience racontée pour l'instant. Et c'est peut-être bon signe.", quiz: "Le premier quiz « Connais-tu vraiment ta ville ? » arrive bientôt. Révisez !", agri: "Les premières nouvelles des champs arrivent très vite.", maires: "Les élus n'ont pas encore pris la plume. Ça ne saurait tarder.", sorties: "L'agenda arrive très vite. En attendant, le château est ouvert !", emploi: "Les offres d'emploi arrivent très vite." };
export async function pageRubrique(env, ville, rub, gabarit, nomVille) {
  await chargerNoms(env);
  if (!RUBRIQUES[rub]) return null;
  const r = (await env.DB.prepare("SELECT * FROM articles WHERE ville = ? AND statut = 'publie' AND rubrique = ? ORDER BY publie_le DESC LIMIT 60").bind(ville, rub).all()).results;
  const nom = RUBRIQUES[rub].split(" · ")[0];
  const corps = `<section class="wrap" style="padding-block:28px"><p><a href="/${ville}" style="color:var(--rouge);font-weight:700">← Toute l'actualité de ${esc(nomVille)}</a></p>
    <h1 class="fam-titre grand"><span class="ft-ico">${ICONES_FAM[rub] || DETAILS.hautparleur}</span>${esc(NOM_FAM[rub] || nom)}</h1>
    ${rub === "commerces" ? `<p style="margin-bottom:16px"><a class="btn btn-bleu" href="/${ville}/nouvelles-entreprises">Voir toutes les ouvertures et fermetures</a></p>` : ""}
    ${r.length ? `<div class="fil-grid">${r.map((a) => `<a class="fil-item" href="/${ville}/${a.slug}">${vignette(a)}<h3>${esc(a.titre)}</h3><p class="sc-ext">${esc(extrait(a))}</p><p>${depuis(a.publie_le)}</p></a>`).join("")}</div>`
      : `<div class="carte" style="padding:24px;text-align:center"><p style="font-size:17px">${esc(VIDE[rub] || "Les premiers articles de cette rubrique arrivent très vite.")}</p></div>`}</section>`;
  return gabarit.replace(/<!--UNE-->[\s\S]*?<!--\/UNE-->/, corps).replace(/<title>[^<]*<\/title>/, `<title>${esc(nom)} à ${esc(nomVille)} · Kokoricool</title>`);
}

// ===== Essai d'accueil V2 (Karl, 25/11/2026) : À la une · Châteaudun par familles · Autour de Châteaudun par communes · Sorties =====
const FAMILLES_V2 = [
  ["actu", "⚡ L'actu", (v) => `/${v}/rubrique-actu`, ["actu", "faitsdivers", "pratique", "commerces", "bonsplans", "emploi", "sport", "bonnes", "savoir", "carnet", "agri", "tribunal"]],
  ["parler", "🔥 Ça fait parler", (v) => `/${v}/rubrique-parler`, ["parler"]],
  ["maires", "🏛️ La mairie", (v) => `/${v}/rubrique-maires`, ["maires"]],
  ["sorties", "🎉 Sorties", (v) => `/${v}/rubrique-sorties`, ["sorties"]],
  ["rdv", "🍖 Rendez-vous", (v) => `/${v}/rendez-vous`, []],
  ["quiz", "🎮 Jeux", (v) => `/${v}/jeux`, []],
  ["bonnes", "🤝 Entraide", (v) => `/${v}/entraide`, []],
];
export async function blocAccueilV2(env, ville) {
  await chargerNoms(env);
  const nomV = NOMS_VILLES[ville] || ville;
  const tous = (await env.DB.prepare("SELECT * FROM articles WHERE ville = ? AND statut = 'publie' ORDER BY publie_le DESC LIMIT 120").bind(ville).all()).results;
  if (!tous.length) return null;
  const ANXIO = /avc|cancer|maladie|mort|décès|deces|accident|agression|violence|drame|incendie|risque|danger|alerte|grève|greve|fermeture|liquidation/i;
  const une = tous.filter((a) => a.rubrique !== "savoir" && !ANXIO.test(a.titre + " " + (a.chapo || ""))).slice(0, 4);
  const [g, ...moy] = une;
  const chezNous = tous.filter((a) => lieuDe(a) === nomV);
  const tuile = (href, a, titre, sous, cls = "") => `<a class="v2-tuile ${cls}" href="${href}"><div class="v2-vis">${a && a.__carte ? a.__carte : a ? affiche(a, "petit") : `<div class="kk-affiche r-${cls.replace("f-", "") || "actu"} v1 petit"><span class="ka-mot" style="--n:${titre.replace(/^\S+\s/, "").length}">${esc(titre.replace(/^\S+\s/, ""))}</span></div>`}</div><b>${esc(titre)}</b><span>${esc(sous)}</span></a>`;
  const fam = FAMILLES_V2.map(([k, nom, lien, rubs]) => {
    const ar = chezNous.filter((a) => rubs.includes(a.rubrique));
    const a = ar[0] ? { ...ar[0], rubrique: k === "actu" ? "actu" : ar[0].rubrique } : null;
    return tuile(lien(ville), a, nom, ar.length ? `${ar.length} info${ar.length > 1 ? "s" : ""} · ${ar[0].titre}` : k === "rdv" ? "Barbec, Bœuf, Rando casse-dalle" : k === "quiz" ? "Le quiz du jour" : k === "bonnes" ? "On s'aide entre voisins" : "Bientôt", "f-" + (k === "rdv" ? "sorties" : k));
  }).join("");
  const communes = {};
  for (const a of tous) { const l = lieuDe(a); if (l !== nomV) (communes[l] = communes[l] || []).push(a); }
  const carteCommune = (c, a) => `<div class="kk-affiche r-${esc(a.rubrique || "actu")} v1 petit"><span class="ka-mot" style="--n:${Math.min(c.length, 14)}">${esc(c)}</span></div>`;
  const autour = Object.entries(communes).sort((x, y) => y[1].length - x[1].length).map(([c, ar]) => tuile(`/${ville}/${ar[0].slug}`, { __carte: carteCommune(c, ar[0]) }, c, `${ar.length} info${ar.length > 1 ? "s" : ""} · ${ar[0].titre}`)).join("");
  const sorties = tous.filter((a) => a.rubrique === "sorties").slice(0, 4);
  return `<section class="une wrap v2" id="une">
  <h2 class="v2-t">⚡ À la une</h2>
  <div class="v2-une"><a class="v2-grand" href="/${ville}/${g.slug}"><div class="v2-vis">${affiche(g)}</div></a><div class="v2-moy">${moy.map((a) => `<a href="/${ville}/${a.slug}"><div class="v2-vis">${affiche(a)}</div></a>`).join("")}</div></div>
  <h2 class="v2-t">🏰 ${esc(nomV)}</h2><div class="v2-grille">${fam}</div>
  ${autour ? `<h2 class="v2-t">📍 Autour de ${esc(nomV)}</h2><div class="v2-grille">${autour}</div>` : ""}
  <h2 class="v2-t">🎉 Les sorties de la semaine</h2>${sorties.length ? `<div class="v2-grille">${sorties.map((a) => tuile(`/${ville}/${a.slug}`, a, a.titre, depuis(a.publie_le))).join("")}</div>` : `<p class="v2-vide">L'agenda arrive : toutes les sorties du Grand ${esc(nomV)} (aujourd'hui, ce week-end, gratuit, en famille) et le bouton « Annoncez gratuitement votre événement ! ».</p>`}
</section>`;
}
