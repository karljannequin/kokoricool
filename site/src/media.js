// Moteur du média : articles par ville, infos proposées, météo, robot de sources.
export const SCHEMA_MEDIA = [
  `CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, slug TEXT NOT NULL,
    rubrique TEXT NOT NULL DEFAULT 'actu', titre TEXT NOT NULL, chapo TEXT, texte TEXT,
    source_nom TEXT, source_url TEXT, emoji TEXT, statut TEXT NOT NULL DEFAULT 'a_valider',
    origine TEXT NOT NULL DEFAULT 'saisie', cree_le TEXT NOT NULL DEFAULT (datetime('now')), publie_le TEXT,
    UNIQUE (ville, slug))`,
  `CREATE INDEX IF NOT EXISTS articles_pub ON articles(ville, statut, publie_le)`,
  `CREATE TABLE IF NOT EXISTS infos_proposees (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, texte TEXT NOT NULL, contact TEXT,
    cree_le TEXT NOT NULL DEFAULT (datetime('now')), statut TEXT NOT NULL DEFAULT 'nouvelle')`,
  `CREATE TABLE IF NOT EXISTS cache (cle TEXT PRIMARY KEY, valeur TEXT, expire INTEGER)`,
];

export const RUBRIQUES = { faitsdivers: "À la une · faits divers, urgences, événements importants", sorties: "Sorties & événements", pratique: "Vie quotidienne", parler: "Ça fait parler !", commerces: "Commerces & entreprises", bonsplans: "Bons plans", sport: "Sport local", emploi: "Emploi & immobilier", carnet: "Carnet", savoir: "Vous ne le saviez pas !", actu: "Actualités locales", bonnes: "Bonnes nouvelles" };
const COULEURS = { faitsdivers: "rouge", carnet: "bleu", bonsplans: "jaune", parler: "rouge", savoir: "jaune", actu: "bleu", sorties: "rouge", bonnes: "vert", commerces: "jaune", pratique: "bleu", sport: "vert", emploi: "jaune" };
const EMOJI = { faitsdivers: "🚨", carnet: "💐", bonsplans: "💰", parler: "🔥", savoir: "👀", actu: "📰", sorties: "🎭", bonnes: "🌟", commerces: "🛍️", pratique: "🚧", sport: "⚽", emploi: "💼" };
export const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const slugify = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "article";

function depuis(d) {
  const h = (Date.now() - new Date(d + "Z").getTime()) / 36e5;
  if (h < 1) return "à l'instant"; if (h < 24) return `il y a ${Math.round(h)} h`; if (h < 48) return "hier";
  return `il y a ${Math.round(h / 24)} jours`;
}

// La une de la page ville, construite depuis les articles publiés (si aucun : la maquette reste)
export async function blocUne(env, ville) {
  const r = (await env.DB.prepare("SELECT * FROM articles WHERE ville = ? AND statut = 'publie' ORDER BY publie_le DESC LIMIT 5").bind(ville).all()).results;
  if (!r.length) return null;
  const [g, ...p] = r;
  const vis = (a, cls = "") => `<div class="visuel ${COULEURS[a.rubrique] || "bleu"} ${cls}">${cls ? "" : `<span class="tag">${esc(RUBRIQUES[a.rubrique] || "Actualité")}</span>`}${esc(a.emoji || EMOJI[a.rubrique] || "📰")}</div>`;
  return `<section class="une wrap" id="une"><div class="une-grid">
    <a class="article-big" href="/${ville}/${g.slug}">${vis(g)}<h1>${esc(g.titre)}</h1><p class="chapo">${esc(g.chapo || "")}</p>
    <div class="meta">${g.source_nom ? `<span>Source : ${esc(g.source_nom)}</span><span>·</span>` : ""}<span>${depuis(g.publie_le)}</span><span class="lire">Lire la suite →</span></div></a>
    <div class="cote">${p.map((a) => `<a class="mini" href="/${ville}/${a.slug}">${vis(a, "x")}<div><h3>${esc(a.titre)}</h3><p>${esc(RUBRIQUES[a.rubrique] || "")} · ${depuis(a.publie_le)}</p></div></a>`).join("")}</div>
  </div></section>`;
}

// Page d'un article
export async function pageArticle(env, ville, slug, gabarit) {
  const a = await env.DB.prepare("SELECT * FROM articles WHERE ville = ? AND slug = ? AND statut = 'publie'").bind(ville, slug).first();
  if (!a) return null;
  const corps = `<section class="wrap" style="padding-block:28px;max-width:820px"><p><a href="/${ville}" style="color:var(--rouge);font-weight:700">← Toute l'actualité</a></p>
    <p class="sur" style="margin-top:14px">${esc(RUBRIQUES[a.rubrique] || "Actualité")}</p><h1 style="font-size:clamp(26px,3.4vw,38px);margin:8px 0 12px">${esc(a.titre)}</h1>
    ${a.chapo ? `<p class="chapo" style="font-weight:600">${esc(a.chapo)}</p>` : ""}
    <div style="display:grid;gap:12px;margin-top:16px;font-size:17px">${String(a.texte || "").split(/\n{2,}/).map((x) => `<p>${esc(x)}</p>`).join("")}</div>
    <p class="meta" style="margin-top:18px">${a.source_url ? `Source : <a href="${esc(a.source_url)}" target="_blank" rel="noopener" style="text-decoration:underline">${esc(a.source_nom || a.source_url)}</a> · ` : a.source_nom ? `Source : ${esc(a.source_nom)} · ` : ""}Publié ${depuis(a.publie_le)}</p></section>`;
  return gabarit.replace(/<!--UNE-->[\s\S]*?<!--\/UNE-->/, corps).replace(/<title>[^<]*<\/title>/, `<title>${esc(a.titre)} · Kokoricool</title>`);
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
export async function rediger(env, brut) {
  if (!env.AI) return null;
  const consigne = "Tu es rédacteur pour Kokoricool, le média local qui fait réagir. À partir de l'information fournie (et uniquement elle, n'invente rien), écris un article en français. TITRE À RÉACTION : une question courte qui donne envie de donner son avis et de partager, du type « Aurait-on pu l'éviter ? », « Fallait-il vraiment… ? », « Et si c'était chez vous ? », « Vous en pensez quoi ? » (exemple : « Mur effondré rue X : aurait-on pu l'éviter ? »). Règles absolues : le titre et le texte reposent uniquement sur les faits fournis ; jamais d'accusation ni de sous-entendu contre une personne nommée ; pas de mots comme drame, horreur, choc, scandale ; pas de détails sur des blessés ou des victimes. Puis un chapô d'une phrase avec les faits, un texte de 3 à 5 phrases simples qui donne les faits, la question qui se pose et, si l'info le permet, la position de la mairie ou du responsable, et termine le texte par une question aux lecteurs (« Et vous, qu'en pensez-vous ? Dites-le en commentaire. »). Réponds uniquement en JSON : {\"titre\":\"...\",\"chapo\":\"...\",\"texte\":\"...\",\"rubrique\":\"actu|commerces|sorties|emploi|bonsplans|pratique|parler|savoir|sport|faitsdivers|carnet|bonnes\"}";
  try {
    const r = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", { messages: [{ role: "system", content: consigne }, { role: "user", content: String(brut).slice(0, 4000) }], max_tokens: 500 });
    const m = String(r.response || "").match(/\{[\s\S]*\}/);
    return m ? JSON.parse(m[0]) : null;
  } catch (e) { return null; }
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
    if (type === "ouverture" || type === "reprise") if (/^(sci|sc |holding|sas holding)\b/i.test(nom) || /acquisition|holding|prise de participation|gestion de patrimoine|propri[ée]t[ée] de tous biens|location de biens immobiliers/i.test(etab.activite || "")) continue;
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
