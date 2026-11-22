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

export const RUBRIQUES = { actu: "Actualité", sorties: "Sorties", bonnes: "Bonnes nouvelles", commerces: "Commerces", pratique: "Infos pratiques", sport: "Assos et sport", emploi: "Emploi" };
const COULEURS = { actu: "bleu", sorties: "rouge", bonnes: "vert", commerces: "jaune", pratique: "bleu", sport: "vert", emploi: "jaune" };
const EMOJI = { actu: "📰", sorties: "🎭", bonnes: "🌟", commerces: "🛍️", pratique: "🚧", sport: "⚽", emploi: "💼" };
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
  return gabarit.replace(/<!--UNE-->[\s\S]*?<!--\/UNE-->/, corps).replace(/<title>[^<]*<\/title>/, `<title>${esc(a.titre)} · Kokoricool Vendôme</title>`);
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
  const consigne = "Tu es rédacteur pour Kokoricool, média local positif. À partir de l'information fournie (et uniquement elle, n'invente rien), écris une brève en français : un titre court et factuel (sans point d'exclamation, sans mot sensationnaliste comme drame, choc, scandale, horreur, polémique), un chapô d'une phrase, puis un texte de 2 à 4 phrases simples. Ton chaleureux mais sobre. Réponds uniquement en JSON : {\"titre\":\"...\",\"chapo\":\"...\",\"texte\":\"...\",\"rubrique\":\"actu|sorties|bonnes|commerces|pratique|sport|emploi\"}";
  try {
    const r = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", { messages: [{ role: "system", content: consigne }, { role: "user", content: String(brut).slice(0, 4000) }], max_tokens: 500 });
    const m = String(r.response || "").match(/\{[\s\S]*\}/);
    return m ? JSON.parse(m[0]) : null;
  } catch (e) { return null; }
}
