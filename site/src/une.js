// « Kokoricool Vendôme » (Karl, 03/12/2026) : une vraie lecture de journal, surtout du texte (pas d'images générées),
// des vitrines de commerçants à vendre, la mairie mise en avant, un jeu gratuit chaque jour, et un site parfait sur téléphone.
import { LOGO } from "./agence.js";
import { meteo, METEO, CLINS, cLire, cEcrire, testeZone } from "./kv.js";
import { corpsArticle } from "./media.js";
import { exclureVille, NEGATIF } from "./robots.js";
import { bonMot, bonsDuMois } from "./bonsmots.js";
// Nos copains commerçants (Karl, 04/12/2026 : à la place du jeu en attendant ; bannières côte à côte au contour qui clignote)
// Données : table partenaires (/admin/partenaires). Toujours marqué « Partenaires » (contenu promotionnel identifiable).
// « Les maires ont la parole » (Karl, 04/12/2026) : à gauche le titre et les communes, à droite le portrait de chaque maire.
// La photo est envoyée par le maire lui-même (lien personnel) : jamais de photo copiée ailleurs (droit d'auteur du photographe).

// Le Petit Vendômois (Karl, 07/12/2026) : on peut s'inspirer de leur agenda, mais on ne les cite JAMAIS comme source et on ne met aucun lien vers leur site
const PV = /petit vend|lepetitvendomois/i;
async function sansPV(env, evs) {
  const ids = evs.filter((e) => e.article_id > 0).map((e) => +e.article_id);
  const slugs = {};
  if (ids.length) try { for (const r of (await env.DB.prepare(`SELECT id, slug FROM articles WHERE statut = 'publie' AND id IN (${ids.join(",")})`).all()).results) slugs[r.id] = r.slug; } catch (e) {}
  // Agenda minimal (Karl, 07/12/2026) : plus aucun lien vers les sites d'origine, quelle que soit la source ; seulement notre propre article s'il existe
  return evs.map((e) => ({ ...e, url: slugs[e.article_id] ? "/vendome/" + slugs[e.article_id] : "/vendome#agenda", source: PV.test((e.source || "") + " " + (e.url || "")) ? null : e.source }));
}

const MAIRIE_SVG = `<svg viewBox="0 0 90 70" aria-hidden="true"><path d="M44 4v14" stroke="#555" stroke-width="1.6"/><path d="M44 4h7v4.5h-7z" fill="#000091"/><path d="M51 4h7v4.5h-7z" fill="#fff" stroke="#ddd" stroke-width=".4"/><path d="M58 4h7v4.5h-7z" fill="#e1000f"/><path d="M10 34 45 16l35 18z" fill="#000091"/><rect x="14" y="34" width="62" height="28" fill="#fff" stroke="#000091" stroke-width="2"/><g fill="#000091"><rect x="20" y="39" width="5" height="18"/><rect x="31" y="39" width="5" height="18"/><rect x="54" y="39" width="5" height="18"/><rect x="65" y="39" width="5" height="18"/></g><path d="M40 62V46a5 5 0 0 1 10 0v16z" fill="#e1000f"/><rect x="8" y="62" width="74" height="5" fill="#000091"/></svg>`;
async function mairesH(env, base) {
  let m = [], comm = [];
  try { m = (await env.DB.prepare("SELECT * FROM maires WHERE ville = 'vendome' AND actif = 1 ORDER BY (commune = 'Vendôme') DESC, commune").all()).results; } catch (e) {}
  try { const v = await env.DB.prepare("SELECT alentours FROM villes WHERE slug = 'vendome'").first(); comm = String(v?.alentours || "").split(",").map((x) => x.trim()).filter(Boolean); } catch (e) {}
  const wa = "https://wa.me/33610174626?text=" + encodeURIComponent("Bonjour, je suis maire (ou à la mairie) d'une commune du Vendômois et je voudrais notre lien pour publier sur Kokoricool Vendôme.");
  const der = {};
  try { for (const a of (await env.DB.prepare("SELECT slug, origine FROM articles WHERE ville = 'vendome' AND rubrique = 'maires' AND COALESCE(origine,'') NOT LIKE 'robot%' AND statut = 'publie' ORDER BY publie_le DESC LIMIT 200").all()).results) if (!der[a.origine]) der[a.origine] = a.slug; } catch (e) {}
  const ini = (n) => String(n).split(/[\s-]+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase();
  const port = m.map((x) => { const mairie = x.fonction === "Mairie"; const h = der["maire:" + x.id] ? `${base}/${esc(der["maire:" + x.id])}` : "";
    return `<${h ? `a href="${h}"` : "div"} class="mp"><span class="mp-r">${x.photo ? `<img src="/visuel/${esc(x.photo)}" alt="${esc(x.nom)}" loading="lazy">` : mairie ? MAIRIE_SVG : `<b>${esc(ini(x.nom))}</b>`}</span><strong>${esc(mairie ? "Mairie" : x.nom)}</strong><small>${esc(x.commune)}</small></${h ? "a" : "div"}>`; }).join("");
  const libres = Array.from({ length: Math.max(1, 5 - m.length) }, () => `<a class="mp mp0" href="${wa}" target="_blank" rel="noopener"><span class="mp-r"><b>+</b></span><strong>Votre portrait ici</strong><small>Maires du Vendômois</small></a>`).join("");
  const cites = ["Vendôme", ...comm.filter((c) => c !== "Vendôme")].slice(0, 14);
  return `<section class="mx" aria-label="Les maires ont la parole"><div class="mx-g"><span class="mx-p">● En direct de vos mairies</span><h2>🎙️ Les maires ont la parole !</h2><p>${esc(cites.join(", "))}${comm.length > 13 ? ` et ${comm.length - 13} autres communes` : ""} : chaque mairie du Vendômois a sa place, gratuitement, publiée tout de suite.</p><a class="mx-b" href="${wa}" target="_blank" rel="noopener">Je suis maire, je veux mon lien ›</a></div><div class="mx-d">${port}${libres}</div></section>
<style>.mx{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:center;margin:14px 0 6px;padding:16px 18px;border-radius:16px;background:#fff;border:2px solid #000091;position:relative;overflow:hidden}
.mx:before{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:linear-gradient(90deg,#000091 33%,#fff 33% 66%,#e1000f 66%)}
.mx-p{color:#e1000f;font:800 12px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.6px;animation:eluC 1.1s steps(2) infinite}@keyframes eluC{50%{opacity:.25}}
.mx h2{margin:4px 0 6px;font:900 24px/1.1 'Playfair Display',serif;color:#000091}.mx-g p{margin:0 0 10px;color:#555;font-size:13.5px;line-height:1.45}
.mx-b{display:inline-block;background:#000091;color:#fff;border-radius:99px;padding:9px 15px;font:800 13.5px Figtree,sans-serif;text-decoration:none}
.mx-d{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;padding:4px 2px}.mp{flex:0 0 92px;display:flex;flex-direction:column;align-items:center;text-align:center;text-decoration:none;color:#0b1a3f}
.mp-r{width:76px;height:76px;border-radius:50%;border:3px solid #000091;box-shadow:0 0 0 3px #fff,0 0 0 5px #e1000f;display:grid;place-items:center;overflow:hidden;background:#eef1fb;transition:transform .2s}.mp:hover .mp-r{transform:scale(1.07)}
.mp-r img{width:100%;height:100%;object-fit:cover}.mp-r svg{width:58px}.mp-r b{font:900 24px 'Playfair Display',serif;color:#000091}
.mp strong{margin-top:7px;font:800 13px/1.15 'Roboto Condensed',sans-serif}.mp small{color:#64748b;font-size:11.5px}.mp0 .mp-r{border-style:dashed;background:#fff;box-shadow:none}.mp0 .mp-r b{color:#e1000f;font-size:30px}.mp0 strong{color:#475569}
@media(max-width:800px){.mx{grid-template-columns:1fr;gap:12px;padding:16px 14px 12px}.mx h2{font-size:20px}.mp{flex-basis:80px}.mp-r{width:64px;height:64px}}</style>`;
}

// Recherche sur Kokoricool Vendôme (Karl, 04/12/2026 : « une barre de recherche pour qqun qui cherche un truc précis »)
const RECH = `<form class="rq" action="${BASE}/recherche" role="search"><input name="q" type="search" placeholder="Rechercher : une sortie, un commerce, une asso…" aria-label="Rechercher sur Kokoricool Vendôme" maxlength="80"><button aria-label="Rechercher">🔍</button></form>
<style>.rq{display:flex;max-width:620px;margin:10px auto 6px;border:2px solid #0b1a3f;border-radius:99px;overflow:hidden;background:#fff}.rq input{flex:1;min-width:0;border:0;padding:11px 16px;font:500 15px Figtree,sans-serif;outline:0;background:none}.rq button{border:0;background:#0b1a3f;color:#fff;padding:0 18px;font-size:17px;cursor:pointer}@media(max-width:700px){.rq{margin:8px 12px 4px}.rq input{font-size:16px;padding:10px 14px}}</style>`;
export async function rechercheUne(env, q0) {
  const q = String(q0 || "").trim().slice(0, 80), sa = (x) => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const mots = sa(q).split(/[^a-z0-9]+/).filter((m) => m.length > 1);
  const ok = (t) => { const z = sa(t); return mots.length && mots.every((m) => z.includes(m)); };
  const A = new Date().toISOString().slice(0, 10);
  let arts = [], evs = [], com = [], as = [];
  if (mots.length) {
    const like = "%" + mots.sort((a, b) => b.length - a.length)[0] + "%";
    try { arts = (await env.DB.prepare("SELECT slug, titre, chapo, texte, rubrique, publie_le FROM articles WHERE ville='vendome' AND statut='publie' ORDER BY publie_le DESC LIMIT 1500").all()).results.filter(positif).filter((a) => ok(a.titre + " " + a.chapo + " " + String(a.texte).slice(0, 3000))).slice(0, 30); } catch (e) {}
    try { evs = (await env.DB.prepare("SELECT url, titre, date_debut, date_fin, commune, source, article_id FROM evenements WHERE ville='vendome' AND date_fin >= ? ORDER BY date_debut LIMIT 2000").bind(A).all()).results.filter((e) => ok(e.titre + " " + e.commune)).slice(0, 20); evs = await sansPV(env, evs); } catch (e) {}
    try { com = (await annuaireRows(env)).filter(inscrit).filter((r) => ok([r.nomA, r.activite, r.rue].join(" "))).slice(0, 20); } catch (e) {}
    try { as = (await env.DB.prepare("SELECT titre, objet, site FROM assos WHERE ville='vendome' AND vis = 1").all()).results.filter((a) => ok(a.titre + " " + a.objet)).slice(0, 20); } catch (e) {}
    void like;
  }
  const dt = (d) => { const x = new Date(d + "T12:00:00Z"); return `${JOURS[x.getUTCDay()]} ${x.getUTCDate()} ${MOIS[x.getUTCMonth()]}`; };
  const bloc = (t, l) => l.length ? `<h2 class="rs-h">${t} <small>${l.length}</small></h2><ul class="rs">${l.join("")}</ul>` : "";
  const n = arts.length + evs.length + com.length + as.length;
  const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  return tete(`Recherche${q ? " : " + q : ""} · Kokoricool Vendôme`, "Rechercher sur Kokoricool Vendôme : infos, sorties, commerçants, associations.") + ENTETE + `<section class="sec">${RECH}
<p class="rs-n">${q ? (n ? `${n} résultat${n > 1 ? "s" : ""} pour « ${esc(q)} »` : `Aucun résultat pour « ${esc(q)} ». Essayez un autre mot (ex. : marché, loto, boulangerie, concert).`) : "Tapez ce que vous cherchez."}</p>
${bloc("📰 À la une", arts.map((a) => `<li><a href="${BASE}/${esc(a.slug)}"><b>${esc(a.titre)}</b><span>${esc(coupe(a.chapo || a.texte, 140))}</span></a></li>`))}
${bloc("🎉 L'agenda", evs.map((e) => `<li><a href="${esc(e.url)}"${/^https?:/.test(e.url) ? ' target="_blank" rel="noopener"' : ""}><b>${esc(net(e.titre))}</b><span>${esc(dt(e.date_debut))}${e.date_fin > e.date_debut ? " → " + esc(dt(e.date_fin)) : ""}${e.commune ? " · " + esc(e.commune) : ""}</span></a></li>`))}
${bloc("🏪 Les commerçants", com.map((r) => `<li><a href="${BASE}#commercants"><b>${esc(r.nomA)}</b><span>${esc([r.activite, r.rue].filter(Boolean).join(" · "))}</span></a></li>`))}
${bloc("🤝 Les associations", as.map((a) => `<li>${a.site ? `<a href="${esc(a.site)}" target="_blank" rel="noopener">` : "<div>"}<b>${esc(a.titre)}</b><span>${esc(coupe(a.objet, 140))}</span>${a.site ? "</a>" : "</div>"}</li>`))}
</section><style>.rs-n{text-align:center;color:#475569;margin:8px 0 18px}.rs-h{font:900 22px 'Playfair Display',serif;color:#0b1a3f;margin:22px 0 8px}.rs-h small{font:700 13px Figtree,sans-serif;color:#d7141a}.rs{list-style:none;margin:0;padding:0}.rs li>*{display:block;padding:11px 4px;border-bottom:1px solid #e6e9f0;text-decoration:none;color:#0b1a3f}.rs b{display:block;font:800 17px/1.25 'Roboto Condensed',sans-serif}.rs span{display:block;color:#64748b;font-size:14px;margin-top:3px}.rs a:hover b{color:#d7141a}</style>` + PIED(`${JOURS[p.getDay()]} ${p.getDate()} ${MOIS[p.getMonth()]} ${p.getFullYear()}`) + `</body></html>`;
}

async function copainsH(env, base) {
  try { await env.DB.prepare("ALTER TABLE partenaires ADD COLUMN image TEXT").run(); } catch (e) {}
  let r = [];
  try { r = (await env.DB.prepare("SELECT * FROM partenaires WHERE ville = 'vendome' AND actif = 1 AND (jusqu_au IS NULL OR jusqu_au >= date('now')) ORDER BY ordre, id LIMIT 8").all()).results; } catch (e) {}
  const libres = Math.max(r.length < 4 ? 4 - r.length : 1, 0);
  const wa = "https://wa.me/33610174626?text=" + encodeURIComponent("Bonjour, je voudrais mon commerce dans les copains commerçants de Kokoricool Vendôme.");
  const carte = (x, i) => `<a class="cp" style="--d:${(i * 0.45).toFixed(2)}s" href="${esc(x.url || "#")}"${x.url ? ' target="_blank" rel="noopener sponsored"' : ""}><span class="cp-i">${x.image ? `<img src="${esc(x.image)}" alt="" loading="lazy">` : `<b>${esc(x.emoji || "🏪")}</b>`}</span><span class="cp-t"><b>${esc(x.nom)}</b><small>${esc(x.activite || "")}</small><span class="cp-g">J'y vais ›</span></span></a>`;
  const vides = Array.from({ length: libres }, (_, k) => `<a class="cp cp0" style="--d:${((r.length + k) * 0.45).toFixed(2)}s" href="${wa}" target="_blank" rel="noopener"><span class="cp-i"><b>✨</b></span><span class="cp-t"><b>Votre commerce ici</b><small>Rejoignez les copains</small><span class="cp-g">Je veux ma place ›</span></span></a>`).join("");
  return `<section class="cps" aria-label="Ils soutiennent Kokoricool Vendôme"><p class="cps-h"><b>🤝 Ils soutiennent Kokoricool Vendôme, merci à eux !</b><span>Partenaires</span></p><div class="cps-l">${r.map(carte).join("")}${vides}</div></section>
<style>.cps{margin:14px 0 8px}.cps-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 8px}.cps-h b{font:900 20px 'Playfair Display',serif;color:#0b1a3f}.cps-h span{font:700 12px Figtree,sans-serif;color:#64748b;text-transform:uppercase;letter-spacing:.05em}
.cps-l{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.cp{position:relative;min-width:0;display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:#fff;text-decoration:none;color:#0b1a3f;isolation:isolate;transition:transform .2s}.cp:hover{transform:translateY(-3px)}
.cp::before{content:"";position:absolute;inset:-2px;border-radius:18px;z-index:-2;background:conic-gradient(from var(--a,0deg),#d7141a,#ffcf33,#1d4ed8,#d7141a);animation:cpT 3s linear infinite,cpB 1.6s ease-in-out infinite;animation-delay:0s,var(--d)}
.cp::after{content:"";position:absolute;inset:1px;border-radius:15px;background:#fff;z-index:-1}
@property --a{syntax:"<angle>";inherits:false;initial-value:0deg}@keyframes cpT{to{--a:360deg}}@keyframes cpB{0%,100%{opacity:1;filter:drop-shadow(0 0 6px rgba(215,20,26,.55))}50%{opacity:.35;filter:none}}
.cp-i{flex:0 0 52px;height:52px;border-radius:12px;background:#fff4e6;display:grid;place-items:center;overflow:hidden}.cp-i img{width:100%;height:100%;object-fit:cover}.cp-i b{font-size:28px}
.cp-t{flex:1;min-width:0;display:flex;flex-direction:column}.cp-t b{font:800 16px/1.2 'Roboto Condensed',sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cp-t small{color:#64748b;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cp-g{font:800 12.5px Figtree,sans-serif;color:#d7141a;white-space:nowrap;margin-top:3px}.cp0 .cp-i{background:#f1f5f9}.cp0 .cp-t b{color:#475569}
@media(max-width:1000px){.cps-l{grid-template-columns:repeat(2,1fr)}}
@media(max-width:700px){.cps-l{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;padding:4px 2px 8px;scrollbar-width:none}.cp{flex:0 0 78%;scroll-snap-align:start}.cps-h b{font-size:18px}.haut>.cps{order:-2}}
@media(prefers-reduced-motion:reduce){.cp::before{animation:none}}</style>`;
}
// Lien du jeu du jour : Karl gère le jeu de son côté et donne le lien (vide = page /vendome/jeu en attendant)
const JEU_LIEN = "";
import { elusH } from "./elus.js";
import { coinData, coinHtml, COIN_CSS, cineData } from "./coin.js";
import { annuaireRows, secteursDe, carteCommerce, ANN_CSS, ANN_JS, telFr } from "./commerces.js";
import { assosMenus } from "./assos.js";
import { pratData, pratHtml, PRAT_CSS, marchesOT, cartePrat, santeData, santeHtml, SANTE_CSS } from "./pratique.js";
import { photosCommunes, photoPour, wm } from "./photos.js";
import { marchesProchaines, marcheHtml, MARCHE_CSS, quandFr as quandFrU } from "./marche.js";
import { assosListe, assosCompte, carteAsso, famillesAssos, ASSO_CSS } from "./assos.js";
export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
export const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const iso = (d) => d.toISOString().slice(0, 10);
const jr = (s) => { const d = new Date(s + "T12:00:00Z"); return `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; };
const net = (t) => String(t || "").replace(/\s+/g, " ").trim();
const coupe = (t, n) => { t = net(t); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t; };
const dateFr = (s) => { if (!s) return ""; const d = new Date(String(s).replace(" ", "T") + (String(s).length <= 10 ? "T12:00:00Z" : "Z")); return `${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; };
const RUB = { maires: "La mairie a la parole", positif: "Positive attitude", national: "Ce qui change pour vous", actu: "À la une", commerces: "Commerçants", sorties: "Sorties", sport: "Sport", vie: "Vie quotidienne", bonsplans: "Bons plans", histoire: "Vous ne le saviez pas", assos: "Assos", parle: "Ça fait parler" };
const rub = (r) => RUB[r] || "À la une";
const BASE = "/vendome";
// Kokoricool Vendôme ne garde que le positif : pas de grève, d'accident, de rappel de produits… ni de ventes à distance
// Karl, 04/12/2026 : on publie toute l'actu (plus de tri positif) ; seulement pas d'avis de décès ni de ventes à distance
const positif0 = (a) => !(a.rubrique !== "national" && a.rubrique !== "positif" && NEGATIF.test(a.titre + " " + (a.chapo || ""))) && !/avis d.obs[èe]ques|n[ée]crolog/i.test(a.titre + " " + (a.chapo || "")) && !/distance|en ligne|non r[èe]glement/i.test((a.chapo || "") + (a.texte || "").slice(0, 300));
const HOMO = exclureVille({ slug: "vendome" });
// Seulement ce qui se passe à 15 km (Vendôme, le Vendômois ou une commune des alentours citée), et chaque sujet une seule fois
const sansA = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const aZone = (v) => { const ok = testeZone(v); return (a) => ok(a.titre + " " + (a.chapo || "") + " " + String(a.texte || "").slice(0, 2500)); };
const unique = () => { const vus = []; return (a) => { const m = new Set(sansA(a.titre).split(/[^a-z0-9]+/).filter((x) => x.length > 3 && !["vendome", "pour", "dans", "avec", "cest", "quoi", "sont"].includes(x))); if (vus.some((v) => [...m].filter((x) => v.has(x)).length >= Math.min(3, Math.max(2, m.size - 1)))) return false; vus.push(m); return true; }; };
// Articles retirés à la main (faits non vérifiés)
const RETIRES = new Set(["les-tarifs-des-transports-en-ile-de-france-augmentent-de-2-8-au-1er-ja", "la-chatte-a-naveil-une-soiree-a-naveil", "un-moment-magique-a-paris-gims-rejoint-un-pianiste-rue-de-vendome", "rugby-le-mans-s-offre-un-succes-a-la-sirene-face-a-vendome", "pollution-a-vendome-qui-va-payer-l-addition", "le-pouvoir-d-achat-en-france-une-histoire-de-transferts", "loir-et-cher-ca-bouge-contre-la-vie-chere", "un-collectif-lance-une-petition-pour-annuler-les-banquets-du-canon-fra", "gilles-pineau-un-maire-devoue-a-meslay-le-grenet-devient-maire-honorai", "poitiers-une-campagne-pour-des-bus-plus-agreables"]);
export const positif = (a) => !RETIRES.has(a.slug) && positif0(a) && !/domino/i.test((a.titre || "") + " " + (a.chapo || "")) && !(HOMO && HOMO.test((a.titre || "") + " " + (a.chapo || "") + " " + (a.texte || "")));

// Mots du jeu (5 lettres, sans accent), un par jour, le même pour tout le monde
const MOTS = ["LOIRE", "PLACE", "FLEUR", "VIGNE", "POMME", "POIRE", "CREPE", "TARTE", "PECHE", "ROCHE", "VELOS", "PARCS", "RIVES", "FETES", "MUSEE", "ECOLE", "MAIRE", "PONTS", "BALLE", "CLAIR", "DANSE", "FARCE", "GALET", "HERBE", "LIVRE", "NOCES", "PIANO", "QUAIS", "RADIS", "SABLE", "USINE", "VALSE", "BOULE", "CIDRE", "PAINS", "BARGE", "CANNE", "PRUNE", "TERRE", "VERRE"];

const CSS = `.pb{margin:18px 0 6px}.pb-h{font:800 22px 'Playfair Display',serif;color:#0b1a3f;margin:0 0 10px}
.pb-r{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}@media(min-width:1100px){.pb-r{grid-template-columns:repeat(6,1fr)}}
.pb-c{display:flex;flex-direction:column;gap:4px;border-radius:16px;padding:14px 14px 13px;color:#0b1a3f;text-decoration:none;transition:transform .2s}
a.pb-c:hover{transform:translateY(-3px)}
.pb-e{font-size:26px;line-height:1;margin-bottom:4px;display:inline-block;animation:pbS 4s ease-in-out infinite}
.pb-c:nth-child(2n) .pb-e{animation-delay:-2s}
@keyframes pbS{0%,100%{transform:rotate(0)}50%{transform:rotate(-8deg) scale(1.08)}}
.pb-c b{font:800 15.5px/1.25 'Roboto Condensed',sans-serif}.pb-c>span:last-child{font-size:13px;line-height:1.35;color:#3d4660}
.pb-jaune{background:#fff6d6}.pb-vert{background:#e6f6ea}.pb-rouge{background:#fde8e8}.pb-bleu{background:#e7eefc}.pb-rose{background:#fbe9f3}.pb-creme{background:#f6f1e7}
@media(max-width:820px){.pb-r{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -16px;padding:0 16px 6px;scrollbar-width:none}.pb-r::-webkit-scrollbar{display:none}.pb-c{flex:0 0 62%;scroll-snap-align:start}.pb-h{font-size:19px}}
@media(prefers-reduced-motion:reduce){.pb-e{animation:none}}
:root{--bleu:#0b2a8a;--rouge:#d7141a;--noir:#141414;--gris:#6b6b6b;--filet:#d9d9d4}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:56px}body{margin:0;background:#ecebe6;font-family:Figtree,system-ui,sans-serif;color:var(--noir);-webkit-text-size-adjust:100%}
a{color:inherit;text-decoration:none}
.pg{max-width:1160px;margin:20px auto;background:#fff;padding:22px 34px 30px;box-shadow:0 6px 30px rgba(0,0,0,.1)}
.lk{font:900 34px/1 Figtree;letter-spacing:-1px;display:inline-flex;align-items:baseline;padding-top:10px}.lk-b{color:var(--bleu)}.lk-i,.lk-r{color:var(--rouge)}.lk-i{position:relative}.lk-d{position:absolute;left:50%;bottom:.66em;transform:translateX(-42%);width:.6em;display:block}
.tb{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font:700 12.5px "Roboto Condensed";text-transform:uppercase;letter-spacing:.4px;color:var(--gris);border-bottom:1px solid var(--filet);padding-bottom:6px}
.tb b{color:var(--rouge)}
.ms{display:grid;grid-template-columns:210px 1fr 210px;align-items:center;gap:16px;padding:14px 0 6px}
.ms-g{text-align:center}.nv{display:inline-block;font:italic 900 24px/1 "Roboto Condensed";color:var(--rouge);transform:rotate(-8deg);border:3px solid var(--rouge);padding:4px 10px 3px}
.ms-g p{margin:10px 0 0;font:700 13.5px/1.25 Figtree}
.ms-t{text-align:center;line-height:.86}.ms-t>a>b{display:block;font:900 clamp(56px,10vw,118px) Figtree;letter-spacing:-.04em}.ms-t>a>span{display:block;font:900 clamp(30px,4.8vw,56px) Figtree;letter-spacing:-.03em;margin-top:4px}
.ms-o{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:12px;font:700 13px Figtree;color:var(--gris)}.ms-o .lk{font-size:22px;padding-top:6px}
.ms-d{font:700 14px/1.3 Figtree;text-align:center}.mt{display:flex;gap:10px;align-items:center;justify-content:center;text-align:left}.mt-e{font-size:38px}.mt b{display:block;font:900 16px Figtree}.mt span{font-size:13px;font-weight:600;color:#444}
.nav{position:sticky;top:0;z-index:20;background:#fff;border-top:5px solid var(--noir);border-bottom:1px solid var(--noir);margin:8px -34px 0;padding:0 34px;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}
.nav::-webkit-scrollbar{display:none}.nav a{flex:none;font:800 14px "Roboto Condensed";text-transform:uppercase;letter-spacing:.3px;padding:11px 10px 10px;border-bottom:3px solid transparent}.nav a:hover{border-color:var(--rouge);color:var(--rouge)}.nav a.j{color:var(--rouge)}
.sec{padding-top:26px}.sec>h2{display:flex;align-items:center;gap:12px;margin:0 0 14px;font:900 23px "Roboto Condensed";text-transform:uppercase;letter-spacing:.2px}
.sec>h2::after{content:"";flex:1;height:2px;background:var(--noir)}.sec>h2 small{font:700 13px Figtree;text-transform:none;color:var(--gris);letter-spacing:0;order:2}
.ki{display:inline-block;font:800 12.5px "Roboto Condensed";text-transform:uppercase;letter-spacing:.5px;color:var(--rouge);margin-bottom:6px}
.une{display:grid;grid-template-columns:1fr 300px;gap:30px;padding-top:22px}
.une h1{margin:0 0 12px;font:900 clamp(32px,5vw,62px)/1 "Roboto Condensed";letter-spacing:-.01em}.une h1 a:hover{color:var(--rouge)}
.une .ch{font:600 19px/1.5 Figtree;margin:0 0 14px;color:#2a2a2a}.lire{font:800 14px Figtree;color:var(--rouge);border-bottom:2px solid var(--rouge)}
.une .ch::first-letter{float:left;font:900 64px/.82 "Roboto Condensed";margin:6px 8px 0 0;color:var(--rouge)}
.cote{border-left:1px solid var(--filet);padding-left:24px;display:flex;flex-direction:column;gap:18px}
.bx{border:2px solid var(--noir);padding:14px 16px}.bx h3{margin:0 0 8px;font:900 17px "Roboto Condensed";text-transform:uppercase}
.bx.r{border-color:var(--rouge)}.bx.r h3{color:var(--rouge)}
.bx p{margin:0 0 8px;font-size:14.5px;line-height:1.45}
.bt{display:inline-block;background:var(--noir);color:#fff;font:800 14px Figtree;padding:10px 14px;border-radius:999px}.bt.r{background:var(--rouge)}.bt.l{background:#fff;color:var(--noir);border:2px solid var(--noir)}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:0 28px}
.ar{display:block;padding:14px 0 16px;border-bottom:1px solid var(--filet)}.ar h3{margin:0 0 6px;font:800 22px/1.12 "Roboto Condensed"}.ar:hover h3{color:var(--rouge)}
.ar p{margin:0;font-size:15px;line-height:1.45;color:#333;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.ar small{display:block;margin-top:6px;font:600 12.5px Figtree;color:var(--gris)}
.vide{color:var(--gris);font-style:italic;margin:6px 0 0}
.ag{display:grid;grid-template-columns:1fr 1fr;gap:0 28px}.ag-j{font:900 15px "Roboto Condensed";text-transform:uppercase;background:var(--noir);color:#fff;display:inline-block;padding:3px 8px;margin:14px 0 4px}
.ev{display:grid;grid-template-columns:96px 1fr;gap:12px;padding:10px 0;border-bottom:1px dotted #bbb}.ev i{font:700 13px Figtree;font-style:normal;color:var(--gris)}.ev b{font:800 18px/1.15 "Roboto Condensed"}.ev:hover b{color:var(--rouge)}
.jeu{margin-top:28px;background:var(--bleu);color:#fff;padding:22px 26px;display:grid;grid-template-columns:1fr 290px;gap:26px;align-items:center}
.jeu h2{margin:0 0 6px;font:900 30px/1 "Roboto Condensed";text-transform:uppercase}.jeu h2 em{font-style:normal;color:#ffd7d8}.jeu p{margin:0 0 6px;font-size:15px;line-height:1.45;opacity:.95}
.gr{display:grid;gap:6px}.gl{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.gc{aspect-ratio:1;max-height:46px;border:2px solid rgba(255,255,255,.35);display:grid;place-items:center;font:900 24px Figtree;text-transform:uppercase}
.gc.v{background:#1a9a4b;border-color:#1a9a4b}.gc.o{background:#e3a008;border-color:#e3a008}.gc.n{background:rgba(255,255,255,.18);border-color:transparent}
.jf{display:flex;gap:8px;margin-top:10px}.jf input{flex:1;min-width:0;font:800 20px Figtree;text-transform:uppercase;letter-spacing:4px;padding:10px 12px;border:0;border-radius:8px}.jf button{font:800 15px Figtree;border:0;border-radius:8px;background:var(--rouge);color:#fff;padding:0 16px;cursor:pointer}
.jm{min-height:22px;margin-top:8px;font:700 14px Figtree}.jm button{margin-left:6px;font:800 13px Figtree;background:#fff;color:var(--bleu);border:0;border-radius:999px;padding:5px 10px;cursor:pointer}
.vit{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:6px}
.vt{border:2px dashed #c9c9c2;padding:16px 14px;text-align:center;display:flex;flex-direction:column;justify-content:center;gap:6px;min-height:150px}.vt b{font:900 18px "Roboto Condensed";text-transform:uppercase}.vt span{font-size:13.5px;color:var(--gris);line-height:1.35}.vt:hover{border-color:var(--rouge)}.vt:hover b{color:var(--rouge)}
.vt small{font:800 11px Figtree;text-transform:uppercase;letter-spacing:.6px;color:var(--rouge)}
.c2{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:start}
.ls{list-style:none;margin:0;padding:0}.ls li{padding:9px 0;border-bottom:1px dotted #bbb;font-size:15px;line-height:1.38}.ls li b{font:800 17px "Roboto Condensed"}.ls li span{color:#444}.ls li i{display:block;font-size:13px;color:var(--gris);font-style:normal}
.src{font-size:12px;color:var(--gris);margin:8px 0 0}
.pr{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.pr a,.pr div{border:1px solid var(--filet);padding:12px 14px}.pr b{display:block;font:900 26px "Roboto Condensed";color:var(--rouge)}.pr span{font-size:13.5px;line-height:1.3}
.pd{margin-top:30px;border-top:5px solid var(--noir);padding-top:10px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font:700 13px "Roboto Condensed"}.pd a{text-decoration:underline}
.art{max-width:720px;margin:0 auto;padding-top:24px}.art h1{font:900 clamp(32px,5vw,52px)/1.02 "Roboto Condensed";margin:0 0 14px}.art .ch{font:700 19px/1.5 Figtree;margin:0 0 18px}
.art p,.art li{font:500 18px/1.65 Figtree;color:#222}.art .inter{font:900 23px "Roboto Condensed";text-transform:uppercase;margin:26px 0 6px}.art .pratique-l{padding-left:20px}
.meta{font:600 13.5px Figtree;color:var(--gris);border-top:1px solid var(--filet);border-bottom:1px solid var(--filet);padding:8px 0;margin-bottom:18px}
.orig{margin-top:22px;background:#f5f5f2;padding:12px 14px;font-size:14px}.orig a{color:var(--rouge);text-decoration:underline}
@media (max-width:980px){.g3{grid-template-columns:1fr 1fr}.vit{grid-template-columns:1fr 1fr}.pr{grid-template-columns:1fr 1fr}}
@media (max-width:820px){.pg{margin:0;padding:14px 16px 24px;box-shadow:none}.nav{margin:8px -16px 0;padding:0 12px}
.ms{grid-template-columns:1fr;gap:10px;padding-top:10px}.ms-g{order:2;display:flex;align-items:center;justify-content:center;gap:12px}.ms-g p{margin:0;text-align:left}.ms-d{order:3}
.une,.jeu,.c2,.ag{grid-template-columns:1fr}.cote{border-left:0;padding-left:0}.g3{grid-template-columns:1fr}
.jeu{margin:24px -16px 0;padding:20px 16px}.une .ch{font-size:17px}.ar h3{font-size:20px}.ev{grid-template-columns:82px 1fr}.tb span:nth-child(2){display:none}}

body{background:#fff}.pg{max-width:1080px;margin:0 auto;box-shadow:none;padding:14px 24px 30px}
.gh{position:relative;text-align:center;padding:6px 0 4px}
.gh-t{display:inline-flex;align-items:center;gap:.28em;justify-content:center;text-decoration:none;color:#0b1a3f;font-size:clamp(34px,6.4vw,64px);line-height:1}.gh-t .lk{font-size:1em!important;padding-top:0!important}.gh-v{display:inline-block;font:900 .62em/1 Figtree,sans-serif;color:#fff;background:#d7141a;padding:.14em .32em .18em;border-radius:6px;transform:rotate(-4deg);box-shadow:.09em .09em 0 #0b1a3f;letter-spacing:-.01em}
.gh-t .gh-v{margin-top:0}.gh-s{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:18px}.gh-s i{flex:0 1 150px;height:2px;background:var(--rouge)}.gh-s em{font:900 clamp(13px,1.6vw,17px)/1.2 Figtree,sans-serif;font-style:normal;text-transform:uppercase;letter-spacing:.14em;color:#0b1a3f;white-space:nowrap}
.gh-o{display:flex;align-items:center;justify-content:center;gap:9px;margin-top:4px;font:italic 600 16px "Playfair Display",Georgia,serif;color:#33405c}.gh-o .lk{font-size:26px;padding-top:7px}
.gh-v{display:inline-block;margin-top:12px;position:relative}.gh-v summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:10px;border:1.5px solid #cfd5e2;border-radius:12px;padding:9px 16px;font:700 17px Figtree;color:#0b1a3f}.gh-v summary::-webkit-details-marker{display:none}.gh-v summary{cursor:default;pointer-events:none}
.gh-v summary svg{width:18px;height:18px}.gh-v[open] summary{border-color:#0b1a3f}
.gh-v>div{position:absolute;left:50%;transform:translateX(-50%);top:calc(100% + 6px);background:#fff;border:1.5px solid #cfd5e2;border-radius:12px;box-shadow:0 12px 30px rgba(11,26,63,.15);padding:6px;min-width:240px;z-index:40;text-align:left}
.gh-v>div a,.gh-v>div span{display:block;padding:9px 12px;border-radius:8px;font:700 15px Figtree}.gh-v>div a{color:#0b1a3f;background:#f2f4f9}.gh-v>div span{color:#8a93a8;font-weight:600}
.gh-b{margin:14px 0 4px;font:italic 700 clamp(26px,4vw,40px) "Playfair Display",Georgia,serif;color:#0b1a3f}.gh-b u{text-decoration:none;position:relative;white-space:nowrap}.gh-b u:after{content:"";position:absolute;left:4%;right:2%;bottom:-.06em;height:.16em;background:var(--rouge);border-radius:50%;transform:rotate(-1.5deg)}
.gh-m{position:absolute;right:0;top:4px;z-index:45}.gh-m summary{list-style:none;cursor:pointer;width:46px;height:46px;display:grid;place-items:center}.gh-m summary::-webkit-details-marker{display:none}.gh-m summary b{display:block;width:30px;height:3px;background:#0b1a3f;border-radius:2px;box-shadow:0 9px 0 #0b1a3f,0 -9px 0 #0b1a3f}
.gh-m>div{position:absolute;right:0;top:50px;background:#fff;border:1.5px solid #cfd5e2;border-radius:14px;box-shadow:0 14px 34px rgba(11,26,63,.18);padding:8px;width:250px;text-align:left}.gh-m>div a{display:block;padding:10px 12px;border-radius:9px;font:700 15.5px Figtree;color:#0b1a3f}.gh-m>div a:hover{background:#f2f4f9;color:var(--rouge)}
.mi{display:grid;grid-template-columns:1fr 1.4fr;gap:14px;margin-top:14px}.mi-a{background:#fff6f6;border:1px solid #f3d3d5;border-left:4px solid #d7141a;border-radius:14px;padding:18px}.mi-a b{font:800 18px Figtree,sans-serif;color:#0b1a3f}.mi-a p{margin:8px 0 14px;color:#333;line-height:1.5}.mi-b{display:inline-block;background:#d7141a;color:#fff;border-radius:99px;padding:9px 16px;font-weight:700;text-decoration:none;font-size:14px}.mi-l{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mi-l a{display:grid;grid-template-columns:34px 1fr;align-items:center;column-gap:8px;background:#f5f6f8;border-radius:14px;padding:12px 14px;text-decoration:none;color:#0b1a3f}.mi-l a:hover{background:#eceff4}.mi-l span{grid-row:span 2;font-size:24px}.mi-l b{font-size:15px}.mi-l small{color:#666;font-size:12.5px}@media(max-width:760px){.mi{grid-template-columns:1fr}.mi-l{grid-template-columns:1fr}}.cats{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:16px 0 4px}
.ct{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;font:800 16px Figtree;color:#0b1a3f;padding:6px 2px;border-radius:14px;transition:transform .25s}
.ct img{width:100%;max-width:150px;aspect-ratio:3/2;object-fit:contain;transition:transform .3s}.ct:hover img{transform:translateY(-4px) rotate(-3deg)}.ct:hover{color:var(--rouge)}
.anb{display:flex;align-items:center;gap:14px;margin:16px 0 4px;padding:16px 20px;border-radius:16px;background:#f6f1e7;border:1.5px solid #e8dcc4;text-decoration:none;color:#0b1a3f;flex-wrap:wrap;transition:transform .25s,box-shadow .25s}.anb:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(11,26,63,.1)}.anb span{font-size:30px}.anb b{font:800 18px Figtree,sans-serif;flex:1 1 220px}.anb em{font-style:normal;font-weight:700;color:#d7141a}.fed2{display:block;margin:14px 0}.fed2 img{display:block;width:100%;height:auto;border-radius:14px;transition:transform .2s}.fed2:hover img{transform:translateY(-2px)}.fed{display:flex;align-items:center;gap:18px;margin-top:16px;background:#0b1a3f;color:#fff;border-radius:16px;padding:16px 22px 16px 12px;text-decoration:none;position:relative;overflow:hidden}.fed:after{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:#d7141a}
.fed-i{flex:0 0 120px}.fed-i svg{width:120px;height:90px;display:block;transition:transform .4s}.fed:hover .fed-i svg{transform:rotate(-4deg) scale(1.06)}.fed-t{flex:1;display:flex;flex-direction:column;gap:4px;min-width:0}.fed-t small{font:700 12.5px Figtree;letter-spacing:.04em;text-transform:uppercase;color:#ffd77a}.fed-t b{font:800 clamp(21px,2.4vw,30px)/1.1 "Playfair Display",Georgia,serif}.fed-t>span{font:500 14.5px/1.4 Figtree;opacity:.92}.fed-t strong{color:#fff;font-weight:800}
.fed-go{background:#d7141a;color:#fff;font:800 15px Figtree;padding:10px 18px;border-radius:99px;white-space:nowrap;transition:transform .2s}.fed:hover .fed-go{transform:translateX(4px)}
@media(max-width:700px){.fed{flex-wrap:wrap;padding:14px 16px 16px 14px;gap:8px 12px}.fed-i{flex:0 0 76px}.fed-i svg{width:76px;height:57px}.fed-t{flex:1 1 60%}.fed-go{margin-left:88px}}
.jb{position:relative;display:flex;align-items:stretch;background:radial-gradient(120% 140% at 85% 30%,#3a2a12 0,#13214a 55%,#0b1a3f 100%);color:#fff;border-radius:18px;margin:14px 0 4px;overflow:hidden;min-height:210px;box-shadow:0 10px 28px rgba(11,26,63,.28)}
.jb-t{flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:24px 10px 22px 30px;z-index:1}.jb-k{background:var(--rouge);font:800 13px Figtree;letter-spacing:.06em;text-transform:uppercase;padding:5px 12px;border-radius:99px}.jb-t b{font:800 clamp(26px,3.2vw,38px)/1.05 "Playfair Display",Georgia,serif}.jb-p{font:500 clamp(15px,1.5vw,18px)/1.35 Figtree;opacity:.92;max-width:520px}.jb-s{font:600 12.5px Figtree;color:#ffd77a}
.jb-i{position:relative;width:42%;max-width:380px;flex:0 0 auto}.jb-i img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 40%}.jb-i:before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,#13214a 0,rgba(19,33,74,0) 38%)}
.jb-go{margin-top:4px;background:#fff;color:var(--rouge);font:800 17px Figtree;padding:10px 20px;border-radius:99px;white-space:nowrap;transition:transform .2s}.jb:hover .jb-go{transform:translateX(4px)}.jb:hover .jb-i img{transform:scale(1.05)}.jb-i img{transition:transform .8s}
.sec>h2{font:800 clamp(30px,3.6vw,40px)/1.1 "Playfair Display",Georgia,serif;color:#0b1a3f;text-transform:none;letter-spacing:0}.sec>h2::after{background:var(--rouge)}
.uc{display:grid;grid-template-columns:42% 1fr;gap:22px;border:1.5px solid #dde1ea;border-radius:16px;padding:10px;margin-bottom:12px;align-items:center;background:#fff}
.uc-i{border-radius:12px;overflow:hidden;background:#f6f1e4;aspect-ratio:2/1;display:grid;place-items:center}.uc-i img{width:100%;height:100%;object-fit:cover}.uc-i.o img{object-fit:contain;width:72%;height:86%}
.uc-k{display:block;font:800 13.5px Figtree;letter-spacing:.06em;text-transform:uppercase;color:var(--rouge);margin-bottom:5px}
.uc h3{margin:0 0 6px;font:800 clamp(22px,2.4vw,28px)/1.15 Figtree;color:#0b1a3f}.uc h3 a:hover{color:var(--rouge)}.uc p{margin:0 0 12px;font:500 16px/1.45 Figtree;color:#333;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.uc-b{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.ub{display:inline-flex;align-items:center;gap:6px;border:2px solid #0b1a3f;color:#0b1a3f;border-radius:10px;padding:7px 16px;font:800 16px Figtree;background:#fff;cursor:pointer}.ub.r{background:var(--rouge);border-color:var(--rouge);color:#fff}.ub:hover{transform:translateY(-1px)}
.ush{margin-left:auto;border:0;background:none;border-left:1.5px solid #dde1ea;padding:4px 4px 4px 16px;cursor:pointer;color:#0b1a3f}.ush svg{width:28px;height:28px}
.um{display:flex;align-items:center;gap:20px;border:1.5px solid #dde1ea;border-radius:16px;padding:12px 18px;margin-bottom:12px}.um img{width:140px;height:90px;object-fit:contain;border-right:1.5px solid #dde1ea;padding-right:18px}.um div{flex:1}.um b{display:block;font:800 clamp(18px,2.1vw,23px)/1.2 Figtree;color:#0b1a3f}.um span.c{font-size:30px;color:#0b1a3f}.um:hover b{color:var(--rouge)}
.jeu{background:#0b1a3f;border-radius:16px}
.tab{display:none}
@media (max-width:820px){.pg{padding:10px 14px 90px}.gh-o{font-size:14px}.gh-o .lk{font-size:22px}.gh-t{padding:0 44px;font-size:8.4vw;white-space:nowrap;text-align:center}
.cats{display:flex;flex-wrap:nowrap;justify-content:flex-start;gap:2px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin-left:-16px;margin-right:-16px;padding:0 16px 6px}.cats::-webkit-scrollbar{display:none}.ct{flex:0 0 30%;font-size:14px;line-height:1.15;white-space:normal;overflow-wrap:anywhere;scroll-snap-align:start}
.jb{flex-direction:column-reverse;min-height:0}.jb-i{width:100%;max-width:none;height:130px}.jb-i:before{background:linear-gradient(0deg,#13214a 0,rgba(19,33,74,0) 45%)}.jb-t{padding:4px 18px 20px}.jb-go{font-size:16px}
.uc{grid-template-columns:44% 1fr;gap:12px;padding:8px}.uc p{font-size:14.5px;-webkit-line-clamp:2}.uc h3{font-size:19px}.ub{font-size:14px;padding:6px 10px}.uc-k{font-size:11.5px}
.um{gap:12px;padding:10px 12px}.um img{width:96px;height:64px;padding-right:12px}
.tab{display:grid;grid-template-columns:repeat(4,1fr);position:fixed;left:0;right:0;bottom:0;z-index:50;background:#fff;border-top:1.5px solid #dde1ea;padding:6px 0 calc(6px + env(safe-area-inset-bottom))}
.tab a{display:flex;flex-direction:column;align-items:center;gap:2px;font:700 13.5px Figtree;color:#0b1a3f}.tab svg{width:28px;height:28px}.tab a.on{color:#0b1a3f;font-weight:900}.tab a.on:after{content:"";width:50%;height:3px;background:var(--rouge);border-radius:2px;margin-top:2px}}
@media (max-width:520px){.uc{grid-template-columns:1fr}.uc-i{aspect-ratio:2.2/1}}
@media (max-width:420px){.vit{grid-template-columns:1fr 1fr;gap:10px}.vt{min-height:130px;padding:12px 8px}.pr{grid-template-columns:1fr 1fr}}`;

export const tete = (titre, desc) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titre)}</title>${desc ? `<meta name="description" content="${esc(desc)}">` : ""}
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Figtree:wght@500;600;700;800;900&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,600;1,700&family=Roboto+Condensed:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet"><style>html,body{overflow-x:clip;max-width:100%}.sl,.ar-l,[class*="-sl"]{overscroll-behavior-x:contain;touch-action:pan-x pan-y}${CSS}${BAN_CSS}</style></head><body><div class="pg">`;

function bandeau(date, meteoH) {
  return `<div class="tb"><span>${esc(date)}</span><span>Vendôme et alentours</span><span><b>Gratuit</b> · offert par Kokoricool</span></div>
<div class="ms"><div class="ms-g"><span class="nv">NOUVEAU</span><p>Le journal qui ne dit que du bien de Vendôme</p></div>
<div class="ms-t"><a href="${BASE}"><b>Kokoricool Vendôme</b><span>vendômoise</span></a><div class="ms-o">le guide positif de votre ville, offert par <a href="/">${LOGO}</a></div></div>
<div class="ms-d">${meteoH || "Vendôme et alentours"}</div></div>`;
}
const NAV = `<nav class="nav"><a href="${BASE}#une">À la une</a><a href="${BASE}#agenda">L'agenda des sorties</a><a href="${BASE}/jeu" class="j">🎯 Le jeu du jour</a><a href="${BASE}#commercants">Commerçants</a><a href="${BASE}#assos">Assos</a><a href="${BASE}#pratique">Vendôme pratique</a></nav>`;
export const ENTETE = `<header class="gh"><a class="gh-t" href="https://kokoricool.fr/?guide=1" aria-label="Kokoricool Vendôme">${LOGO}<span class="gh-v">Vendôme</span></a><div class="gh-s"><i></i><em>Le guide positif de votre ville</em><i></i></div><a class="gh-of" href="https://kokoricool.fr/?kom=1">Offert par la boîte de kom atypique ${LOGO}</a><style>.gh-of{display:flex;align-items:center;justify-content:center;gap:7px;margin:8px auto 0;width:max-content;max-width:100%;font:600 14px Figtree,sans-serif;color:#4a556e;text-decoration:none;border-bottom:1.5px solid transparent}.gh-of:hover{border-bottom-color:#d7141a}.gh-of .lk{font-size:19px;padding-top:4px}@media(max-width:820px){.gh-of{font-size:12.5px;flex-wrap:wrap}.gh-of .lk{font-size:16px}}</style></header><nav class="nav sub"><a href="${BASE}">← Retour à Kokoricool Vendôme</a></nav>`;
// Liens utiles (Karl, 04/12/2026 : « en bas : office de tourisme, mairie, hôpital, la fédé… ») — adresses vérifiées
const LIENS = [["🏛️", "Mairie de Vendôme", "https://www.vendome.eu/"], ["🗺️", "Territoires vendômois (agglo)", "https://www.territoiresvendomois.fr/"], ["🏰", "Office de tourisme", "https://www.vendome-tourisme.fr/"], ["🏥", "Centre hospitalier Vendôme-Montoire", "https://www.ch-vendome.fr/"], ["💊", "Pharmacie de garde (32 37)", "https://www.3237.fr/"], ["🤝", "Fédération du Commerce Vendômois", "https://achetezvendomois.fr/"], ["🎬", "Cinéma Majestic", "https://www.cinevendome.fr/"], ["🎭", "L'Hectare, scène conventionnée", "https://www.lhectare.fr/"], ["🇫🇷", "Préfecture de Loir-et-Cher", "https://www.loir-et-cher.gouv.fr/"], ["📰", "La Nouvelle République (Loir-et-Cher)", "https://www.lanouvellerepublique.fr/loir-et-cher"], ["📰", "Le Petit Vendômois", "https://lepetitvendomois.fr/"]];
const LIENS_H = (extra = "") => `<section class="lu"><h2>Les liens utiles du Vendômois</h2><div class="lu-a">${LIENS.map(([e, n, u]) => `<a href="${u}" target="_blank" rel="noopener"><span>${e}</span>${n}</a>`).join("")}<a href="/vendome#assos"><span>⚽</span>Les associations de Vendôme</a><a href="/vendome/autour"><span>📍</span>Toutes les communes autour de Vendôme</a></div>${extra}</section>
<style>.lu{margin:34px 0 10px;padding-top:22px;border-top:1px solid #e6e8ee}.lu h2{font:900 22px 'Playfair Display',serif;color:#0b1a3f;margin:0 0 12px}.lu .lu-a{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}.lu a{display:flex;align-items:center;gap:10px;padding:10px 14px;border:1.5px solid #dde1ea;border-radius:12px;color:#0b1a3f;text-decoration:none;font:700 14.5px Figtree,sans-serif;transition:border-color .2s,transform .2s}.lu a:hover{border-color:#d7141a;transform:translateY(-2px)}.lu span{font-size:20px}</style>`;
const QUI = `<section class="qs" id="qui-sommes-nous"><h2>Qui sommes-nous ?</h2><p>Kokoricool Vendôme est offerte par <a href="/">Kokoricool, la boîte de kom atypique</a> de Vendôme. Chaque jour, nous mettons en avant les sorties, les commerçants, les associations et les bonnes nouvelles de Vendôme et de ses alentours, à partir d’informations publiques et officielles, et de ce que les organisateurs, les commerçants et les associations nous confient.</p><p>Les infos sont données sous réserve de changement : pensez à vérifier auprès de l’organisateur. Vous organisez une sortie ? <a href="/vendome/proposer?type=agenda">Publiez-la gratuitement</a>. Une erreur, un oubli ? <a href="/vendome/proposer?type=actu">Dites-le-nous</a>.</p></section><style>.qs{margin:34px 0 0;padding:20px 22px;background:#f7f5ef;border-radius:16px}.qs h2{font:900 22px 'Playfair Display',serif;color:#0b1a3f;margin:0 0 8px}.qs p{font:500 15px/1.55 Figtree,sans-serif;color:#2b3550;margin:0 0 8px}.qs a{color:#d7141a;font-weight:700}</style>`;
export const PIED = (date) => QUI + `<div class="pd"><span>Kokoricool Vendôme · ${esc(date)}</span><span>Un guide offert par <a href="/">Kokoricool, la boîte de kom atypique</a> · <a href="/contact">Votre vitrine sur Kokoricool Vendôme</a> · <a href="/admin" rel="nofollow">🔒 Admin</a></span></div></div>`;

function jeuH() {
  return `<section class="jeu" id="jeu"><div><h2>Le jeu du jour : <em>le mot vendômois</em></h2><p>Un mot de 5 lettres à trouver en 6 essais. Le même pour tout Vendôme, un nouveau chaque jour à minuit. <b>Vert</b> = bonne lettre bien placée, <b>orange</b> = bonne lettre mal placée.</p><p style="opacity:.75;font-size:13.5px">Bientôt : un cadeau à gagner chez les commerçants de la ville.</p></div>
<div><div class="gr" id="gr"></div><form class="jf" id="jf" autocomplete="off"><input id="ji" maxlength="5" placeholder="•••••" aria-label="Votre mot de 5 lettres" inputmode="text"><button>OK</button></form><div class="jm" id="jm"></div></div></section>
<script>(function(){var M=${JSON.stringify(MOTS)};var d=new Date(),k=d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();var n=Math.floor(new Date(d.getFullYear(),d.getMonth(),d.getDate())/864e5);var mot=M[n%M.length];
var S={e:[]};try{S=JSON.parse(localStorage.getItem("gz-mot-"+k))||S}catch(e){}
var gr=document.getElementById("gr"),f=document.getElementById("jf"),ip=document.getElementById("ji"),jm=document.getElementById("jm");
function sans(s){return s.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"")}
function note(g){var r=["n","n","n","n","n"],reste={};for(var i=0;i<5;i++){if(g[i]===mot[i])r[i]="v";else reste[mot[i]]=(reste[mot[i]]||0)+1}for(i=0;i<5;i++){if(r[i]!=="v"&&reste[g[i]]){r[i]="o";reste[g[i]]--}}return r}
function fini(){return S.e.indexOf(mot)>=0||S.e.length>=6}
function dessine(){var h="";for(var l=0;l<6;l++){var g=S.e[l]||"",r=g?note(g):[];h+='<div class="gl">';for(var i=0;i<5;i++)h+='<div class="gc '+(r[i]||"")+'">'+(g[i]||"")+"</div>";h+="</div>"}gr.innerHTML=h;
if(S.e.indexOf(mot)>=0){jm.innerHTML="Bravo, trouvé en "+S.e.length+" essai"+(S.e.length>1?"s":"")+" ! <button id='jp'>Partager</button>";f.style.display="none"}else if(S.e.length>=6){jm.innerHTML="Raté ! C’était <b>"+mot+"</b>. Revenez demain ! <button id='jp'>Partager</button>";f.style.display="none"}
var b=document.getElementById("jp");if(b)b.onclick=function(){var t="Le mot vendômois du jour : "+(S.e.indexOf(mot)>=0?S.e.length:"X")+"/6\\n"+S.e.map(function(g){return note(g).map(function(c){return c==="v"?"🟩":c==="o"?"🟧":"⬜"}).join("")}).join("\\n")+"\\nÀ vous : "+location.origin+"${BASE}/jeu";if(navigator.share)navigator.share({text:t}).catch(function(){});else{try{navigator.clipboard.writeText(t);b.textContent="Copié !"}catch(e){}}}}
f.onsubmit=function(e){e.preventDefault();if(fini())return;var g=sans(ip.value);if(g.length!==5){jm.textContent="Il faut un mot de 5 lettres.";return}S.e.push(g);ip.value="";jm.textContent="";try{localStorage.setItem("gz-mot-"+k,JSON.stringify(S))}catch(e){}dessine()};
dessine()})()</script>`;
}

// Bannière de famille (maquette de Karl, 03/12/2026) : dessin de Karl à gauche, textes écrits en code.
const banniere = (k, t, s, c) => `<div class="ban"><img src="/visuel/photo/ban-${k}.webp?v=2" alt="" class="ban-i"><i class="ban-b"></i><div class="ban-t"><h2>${t}</h2><p>${s}<u></u></p></div>${c ? `<i class="ban-b ban-b2"></i><p class="ban-c">${c}<u></u></p>` : ""}</div>`;
// Variante claire (maquette Commerces de Karl) : fond crème, dessin à droite, filet rouge en bas.
// Bandeau parkings + numéros utiles sous Vendôme pratique (Karl, 05/12/2026 ; pas de nombre de places tant qu'il n'y a pas de source)
const pkBan = ""; // numéros utiles rangés dans une carte repliée de Vendôme pratique (Karl, 09/12/2026)
export const NUM_UTILES = [["15", "SAMU"], ["17", "Police"], ["18", "Pompiers"], ["112", "Urgences"], ["32 37", "Pharmacie de garde"], ["116 117", "Médecin de garde"]];
// Bannière parkings, même taille que celle de la Fédération (Karl, 05/12/2026 : « 1 500 places gratuites », chiffre donné par Karl)
const pkTop = `<style>.pkb{display:block;margin:10px 0 14px;text-decoration:none}.pkb img{display:block;width:100%;height:auto;border-radius:14px;box-shadow:0 3px 14px rgba(0,0,0,.12);transition:transform .2s}.pkb:hover img{transform:translateY(-2px)}</style><a class="pkb" href="#garer"><img src="/visuel/photo/pk-banniere3-900.webp?v=1" srcset="/visuel/photo/pk-banniere3-900.webp?v=1 900w, /visuel/photo/pk-banniere3.webp?v=1 1991w" sizes="(max-width:1240px) 100vw, 1200px" width="1991" height="359" alt="1 500 places de parking gratuites à Vendôme. Où se garer ?"></a>`;
const banniereClaire = (k, t, s) => `<div class="ban ban-cl"><i class="ban-b"></i><div class="ban-t"><h2>${t}</h2><p>${s}</p></div><img src="/visuel/photo/ban-${k}.webp?v=5" alt="" class="ban-i"></div>`;
const BAN_CSS = `.ban{display:flex;align-items:center;gap:22px;background:#011838;border-radius:18px;overflow:hidden;margin:0 0 18px;min-height:128px;padding-right:26px}
.ban-i{height:128px;width:auto;flex:0 0 auto;align-self:flex-end;display:block;-webkit-mask-image:linear-gradient(90deg,#000 80%,transparent);mask-image:linear-gradient(90deg,#000 80%,transparent)}.ban-b{width:3px;align-self:stretch;margin:26px 0;background:#d7141a;flex:0 0 3px}.ban-b2{width:1px;flex-basis:1px;background:rgba(255,255,255,.55)}
.ban-t{flex:1;min-width:0}.ban h2{padding:0!important;font:800 clamp(24px,3vw,42px)/1.05 "Playfair Display",Georgia,serif;color:#fff;margin:0}.ban-t p{font:500 clamp(14px,1.5vw,20px) Figtree;color:#fff;margin:6px 0 0;display:flex;align-items:center;gap:10px}.ban u{display:inline-block;width:60px;height:4px;border-radius:4px;background:#d7141a;transform:rotate(-2deg)}
.ban-c{font:700 24px/1.05 Caveat,cursive;color:#fff;margin:0;transform:rotate(-6deg);flex:0 0 auto;text-align:center}.ban-c u{display:block;width:84%;margin:6px auto 0}
@media(max-width:820px){.ban{gap:12px;min-height:84px;padding-right:14px;border-radius:14px}.ban-i{height:84px}.ban-b{margin:16px 0}.ban-b2,.ban-c{display:none}.ban-t p u{display:none}.ban h2{font-size:25px}.ban-t p{font-size:14.5px;line-height:1.25;margin-top:4px}}
@media(max-width:420px){.ban-i{height:74px;margin-left:-14px}.ban{min-height:74px;gap:8px}.ban h2{font-size:23px}.ban-t p{font-size:13.5px}.ban-b{margin:14px 0}}
.ban-cl{background:#fbf7f3;border-bottom:4px solid #d7141a;padding:0 0 0 26px;min-height:128px}.ban-cl .ban-i{height:128px;-webkit-mask-image:linear-gradient(270deg,#000 78%,transparent);mask-image:linear-gradient(270deg,#000 78%,transparent)}
.ban-cl h2{color:#0b1a3f;font-size:clamp(24px,3vw,42px)}.ban-cl .ban-t p{color:#0b1a3f;font:700 clamp(15px,1.8vw,24px)/1.1 "Playfair Display",Georgia,serif;margin-top:4px}
@media(max-width:820px){.ban-cl{padding:0 0 0 14px;min-height:96px}.ban-cl .ban-i{height:96px;margin-left:-30px}.ban-cl h2{font-size:26px}.ban-cl .ban-t p{font-size:16px}}
@media(max-width:420px){.ban-cl .ban-i{height:84px;margin-left:-40px}.ban-cl{min-height:84px}.ban-cl h2{font-size:24px}.ban-cl .ban-t p{font-size:15px}}
.ban+.slw{margin-top:52px}@media(max-width:820px){.ban+.slw{margin-top:0}}`;

// Les petits bonheurs du jour : que du vrai (météo, calendrier, agenda, registre officiel) + un mot doux
const FETES = [["01-06", "l'Épiphanie", "👑", "La galette, c'est pour bientôt"], ["02-02", "la Chandeleur", "🥞", "Sortez la poêle à crêpes"], ["02-14", "la Saint-Valentin", "❤️", "Pensez à votre chéri(e)"], ["05-01", "le 1er mai", "🌼", "Le muguet arrive"], ["06-21", "la Fête de la musique", "🎶", "Accordez vos guitares"], ["07-14", "le 14 juillet", "🎆", "Feux d'artifice en vue"], ["10-31", "Halloween", "🎃", "Préparez les bonbons"], ["12-25", "Noël", "🎄", "Les lutins s'activent"], ["12-31", "le Réveillon", "🥂", "Mettez les bulles au frais"]];
function paques(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), j = ((h + l - 7 * m + 114) % 31) + 1; return Date.UTC(y, mo - 1, j); }
// La motivation et le conseil forme du jour (Karl, 04/12/2026) : nos propres phrases, une par jour, la même pour tous
const MOTIV = ["Aujourd'hui, on sourit au premier voisin croisé. Ça ne coûte rien et ça change une journée.", "Un petit pas dehors vaut mieux qu'un grand projet sur le canapé.", "Dites merci à votre boulanger ce matin : il s'est levé tôt pour vous.", "La meilleure partie de la journée, c'est celle qu'on n'a pas encore vécue.", "Faites un compliment sincère aujourd'hui. Vous verrez, ça revient.", "Pas besoin d'aller loin pour s'émerveiller : levez les yeux, Vendôme est belle.", "Une journée sans rire est une journée perdue. On rattrape ça ?", "Appelez quelqu'un que vous n'avez pas appelé depuis longtemps. Juste pour dire bonjour.", "Le bonheur se cache souvent dans les petites choses : un café chaud, un rayon de soleil, un bonjour.", "Ce qui compte, ce n'est pas d'aller vite, c'est d'avancer. Chacun à son rythme.", "Soyez la bonne nouvelle de quelqu'un aujourd'hui.", "Un sourire, c'est le plus court chemin entre deux personnes.", "Aujourd'hui, on achète local : votre commerçant vous dira merci, la ville aussi.", "La bienveillance, c'est contagieux. Soyez patient zéro.", "Prenez cinq minutes pour vous. Rien que pour vous. Vous les méritez.", "On ne choisit pas la météo, mais on choisit sa bonne humeur.", "Tendez la main à un voisin, proposez votre aide : c'est ça, une ville qui vit.", "Hier est fait, demain est à venir : aujourd'hui, profitez de l'instant.", "Un bénévole, c'est quelqu'un qui donne du temps. Et si c'était vous ?", "Allez voir une expo, un concert, un match : la ville bouge, bougez avec elle !"];
const FORME = ["Un grand verre d'eau au réveil : votre corps vous dira merci.", "Trois minutes d'étirements avant le café : on se réveille en douceur.", "Ouvrez grand les fenêtres cinq minutes : un bol d'air frais pour bien démarrer.", "Un petit-déjeuner avec un fruit de saison : vitamines garanties.", "Dix minutes de marche ce matin, et la journée commence du bon pied.", "Respirez profondément trois fois avant de regarder votre téléphone.", "Prenez l'escalier plutôt que l'ascenseur : c'est déjà du sport !", "Un coup d'œil à la météo, une tenue adaptée, et en route pour une petite balade.", "Écoutez une chanson qui vous met de bonne humeur en vous préparant.", "Marcher à plusieurs, c'est plus motivant : proposez une marche sur Kokoricool Vendôme !"];
// Fête du jour (Karl, 04/12/2026 : « hop hop, aujourd'hui c'est la Saint…, pensez à lui fêter ! », puis « on va marcher ? »)
// Source : Nominis (calendrier des prénoms de l'Église catholique en France), lu une fois par jour.
async function feteDuJour(env, auj) {
  const k = "fete:" + auj.toISOString().slice(0, 10);
  const c = await cLire(env, k).catch(() => null); if (c) return c;
  try {
    const r = await fetch(`https://nominis.cef.fr/json/nominis.php?jour=${auj.getUTCDate()}&mois=${auj.getUTCMonth() + 1}`, { signal: AbortSignal.timeout(6000) });
    const m = (await r.json())?.response?.prenoms?.majeurs || {};
    const noms = Object.keys(m).slice(0, 3); if (!noms.length) return null;
    const f = { noms, fem: /f[ée]minin/.test(m[noms[0]].sexe || "") };
    await cEcrire(env, k, f, 30); return f;
  } catch (e) { return null; }
}
const bandeauJour = (f, fb) => `<div class="bj">${f ? `<span class="bj-f">🎉 Aujourd'hui, on souhaite sa fête à <b>${esc(f.noms[0])}</b>${f.noms.length > 1 ? ` (et ${esc(f.noms.slice(1, 3).join(", "))})` : ""} !</span>` : ""}${fb ? `<a class="bj-fb" href="${esc(fb)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#fff" d="M14 8h2.5V4.5H14c-2.5 0-4 1.6-4 4V11H7.5v3.5H10V21h3.5v-6.5H16l.5-3.5h-3V8.7c0-.4.3-.7.5-.7z"/></svg><span>Chaque matin, votre rendez-vous vendômois</span><b>Suivre Kokoricool Vendôme ›</b></a>` : ""}</div><style>.bj{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 14px;margin:2px 0 12px}.bj-f{font:600 14px Figtree,sans-serif;color:#0b1a3f;background:#fff6e0;border-radius:99px;padding:7px 14px}.bj-f b{color:#d7141a}.bj-fb{display:inline-flex;align-items:center;gap:8px;background:#1877f2;color:#fff;border-radius:99px;padding:7px 8px 7px 12px;text-decoration:none;font:600 13.5px Figtree,sans-serif}.bj-fb b{background:#fff;color:#1877f2;border-radius:99px;padding:3px 10px;font-weight:800}@media(max-width:600px){.bj-fb span{display:none}.bj-f{font-size:13px}}</style>`;
// Le rendez-vous du matin (Karl, 05/12/2026) : le visuel du réveil (le même que sur Facebook), mis à jour chaque jour, une fois par jour et par navigateur
const feteHtml = (f, cle) => `<div id="rvm" class="rvm" hidden role="dialog" aria-label="Le rendez-vous du matin"><div class="rvm-b"><button class="rvm-x" type="button" aria-label="Fermer">×</button><img id="rvm-i" alt="Le rendez-vous du matin de Kokoricool Vendôme" width="1080" height="1350"><a class="rvm-a" href="#agenda">🎉 Que faire aujourd'hui ? ›</a></div></div>
<style>.rvm{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(11,26,63,.45);animation:rvf .3s}.rvm[hidden]{display:none}.rvm-b{position:relative;max-width:min(420px,92vw);width:100%;animation:rvu .45s cubic-bezier(.2,1.3,.4,1)}.rvm-b img{width:100%;height:auto;max-height:78vh;object-fit:contain;display:block;border-radius:8px;box-shadow:0 20px 50px rgba(0,0,0,.35)}.rvm-x{position:absolute;top:-12px;right:-8px;width:38px;height:38px;border-radius:50%;border:0;background:#fff;color:#0b1a3f;font-size:26px;line-height:1;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.25);z-index:2}.rvm-a{display:block;text-align:center;margin-top:10px;background:#fff;color:#0b1a3f;border-radius:99px;padding:11px 16px;font:800 15px Figtree,sans-serif;text-decoration:none}@keyframes rvf{from{opacity:0}}@keyframes rvu{from{transform:translateY(30px);opacity:0}}</style>
<script>(function(){var k="reveil-${cle}",e=document.getElementById("rvm");e.addEventListener("click",function(x){if(x.target===e||x.target.closest(".rvm-x")||x.target.closest(".rvm-a")){e.hidden=true;var a=x.target.closest(".rvm-a"),d=a&&document.getElementById((a.getAttribute("href")||"").slice(1));if(d&&d.tagName==="DETAILS"){d.open=true;setTimeout(function(){d.scrollIntoView({block:"start"})},60)}}});try{if(localStorage.getItem(k))return}catch(x){}var i=document.getElementById("rvm-i");i.onload=function(){setTimeout(function(){e.hidden=false},1200)};i.src="/vendome/reveil-du-jour.png?d=${cle}";function f(){e.hidden=true;try{localStorage.setItem(k,1)}catch(x){}}e.onclick=function(x){if(x.target===e||x.target.closest(".rvm-x")||x.target.closest(".rvm-a"))f()}})();</script>`; // la fête du jour est dans le bandeau du haut (bandeauJour)
function bonheurs(auj, m, nbWe, nbOuv, carb) {
  const A = auj.toISOString().slice(0, 10), y = auj.getUTCFullYear(), dj = auj.getUTCDay(), c = [];
  const jA = Math.floor(auj.getTime() / 864e5);
  c.push(["💪", "La motivation du jour", MOTIV[jA % MOTIV.length], "rose"]);
  c.push(["🌅", "En forme ce matin", FORME[jA % FORME.length] + "", "vert", "#coin"]);
  const hm = (s) => s ? s.replace(":", " h ").replace(/^0/, "") : "";
  // 1. Le soleil
  const t = m && m[A], dem = m && m[new Date(auj.getTime() + 864e5).toISOString().slice(0, 10)];
  if (t && t.lever) {
    let s = `Lever ${hm(t.lever)} · coucher ${hm(t.coucher)}`;
    const sol = Date.UTC(y, 11, 21), j = Math.round((sol - auj.getTime()) / 864e5);
    let b = "Le soleil est de sortie aujourd'hui";
    if (dem && dem.jour != null && t.jour != null && dem.jour > t.jour) { const g = Math.round((dem.jour - t.jour) / 60); b = g >= 1 ? `Demain, ${g} min de jour en plus !` : "Les jours rallongent, doucement mais sûrement !"; }
    else if (j > 0 && j <= 50) b = `Plus que ${j} jour${j > 1 ? "s" : ""} et les jours rallongent !`;
    else if (j === 0) b = "C'est le jour le plus court : demain, ça rallonge !";
    c.push(["☀️", b, s, "jaune"]);
  }
  // 2. Le week-end
  c.push(dj === 6 || dj === 0 ? ["🛋️", "C'est le week-end !", "Profitez-en, on s'occupe des bonnes nouvelles.", "vert"] : dj === 5 ? ["🎉", "C'est vendredi !", "Le week-end commence ce soir.", "vert"] : ["⏳", `Plus que ${6 - dj} dodo${6 - dj > 1 ? "s" : ""} avant le week-end`, "Courage, ça arrive vite !", "vert"]);
  // 3. La prochaine fête
  const dates = [];
  for (const yy of [y, y + 1]) { FETES.forEach(([d, n, e, p]) => dates.push([Date.UTC(yy, +d.slice(0, 2) - 1, +d.slice(3)), n, e, p])); dates.push([paques(yy), "Pâques", "🐣", "La chasse aux œufs approche"]); }
  const f = dates.filter((x) => x[0] >= auj.getTime()).sort((a, b) => a[0] - b[0])[0];
  if (f) { const n = Math.round((f[0] - auj.getTime()) / 864e5); c.push([f[2], n === 0 ? `C'est ${f[1]} aujourd'hui !` : `Plus que ${n} jour${n > 1 ? "s" : ""} avant ${f[1]}`, f[3] + ".", "rouge"]); }
  // 4. Les sorties du week-end (agenda réel)
  if (nbWe > 0) c.push(["🎈", `${nbWe} sortie${nbWe > 1 ? "s" : ""} ce week-end`, "À Vendôme et autour. Pas d'excuse pour s'ennuyer !", "bleu", "#agenda"]);
  // 5. Les nouvelles entreprises (registre officiel)
  // (nouvelles entreprises : seulement dans leur rubrique Commerçants, Karl 04/12/2026)
  // 6. Le plein le moins cher (prix officiels des carburants, 25 km autour)
  const cb = carb && (carb.gazole || carb.e10);
  if (cb) { const l = []; if (carb.gazole) l.push(`Gazole ${carb.gazole.prix.toFixed(3).replace(".", ",")} €`); if (carb.e10) l.push(`SP95-E10 ${carb.e10.prix.toFixed(3).replace(".", ",")} €`); const vl = (cb.ville || "").toLowerCase().replace(/(^|[\s-])\S/g, (x) => x.toUpperCase()); c.unshift(["⛽", "Le plein le moins cher", `${l.join(" · ")}${vl ? ` · ${vl}` : ""}`, "creme", "#plein"]); }
  // Karl, 04/12/2026 : plus de bloc à part, ces cartes vont entre les actus de la une (le plein en premier)
  return c;
}

export async function pageUne(env) {
  const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first();
  const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const auj = new Date(Date.UTC(p.getFullYear(), p.getMonth(), p.getDate()));
  const dj = auj.getUTCDay();
  const carb = await cLire(env, "carb:vendome").catch(() => null);
  const fete = await feteDuJour(env, auj);
  const [assosV, nbAssos] = await Promise.all([assosListe(env), assosCompte(env)]);
  let nbCom = 0; try { nbCom = (await env.DB.prepare("SELECT COUNT(*) n FROM commerces WHERE ville = 'vendome' AND (osm_id IS NOT NULL OR fcv = 1)").first()).n || 0; } catch (e) {}
  const sam = new Date(auj.getTime() + ((6 - dj + 7) % 7 - (dj === 0 ? 7 : 0)) * 864e5);
  const S = iso(sam), D = iso(new Date(sam.getTime() + 864e5)), A = iso(auj), dans14 = iso(new Date(auj.getTime() + 14 * 864e5));
  let evs = [], ouv = [], arts = [], assos = [];
  try { evs = (await env.DB.prepare("SELECT * FROM evenements WHERE ville='vendome' AND detail=1 AND date_debut IS NOT NULL AND date_fin >= ? AND date_debut <= ? AND (categorie IS NULL OR categorie != 'annule') ORDER BY date_debut, titre").bind(A, dans14).all()).results; evs = await sansPV(env, evs); } catch (e) {}
  try { ouv = (await env.DB.prepare("SELECT * FROM entreprises WHERE ville='vendome' AND type IN ('ouverture','reprise') ORDER BY date_annonce DESC LIMIT 30").all()).results.filter((e) => !/distance|internet|en ligne|e-commerce/i.test(e.activite || "")).slice(0, 6); } catch (e) {}
  try { arts = (await env.DB.prepare("SELECT id, slug, rubrique, titre, chapo, texte, publie_le, photo, photo_credit, origine FROM articles WHERE ville='vendome' AND statut='publie' ORDER BY publie_le DESC LIMIT 160").all()).results.filter((a) => a.rubrique !== "savoir").filter(positif).filter((a) => a.rubrique === "positif" || a.rubrique === "national" || a.origine === "karl" || aZone(v)(a)).filter(unique()).slice(0, 60); } catch (e) {}
  try { assos = (await cLire(env, "assos:vendome")) || []; } catch (e) {}
  let coms = []; try { coms = (await env.DB.prepare("SELECT jeton, titre, categorie, lieu, photo FROM propositions WHERE ville='vendome' AND statut='publie' AND type IN ('commerce','revendiquer') AND fiche IS NULL ORDER BY traite_le DESC LIMIT 20").all()).results || []; } catch (e) {}
  const court = evs.filter((e) => (new Date(e.date_fin) - new Date(e.date_debut)) / 864e5 <= 6);
  const titre = (e) => net(e.titre).replace(/\s+à\s+Vend[ôo]me$/i, "");
  const quand = (e) => (e.date_debut <= S && e.date_fin >= S ? "Samedi" : e.date_debut <= D && e.date_fin >= D ? "Dimanche" : jr(e.date_debut));
  const m = v ? await meteo(env, v) : null;
  const ms = m && m[S];
  const meteoH = ms ? `<div class="mt"><span class="mt-e">${(METEO[ms.code] || ["🌡️"])[0]}</span><div><b>Samedi ${ms.min}° / ${ms.max}°</b><span>${esc(CLINS[ms.code] || (METEO[ms.code] || ["", ""])[1])}</span></div></div>` : "";
  const date = `${JOURS[p.getDay()]} ${p.getDate()} ${MOIS[p.getMonth()]} ${p.getFullYear()}`;

  // À la une : le dernier article ; s'il n'y en a pas encore, la sortie phare du week-end
  const une = arts[0];
  const we = court.filter((e) => e.date_debut <= D && e.date_fin >= S);
  const phare = we.find((e) => /^vend/i.test(e.commune || "")) || we[0] || court[0];
  const uneH = une
    ? `<span class="ki">${esc(rub(une.rubrique))} · À la une</span><h1><a href="${BASE}/${esc(une.slug)}">${esc(une.titre)}</a></h1><p class="ch">${esc(coupe(une.chapo || une.texte, 320))}</p><a class="lire" href="${BASE}/${esc(une.slug)}">Lire l'article →</a>`
    : phare ? `<span class="ki">${esc(quand(phare))} à ${esc(phare.commune || "Vendôme")}, on sort !</span><h1><a href="${esc(phare.url)}">${esc(titre(phare))}</a></h1><p class="ch">Le rendez-vous à ne pas manquer ce week-end. Tout l'agenda des sorties de Vendôme et des alentours est juste en dessous, mis à jour chaque jour.</p><a class="lire" href="#agenda">Voir l'agenda des sorties →</a>`
    : `<h1>Bienvenue sur Kokoricool Vendôme</h1>`;

  const artsH = arts.slice(8, 20).map((a) => `<a class="ar" href="${BASE}/${esc(a.slug)}"><span class="ki">${esc(rub(a.rubrique))}</span><h3>${esc(a.titre)}</h3><p>${esc(coupe(a.chapo || a.texte, 260))}</p><small>${esc(dateFr(a.publie_le))}</small></a>`).join("");

  // Agenda (Karl, 04/12/2026 : « choisir un jour, et en dessous la liste des sorties »)
  const longs = evs.filter((e) => !court.includes(e) && (new Date(e.date_fin) - new Date(e.date_debut)) / 864e5 <= 60); // au-delà de 2 mois : marchés de toute l'année, saisons entières (pas utile au jour le jour)
  const jIso = (k) => iso(new Date(new Date(A + "T12:00:00Z").getTime() + k * 864e5));
  const jours14 = Array.from({ length: 14 }, (_, k) => jIso(k));
  const actif = (e, j) => e.date_debut <= j && e.date_fin >= j;
  // Agenda minimal (Karl, 07/12/2026) : la sortie, la ville, l'organisateur, l'heure. Rien de cliquable.
  const ligneEv = (e) => { const det = [e.organisateur ? "Organisé par " + coupe(net(e.organisateur), 60) : "", e.horaires ? coupe(net(e.horaires), 70) : ""].filter(Boolean).join(" · "); return `<div class="ag2-e"><span class="ag2-c">${esc(e.commune || "Vendôme")}</span><b>${esc(titre(e))}</b>${det ? `<small>${esc(det)}</small>` : ""}</div>`; };
  const nbJ = jours14.map((j) => court.filter((e) => actif(e, j)).length + longs.filter((e) => actif(e, j)).length); // Karl 04/12 : un seul total par jour (sorties + expos en cours)
  const jDef = Math.max(0, nbJ.findIndex((n) => n > 0));
  const nomJ = (j, k) => k === 0 ? "Aujourd'hui" : k === 1 ? "Demain" : jr(j).replace(/^(\S+) (\d+) (\S+)$/, (m, a, b, c) => `${a.slice(0, 3)}. ${b}`);
  const puces = jours14.map((j, k) => `<button type="button" class="ag2-p${k === jDef ? " on" : ""}${nbJ[k] ? "" : " vide"}" data-j="${j}"><span>${esc(nomJ(j, k))}</span><em>${nbJ[k]} sortie${nbJ[k] > 1 ? "s" : ""}</em></button>`).join("");
  const listes = jours14.map((j, k) => { const l = court.filter((e) => actif(e, j)), lg = longs.filter((e) => actif(e, j)); return `<div class="ag2-l" data-j="${j}"${k === jDef ? "" : " hidden"}><h3>${esc(k === 0 ? "Aujourd'hui, " + jr(j) : k === 1 ? "Demain, " + jr(j) : jr(j))}</h3>${(() => { const t = [...l.map(ligneEv), ...(lg.length ? [`<p class="ag2-s">Expos et animations en cours</p>`, ...lg.map(ligneEv)] : [])]; if (!t.length) return `<p class="vide">Pas de sortie annoncée ce jour-là pour l'instant.</p>`; const n = l.length + lg.length, cut = l.length >= 6 ? 6 : l.length + (lg.length ? 1 + Math.min(lg.length, 6 - l.length) : 0); return n <= 6 ? t.join("") : t.slice(0, cut).join("") + `<details class="ag2-d"><summary>Voir les ${n - (l.length >= 6 ? 6 : Math.min(n, 6))} autres sorties</summary>${t.slice(cut).join("")}</details>`; })()}</div>`; }).join("");
  const lignes = evs.length ? `<div class="ag2"><div class="ag2-ps">${puces}</div>${listes}</div>` : "";

  const ouvH = ouv.length ? ouv.map((e) => `<li><b>${esc(net(e.nom))}</b>${e.activite ? ` <span>${esc(coupe(e.activite, 90))}</span>` : ""}${e.rue ? `<i>${esc(net(e.rue))}</i>` : ""}<a class="mien" href="${BASE}/proposer?type=revendiquer&nom=${encodeURIComponent(net(e.nom))}&adresse=${encodeURIComponent(net(e.rue || ""))}">C'est mon commerce ›</a></li>`).join("") : `<li>Rien de nouveau cette semaine au registre officiel.</li>`;
  const assosH = assos.length ? assos.slice(0, 6).map((a) => `<li><b>${esc(coupe(a.titre, 80))}</b>${a.objet ? `<i>${esc(coupe(a.objet, 150))}</i>` : ""}</li>`).join("") : `<li>Aucune nouvelle association publiée ces dernières semaines.</li>`;

  const IMG = { actu: "actus", sorties: "sorties", commerces: "commerces", bonsplans: "commerces" };
  const uneImg = une ? (/carburant|plein|essence|pharmac|santé|médecin/i.test(une.titre) ? "pratique" : IMG[une.rubrique] || "actus") : "sorties";
  const uneT = une ? `<a href="${BASE}/${esc(une.slug)}">${esc(une.titre)}</a>` : phare ? `<a href="${esc(phare.url)}">${esc(titre(phare))}</a>` : "Bienvenue sur Kokoricool Vendôme";
  const uneP = une ? coupe(une.chapo || une.texte, 220) : phare ? `${quand(phare)} à ${phare.commune || "Vendôme"} : le rendez-vous à ne pas manquer. Tout l'agenda est plus bas, mis à jour chaque jour.` : "Les premières bonnes nouvelles arrivent.";
  const uneL = une ? `${BASE}/${esc(une.slug)}` : phare ? esc(phare.url) : "#une";
  const uneK = une ? (une.rubrique === "actu" || !RUB[une.rubrique] ? "À la une" : rub(une.rubrique)) : "L'agenda des sorties";
  const CATS = [["actus", "À la une", "#une"], ["commerces", "Commerces", "#commercants"], ["agenda", "Agenda", "#agenda"], ["sorties", "Sorties", "#coin"], ["pratique", "Pratique", "#pratique"], ["assos", "Assos & sports", "#assos"]];
  const vl0 = (x) => (x || "").toLowerCase().replace(/(^|[\s-])\S/g, (y) => y.toUpperCase());
  const carbH = carb ? ["gazole", "e10", "sp98"].filter((k) => carb[k]).map((k) => `<div class="pq-l"><b>${carb[k].nom}</b><small>${(carb[k].top || [carb[k]]).map((x, i) => `${i ? "" : "🥇 "}<strong>${x.prix.toFixed(3).replace(".", ",")} €</strong> · ${x.station ? `<b>${esc(x.station)}</b>, ` : ""}${esc(vl0(x.adresse))}, ${esc(vl0(x.ville))}`).join("<br>")}</small></div>`).join("") : "";
  const prat = await pratData(env);
  try { const mo = await marchesOT(env); if (mo.length) prat.marche = mo; } catch (e) {}
  try { const { results } = await env.DB.prepare("SELECT nom, adresse, info FROM lieux_lecteurs WHERE ville = 'vendome' AND type = 'parking' ORDER BY maj DESC").all(); if (results.length) prat.parking = [...results.map((x) => ({ nom: x.nom, rue: x.adresse, d: x.info ? [x.info] : [] })), ...(prat.parking || [])]; } catch (e) {}
  let saH = ""; try { saH = santeHtml(await santeData(env)); } catch (e) { console.log("sante " + e); }
  const numH = `<details class="pq-c pq-f"><summary><h3><span>☎️</span>Les numéros utiles<em>urgences</em></h3></summary><div class="pq-in">${NUM_UTILES.map(([n, t]) => `<a class="pq-l" href="tel:${n.replace(/\s/g, "")}" style="text-decoration:none"><b>${n}</b><small>${t}</small></a>`).join("")}</div></details>`;
  const pratH = pratHtml(prat, carbH, saH + (await liensPrat(env)), numH) + `<style>${SANTE_CSS}</style>`;
  // Les commerçants avec logo et fiche, filtrables par secteur (Karl, 04/12/2026) ; banques depuis OpenStreetMap
  let comR = []; try { comR = (await annuaireRows(env)).filter(inscrit); } catch (e) {}
  const coinD = await coinData(env);
  const mkS = (await marchesProchaines(env).catch(() => [])) || [];
  // Bouton bien visible sous la bannière des parkings (Karl, 06/12/2026)
  const mk0 = mkS[0], mkNoms = mk0 ? [mk0.prenom, ...String(mk0.noms || "").split("|").filter(Boolean)] : [];
  const mkBtn = `<a class="mkb" href="#marcher"><img src="/visuel/photo/mk-banniere3-900.webp?v=1" srcset="/visuel/photo/mk-banniere3-900.webp?v=1 900w, /visuel/photo/mk-banniere3.webp?v=1 1993w" sizes="(max-width:1240px) 100vw, 1200px" width="1993" height="361" alt="On va marcher ? Proposer une balade">${mk0 ? `<span class="mkb-n">🚶 Prochaine marche : ${esc(`${quandFrU(mk0.quand)} · ${mk0.lieu} · ${mkNoms.slice(0, 4).join(", ")}${mkNoms.length > 4 ? "…" : ""} (${mk0.n + 1} partant${mk0.n ? "s" : ""})`)} <em>Je viens ! ›</em></span>` : ""}</a><style>.mkb{display:block;margin:2px 0 14px;text-decoration:none;text-align:left}.mkb img{display:block;width:100%;height:auto;border-radius:14px;box-shadow:0 3px 14px rgba(0,0,0,.12);transition:transform .2s}.mkb:hover img{transform:translateY(-2px)}.mkb-n{display:block;margin-top:6px;padding:8px 12px;background:#eef7f0;border-radius:10px;color:#1f6d3e;font:600 14px/1.35 Figtree,sans-serif}.mkb-n em{font-style:normal;font-weight:800;white-space:nowrap}</style>`;
  // Les promos du moment des commerçants : mises en avant automatiquement, offert par Kokoricool (Karl, 04/12/2026)
  const promos = comR.filter((r) => r.promo);
  // Bandeau des promos retiré (Karl, 07/12/2026) : la pastille qui clignote sur la carte suffit
  const promoH = false && promos.length
    ? `<div class="prm"><span class="prm-b">🔥 Les promos du moment</span><div class="prm-v"><div class="prm-t">${promos.concat(promos).map((r) => `<a href="#commercants" data-n="${esc(r.nomA)}"><b>${esc(r.nomA)}</b> ${esc(r.promo)}</a>`).join("")}</div></div><span class="prm-o">offert par Kokoricool</span></div>`
    : "";
  const ic = { une: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 2 11h3v9h5v-6h4v6h5v-9h3z"/></svg>', sorties: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8l13-4 1 3a2 2 0 0 0 2 3l1 3-13 4-1-3a2 2 0 0 0-2-3z"/></svg>', com: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l2-5h14l2 5M3 9h18M3 9c0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0M5 11v9h14v-9"/></svg>', pra: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v3a4 4 0 0 0 8 0v-2"/><circle cx="18" cy="12" r="2"/></svg>' };
  // À la une (Karl, 04/12/2026 : « les actus à la une, ça doit être du scroll ») : les 8 dernières actus en slider
  const imgDe = (a) => /carburant|plein|essence|pharmac|santé|médecin/i.test(a.titre) ? "pratique" : IMG[a.rubrique] || "actus";
  const carteUne = (L, img, k, t, p, u) => `<article class="uc"><a class="uc-i o" href="${L}"><img src="/visuel/photo/gz-${img}.webp" alt=""></a><div><span class="uc-k">${esc(k)}</span><h3>${t}</h3><p>${esc(p)}</p><div class="uc-b"><a class="ub" href="${L}">Lire la suite ›</a><button class="ush" aria-label="Partager" onclick="var u=location.origin+'${u}';if(navigator.share)navigator.share({title:document.title,url:u});else{navigator.clipboard&&navigator.clipboard.writeText(u);this.title='Lien copié'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg></button></div></div></article>`;
  const jourN = Math.floor(Date.now() / 864e5);
  const BM_C = ["#fff4d6", "#e6f4ea", "#e8f0fe", "#fde8ec", "#efe8fd"];
  const carteBonMot = ([e, t, x, sn, su], i) => `<aside class="uc bm" style="background:${BM_C[i % BM_C.length]}"><span class="bm-e">${e}</span><span class="uc-k">${esc(t)}</span><p class="bm-x">${esc(x)}</p>${sn ? `<span class="bm-s">Source : ${esc(sn)}</span>` : ""}</aside>`;
  const BH_C = { jaune: "#fff6d6", vert: "#e6f6ea", rouge: "#fde8e8", bleu: "#e7eefc", rose: "#fbe9f3", creme: "#f6f1e7" };
  const carteBh = ([e, b, x, k, h]) => `<${h ? `a href="${h}"` : "aside"} class="uc bm bh" style="background:${BH_C[k] || "#f6f1e7"}"><span class="bm-e">${e}</span><span class="uc-k">${esc(b)}</span><p class="bm-x">${esc(x)}</p></${h ? "a" : "aside"}>`;
  const bhC = bonheurs(auj, m, we.length, 0, carb);
  // entre les actus : d'abord les petits bonheurs du jour, puis les « Le saviez-vous ? »
  const intercale = (n) => n < bhC.length ? carteBh(bhC[n]) : carteBonMot(bonMot(jourN, n - bhC.length), n - bhC.length);
  const kDe = (a) => a.rubrique === "actu" || !RUB[a.rubrique] ? "À la une" : rub(a.rubrique);
  const uneS = une
    ? `<div class="sl sl-un">${"" + arts.map((a, i) => carteUne(`${BASE}/${esc(a.slug)}`, imgDe(a), kDe(a), `<a href="${BASE}/${esc(a.slug)}">${esc(a.titre)}</a>`, coupe(a.chapo || a.texte, 220), `${BASE}/${esc(a.slug)}`) + (i % 2 === 1 && i < arts.length - 1 ? intercale((i - 1) / 2) : "")).join("")}</div>`
    : carteUne(uneL, uneImg, uneK, uneT, uneP, BASE);
  // ⚡ En bref (Karl, 04/12/2026 : « les gens verraient tout en speed ») : une ligne par actu des dernières 48 h
  const EMB = { national: "🇫🇷", actu: "📰", positif: "😊", sorties: "🎉", commerces: "🏪", sport: "⚽", pratique: "🚧", maires: "🏛️", assos: "🤝", emploi: "💼", bonsplans: "💰" };
  // les jours passés restent (Karl : « ça devra garder l'actu des jours passés surtout ») : groupés par jour, 7 jours
  const jourDe = (a) => { const d = new Date(String(a.publie_le || "").replace(" ", "T") + "Z"); return isNaN(d) ? "" : d.toLocaleDateString("fr-CA", { timeZone: "Europe/Paris" }); };
  const nomJour = (k) => { const t = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" })); const auj = t.toLocaleDateString("fr-CA"), hier = new Date(t.getTime() - 864e5).toLocaleDateString("fr-CA"); if (k === auj) return "Aujourd'hui"; if (k === hier) return "Hier"; const d = new Date(k + "T12:00:00"); return JOURS[d.getDay()] + " " + d.getDate() + " " + MOIS[d.getMonth()]; };
  const ligneB = (a) => `<li><a href="${BASE}/${esc(a.slug)}"><span class="br-e">${EMB[a.rubrique] || "📰"}</span><span class="br-t"><b>${esc(a.titre)}</b><small>${esc(coupe(a.chapo || a.texte, 120))}</small></span></a></li>`;
  const jours = []; for (const a of arts) { const k = jourDe(a); if (!k) continue; let g = jours.find((x) => x.k === k); if (!g) { if (jours.length >= 7) continue; g = { k, l: [] }; jours.push(g); } g.l.push(a); }
  const blocJ = (g) => `<p class="br-j">${esc(nomJour(g.k))} <i>${g.l.length} info${g.l.length > 1 ? "s" : ""}</i></p><ul>${g.l.map(ligneB).join("")}</ul>`;
  const brefH = jours.length ? `<div class="br"><h3>⚡ En bref <small>l'essentiel en 30 secondes</small></h3>${blocJ(jours[0])}${jours.length > 1 ? `<details><summary>Les jours passés (${jours.slice(1).reduce((n, g) => n + g.l.length, 0)} infos) ›</summary>${jours.slice(1).map(blocJ).join("")}</details>` : ""}</div>
<style>.br{background:#f6f8fc;border-radius:16px;padding:14px 16px 8px;margin:0 0 16px}.br h3{margin:0 0 4px;font:900 20px Figtree,sans-serif;color:#0b1a3f}.br h3 small{font:600 13px Figtree,sans-serif;color:#64748b;margin-left:6px}.br-j{margin:12px 0 2px;font:900 13px Figtree,sans-serif;color:#d7141a;text-transform:uppercase;letter-spacing:.5px}.br-j i{font-style:normal;color:#94a3b8;font-weight:700;text-transform:none;letter-spacing:0;margin-left:4px}.br ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;column-gap:24px}.br li a{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #e3e8f1;text-decoration:none;color:#0b1a3f}.br li a:hover b{color:#d7141a}.br-e{font-size:18px;line-height:1.2}.br-t{min-width:0;display:flex;flex-direction:column}.br-t b{font:800 15.5px/1.25 'Roboto Condensed',sans-serif}.br-t small{color:#5b6475;font-size:13px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.br summary{cursor:pointer;font:800 14px Figtree,sans-serif;color:#d7141a;padding:12px 0 8px;list-style:none}.br details[open] summary{display:none}.br ul{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.br li{min-width:0}
@media(max-width:820px){.br ul{grid-template-columns:minmax(0,1fr)}.br{padding:12px 12px 6px}.br-t small{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}}
/* Agenda à la même taille que les actus (Karl, 04/12/2026) */
.ag2-e{padding:8px 6px!important;column-gap:10px!important}.ag2-e b{font:800 15.5px/1.25 'Roboto Condensed',sans-serif!important}.ag2-e small,.ag2-c{font-size:13px!important}</style>` : "";
  // Les boosts du jour (Karl, 04/12/2026 : « des visuels en vertical pas larges ») : à la place des gros carrés d'actus (doublon du bref)
  let derMairie = null; try { derMairie = await env.DB.prepare("SELECT slug, titre FROM articles WHERE ville='vendome' AND rubrique='maires' AND COALESCE(origine,'') NOT LIKE 'robot%' AND statut='publie' ORDER BY publie_le DESC LIMIT 1").first(); } catch (e) {}
  const evTous = evs.filter((e) => e.date_debut <= A && e.date_fin >= A && (new Date(e.date_fin) - new Date(e.date_debut)) / 864e5 <= 60), evAuj = evTous.filter((e) => (new Date(e.date_fin) - new Date(e.date_debut)) / 864e5 <= 6);
  const ST_C = ["#fff1d6", "#e3f1ff", "#ffe4e6", "#e6f6ea", "#efe7ff", "#fdf0e3", "#e0f7f6", "#fbe9f6"];
  const story = (e, k, t, x, h, i) => `<${h ? `a href="${h}"` : "div"} class="st" style="background:${ST_C[i % ST_C.length]}"><span class="st-e">${e}</span><span class="st-k">${esc(k)}</span><b class="st-t">${esc(t)}</b>${x ? `<span class="st-x">${esc(x)}</span>` : ""}</${h ? "a" : "div"}>`;
  const sts = [];
  const jourM = (() => { const n = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" })); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`; })();
  const matinL = (await cLire(env, "matin:" + jourM).catch(() => null)) || {};
  const plein = !matinL.plein && bhC.find((b) => b[0] === "⛽"); if (plein) sts.push(["⛽", "Le plein le moins cher", plein[2], "", "#plein", [], "Voir tous les prix et les stations"]);
  // « Suivez Kokoricool Vendôme sur Facebook » (Karl, 04/12/2026), seulement si l'adresse de la Page est réglée (villes.fb_page_url)
  let fbUrl = ""; try { const v = await env.DB.prepare("SELECT fb_page_url FROM villes WHERE slug='vendome'").first(); fbUrl = v && /^https:\/\/(www\.|m\.)?facebook\.com\//.test(v.fb_page_url || "") ? v.fb_page_url : ""; } catch (e) {}
  if (fbUrl) sts.push(["FB", "", "", "", fbUrl]);
  if (evTous.length && !matinL.sorties) { const l = (evAuj.length ? evAuj : evTous); sts.push(["🎉", "Aujourd'hui", evTous.length + " sortie" + (evTous.length > 1 ? "s" : "") + " près de chez vous", "", "#agenda", l.slice(0, 4).map((e) => titre(e) + (e.commune ? " · " + e.commune : "")), "Découvrir toutes les sorties de l'agenda"]); }
  if (derMairie) sts.push(["🏛️", "La mairie a la parole", derMairie.titre, "", `${BASE}/${esc(derMairie.slug)}`, [], "Lire le message de la mairie"]);
  const pr = comR.find((r) => r.promo); const pick = comR.filter((r) => r.nomA).sort((a, b) => ((a.nomA.length * 7 + jourN) % 13) - ((b.nomA.length * 7 + jourN) % 13)).slice(0, 4).map((r) => r.nomA);
  sts.push(["🛍️", "Consommez local", "Nos commerçants près de chez vous", "", "#commercants", pick, "Découvrir tous les commerçants"]);
  for (const b of bhC) if (b[0] !== "⛽") sts.push([b[0], b[1], b[2], "", b[4] || "", [], b[4] ? "En savoir plus" : ""]);
  // Messages positifs en alternance (Karl, 05/12/2026 : « deux actus, un truc positif coloré » : carburant, commerces, histoire, parkings gratuits, merci Vendôme, conseils vrais)
  try { const pk = await env.DB.prepare("SELECT slug, titre FROM articles WHERE ville='vendome' AND slug='parkings-gratuits-a-vendome-merci-vendome'").first(); if (pk) sts.splice(2, 0, ["🅿️", "Profitez-en !", "Se garer gratuitement à Vendôme, c'est encore possible", "Merci Vendôme !", `${BASE}/${pk.slug}`, [], "Voir les parkings gratuits"]); } catch (e) {}
  try { const hs = await env.DB.prepare("SELECT slug, titre FROM articles WHERE ville='vendome' AND statut='publie' AND rubrique='savoir' ORDER BY publie_le DESC LIMIT 1").first(); if (hs) sts.splice(4, 0, ["🏰", "L'histoire de chez nous", hs.titre, "", `${BASE}/${hs.slug}`, [], "Lire l'histoire"]); } catch (e) {}
  if (comR.length || nbAssos) sts.splice(6, 0, ["💛", "Merci Vendôme !", "Nos commerçants et nos associations font vivre notre coin", "Allez les voir, ils le méritent !", "#commercants", [], "Découvrir les commerçants"]);
  // Marche Kokoricool (Karl, 06/12/2026 : « on va marcher, qui vient ? », participants visibles)
  { const m0 = mkS[0]; sts.splice(1, 0, m0 ? ["🚶", "Marche Kokoricool", `${m0.prenom} propose une marche`, `Rendez-vous ${m0.lieu} · ${m0.n + 1} partant${m0.n ? "s" : ""}`, "#marcher", [m0.prenom, ...String(m0.noms || "").split("|").filter(Boolean)].slice(0, 5), "Je viens !"] : ["🚶", "Marche Kokoricool", "On va marcher, qui vient ?", "Proposez une balade près de chez vous : les voisins disent « Je viens ! » et leurs prénoms s'affichent.", "#marcher", [], "Je propose une marche"]); }
  sts.splice(3, 0, ["📣", "Votre asso sur Kokoricool Vendôme", "Un événement, un appel à bénévoles, une belle réussite ?", "On en parle gratuitement : envoyez-nous votre affiche, 2 minutes et c'est sur Kokoricool Vendôme.", `${BASE}/proposer?type=actu`, [], "Envoyer mon affiche"]); // Karl, 05/12/2026
  // La marche revient régulièrement dans le fil (Karl, 06/12/2026 : « une actu positive qu'on réintègre régulièrement »)
  { const mk = sts.find((x) => x[0] === "🚶"); if (mk) for (let i = 8; i < sts.length; i += 7) sts.splice(i, 0, mk); }
  // « Votre asso sur Kokoricool Vendôme » revient aussi régulièrement (Karl, 07/12/2026)
  { const as = sts.find((x) => x[0] === "📣"); if (as) for (let i = 12; i < sts.length; i += 9) sts.splice(i, 0, as); }
  { const loc = sts.splice(0), bms = []; for (let n = 0; n < 40; n++) { const bm = bonMot(jourN, n); bms.push([bm[0], bm[1], bm[2], bm[3] ? "Source : " + bm[3] : "", ""]); }
    while (loc.length || bms.length) { if (loc.length) sts.push(loc.shift()); if (bms.length) sts.push(bms.shift()); } }
  // Le fil de la une (Karl, 05/12/2026 : « 3 actus, un message ») : un boost toutes les 3 actus,
  // slider sur ordinateur, cartes à balayer façon Tinder sur téléphone. Les jours passés restent (7 jours).
  const pool = await photosCommunes(env).catch(() => ({}));
  const phH = (a, cls) => { const p = photoPour(a, pool); return p ? `<img class="${cls}" src="${esc(p.src)}" alt="${esc(p.commune ? "Photo de " + p.commune : "")}" loading="lazy" draggable="false">` : ""; };
  // Une actu principale en grand avec sa photo (avis du 05/12/2026 : « une vraie hiérarchie »), puis le fil
  const heroA = jours.length && jours[0].l.length ? jours[0].l[0] : null;
  const heroP = heroA ? photoPour(heroA, pool) : null;
  const heroH = heroA ? `<a class="uh" href="${BASE}/${esc(heroA.slug)}">${heroP ? `<span class="uh-i"><img src="${esc(heroP.src)}" alt="" loading="eager"><small>${esc(heroP.credit)}</small></span>` : ""}<span class="uh-t"><span class="uh-k">À la une · ${esc(nomJour(jours[0].k))}</span><b>${esc(heroA.titre)}</b><p>${esc(coupe(heroA.chapo || heroA.texte, 260))}</p><i>Lire l'article ›</i></span></a>
<style>.uh{display:grid;grid-template-columns:1.15fr 1fr;gap:22px;align-items:center;text-decoration:none;color:#0b1a3f;margin:0 0 18px;background:#fff;border:1.5px solid #e6e9f0;border-radius:20px;overflow:hidden;box-shadow:0 6px 18px rgba(11,26,63,.07)}.uh-i{position:relative;display:block;height:100%;min-height:260px}.uh-i img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.uh-i small{position:absolute;left:8px;bottom:6px;font:500 10.5px Figtree,sans-serif;color:#fff;text-shadow:0 1px 3px #000;max-width:90%}.uh-t{padding:20px 22px 20px 0;display:flex;flex-direction:column;gap:8px}.uh-k{font:900 13px Figtree,sans-serif;color:#d7141a;text-transform:uppercase;letter-spacing:.4px}.uh b{font:900 clamp(22px,2.4vw,30px)/1.15 'Roboto Condensed',sans-serif}.uh p{margin:0;color:#4a5468;font:400 15.5px/1.5 Figtree,sans-serif}.uh i{font:800 14px Figtree,sans-serif;color:#d7141a;font-style:normal}.uh:hover b{color:#d7141a}
@media(max-width:820px){.uh{grid-template-columns:1fr;gap:0}.uh-i{min-height:0;aspect-ratio:16/9}.uh-t{padding:14px 16px 16px}.uh p{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:14.5px}}
.tc-ph{width:calc(100% + 32px);margin:-16px -16px 4px;aspect-ratio:16/9;object-fit:cover;display:block;pointer-events:none}#tf-c{display:none}
@media(max-width:820px){.tc:has(.tc-ph) p{-webkit-line-clamp:3!important}}</style>` : "";
  const fil = []; let nb = 0, ib = 0;
  // 1re carte du fil = le visuel du réveil du jour, le même que le post Facebook de 7 h (Karl, 07/12/2026)
  fil.push(`<a class="tc tc-a tc-rv" href="#agenda" onclick="var m=document.getElementById('rvm'),i=document.getElementById('rvm-i'),a=m&&m.querySelector('.rvm-a');if(m&&i){i.src=this.querySelector('img').src;if(a){a.textContent='🎉 Que faire aujourd\'hui ? ›';a.setAttribute('href','#agenda')}m.hidden=false;return false}"><img src="/vendome/reveil-du-jour.png?j=${new Date().toISOString().slice(0, 10)}" alt="Le rendez-vous du matin de Kokoricool Vendôme" loading="lazy"></a><style>.tc.tc-rv{padding:0;background:#f6f1e7;position:relative}.tc-rv img{position:absolute;inset:0;width:100%;height:100%;margin:0;object-fit:cover;object-position:center top;display:block}.tc-rv .tc-j{color:#d7141a}.tc-vi{background:#fff;overflow:hidden}.tc-vi::before{content:"";position:absolute;inset:-30px;background:var(--u) center/cover;filter:blur(22px) saturate(1.2);opacity:.55}.tc-vi img{object-fit:contain!important;object-position:center!important;z-index:1}</style><script>/* Cartes du matin : popup au lieu d'un saut vers le bas (Karl, 10/12/2026) */document.addEventListener("click",function(e){var t=e.target.closest(".tc-mat");if(!t||e.defaultPrevented)return;var k=t.dataset.k;if(k==="cdj"){var s=new URLSearchParams(((t.getAttribute("href")||"").split("#")[0].split("?")[1])||"").get("c");var c=[].slice.call(document.querySelectorAll(".an-c")).filter(function(x){return x.dataset.s===s})[0],v=c&&c.querySelector(".an-cv");if(v){e.preventDefault();v.click()}return}var B={plein:["⛽ Voir tous les prix et les stations ›","#plein"],sorties:["🎉 Voir toutes les sorties de l'agenda ›","#agenda"],marchejour:["🧺 Voir tous les marchés ›","#marches"]}[k];var m=document.getElementById("rvm"),i=document.getElementById("rvm-i"),a=m&&m.querySelector(".rvm-a");if(!B||!m||!i)return;e.preventDefault();i.src=t.querySelector("img").src;if(a){a.textContent=B[0];a.setAttribute("href",B[1])}m.hidden=false});</script>`);
  // Météo du jour (Karl, 09/12/2026) : vraie prévision Open-Meteo, lien vers le radar en temps réel de Pleinchamp
  try { const mj = await meteoJour(env); if (mj) fil.push(meteoCarte(mj, BASE + "/meteo-du-jour-a-vendome")); } catch (e) {}
  // Le rendez-vous du matin (Karl, 10/12/2026) : le plein, les sorties, le marché, le commerçant du jour, avec les mêmes visuels que sur Facebook
  for (const c of ["plein", "sorties", "marchejour", "cdj"]) { const x = matinL[c]; if (x) fil.push(`<a class="tc tc-a tc-rv tc-mat" data-k="${c}" href="${esc(x.lien)}"><img src="/vendome/matin/${c}.png?j=${jourM}" alt="${esc(x.alt)}" loading="lazy" draggable="false"></a>`); }
  try { const dc = await env.DB.prepare("SELECT * FROM articles WHERE ville='vendome' AND statut='publie' AND origine='robot:decouverte' AND publie_le > datetime('now','-30 hours') ORDER BY publie_le DESC LIMIT 1").first(); if (dc) fil.push(`<a class="tc tc-a tc-dc" href="${BASE}/${esc(dc.slug)}">${dc.photo ? `<img src="${esc(photoPour(dc, {}).src)}" alt="" loading="lazy">` : ""}<span class="tc-j">🧭 La découverte du jour</span><b>${esc(dc.titre)}</b><i>On y va ? ›</i></a><style>.tc-dc img{width:calc(100% + 32px);margin:-16px -16px 8px!important;border-radius:0!important;aspect-ratio:16/9;object-fit:cover;border-radius:12px;margin-bottom:8px;display:block}.tc-dc .tc-j{color:#d7141a}</style>`); } catch (e) {}
  for (const g of jours) for (const a of g.l) {
    if (a.origine === "robot:meteo") continue;
    if (a.origine === "robot:visuel" && a.photo) { const vu = esc(String(a.photo).replace(".webp", "-640.webp")) + "?v=1"; fil.push(`<a class="tc tc-a tc-rv tc-vi" href="${BASE}/${esc(a.slug)}" style="--u:url('${vu}')"><img src="${vu}" alt="${esc(a.titre)}" loading="lazy" draggable="false"></a>`); nb++; continue; }
    fil.push(`<a class="tc tc-a" href="${BASE}/${esc(a.slug)}">${phH(a, "tc-ph")}<span class="tc-j">${esc(nomJour(g.k))}</span><b>${esc(a.titre)}</b><p>${esc(coupe(a.chapo || a.texte, 230))}</p><i>Lire la suite ›</i></a>`);
    nb++; if (nb % 2 === 0 && ib < sts.length && sts[ib][0] === "FB") { const x = sts[ib]; const d0 = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" })); fil.push(`<a class="tc tc-b tc-fb" href="${esc(x[4])}" target="_blank" rel="noopener"><svg class="fbl" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#1877F2"/><path fill="#fff" d="M26.6 38V26.2h4l.6-4.6h-4.6v-2.9c0-1.3.4-2.2 2.3-2.2h2.4v-4.1c-.4-.1-1.9-.2-3.5-.2-3.5 0-5.9 2.1-5.9 6v3.4h-4v4.6h4V38h4.7z"/></svg><span class="tc-k">Facebook</span><b>Suivez Kokoricool Vendôme sur Facebook</b><p>Chaque matin : la date, la fête du jour, la météo et le soleil. La bonne humeur dans votre fil !</p><i class="tc-c">Suivre la page ›</i></a>`); ib++; }
    else if (nb % 2 === 0 && ib < sts.length) { const x = sts[ib]; fil.push(`<${x[4] ? `a href="${x[4]}"` : "div"} class="tc tc-b" style="background:${ST_C[ib % ST_C.length]}">${x[0] === "🚶" ? `<img class="tc-mk" src="/visuel/photo/mk-banniere3-900.webp?v=1" alt="On va marcher ?" loading="lazy" draggable="false">` : x[0] === "📣" ? `<img class="tc-mk tc-mk2" src="/visuel/photo/asso-actu.webp?v=1" alt="Votre asso sur Kokoricool Vendôme" loading="lazy" draggable="false">` : `<span class="tc-e2">${x[0]}</span>`}<span class="tc-k">${esc(x[1])}</span><b>${esc(x[2])}</b>${x[3] ? `<p>${esc(x[3])}</p>` : ""}${x[5] && x[5].length ? `<ul class="tc-l">${x[5].map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}${x[6] && x[4] ? `<i class="tc-c">${esc(x[6])} ›</i>` : ""}</${x[4] ? "a" : "div"}>`); ib++; }
  }
  const storiesH = (fil.length ? `<div class="tf-w"><p class="tf-h"><small>${nb} infos sur 7 jours</small></p><div class="tf" id="tf">${fil.join("")}</div><div class="tf-n"><button type="button" data-d="-1" aria-label="Précédent">‹</button><span id="tf-c"></span><button type="button" data-d="1" aria-label="Suivant">›</button></div></div>
<style>.tc-fb{background:#eef4ff!important}.fbl{width:84px;height:84px;display:block;margin:4px auto 10px}.fbj{position:relative;display:block;width:150px;height:118px;margin:0 auto 8px}.fbj1,.fbj2{position:absolute;inset:0;background:#f7f0e1;border:1px solid #d9cfb8;box-shadow:0 4px 10px rgba(60,40,10,.18)}.fbj2{transform:rotate(-5deg) translate(-6px,-4px)}.fbj1{padding:8px 8px 6px;display:flex;flex-direction:column;align-items:center;text-align:center}.fbj1 b{font:900 12.5px/1.05 'Playfair Display',serif!important;color:#0b1a3f!important;margin:0!important}.fbj1 b:after{display:none!important}.fbj1 i{font:800 7.5px Figtree,sans-serif;color:#c8141a;text-transform:uppercase;letter-spacing:.04em;margin:4px 0 2px;border-top:1px solid #c8141a;padding-top:3px}.fbd{display:flex;align-items:center;gap:5px;color:#0b1a3f}.fbd em{font:900 44px/1 'Playfair Display',serif;color:#c8141a;font-style:normal;font-variant-numeric:lining-nums}.fbd span{font:900 12px/1.1 'Playfair Display',serif;text-transform:uppercase;text-align:left}</style><style>.tc-l{list-style:none;margin:8px 0 0;padding:0;text-align:left;width:100%}.tc-l li{font:600 13px/1.3 Figtree,sans-serif;color:#0b1a3f;padding:5px 0 5px 14px;border-top:1px solid rgba(11,26,63,.1);position:relative;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.tc-l li:before{content:"";position:absolute;left:2px;top:11px;width:6px;height:6px;border-radius:50%;background:#d7141a}.tc-c{display:block;margin-top:auto;padding-top:10px;color:#d7141a;font:800 13px Figtree,sans-serif;font-style:normal}
.tc-mk2{width:calc(100% + 32px)!important;margin:-16px -16px 8px!important;border-radius:0!important;aspect-ratio:16/9;object-fit:cover}.tc-mk{width:calc(100% + 32px);margin:-16px -16px 8px;border-radius:0;display:block;pointer-events:none}.tf-h{margin:0 0 10px;font:900 20px Figtree,sans-serif;color:#0b1a3f}.tf-h small{font:600 13px Figtree,sans-serif;color:#64748b;margin-left:6px}
.tf{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:4px 2px 12px;scrollbar-width:none}.tf::-webkit-scrollbar{display:none}
.tc{flex:0 0 calc((100% - 42px)/4);min-height:0;scroll-snap-align:start;box-sizing:border-box;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:7px;text-decoration:none;color:#0b1a3f;background:#fff;border:1.5px solid #e6e9f0;box-shadow:0 4px 14px rgba(11,26,63,.06);transition:transform .2s;overflow:hidden;user-select:none;-webkit-user-select:none}
a.tc:hover{transform:translateY(-4px)}.tc-j{font:900 11.5px Figtree,sans-serif;color:#d7141a;text-transform:uppercase;letter-spacing:.4px}.tc-e{font-size:22px}.tc b{font:800 18px/1.22 'Roboto Condensed',sans-serif}.tc p{margin:0;color:#475569;font-size:14px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}.tc i{margin-top:auto;font-style:normal;font-weight:800;color:#d7141a;font-size:14px}
.tc-b{border:0;justify-content:center}.tc-b:has(.tc-l){justify-content:flex-start}.tc-a b:after{content:"";display:block;width:34px;height:3px;background:#d7141a;border-radius:2px;margin-top:9px}.tc-a p{color:#64748b;font-weight:400}.tc-e2{font-size:46px;line-height:1}.tc-k{font:900 13px Figtree,sans-serif;color:#d7141a;text-transform:uppercase;letter-spacing:.4px}.tc-b b{font-size:22px}
.tf-n{display:flex;align-items:center;justify-content:flex-end;gap:10px;margin-top:2px}.tf-n button{width:40px;height:40px;border-radius:50%;border:1.5px solid #d6dbe6;background:#fff;font-size:22px;line-height:1;cursor:pointer;color:#0b1a3f}.tf-n span{font:700 13px Figtree,sans-serif;color:#64748b;min-width:56px;text-align:center}
@media(max-width:1000px) and (min-width:821px){.tc{flex-basis:calc((100% - 28px)/3)}}
.tc b{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;flex:0 0 auto}.tc:has(img) p{-webkit-line-clamp:2!important}.tc-b b{display:block;-webkit-line-clamp:unset}.tc-l li:nth-child(n+4){display:none}@media(min-width:821px){.tc-l li:nth-child(n+3){display:none}.tc-b:has(img) p{display:none}.tc-ph,.tc-mk2,.tc-dc img{aspect-ratio:2/1!important}}.tc-e2{font-size:34px!important}.fbj{width:112px!important;height:86px!important}.tc-b b{font-size:20px!important}
@media(max-width:820px){.tf{gap:12px;padding:4px 16px 12px;margin:0 -16px;scroll-padding:0 16px}.tc{flex:0 0 84%;scroll-snap-align:center}.tc b{font-size:20px;font-weight:900;color:#0b1a3f}.tc p{-webkit-line-clamp:3;font-size:14.5px}.tc-l li{-webkit-line-clamp:1}.tc-b b{font-size:22px}.tc-e2{font-size:46px}.tf-n{justify-content:center}.tf-n button{width:44px;height:44px}#tf-c{display:inline!important}}
@media(prefers-reduced-motion:reduce){.tc{transition:none}}</style>
<script>(function(){var f=document.getElementById("tf");if(!f)return;var c=[].slice.call(f.children),n=c.length,o=c.map(function(_,i){return i}),cpt=document.getElementById("tf-c"),mob=matchMedia("(max-width:820px)");
function pose(){if(true){c.forEach(function(e){e.style.transform="";e.style.zIndex="";e.style.opacity=""});return}o.forEach(function(k,i){var e=c[k];e.style.zIndex=n-i;e.style.opacity=i>2?0:1;e.style.pointerEvents=i?"none":"";e.style.transform="translateY("+(i*12)+"px) scale("+(1-i*.05)+")"});cpt.textContent=(o[0]+1)+" / "+n}
function suiv(d){if(false){if(d>0){var t=c[o[0]];t.style.transform="translateX(130%) rotate(16deg)";t.style.opacity=0;setTimeout(function(){o.push(o.shift());pose()},260)}else{o.unshift(o.pop());pose()}}else{f.scrollBy({left:d*f.clientWidth*.9})}}
document.querySelectorAll(".tf-n button").forEach(function(b){b.onclick=function(){suiv(+b.dataset.d)}});
var x0=0,dx=0,tir=false,bouge=false;f.addEventListener("pointerdown",function(e){return;var t=c[o[0]];if(!t.contains(e.target))return;x0=e.clientX;dx=0;tir=true;bouge=false;t.style.transition="none"});
f.addEventListener("pointermove",function(e){if(!tir)return;dx=e.clientX-x0;if(Math.abs(dx)>6)bouge=true;c[o[0]].style.transform="translateX("+dx+"px) rotate("+(dx/18)+"deg)"});
function fin(){if(!tir)return;tir=false;var t=c[o[0]];t.style.transition="";if(dx<-80){t.style.transform="translateX(-130%) rotate(-16deg)";t.style.opacity=0;setTimeout(function(){o.push(o.shift());pose()},260)}else if(dx>80&&n>1){var pv=c[o[n-1]];pv.style.transition="none";pv.style.transform="translateX(-130%) rotate(-16deg)";pv.style.opacity=0;pv.style.zIndex=n+1;o.unshift(o.pop());requestAnimationFrame(function(){requestAnimationFrame(function(){pv.style.transition="";pose()})})}else pose()}
f.addEventListener("pointerup",fin);f.addEventListener("pointercancel",fin);f.addEventListener("click",function(e){if(bouge){e.preventDefault();bouge=false}},true);
function cmpt(){var w=c[0].offsetWidth+14,i=Math.round(f.scrollLeft/w)+1;cpt.textContent=Math.min(i,n)+" / "+n}f.addEventListener("scroll",cmpt,{passive:true});
(mob.addEventListener?mob.addEventListener("change",pose):0);pose();cmpt()})();</script>` : "");
  const copains = await copainsH(env, BASE);
  // « Les maires ont la parole » retiré tant qu'on n'a pas le trafic (Karl, 04/12/2026) : mairesH reste prêt.
  return tete("Kokoricool Vendôme · Le guide positif de votre ville", "Le guide positif de Vendôme et alentours : commerçants, artisans, assos, sorties, météo et infos pratiques. 100 % gratuit, offert par Kokoricool, la boîte de kom.") + `
<header class="gh"><details class="gh-m"><summary aria-label="Menu"><b></b></summary><div><a href="${BASE}/jeu">Jeu du jour</a>${CATS.map(([, l, h]) => `<a href="${h}">${l}</a>`).join("")}<a href="/">Kokoricool, la boîte de kom</a></div></details>
<a class="gh-t" href="https://kokoricool.fr/?guide=1" aria-label="Kokoricool Vendôme">${LOGO}<span class="gh-v">Vendôme</span></a>
<div class="gh-s"><i></i><em>Le guide positif de votre ville</em><i></i></div><a class="gh-of" href="https://kokoricool.fr/?kom=1">Offert par la boîte de kom atypique ${LOGO}</a><style>.gh-of{display:flex;align-items:center;justify-content:center;gap:7px;margin:8px auto 0;width:max-content;max-width:100%;font:600 14px Figtree,sans-serif;color:#4a556e;text-decoration:none;border-bottom:1.5px solid transparent}.gh-of:hover{border-bottom-color:#d7141a}.gh-of .lk{font-size:19px;padding-top:4px}@media(max-width:820px){.gh-of{font-size:12.5px;flex-wrap:wrap}.gh-of .lk{font-size:16px}}</style>
<p class="gh-man">Ici, on met en avant ceux qui font vivre Vendôme : nos commerçants, nos artisans et nos assos. Leurs nouveautés, et en prime tout le pratique du quotidien, <b>à portée de clic.</b></p><style>.gh-man{max-width:680px;margin:12px auto 16px;text-align:center;font:500 17px/1.55 Figtree,sans-serif;color:#4a556e}.gh-man b{color:#d7141a;font-weight:700}.gh-b{margin:8px 0 2px!important;font-size:clamp(20px,2.6vw,28px)!important}
/* Haut condensé (Karl, 05/12/2026) : « offert par », la ville et la recherche en petit sur les côtés */
.gh-c{position:absolute;left:0;top:6px;text-align:left;display:flex;flex-direction:column;gap:3px;font:600 12px Figtree,sans-serif;color:#64748b;z-index:44}.gh-c a{display:inline-flex;align-items:center;gap:5px;color:#64748b}.gh-c .lk{font-size:15px;padding-top:3px}
.gh-r{position:absolute;right:46px;top:4px;z-index:46}.gh-r summary{list-style:none;cursor:pointer;width:38px;height:38px;border-radius:50%;border:1.5px solid #cfd5e2;display:grid;place-items:center;font-size:17px}.gh-r summary::-webkit-details-marker{display:none}.gh-r[open] summary{border-color:#0b1a3f}.gh-r .rq{position:absolute;right:0;top:44px;width:min(420px,86vw);margin:0;box-shadow:0 12px 30px rgba(11,26,63,.18)}
@media(max-width:820px){.gh-c{display:none}.gh-r{right:auto;left:0}.gh-r summary{width:32px;height:32px;font-size:14px}.gh-man{font-size:15px;margin:6px 4px 12px}}</style><div class="gh-c"><span>📍 Vendôme et alentours</span></div><details class="gh-r"><summary aria-label="Rechercher">🔍</summary>${RECH}</details>
<style>.trio{display:grid;gap:8px;max-width:800px;margin:10px auto 16px}.trio .tr{display:block;position:relative;aspect-ratio:1519/208;border-radius:12px;overflow:hidden;box-shadow:0 3px 12px rgba(11,26,63,.13);margin:0!important;animation:trf 4.5s ease-in-out infinite}.trio .tr:nth-child(2){animation-delay:-1.5s}.trio .tr:nth-child(3){animation-delay:-3s}.trio .tr::after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:30%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-18deg);animation:trs 4.5s ease-in-out infinite;pointer-events:none}.trio .tr:nth-child(2)::after{animation-delay:1.5s}.trio .tr:nth-child(3)::after{animation-delay:3s}.trio .tr:hover{animation:trw .55s ease-in-out infinite;box-shadow:0 8px 22px rgba(11,26,63,.22)}@keyframes trf{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-3px) scale(1.012)}}@keyframes trs{0%,62%{left:-40%}88%,100%{left:130%}}@keyframes trw{0%,100%{transform:rotate(0) scale(1.03)}20%{transform:rotate(-1.2deg) scale(1.03)}40%{transform:rotate(1.2deg) scale(1.03)}60%{transform:rotate(-.7deg) scale(1.03)}80%{transform:rotate(.7deg) scale(1.03)}}@media(prefers-reduced-motion:reduce){.trio .tr,.trio .tr::after{animation:none!important}}.trio .tr img{display:block;width:100%;height:100%;object-fit:cover}@media(max-width:620px){.trio{gap:6px}.trio .tr{border-radius:8px}}</style><style>.asb{display:block;margin:12px 0 14px;border-radius:14px;overflow:hidden;box-shadow:0 6px 18px rgba(11,26,63,.12)}.asb img{display:block;width:100%;height:auto}.asb-h{margin:0 0 14px}</style><style>.duo{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start;margin:10px 0 14px}.duo .pkb,.duo .mkb{margin:0}.duo .mkb-n{font-size:12.5px;padding:6px 10px}@media(max-width:560px){.duo{grid-template-columns:1fr;gap:8px}.duo img{border-radius:9px}}</style></header>

<div class="haut">
<div class="haut-a">

<style>.elu{display:flex;align-items:center;gap:16px;margin:14px 0 6px;padding:12px 18px 12px 18px;border-radius:16px;background:#fff;border:2px solid #000091;text-decoration:none;color:#0b1a3f;animation:eluB 2.2s ease-in-out infinite;overflow:hidden;position:relative}
.elu:before{content:"";position:absolute;left:0;top:0;bottom:0;width:8px;background:linear-gradient(#000091 33%,#fff 33% 66%,#e1000f 66%)}
@keyframes eluB{0%,100%{box-shadow:0 0 0 0 rgba(0,0,145,0)}50%{box-shadow:0 0 0 6px rgba(0,0,145,.16)}}
.elu-g{flex:0 0 auto;width:86px;height:66px}.elu-dr{transform-origin:51px 6px;animation:eluD 1.6s ease-in-out infinite}@keyframes eluD{50%{transform:skewY(6deg)}}
.elu-t{flex:1;display:flex;flex-direction:column;min-width:0}.elu-p{color:#e1000f;font:800 12px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.6px;animation:eluC 1.1s steps(2) infinite}@keyframes eluC{50%{opacity:.25}}
.elu-t b{font:900 22px/1.1 'Playfair Display',serif;color:#000091}.elu-t small{color:#555;font-size:13.5px;margin-top:2px}.elu-b{flex:0 0 auto;background:#000091;color:#fff;border-radius:99px;padding:10px 16px;font:800 14px Figtree,sans-serif}
@media(max-width:700px){.elu{gap:12px;padding:10px 12px 10px 16px}.elu-g{width:60px;height:46px}.elu-t b{font-size:18px}.elu-t small{display:none}.elu-b{padding:8px 11px;font-size:12.5px}}
@media(prefers-reduced-motion:reduce){.elu,.elu-p,.elu-dr{animation:none}}</style>
${promoH}<style>.prm{display:flex;align-items:center;gap:12px;background:#0b1a3f;color:#fff;border-radius:14px;padding:10px 14px;margin:14px 0 6px;overflow:hidden;text-decoration:none}.prm-b{flex:0 0 auto;background:#d7141a;border-radius:99px;padding:6px 12px;font:800 13px Figtree,sans-serif;animation:prmB 1.2s steps(1) infinite}@keyframes prmB{50%{background:#ffcf33;color:#0b1a3f}}.prm-v{flex:1;overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent)}.prm-t{display:flex;gap:36px;width:max-content;animation:prmT 28s linear infinite}.prm-v:hover .prm-t{animation-play-state:paused}@keyframes prmT{to{transform:translateX(-50%)}}.prm-t a{color:#fff;text-decoration:none;font:600 15px Figtree,sans-serif;white-space:nowrap}.prm-t a b{color:#ffcf33;margin-right:6px}.prm-v0{flex:1;font:600 15px Figtree,sans-serif}.prm-o{flex:0 0 auto;font:600 12px Figtree,sans-serif;opacity:.75}@media(max-width:640px){.prm-o{display:none}.prm-v0{font-size:13.5px}}@media(prefers-reduced-motion:reduce){.prm-b,.prm-t{animation:none}}</style>
<nav class="cats">${CATS.map(([k, l, h]) => `<a class="ct" href="${h}"><img src="/visuel/photo/gz2-${k}.webp?v=${k === "actus" ? 3 : 2}" alt="" loading="lazy">${l}</a>`).join("")}</nav>

</div><section class="sec" id="une"><h2>À la une</h2>
${storiesH}${une ? `<p class="prop"><a href="${BASE}/proposer?type=actu">➕ Proposer une info (illimité et totalement gratuit)</a></p>` : ""}
</section></div>
${await elusH(env, BASE, "https://wa.me/33610174626?text=" + encodeURIComponent("Bonjour, je suis à la mairie d'une commune du Vendômois et je voudrais notre lien pour publier sur Kokoricool Vendôme."))}
<style>/* Téléphone (Karl, 04/12/2026) : les actus d'abord, un seul menu (la barre du bas) */@media(max-width:700px){.haut{display:flex;flex-direction:column}.haut>#une{order:-1}.haut-a .cats{display:none}}</style>
<nav class="tab"><a class="on" href="#une">${ic.une}À la une</a><a href="#commercants">${ic.com}Commerces</a><a href="#agenda">${ic.sorties}Agenda</a><a href="#pratique">${ic.pra}Pratique</a></nav>

<section class="sec" id="commercants"><span id="pros"></span>${banniere("commerces2", "Commerçants & artisans", "Commerces, artisans et pros locaux", "")}${offresH(comR)}
${coms.length ? `<div class="sl sl-vt">${coms.map((c) => `<a class="vt cm" href="${BASE}/p/${c.jeton}">${c.photo ? `<img src="/visuel/${esc(c.photo)}" alt="" loading="lazy">` : ""}<small>${esc(c.categorie || "Commerçant")}</small><b>${esc(c.titre)}</b><span>${esc(c.lieu)}</span></a>`).join("")}</div>` : ""}
${annBloc("tout", comR)}${ANN_JS}<script>document.addEventListener("click",function(e){var a=e.target.closest(".prm-t a");if(!a)return;var q=document.getElementById("cmq");if(q){q.value=a.dataset.n;q.dispatchEvent(new Event("input"))}});</script>
<p class="prop"><a href="${BASE}/proposer?type=commerce">➕ Ajouter ou revendiquer mon commerce (gratuit)</a></p></section>
<style>${ANN_BLOC_CSS}</style><script>${ANN_BLOC_JS}</script>

<section class="sec" id="agenda">${banniere("agenda", "L'agenda", "Les sorties et rendez-vous à ne pas manquer !", "")}${lignes ? `${lignes}<p class="src">D'après l'office de tourisme, les Territoires vendômois, brocabrac.fr et vide-greniers.org. Une affiche à nous envoyer ? <a href="https://wa.me/33610174626?text=${encodeURIComponent("Bonjour, voici une sortie pour Kokoricool Vendôme :")}" style="text-decoration:underline">Par WhatsApp</a></p>` : `<p class="vide">L'agenda se remplit, revenez vite !</p>`}<p class="prop"><a href="${BASE}/proposer?type=agenda">➕ Ajouter un événement à l'agenda (gratuit)</a></p><style>.ag2-ps{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:14px 2px 10px;scroll-snap-type:x proximity}.ag2-ps::-webkit-scrollbar{display:none}
.ag2-p{flex:0 0 auto;scroll-snap-align:start;border:1.5px solid #dde1ea;background:#fff;border-radius:14px;padding:9px 14px;cursor:pointer;text-align:left;font-family:Figtree,sans-serif;color:#0b1a3f;transition:transform .2s,background .2s}.ag2-p:hover{transform:translateY(-2px)}
.ag2-p span{display:block;font:800 15px Figtree,sans-serif;white-space:nowrap}.ag2-p em{display:block;font-style:normal;font-size:12px;color:#d7141a;font-weight:700}.ag2-p.vide em{color:#999}
.ag2-p.on{background:#0b1a3f;border-color:#0b1a3f;color:#fff}.ag2-p.on em{color:#ffb3b5}
.ag2-l h3{font:900 22px 'Playfair Display',serif;margin:10px 0 6px;color:#0b1a3f}.ag2-s{margin:18px 0 4px;font:800 13px Figtree,sans-serif;color:#64748b;text-transform:uppercase;letter-spacing:.04em}.ag2-d{margin-top:16px}.ag2-d summary{cursor:pointer;font:800 15px Figtree,sans-serif;color:#0b1a3f;padding:10px 14px;border:1.5px solid #dde1ea;border-radius:99px;display:inline-block}.ag2-d[open] summary{margin-bottom:6px}.ag2-l h4{font:800 14px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#666;margin:22px 0 4px}
.ag2-e{display:grid;grid-template-columns:120px 1fr;grid-template-rows:auto auto;column-gap:14px;align-items:center;padding:12px 6px;border-bottom:1px solid #e6e8ee;text-decoration:none;color:#0b1a3f;border-radius:10px;transition:background .2s}
.ag2-c{grid-row:span 2;font:700 13px Figtree,sans-serif;color:#666}.ag2-e b{font:800 18px/1.2 'Roboto Condensed',sans-serif}.ag2-e small{grid-column:2;color:#666;font-size:13px}.ag2-e i{grid-row:1/span 2;grid-column:3;font-style:normal;font-weight:800;color:#d7141a}
@media(max-width:700px){.ag2-e{grid-template-columns:1fr}.ag2-c{grid-row:auto;grid-column:1}.ag2-e b,.ag2-e small{grid-column:1}.ag2-e i{grid-column:2;grid-row:1/span 3}}</style>
<script>document.addEventListener("click",function(e){var b=e.target.closest(".ag2-p");if(!b)return;var r=b.closest(".ag2");r.querySelectorAll(".ag2-p").forEach(function(x){x.classList.toggle("on",x===b)});r.querySelectorAll(".ag2-l").forEach(function(l){l.hidden=l.dataset.j!==b.dataset.j})});</script></section>

${coinHtml(coinD, await cineData(env))}<style>${COIN_CSS}</style>
${marcheHtml(mkS, coinD.marche)}<style>${MARCHE_CSS}</style>
${await histoireH(env)}
<section class="sec" id="pratique">${banniere("pratique", "Vendôme pratique", "Les infos utiles au quotidien", "")}${pkBan}${pratH}</section>
<section class="sec" id="assos">${banniere("assos", "Les associations", "Elles dynamisent la ville. Bravo !", "")}<style>.asb{display:block;margin:12px 0 14px;border-radius:14px;overflow:hidden;box-shadow:0 6px 18px rgba(11,26,63,.12)}.asb img{display:block;width:100%;height:auto}</style>${assosMenus(assosV)}<p class="prop"><a href="${BASE}/proposer?type=asso">➕ Ajouter ou revendiquer votre asso (gratuit)</a></p><p class="src">D'après le Journal officiel des associations. Chaque nouvelle association a son article dans l'actu.</p>
</section>

`+`<style>${PRAT_CSS}</style><style>.sl{display:flex!important;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:4px 2px 12px;margin:0;list-style:none;scroll-behavior:smooth}.sl::-webkit-scrollbar{display:none}
.sl>*{flex:0 0 calc((100% - 48px)/4);scroll-snap-align:start;border:1.5px solid #dde1ea!important;border-radius:16px;padding:14px 16px!important;background:#fff;box-sizing:border-box}
.sl>.ar{flex-basis:calc((100% - 32px)/3)}.sl-ag>*{flex-basis:calc((100% - 32px)/3)}.sl-ag .ag-j{margin-top:0}.sl-ag .ev:last-child,.sl>.ar{border-bottom:1.5px solid #dde1ea}
.sl-vt>.vt{border:2px dashed #c9c9c2!important}.sl-vt>.vt.cm{border:1.5px solid #dde1ea!important;text-align:left;justify-content:flex-start}.vt.cm img{width:100%;height:110px;object-fit:cover;border-radius:10px}.vt.cm b{text-transform:none}.prop{margin:12px 0 0}.prop a{display:inline-block;border:1.5px solid var(--noir);border-radius:99px;padding:9px 16px;font:700 14.5px Figtree}.prop a:hover{background:var(--noir);color:#fff}.mien{display:block;margin-top:6px;font:700 13px Figtree;color:var(--rouge)}.sl-h{font-size:15px;margin-top:18px!important}
.slw{position:relative}@media(min-width:821px){.sec:has(>.slw:nth-child(2)) h2{padding-right:100px}}.slb{position:absolute;top:-46px;width:38px;height:38px;border-radius:50%;border:1.5px solid #0b1a3f;background:#fff;color:#0b1a3f;font:800 20px Figtree;cursor:pointer;display:flex;align-items:center;justify-content:center}.slb:hover{background:#0b1a3f;color:#fff}.slb.p{right:46px}.slb.n{right:0}
.sl.sl-un>.uc.bm{display:flex;flex-direction:column;justify-content:center;gap:10px;padding:26px 28px!important;border-radius:16px;border:0}.bm-e{font-size:46px;line-height:1}.bm .uc-k{color:#0b1a3f}.bm-x{font:700 clamp(18px,1.7vw,22px)/1.35 "Roboto Condensed",sans-serif;color:#0b1a3f;margin:0}.bm-s{font-size:12.5px;color:#5a6478}a.bh{text-decoration:none;color:inherit}.bh .uc-k{font-size:15px}.sl.sl-un>.uc{flex-basis:calc((100% - 16px)/2);margin:0;padding:10px!important;grid-template-columns:40% 1fr;gap:16px}.sl-un .uc h3{font-size:clamp(19px,1.8vw,23px)}
@media(max-width:820px){.sl>*,.sl>.ar,.sl-ag>*{flex-basis:78%}.sl.sl-un>.uc{flex-basis:86%;grid-template-columns:1fr;gap:8px}.sl-un .uc-i{aspect-ratio:2.2/1}.sl-vt>*,.sl-pr>*{flex-basis:44%}.slb{display:none}.sl{margin-right:-14px;padding-right:14px}}
/* Une plus compacte (Karl, 04/12/2026 : « trop de scroll ») : 3 actus visibles sur ordinateur, cartes basses ; messages boost bien lisibles */
.sl.sl-un>.uc{flex-basis:calc((100% - 32px)/3);grid-template-columns:1fr;gap:8px;align-content:start;padding:8px!important}
.sl-un .uc-i{aspect-ratio:2.4/1}.sl-un .uc h3{font-size:clamp(17px,1.4vw,19px);line-height:1.2;margin:0 0 4px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.sl-un .uc p{font-size:14px;-webkit-line-clamp:2;margin:0 0 8px}.sl-un .uc>div{padding:0 4px 2px}.sl-un .ub{font-size:13.5px;padding:6px 12px}
.sl.sl-un>.uc.bm{padding:18px 20px!important;gap:8px;justify-content:center}.bm-e{font-size:34px}
.bm .uc-k{font:900 17px/1.2 Figtree,sans-serif!important;color:#d7141a!important;text-transform:uppercase;letter-spacing:.02em}
.bm-x{font:800 20px/1.3 "Roboto Condensed",sans-serif!important;color:#0b1a3f!important}.bh .uc-k{font-size:17px!important}
@media(max-width:820px){.sl.sl-un>.uc{flex-basis:80%}.sl-un .uc-i{aspect-ratio:2.8/1}.sl-un .uc h3{font-size:17px}.sl-un .uc:not(.bm) p{display:none}.bm-x{font-size:19px!important}}
</style>
<script>document.querySelectorAll(".sec .sl").forEach(function(l){if(l.children.length<2)return;var w=document.createElement("div");w.className="slw";l.parentNode.insertBefore(w,l);w.appendChild(l);[["p","‹",-1],["n","›",1]].forEach(function(b){var x=document.createElement("button");x.type="button";x.className="slb "+b[0];x.textContent=b[1];x.setAttribute("aria-label",b[2]<0?"Précédent":"Suivant");x.onclick=function(){l.scrollBy({left:b[2]*l.clientWidth*.9})};w.appendChild(x)})});</script>
<style>
#lecture{position:fixed;top:0;left:0;height:3px;width:0;background:linear-gradient(90deg,#d7141a,#ff6b6b);z-index:999;transition:width .1s linear}
.anim .rv{opacity:0;transform:translateY(26px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.8,.2,1)}
.anim .rv.vu{opacity:1;transform:none}
.sl>*{transition:transform .25s ease,box-shadow .25s ease,border-color .25s}
.sl>*:hover{transform:translateY(-5px);box-shadow:0 14px 30px rgba(11,26,63,.12);border-color:#c5cbd8!important}
.ct img{transition:transform .35s cubic-bezier(.3,1.6,.5,1)}.ct:hover img{transform:translateY(-6px) rotate(-6deg) scale(1.08)}
.ban-i{animation:flotte 5s ease-in-out infinite}
@keyframes flotte{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.jb-i img{animation:roue 26s linear infinite}@keyframes roue{to{transform:rotate(360deg)}}
.jb-go{position:relative;overflow:hidden}.jb-go::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);animation:brille 3.2s ease-in-out infinite}
@keyframes brille{0%,60%{left:-60%}100%{left:130%}}
.pb-c{transition:transform .3s cubic-bezier(.3,1.6,.5,1)}.pb-c:hover{transform:translateY(-4px) rotate(-1deg)}
.pb-e{display:inline-block;animation:bulle 3s ease-in-out infinite}.pb-c:nth-child(2n) .pb-e{animation-delay:-1.5s}
@keyframes bulle{0%,100%{transform:scale(1)}50%{transform:scale(1.15) rotate(-6deg)}}
#haut{position:fixed;right:16px;bottom:84px;width:44px;height:44px;border-radius:50%;border:0;background:#0b1a3f;color:#fff;font:800 20px Figtree,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.2);opacity:0;pointer-events:none;transform:translateY(10px);transition:.3s;z-index:60}
#haut.on{opacity:1;pointer-events:auto;transform:none}#haut:hover{background:#d7141a}
@media(min-width:821px){#haut{bottom:24px}}
@media(prefers-reduced-motion:reduce){.anim .rv{opacity:1;transform:none;transition:none}.ban-i,.jb-i img,.jb-go::after,.pb-e{animation:none}}
</style>
<div id="lecture"></div><button id="haut" type="button" aria-label="Revenir en haut">↑</button>
<script>(function(){var d=document.documentElement;if(!("IntersectionObserver" in window))return;d.classList.add("anim");
var els=document.querySelectorAll(".sec>.ban,.sec>h2,.slw,.pb,.jb,.cats .ct,.um,.uc,.fed2,.coin");
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target,p=t.parentNode,i=Array.prototype.indexOf.call(p.children,t);t.style.transitionDelay=Math.min(i,6)*70+"ms";t.classList.add("vu");if(t.className.indexOf("slw")>=0)t.querySelectorAll(".sl>.rv").forEach(function(c,k){c.style.transitionDelay=Math.min(k,5)*80+"ms";c.classList.add("vu")});io.unobserve(t)}})},{rootMargin:"0px 0px -8% 0px"});
els.forEach(function(e){if(e.getBoundingClientRect().top<innerHeight*.9)return;e.classList.add("rv");if(e.className.indexOf("slw")>=0)e.querySelectorAll(".sl>*").forEach(function(c){c.classList.add("rv")});io.observe(e)});
var b=document.getElementById("lecture"),h=document.getElementById("haut");
addEventListener("scroll",function(){var m=d.scrollHeight-innerHeight;b.style.width=(m>0?scrollY/m*100:0)+"%";h.classList.toggle("on",scrollY>900)},{passive:true});
h.onclick=function(){scrollTo({top:0,behavior:"smooth"})};})();</script>
<style>/* Animations au défilement + brillance (Karl, 07/12/2026) */
.fed2,.pkb{position:relative;overflow:hidden;border-radius:14px;display:block}
.fed2::after,.pkb::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);transform:skewX(-20deg);animation:brille 4.5s ease-in-out infinite;pointer-events:none}
.pkb::after{animation-delay:1.2s}
.fed2,.pkb img{animation:halo 4.5s ease-in-out infinite}.pkb img{animation-delay:1.2s}
@keyframes brille{0%,55%{left:-60%}85%,100%{left:130%}}
@keyframes halo{0%,55%,100%{box-shadow:0 3px 14px rgba(0,0,0,.12)}70%{box-shadow:0 0 0 3px rgba(215,20,26,.35),0 8px 26px rgba(215,20,26,.28)}}
.anim .sec>.ban.rv{transform:perspective(1000px) rotateY(-90deg);transition:none}
.anim .sec>.ban.rv.vu{opacity:1;transform:none;animation:tourne 1.2s cubic-bezier(.25,.9,.3,1) both}
@keyframes tourne{0%{opacity:0;transform:perspective(1000px) rotateY(-360deg) scale(.85)}35%{opacity:1}100%{opacity:1;transform:perspective(1000px) rotateY(0) scale(1)}}
.sec>.ban{position:relative;overflow:hidden}
.sec>.ban.vu::after{content:"";position:absolute;top:0;left:-50%;width:35%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.35),transparent);transform:skewX(-20deg);animation:brille1 1.3s .5s ease-out both;pointer-events:none}
@keyframes brille1{from{left:-50%}to{left:130%}}
.anim #commercants .sl>.rv,.anim #assos .sl>.rv,.anim #histoire .sl>.rv{transform:translateY(40px) scale(.88) rotate(-2deg);transition:opacity .6s ease,transform .7s cubic-bezier(.2,1.35,.4,1)}
.anim #commercants .sl>.vu,.anim #assos .sl>.vu,.anim #histoire .sl>.vu{transform:none}
.ag2-e.ar{opacity:0;transform:translateX(40px)}
.ag2-e.ar.vu{opacity:1;transform:none;transition:opacity .5s ease,transform .6s cubic-bezier(.2,1.2,.4,1)}
@media(prefers-reduced-motion:reduce){.fed2::after,.pkb::after,.sec>.ban.vu::after{display:none}.fed2,.pkb img{animation:none}.ag2-e.ar{opacity:1;transform:none}}
</style>
<script>(function(){if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("vu");io.unobserve(e.target)}})},{rootMargin:"0px 0px -6% 0px"});
function prep(l){var n=0;l.querySelectorAll(".ag2-e").forEach(function(r){r.classList.remove("vu");r.classList.add("ar");r.style.transitionDelay=Math.min(n++,8)*60+"ms";io.observe(r)})}
document.querySelectorAll(".ag2-l:not([hidden])").forEach(prep);
document.addEventListener("click",function(e){if(!e.target.closest(".ag2-p"))return;setTimeout(function(){document.querySelectorAll(".ag2-l:not([hidden])").forEach(prep)},20)});})();</script>
` + feteHtml(fete, auj.toISOString().slice(0, 10)) + PIED(date) + `</body></html>`;
}

// Une page par commune autour de Vendôme (Karl, 04/12/2026 : « toutes les communes une par une pour le référencement »)
export const slugC = (n) => String(n).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// ===== Annuaire par commune (Karl, 08/12/2026) : commerçants et artisans & pros de Vendôme et des communes à 15 km =====
// Une seule commune affichée à la fois (Vendôme par défaut) ; les autres arrivent à la demande (/vendome/annuaire?g=…&c=…)
const annCommunes = (rows) => { const m = {}; for (const r of rows) { const c = r.commune || "Vendôme"; m[c] = (m[c] || 0) + 1; } return Object.entries(m).sort((a, b) => (b[0] === "Vendôme") - (a[0] === "Vendôme") || a[0].localeCompare(b[0], "fr")); };
export async function annFragment(env, sp) {
  let prat = {}; try { prat = (await pratData(env)) || {}; } catch (e) {}
  const rows = (await annuaireRows(env)).filter(inscrit);
  const s = sp.get("s");
  if (s) { const r = rows.find((x) => x.siret === s); return r ? { g: "tout", c: r.commune || "Vendôme" } : {}; }
  const g = ["pro", "tout"].includes(sp.get("g")) ? sp.get("g") : "commerce", c = sp.get("c") || "Vendôme";
  return annContenu(rows.filter((r) => (g === "tout" || (r.genre === "pro") === (g === "pro")) && (r.commune || "Vendôme") === c));
}
export const annContenu = (rows) => {
  const secs = secteursDe(rows);
  return { p: `<button class="on" data-f="">Tous (${rows.length})</button>${secs.map(([f, [e, n]]) => `<button data-f="${esc(f)}">${e} ${esc(f)} <em>${n}</em></button>`).join("")}`, c: rows.map((r, i) => (i < 24 ? carteCommerce(r, i) : carteCommerce(r, i).replace(/^<article /, '<article style="display:none" '))).join("") + CARTE_INVITE, n: rows.length };
};
function annBloc(g, rows) {
  const cs = annCommunes(rows), sel = cs.length && cs[0][0] === "Vendôme" ? "Vendôme" : (cs[0] || [""])[0];
  const ici = rows.filter((r) => (r.commune || "Vendôme") === sel), x = annContenu(ici.length > 48 ? ici.slice(0, 24) : ici);
  if (ici.length > 48) x.p = annContenu(ici).p; // pastilles complètes, cartes chargées à la demande (page légère)
  const pro = g === "pro", id = pro ? "pr" : "cm", tout = g === "tout";
  return `<div class="ann" data-g="${g}" data-full="${ici.length > 48 ? 0 : 1}"><div class="cmf"><label class="ann-cl">📍 <select class="ann-c" aria-label="Choisir la commune">${cs.map(([c, n]) => `<option value="${esc(c)}"${c === sel ? " selected" : ""}>${esc(c)} (${n})</option>`).join("")}</select></label><input type="search" class="ann-q" id="${id}q" placeholder="${tout ? "🔎 Un commerce, un métier, une rue…" : pro ? "🔎 Un métier, un nom…" : "🔎 Un commerce, une rue…"}" aria-label="Rechercher"><div class="cmp ann-p">${x.p}</div></div>
<div class="sl sl-cm ann-g">${x.c}</div><button type="button" class="cm-plus ann-plus">Voir plus ›</button><p class="vide ann-v" style="display:none">Rien trouvé ici. Il manque ${pro ? "votre entreprise" : "votre commerce"} ? <a href="${BASE}/proposer?type=${pro ? "entreprise" : "commerce"}">Ajoutez-${pro ? "la" : "le"} gratuitement</a>.</p></div>`;
}
const ANN_BLOC_CSS = `${ANN_CSS}.cmf{margin:14px 0 6px}.ann-cl{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;font:800 14px Figtree,sans-serif;color:#0b1a3f}.ann-c{border:1.5px solid #0b1a3f;border-radius:99px;padding:8px 14px;font:700 15px Figtree,sans-serif;color:#0b1a3f;background:#fff;max-width:80vw}.ann-i{margin:6px 0 0;color:#5b6478;font:15px/1.5 Figtree,sans-serif}.cmf input{width:100%;box-sizing:border-box;border:1.5px solid #dde1ea;border-radius:99px;padding:11px 18px;font:16px Figtree,sans-serif}.cmp{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:12px 2px 6px}.cmp::-webkit-scrollbar{display:none}.cmp button{flex:0 0 auto;border:1.5px solid #dde1ea;background:#fff;border-radius:99px;padding:8px 14px;font:700 14px Figtree,sans-serif;cursor:pointer;color:#0b1a3f}.cmp button em{font-style:normal;color:#8a93a8;font-weight:600;margin-left:2px}.cmp button.on{background:#0b1a3f;color:#fff;border-color:#0b1a3f}.cmp button.on em{color:#cfd6e6}.cm-plus{display:block;margin:10px auto 0;border:1.5px solid #0b1a3f;background:#fff;color:#0b1a3f;border-radius:99px;padding:9px 18px;font:800 14px Figtree,sans-serif;cursor:pointer}.ann-g.charge{opacity:.4}
.sl.sl-cm>.an-c{flex-basis:calc((100% - 48px)/4);padding:0!important}@media(min-width:821px){.sl.sl-cm{display:grid!important;grid-template-rows:auto auto;grid-auto-flow:column;grid-auto-columns:calc((100% - 48px)/4);align-items:start}.sl.sl-cm>.an-c{scroll-snap-align:start}}.cmf+.slw .slb{top:120px;box-shadow:0 4px 14px rgba(11,26,63,.18);z-index:3}.cmf+.slw .slb.p{left:-14px;right:auto}.cmf+.slw .slb.n{right:-14px}@media(max-width:820px){.sl.sl-cm>.an-c{flex-basis:78%}.sl.sl-cm.rows{display:block!important;overflow:visible!important;scroll-snap-type:none!important}.sl.sl-cm.rows>.ann-r{border:0!important;background:none!important;box-shadow:none!important;border-radius:0!important;width:auto!important;max-width:none!important;flex:none!important;margin-bottom:6px}.ann-r{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:2px 14px 10px 2px;margin-right:-14px}.ann-r::-webkit-scrollbar{display:none}.ann-r>.an-c{flex:0 0 74%;scroll-snap-align:start;padding:0!important;margin:0}.ann-r:empty{display:none}}`;
const ANN_BLOC_JS = `(function(){function bloc(B){var q=B.querySelector(".ann-q"),P=B.querySelector(".ann-p"),g=B.querySelector(".ann-g"),v=B.querySelector(".ann-v"),pl=B.querySelector(".ann-plus"),C=B.querySelector(".ann-c"),f="",lim=24,cs;function init(){cs=[].slice.call(g.querySelectorAll(".an-c"));f="";lim=24}
function nz(x){return String(x||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase()}function m(keep){var mots=nz(q.value).split(/[^a-z0-9]+/).filter(Boolean),n=0;cs.forEach(function(c){if(c.classList.contains("an-inv")){c.style.display="";return}var dq=c._q||(c._q=nz(c.dataset.q+" "+c.dataset.f));var ok=(!f||c.dataset.f===f)&&mots.every(function(w){return dq.indexOf(w)>=0});if(ok)n++;c.style.display=ok&&n<=lim?"":"none"});v.style.display=n?"none":"block";pl.style.display=n>lim?"":"none";if(!keep){g.scrollLeft=0;[].forEach.call(g.querySelectorAll(".ann-r"),function(r){r.scrollLeft=0})}lay()}
function lay(){var mob=matchMedia("(max-width:820px)").matches,rs=g.querySelectorAll(".ann-r");if(!mob){if(rs.length){cs.forEach(function(c){g.appendChild(c)});[].forEach.call(rs,function(r){r.remove()});g.classList.remove("rows")}return}var r1=rs[0],r2=rs[1];if(!r1){r1=document.createElement("div");r2=document.createElement("div");r1.className=r2.className="ann-r";g.appendChild(r1);g.appendChild(r2);g.classList.add("rows")}var i=0;cs.forEach(function(c){if(c.style.display==="none"){r1.appendChild(c)}else{(i%2?r2:r1).appendChild(c);i++}})}
matchMedia("(max-width:820px)").addEventListener("change",lay);
function plein(fn){if(B.dataset.full==="1")return fn();B.dataset.full="1";charge(C.value,fn,1)}
pl.onclick=function(){if(B.dataset.full!=="1"){var t=q.value,ff=f;return plein(function(){f=ff;[].forEach.call(P.children,function(x){x.classList.toggle("on",x.dataset.f===ff)});lim=48;m(1)})}var vis=cs.filter(function(c){return c.style.display!=="none"}).length;lim+=24;m(1);var vs=cs.filter(function(c){return c.style.display!=="none"}),c0=vs[vis];if(c0){var sp=c0.parentNode;sp.scrollTo({left:c0.offsetLeft-sp.offsetLeft-4,behavior:"smooth"});c0.scrollIntoView({block:"nearest",behavior:"smooth"})}};q.oninput=function(){lim=24;if(B.dataset.full!=="1"){return plein(function(){m()})}m()};P.onclick=function(e){var b=e.target.closest("button");if(!b)return;var ff=b.dataset.f;function go(){f=ff;lim=24;[].forEach.call(P.children,function(x){x.classList.toggle("on",x.dataset.f===ff)});m()}if(B.dataset.full!=="1")return plein(go);go()};
var pre={};function get(c){return pre[c]||(pre[c]=fetch("/vendome/annuaire?g="+B.dataset.g+"&c="+encodeURIComponent(c)).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(e){delete pre[c];throw e}))}setTimeout(function(){if(B.dataset.full!=="1")get(C.value).catch(function(){})},1500);
function charge(c,apres,garde){g.classList.add("charge");get(c).then(function(d){P.innerHTML=d.p;g.innerHTML=d.c;g.classList.remove("charge");B.dataset.full="1";init();if(!garde)q.value="";m();if(apres)apres()}).catch(function(){g.classList.remove("charge")})}
C.onchange=function(){charge(C.value)};B.charge=function(c,apres){C.value=c;charge(c,apres)};init();m(1)}
var bs=[].slice.call(document.querySelectorAll(".ann"));bs.forEach(bloc);
var k=new URLSearchParams(location.search).get("c");if(k&&!document.querySelector('.an-c[data-s="'+k.replace(/"/g,"")+'"]'))fetch("/vendome/annuaire?s="+encodeURIComponent(k)).then(function(r){return r.json()}).then(function(d){if(!d.c)return;var B=document.querySelector('.ann[data-g="'+d.g+'"]');if(B)B.charge(d.c,function(){var c=B.querySelector('.an-c[data-s="'+k.replace(/"/g,"")+'"]');if(c){c.scrollIntoView({block:"center"});var cv=c.querySelector(".an-cv");if(cv)cv.click()}})})})();`;

export async function communesAutour(env) { return ((await cLire(env, "communes20").catch(() => null)) || []).filter((c) => c.nom !== "Vendôme"); }
async function pageCommune(env, cs) {
  const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const date = `${JOURS[p.getDay()]} ${p.getDate()} ${MOIS[p.getMonth()]} ${p.getFullYear()}`;
  const tous = await communesAutour(env);
  if (!cs) {
    return tete("Les communes autour de Vendôme · Kokoricool Vendôme", `Les sorties, les commerçants et les infos pratiques des ${tous.length} communes à moins de 20 km de Vendôme.`) + ENTETE + `
<section class="sec"><h1 class="cm-h">Autour de Vendôme : ${tous.length} communes</h1><p>Toutes les communes à moins de 20 km de Vendôme. Touchez la vôtre pour voir ce qui s’y passe et ses sorties.</p><div class="cm-l">${tous.map((c) => `<a href="${BASE}/autour/${slugC(c.nom)}">${esc(c.nom)}<small>${c.km} km</small></a>`).join("")}</div></section>${CM_CSS}` + PIED(date) + `</body></html>`;
  }
  const motif = esc(cs.nom).replace(/[^\p{L}0-9]+/gu, "%");
  const arts = (await env.DB.prepare("SELECT slug, rubrique, titre, chapo, texte, publie_le FROM articles WHERE ville='vendome' AND statut='publie' AND (titre LIKE ? OR chapo LIKE ? OR texte LIKE ?) ORDER BY publie_le DESC LIMIT 60").bind("%" + motif + "%", "%" + motif + "%", "%" + motif + "%").all()).results.filter(positif).slice(0, 24);
  let evs = []; try { evs = (await env.DB.prepare("SELECT * FROM evenements WHERE ville='vendome' AND detail=1 AND date_fin >= date('now') AND commune LIKE ? ORDER BY date_debut LIMIT 20").bind(motif).all()).results;  evs = await sansPV(env, evs); } catch (e) {}
  const voisins = tous.filter((c) => c.nom !== cs.nom).map((c) => ({ ...c, d: Math.hypot((c.lat - cs.lat) * 111, (c.lon - cs.lon) * 74) })).sort((a, b) => a.d - b.d).slice(0, 8);
  const desc = `Sorties, commerçants, assos et infos pratiques à ${cs.nom} (${cs.km} km de Vendôme)${cs.pop ? `, ${cs.pop.toLocaleString("fr-FR")} habitants` : ""} : Kokoricool Vendôme, le guide positif de votre ville.`;
  return tete(`${cs.nom} : sorties, commerçants et infos pratiques · Kokoricool Vendôme`, desc) + ENTETE + `
<section class="sec"><p class="cm-f"><a href="${BASE}">Kokoricool Vendôme</a> › <a href="${BASE}/autour">Autour de Vendôme</a> › ${esc(cs.nom)}</p>
<h1 class="cm-h">${esc(cs.nom)} : l'actu positive et les sorties</h1><p>${esc(cs.nom)} est à ${cs.km} km de Vendôme${cs.pop ? ` et compte ${cs.pop.toLocaleString("fr-FR")} habitants (Insee)` : ""}. Ici, tout ce que Kokoricool Vendôme a publié sur la commune : bonnes nouvelles, fêtes, associations, travaux et rendez-vous.</p></section>
<section class="sec"><h2>À la une à ${esc(cs.nom)}</h2>${arts.length ? arts.map((a) => `<a class="ar" href="${BASE}/${esc(a.slug)}"><span class="ki">${esc(rub(a.rubrique))}</span><h3>${esc(a.titre)}</h3><p>${esc(coupe(a.chapo || a.texte, 220))}</p><small>${esc(dateFr(a.publie_le))}</small></a>`).join("") : `<p class="vide">Rien de publié pour l'instant pour ${esc(cs.nom)}. Nos robots surveillent la commune chaque jour.</p>`}
<p class="prop"><a href="${BASE}/proposer?type=actu">➕ Une info sur ${esc(cs.nom)} ? Proposez-la (gratuit)</a></p></section>
${evs.length ? `<section class="sec"><h2>Les sorties à ${esc(cs.nom)}</h2>${evs.map((e) => `<a class="ar" href="${esc(e.url || BASE + "#agenda")}" target="_blank" rel="noopener"><span class="ki">${esc(dateFr(e.date_debut))}</span><h3>${esc(e.titre)}</h3></a>`).join("")}</section>` : ""}
<section class="sec"><h2>Les communes voisines</h2><div class="cm-l">${voisins.map((c) => `<a href="${BASE}/autour/${slugC(c.nom)}">${esc(c.nom)}<small>${c.km} km de Vendôme</small></a>`).join("")}<a href="${BASE}/autour"><b>Toutes les communes ›</b></a></div></section>${CM_CSS}
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Kokoricool Vendôme", item: "https://kokoricool.fr/vendome" }, { "@type": "ListItem", position: 2, name: "Autour de Vendôme", item: "https://kokoricool.fr/vendome/autour" }, { "@type": "ListItem", position: 3, name: cs.nom }] })}</script>` + PIED(date) + `</body></html>`;
}
const CM_CSS = `<style>.cm-h{font:900 clamp(26px,5vw,38px)/1.1 'Playfair Display',serif;color:#0b1a3f;margin:14px 0 8px}.cm-f{font-size:13px;color:#666}.cm-f a{color:#0b1a3f}.cm-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;margin-top:12px}.cm-l a{display:flex;flex-direction:column;padding:10px 14px;border:1.5px solid #dde1ea;border-radius:12px;color:#0b1a3f;text-decoration:none;font:800 15px Figtree,sans-serif}.cm-l a:hover{border-color:#d7141a}.cm-l small{font:600 12px Figtree,sans-serif;color:#888}</style>`;
// Karl, 04/12/2026 : plus de « Et vous, qu'en pensez-vous ? Dites-le en commentaire. » à la fin des articles (sauf vrais débats)
const sansQuestion = (t) => String(t || "").replace(/\s*(Vous en pensez quoi|Qu'en pensez-vous|Et vous)\s*\?\s*$/i, "").replace(/\s*(\*\*)?\s*Et vous[^\n]{0,160}(commentaire|en pensez|avis)[^\n]{0,80}\s*$/i, "").replace(/\s*Dites-le en commentaire[^\n]*\s*$/i, "");
export async function articleUne(env, slug) {
  if (slug === "autour") return pageCommune(env, null);
  if (slug.startsWith("autour/")) { const c = (await communesAutour(env)).find((x) => slugC(x.nom) === slug.slice(7)); return c ? pageCommune(env, c) : null; }
  if (slug === "jeu") {
    const p0 = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
    const d0 = `${JOURS[p0.getDay()]} ${p0.getDate()} ${MOIS[p0.getMonth()]} ${p0.getFullYear()}`;
    return tete("Le jeu du jour · Kokoricool Vendôme", "Le mot vendômois : un mot de 5 lettres à trouver chaque jour, gratuitement.") + ENTETE + `<div style="margin:22px 0 30px">${jeuH()}</div>` + PIED(d0) + `</body></html>`;
  }
  const a = await env.DB.prepare("SELECT * FROM articles WHERE ville='vendome' AND statut='publie' AND slug = ?").bind(slug).first();
  if (!a || !positif(a)) return null;
  if (a.rubrique === "maires") try { await env.DB.prepare("UPDATE articles SET lus = COALESCE(lus,0) + 1 WHERE id = ?").bind(a.id).run(); } catch (e) {}
  const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const date = `${JOURS[p.getDay()]} ${p.getDate()} ${MOIS[p.getMonth()]} ${p.getFullYear()}`;
  const autres = (await env.DB.prepare("SELECT slug, titre, rubrique FROM articles WHERE ville='vendome' AND statut='publie' AND id != ? ORDER BY publie_le DESC LIMIT 30").bind(a.id).all()).results.filter((x) => positif({ ...x, chapo: "" })).slice(0, 4);
  const src = ""; // Karl, 09/12/2026 : en bas des articles, seulement « Envie de plus d’actualité ? … »
  const phA = photoPour(a, await photosCommunes(env).catch(() => ({})));
  // Phrase de fin vers les sites locaux (Karl, 08/12/2026) : noms seulement, pas de lien, pas sur le patrimoine ni les commerçants
  const plusActu = a.rubrique !== "savoir" && !/^robot:(decouverte|patrimoine)/.test(a.origine || "") ? `<p class="plusact" style="margin:16px 0 0;font:italic 500 14px/1.5 Figtree,sans-serif;color:#5b6478">Envie de plus d’actualité ? N’hésitez pas à consulter aussi les sites locaux, comme <a href="https://www.lanouvellerepublique.fr/loir-et-cher" target="_blank" rel="noopener" style="color:#d7141a;font-weight:700">La Nouvelle République</a>, <a href="https://lepetitvendomois.fr/" target="_blank" rel="noopener" style="color:#d7141a;font-weight:700">Le Petit Vendômois</a>, le site de <a href="https://www.vendome.eu/" target="_blank" rel="noopener" style="color:#d7141a;font-weight:700">la mairie de Vendôme</a> ou celui de <a href="https://www.vendome-tourisme.fr/" target="_blank" rel="noopener" style="color:#d7141a;font-weight:700">l’office de tourisme</a>, pour découvrir toute l’actualité et les agendas de Vendôme et de ses alentours.</p>` : "";
  const aussi = plusActu;
  if (a.origine === "fiche") return tete(a.titre + " · Kokoricool Vendôme", coupe(a.chapo || a.texte, 155)) + ENTETE + (await ficheArticle(env, a, phA)) + (autres.length ? `<article class="art"><section class="sec"><h2>À lire aussi</h2>${autres.map((x) => `<a class="ar" href="${BASE}/${esc(x.slug)}"><span class="ki">${esc(rub(x.rubrique))}</span><h3>${esc(x.titre)}</h3></a>`).join("")}</section></article>` : "") + PIED(date) + `</body></html>`;
  return tete(a.titre + " · Kokoricool Vendôme", coupe(a.chapo || a.texte, 155)) + ENTETE + `
<style>.art p a,.art li a{color:#d7141a;font-weight:700;text-decoration:underline;text-underline-offset:3px}</style><article class="art"><span class="ki">${esc(rub(a.rubrique))}</span><h1>${esc(a.titre)}</h1><div class="meta">Publié le ${esc(dateFr(a.publie_le))} · Kokoricool Vendôme</div>${a.origine === "robot:meteo" ? await meteoBloc(env) : ""}${phA ? `<figure class="ph${(a.origine === "robot:visuel" || a.origine === "offre") ? " ph-vi" : ""}"><img src="${esc(phA.src)}" alt="${esc(phA.commune ? "Photo de " + phA.commune : a.titre)}"><figcaption>${esc((phA.commune && !a.photo ? phA.commune + " · " : "") + (phA.credit || ""))}</figcaption></figure><style>.ph{margin:14px 0}.ph img{width:100%;max-height:520px;object-fit:cover;border-radius:14px;display:block}.ph-vi img{max-width:520px;max-height:none;height:auto;margin:0 auto}.ph-vi figcaption{display:none}.ph figcaption{font:500 12px Figtree,sans-serif;color:#7a8396;margin-top:5px}</style>` : ""}${a.chapo ? `<p class="ch">${esc(a.chapo)}</p>` : ""}${corpsArticle(a.rubrique === "parler" ? a.texte : sansQuestion(a.texte))}${src}${aussi}
${autres.length ? `<section class="sec"><h2>À lire aussi</h2>${autres.map((x) => `<a class="ar" href="${BASE}/${esc(x.slug)}"><span class="ki">${esc(rub(x.rubrique))}</span><h3>${esc(x.titre)}</h3></a>`).join("")}</section>` : ""}</article>
` + PIED(date) + `</body></html>`;
}

// Article « Bienvenue sur Kokoricool Vendôme » d'un commerçant, à la charte de la vitrine (Karl, 07/12/2026).
// Ce que le commerçant a écrit dans sa fiche passe avant le texte de l'article (fiche lue en direct).
async function ficheArticle(env, a, phA) {
  const T = String(a.texte || "");
  const m = T.match(/\/vendome\?c=([^)#\s]+)/); const siret = m ? decodeURIComponent(m[1]) : "";
  let f = null; if (siret) try { f = await env.DB.prepare("SELECT * FROM fiches WHERE siret = ? AND COALESCE(masque,0) = 0").bind(siret).first(); } catch (e) {}
  const ligne = (k) => { const x = T.match(new RegExp("- " + k + " : (.+)")); return x ? x[1].trim() : ""; };
  const lien = (k) => { const x = T.match(new RegExp("\\[" + k + "\\]\\(([^)]+)\\)")); return x ? x[1] : ""; };
  const motT = (T.match(/## Le mot du commerçant\s+« ([\s\S]*?) »\s*(##|$)/) || [])[1] || "";
  const nom = (f && f.enseigne) || ((a.titre.match(/« (.+?) »/) || [])[1]) || a.titre;
  const mot = (f && f.texte) || motT;
  const adr = (f && f.adresse) || ligne("Adresse");
  const tel = telFr((f && f.tel_pub) || ligne("Téléphone"));
  const hor = (f && f.horaires) || ligne("Horaires");
  const site = (f && f.site) || lien("Son site internet"), fb = (f && f.fb) || lien("Sa page Facebook"), ins = (f && f.insta) || lien("Son Instagram");
  let phs = []; try { phs = JSON.parse((f && f.photos) || "[]"); } catch (e) {}
  const cover = phs[0] ? "/visuel/" + phs[0] : (phA && phA.src) || "";
  const promo = false && f && f.promo && (!f.promo_fin || f.promo_fin >= new Date().toISOString().slice(0, 10)) ? f.promo : "";
  const boutique = `${BASE}?c=${encodeURIComponent(siret)}#commercants`;
  const ok = (u) => /^https?:\/\//.test(u) && !/google\.[a-z.]+\/url|\/goto/.test(u);
  const tuiles = [adr ? `<div class="fa-t"><i>📍</i><span>Adresse</span><b>${esc(adr)}</b></div>` : "", tel ? `<a class="fa-t" href="tel:${esc(tel.replace(/\s/g, ""))}"><i>📞</i><span>Téléphone</span><b>${esc(tel)}</b></a>` : "", hor ? `<div class="fa-t"><i>🕐</i><span>Horaires</span><b>${esc(hor)}</b></div>` : ""].join("");
  const liens = [ok(site) ? `<a href="${esc(site)}" target="_blank" rel="noopener">🌐 Son site</a>` : "", ok(fb) ? `<a href="${esc(fb)}" target="_blank" rel="noopener">👍 Facebook</a>` : "", ok(ins) ? `<a href="${esc(ins)}" target="_blank" rel="noopener">📸 Instagram</a>` : ""].join("");
  return `<article class="fa">
<a class="fa-r" href="${BASE}#commercants">← Les commerçants de Kokoricool Vendôme</a>
<div class="fa-v"><div class="fa-store"></div>${cover ? `<img class="fa-c" src="${esc(cover)}" alt="${esc(nom)}">` : ""}<div class="fa-en">🛍️ Nouveau sur Kokoricool Vendôme</div></div>
<div class="fa-b">
<span class="fa-k">Bienvenue sur Kokoricool Vendôme</span>
<h1>${esc(nom)}</h1><div class="fa-m">${adr ? esc(adr) + " · " : ""}Publié le ${esc(dateFr(a.publie_le))}</div>
${a.chapo ? `<p class="fa-ch">${esc(a.chapo)}</p>` : ""}
${mot ? `<figure class="fa-q"><figcaption>Le mot du commerçant</figcaption><blockquote>${esc(mot)}</blockquote></figure>` : ""}
${promo ? `<div class="fa-p"><b>🔥 L'info du moment</b>${esc(promo)}</div>` : ""}
${tuiles ? `<div class="fa-ts">${tuiles}</div>` : ""}
${phs.length > 1 ? `<div class="fa-g">${phs.slice(1, 5).map((k) => `<img src="/visuel/${esc(k)}" alt="" loading="lazy">`).join("")}</div>` : ""}
${liens ? `<div class="fa-l">${liens}</div>` : ""}
<a class="fa-go" href="${boutique}">Entrer dans sa boutique sur Kokoricool Vendôme ›</a>
<p class="fa-src">Présentation écrite par « ${esc(nom)} ». Commerçant, vous aussi ? <a href="${BASE}/proposer?type=commerce">Votre fiche gratuite sur Kokoricool Vendôme</a></p>
</div></article>
<style>.fa{max-width:760px;margin:18px auto 10px;font-family:Figtree,sans-serif;color:#0b1a3f}
.fa-r{display:inline-block;font:700 13px 'Roboto Condensed',sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#0b1a3f;text-decoration:none;margin-bottom:12px}
.fa-v{position:relative;border-radius:18px;overflow:hidden;background:#fbf7f0;box-shadow:0 10px 30px rgba(11,26,63,.14)}
.fa-store{position:absolute;top:0;left:0;right:0;height:34px;z-index:2;background:repeating-linear-gradient(90deg,#d7141a 0 34px,#fff 34px 68px);-webkit-mask:radial-gradient(17px 12px at 17px 22px,#000 98%,transparent) 0 0/34px 100% repeat-x,linear-gradient(#000,#000) 0 0/100% 22px no-repeat;mask:radial-gradient(17px 12px at 17px 22px,#000 98%,transparent) 0 0/34px 100% repeat-x,linear-gradient(#000,#000) 0 0/100% 22px no-repeat;opacity:.92;animation:faS .8s cubic-bezier(.3,1.5,.6,1) both}
@keyframes faS{from{transform:translateY(-100%)}}
.fa-c{display:block;width:100%;height:auto;max-height:560px;object-fit:cover;object-position:top}
.fa-en{position:absolute;left:16px;bottom:14px;background:#0b1a3f;color:#fff;font:800 13px Figtree,sans-serif;padding:7px 14px;border-radius:99px;transform:rotate(-2deg);box-shadow:3px 3px 0 #d7141a}
.fa-b{padding:22px 4px 0}
.fa-k{display:inline-block;background:#d7141a;color:#fff;font:800 12px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.06em;padding:5px 12px;border-radius:99px}
.fa h1{font:900 clamp(32px,5vw,48px)/1.05 'Playfair Display',serif;margin:12px 0 6px;display:block;width:fit-content;background:linear-gradient(transparent 82%,rgba(215,20,26,.28) 82%)}
.fa-m{font-size:14px;color:#6b7488;margin-bottom:14px}
.fa-ch{font:600 18px/1.5 Figtree,sans-serif;margin:0 0 18px}
.fa-q{margin:0 0 20px;background:#fbf6ea;border-left:5px solid #d7141a;border-radius:0 16px 16px 0;padding:18px 22px}
.fa-q figcaption{font:700 22px Caveat,cursive;color:#d7141a;margin-bottom:4px}
.fa-q blockquote{margin:0;font:italic 600 19px/1.55 'Playfair Display',serif;color:#0b1a3f}
.fa-q blockquote:before{content:"« "}.fa-q blockquote:after{content:" »"}
.fa-p{background:#0b1a3f;color:#fff;border-radius:14px;padding:14px 18px;margin:0 0 18px;font-size:16px}.fa-p b{display:block;color:#ffcf33;margin-bottom:3px}
.fa-ts{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:0 0 18px}
.fa-t{display:block;background:#fff;border:1.5px solid #e4e7ef;border-radius:14px;padding:12px 14px;text-decoration:none;color:#0b1a3f}
.fa-t i{font-style:normal;font-size:20px}.fa-t span{display:block;font:700 11px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:#8a93a8;margin:4px 0 2px}.fa-t b{font:700 15px/1.35 Figtree,sans-serif}
.fa-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:0 0 18px}.fa-g img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px;display:block}
.fa-l{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}.fa-l a{border:1.5px solid #dde1ea;border-radius:99px;padding:8px 14px;font:700 14px Figtree,sans-serif;color:#0b1a3f;text-decoration:none}
.fa-go{display:block;text-align:center;background:#d7141a;color:#fff;font:800 18px Figtree,sans-serif;padding:16px;border-radius:99px;text-decoration:none;box-shadow:0 6px 18px rgba(215,20,26,.3)}
.fa-src{font-size:13px;color:#7a8396;margin:14px 0 0}.fa-src a{color:#0b1a3f}
@media(max-width:640px){.fa{margin-top:12px}.fa h1{font-size:32px}.fa-q blockquote{font-size:17px}.fa-store{height:26px}.fa-ts{grid-template-columns:1fr 1fr}.fa-ts .fa-t:last-child:nth-child(odd){grid-column:1/-1}}
@media(prefers-reduced-motion:reduce){.fa-store{animation:none}}</style>`;
}

// Les 3 derniers titres positifs, pour Kokoricool Vendôme pliée de l'écran du chien.
export async function titresUne(env) {
  try { return (await env.DB.prepare("SELECT slug, titre, chapo, texte FROM articles WHERE ville='vendome' AND statut='publie' ORDER BY publie_le DESC LIMIT 30").all()).results.filter(positif).slice(0, 3).map((a) => ({ slug: a.slug, titre: a.titre })); } catch (e) { return []; }
}


// ===== L'histoire de Vendôme et des alentours (Karl, 04/12/2026) : un article par jour, bannière dessinée en code =====
const BAN_HIST = `<svg class="ban-i" viewBox="0 0 220 120" aria-hidden="true"><g fill="none" stroke="#f3e6c4" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M20 108h180"/><path d="M34 108V70l10-8 10 8v38M44 62V50"/><path d="M40 108v-14a4 4 0 0 1 8 0v14"/><path d="M70 108V54h22v54M70 54l11-34 11 34M81 20V8M77 12h8"/><path d="M75 66h12v10H75zM75 84h12v10H75z"/><path d="M104 108V78h56v30M104 78l6-8h44l6 8"/><path d="M112 108v-16a6 6 0 0 1 12 0v16M140 108v-16a6 6 0 0 1 12 0v16"/><path d="M168 108V60h8l2-6h6l2 6h8v48M168 60v-6h4v6M186 60v-6h4v6"/><path d="M176 108V92h10v16"/></g><g fill="#d7141a"><circle cx="198" cy="22" r="9"/></g><path d="M8 116c40-10 80 6 120-2s60-8 84 0" stroke="#5b8def" stroke-width="2.4" fill="none"/></svg>`;
async function histoireH(env) {
  let arts = [];
  try { arts = (await env.DB.prepare("SELECT * FROM articles WHERE ville='vendome' AND statut='publie' AND rubrique='savoir' ORDER BY publie_le DESC LIMIT 40").all()).results; } catch (e) {}
  return `<section class="sec" id="histoire"><div class="ban">${BAN_HIST}<i class="ban-b"></i><div class="ban-t"><h2>Le patrimoine local</h2><p>L'histoire de Vendôme et de ses alentours<u></u></p></div></div>${arts.length ? `<div class="sl">${arts.map((a) => `<a class="ar hi" href="${BASE}/${esc(a.slug)}">${a.photo ? `<img class="hi-p" src="${esc(photoPour(a, {}).src)}" alt="" loading="lazy">` : ""}<span class="ki">${a.origine === "robot:decouverte" ? "🧭 La découverte du jour" : "🏰 L'histoire"}</span><h3>${esc(a.titre)}</h3><p>${esc(coupe(a.chapo || a.texte, 150))}</p></a>`).join("")}</div>` : `<p class="vide">La première histoire arrive très vite !</p>`}<p class="src">D'après la base Mérimée (ministère de la Culture) et les sources citées dans chaque article.</p><style>.ar.hi{background:#fbf6ea;border-radius:14px;padding:16px 18px}.ar.hi p{font-size:14px;color:#4a5468;margin:6px 0 0}.hi-p{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;margin-bottom:8px;display:block}</style></section>`;
}


// Liens du coin (Karl, 04/12/2026) : pharmacies proches, médiathèques, mairies des alentours (ici, des liens : pas le choix)
// Radios locales captées à Vendôme (émetteurs de Vendôme, liste FM mixture.fr, 2026)
const RADIOS = [["ici Orléans", "105.2"], ["Sweet FM", "97.4"], ["Studio Zef", "91.7"], ["Forum", "95.2"], ["RCF Loir-et-Cher", "101.9"], ["Vibration", "93.4"], ["Fréquence 3", "89.9"]];
// Liens utiles rangés dans Vendôme pratique, même présentation (Karl, 09/12/2026 : « les liens utiles ça dégage, tout dans Vendôme pratique »)
const LIENS_I = { "Mairie de Vendôme": "Démarches et services de la ville", "Territoires vendômois (agglo)": "Communauté d'agglomération : déchets, transports, piscines…", "Office de tourisme": "Visites, balades et agenda du Vendômois", "Centre hospitalier Vendôme-Montoire": "Hôpital de Vendôme", "Pharmacie de garde (32 37)": "La pharmacie de garde la plus proche, nuit et week-end", "Fédération du Commerce Vendômois": "Clé vendômoise, chèques cadeaux, animations", "Cinéma Majestic": "Programme et séances", "L'Hectare, scène conventionnée": "Spectacles et saison culturelle", "Préfecture de Loir-et-Cher": "Papiers, permis, cartes grises", "La Nouvelle République (Loir-et-Cher)": "Journal régional", "Le Petit Vendômois": "Site d'infos locales" };
async function liensPrat(env) {
  let mairies = [];
  try { const e = await cLire(env, "mairies:etat"); mairies = ((e && e.cs) || []).filter((c) => c.site && c.nom !== "Vendôme").sort((a, b) => (a.km ?? 99) - (b.km ?? 99)); } catch (e) {}
  const ut = LIENS.map(([, n, u]) => ({ nom: n, d: LIENS_I[n] ? [LIENS_I[n]] : [], site: u, tel: n.startsWith("Pharmacie de garde") ? "3237" : "" }));
  const ma = mairies.slice(0, 60).map((c) => ({ nom: "Mairie de " + c.nom, d: c.km != null ? [`À ${c.km} km de Vendôme`] : [], site: c.site }));
  const ra = RADIOS.map(([n, f]) => ({ nom: n, d: [`${f} FM à Vendôme`] }));
  return cartePrat("🔗", "Les sites utiles", "liens", ut) + cartePrat("🏛️", "Les mairies des alentours", "mairies", ma) + cartePrat("📻", "Les radios qu'on capte", "radios", ra);
}
async function liensCoin(env) {
  let d = {}, mairies = [];
  try { d = await pratData(env); } catch (e) {}
  try { const e = await cLire(env, "mairies:etat"); mairies = ((e && e.cs) || []).filter((c) => c.site && c.nom !== "Vendôme").sort((a, b) => (a.km ?? 99) - (b.km ?? 99)); } catch (e) {}
  const bloc = (titre, e, L) => L.length ? `<details class="lu-d"><summary>${e} ${titre} <em>${L.length}</em></summary><div>${L.join("")}</div></details>` : "";
  // Jamais de GPS (Karl, 05/12/2026) : adresse, téléphone et site internet seulement
  const lien = (o) => `<div class="lu-f"><b><span>${o.e}</span>${esc(o.nom)}</b>${o.sous ? `<small>📍 ${esc(o.sous)}</small>` : ""}${o.tel ? `<a href="tel:${esc(o.tel.replace(/[^+\d]/g, ""))}">📞 ${esc(String(o.tel).replace(/[^+\d]/g, "").replace(/^\+33/, "0").replace(/^(\d{10})$/, (m) => m.replace(/(\d\d)(?=\d)/g, "$1 ")) || o.tel)}</a>` : ""}${o.site ? `<a href="${esc(o.site)}" target="_blank" rel="noopener">🌐 Site internet</a>` : ""}</div>`;
  const ph = (d.pharma || []).slice(0, 8).map((o) => lien({ ...o, e: "💊", sous: o.rue }));
  const bi = (d.biblio || []).slice(0, 6).map((o) => lien({ ...o, e: "📚", sous: o.rue }));
  const ma = mairies.slice(0, 40).map((c) => lien({ nom: "Mairie de " + c.nom, site: c.site, e: "🏛️" }));
  
  return `<div class="lu2"><div class="lu-g">${bloc("Les pharmacies du coin", "💊", ph)}${bloc("Les médiathèques", "📚", bi)}${bloc("Les mairies des alentours", "🏛️", ma)}${bloc("Les radios qu'on capte à Vendôme", "📻", RADIOS.map(([n, f]) => `<span class="lu-r"><b>${f}</b>${n}</span>`))}</div><style>.lu .lu-r{font-size:14.5px}.lu-r{display:flex;align-items:center;gap:10px;padding:8px 12px;font:700 14.5px Figtree,sans-serif;color:#0b1a3f;border-bottom:1px solid #eef0f4}.lu-r b{font:900 14px Figtree,sans-serif;color:#d7141a;min-width:46px}.lu-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;align-items:start;margin-top:10px}.lu-d>div a{margin-bottom:6px}.lu-d{border:1.5px solid #dde1ea;border-radius:14px;background:#fff;padding:0}.lu-d>summary{list-style:none;cursor:pointer;padding:12px 14px;font:800 15px Figtree,sans-serif;color:#0b1a3f;display:flex;align-items:center;gap:6px}.lu-d>summary::-webkit-details-marker{display:none}.lu-d>summary em{font-style:normal;font-size:12px;background:#eef1f7;border-radius:99px;padding:2px 8px;margin-left:auto}.lu-d>summary::after{content:"";width:8px;height:8px;border-right:2.2px solid #d7141a;border-bottom:2.2px solid #d7141a;transform:rotate(45deg);margin:-4px 2px 0 6px;transition:transform .2s}.lu-d[open]>summary::after{transform:rotate(-135deg);margin-top:4px}.lu-d>div{padding:0 10px 10px;max-height:360px;overflow:auto}@media(max-width:820px){.lu-g{grid-template-columns:1fr}}.lu2 .lu-h{font:800 16px Figtree,sans-serif;color:#0b1a3f;margin:16px 0 8px}.lu2 a{flex-wrap:wrap}.lu-f{padding:9px 6px;border-bottom:1px solid #eef0f4;font:600 13.5px Figtree,sans-serif;color:#0b1a3f}.lu-f b{display:flex;gap:8px;align-items:center;font:800 14.5px Figtree,sans-serif}.lu-f small{display:block;color:#6a7388;margin:3px 0 0 28px}.lu .lu-f a{display:inline-flex;border:0;padding:4px 0 0 28px;font:700 13px Figtree,sans-serif;color:#d7141a;transform:none}</style></div>`;
}

// ===== Posts Facebook prêts à copier (Karl, 04/12/2026) : un rendez-vous par jour, tiré des vraies données de Kokoricool Vendôme =====
export async function postsFacebook(env) {
  const U = "https://vendome.kokoricool.fr";
  const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first().catch(() => null);
  const paris = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const auj = new Date(Date.UTC(paris.getFullYear(), paris.getMonth(), paris.getDate()));
  const iso = (d) => d.toISOString().slice(0, 10);
  const JR = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"], MS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const jf = (s) => { const d = new Date(s + "T12:00:00Z"); return `${JR[d.getUTCDay()]} ${d.getUTCDate() === 1 ? "1er" : d.getUTCDate()} ${MS[d.getUTCMonth()]}`; };
  const A = iso(auj), H = iso(new Date(auj.getTime() - 864e5)), dj = auj.getUTCDay();
  const sam = new Date(auj.getTime() + (dj === 0 ? -1 : 6 - dj) * 864e5), S = iso(sam), D = iso(new Date(sam.getTime() + 864e5));
  const met = await meteo(env, v || { slug: "vendome", lat: 47.79, lon: 1.07 }).catch(() => null);
  const mt = (j) => { const m = met && met[j]; return m ? `${(METEO[m.code] || ["🌡️"])[0]} ${m.min}° / ${m.max}°` : ""; };
  const q = async (sql, ...b) => { try { return (await env.DB.prepare(sql).bind(...b).all()).results; } catch (e) { return []; } };
  const lieu = (e) => !e.commune || /vend[oô]me/i.test(e.commune) ? "Vendôme" : e.commune;
  const tit = (e) => net(e.titre.replace(/\s+à\s+[A-ZÉÈ][^à]*$/u, "")) || e.titre;
  const evs = (await q("SELECT * FROM evenements WHERE ville = 'vendome' AND date_debut IS NOT NULL AND date_fin >= ? AND date_debut <= ? AND (categorie IS NULL OR categorie != 'annule') ORDER BY date_debut, titre", A, D))
    .filter((e) => (new Date(e.date_fin) - new Date(e.date_debut)) / 864e5 <= 6);
  const duJour = (j) => { const vu = new Set(); return evs.filter((e) => e.date_debut <= j && e.date_fin >= j && !/t[ée]l[ée]proc[ée]dure|permanence/i.test(e.titre)).sort((a, b) => (lieu(b) === "Vendôme") - (lieu(a) === "Vendôme")).filter((e) => { const k = sansA(tit(e)).slice(0, 40); if (vu.has(k)) return false; vu.add(k); return true; }); };
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const tf = (t) => t === t.toUpperCase() ? cap(t.toLowerCase()) : t;
  const P = [];
  const ajoute = (cle, jour, emoji, kicker, titre, lignes, texte, lien) => P.push({ cle, jour, emoji, kicker, titre, lignes: lignes.slice(0, 6), texte: texte.trim() + "\n\n" + "👉 " + lien, lien });

  // 1. Le récap d'hier
  const arts = (await q("SELECT slug, rubrique, titre, chapo, texte FROM articles WHERE ville='vendome' AND statut='publie' AND rubrique NOT IN ('savoir','maires') AND substr(publie_le,1,10) = ? ORDER BY publie_le DESC LIMIT 40", H)).filter(positif).filter((a) => a.rubrique === "positif" || a.rubrique === "national" || a.origine === "karl" || aZone(v)(a)).filter(unique()).slice(0, 8);
  if (arts.length) ajoute("recap", "Chaque matin", "📰", "Le récap d'hier", `Ce qu'il fallait retenir ${jf(H)}`, arts.map((a) => a.titre),
    `📰 Le récap de l'actu d'hier à Vendôme et alentours (${jf(H)})\n\n${arts.map((a) => "• " + net(a.titre)).join("\n")}\n\nTous les articles sont à lire gratuitement sur Kokoricool Vendôme.`, U);

  // 2. Que faire ce week-end ?
  const s1 = duJour(S), s2 = duJour(D);
  if (s1.length + s2.length) {
    const bloc = (j, l) => l.length ? `${jf(j).replace(/^\w/, (c) => c.toUpperCase())}${mt(j) ? " · " + mt(j) : ""}\n${l.slice(0, 6).map((e) => `• ${tit(e)} (${lieu(e)})`).join("\n")}${l.length > 6 ? `\n… et ${l.length - 6} autres sorties` : ""}` : "";
    ajoute("weekend", "Vendredi 17 h", "🎉", "Ce week-end", "Que faire à Vendôme et alentours ?", [...s1.slice(0, 3), ...s2.slice(0, 3)].map((e) => `${tit(e)} · ${lieu(e)}`),
      `🎉 Que faire ce week-end à Vendôme et alentours ?\n\n${[bloc(S, s1), bloc(D, s2)].filter(Boolean).join("\n\n")}\n\nTout l'agenda, jour par jour, est sur Kokoricool Vendôme. Bon week-end à tous !`, U + "#agenda");
  }

  // 3. Le réveil du matin (Karl, 04/12/2026 ; 05/12 : plus l'actu d'hier, un petit mot positif à la place) : bon réveil, météo, éphéméride, petit mot, sorties du jour
  const fete = await feteDuJour(env, auj).catch(() => null), m = met && met[A] ? { ...met[A], code: ((await meteoJour(env).catch(() => null)) || met[A]).code } : null, lA = duJour(A);
  const nj = Math.round((auj - Date.UTC(auj.getUTCFullYear(), 0, 1)) / 864e5) + 1;
  const noel = Math.round((Date.UTC(auj.getUTCFullYear(), 11, 25) - auj) / 864e5);
  const dureeJ = m && m.jour ? `${Math.floor(m.jour / 3600)} h ${String(Math.round((m.jour % 3600) / 60)).padStart(2, "0")}` : "";
  const eph = [`${nj}${nj === 1 ? "er" : "e"} jour de l'année`, fete ? `bonne fête aux ${fete.noms.join(", ")} !` : "", m && m.lever ? `lever du soleil ${m.lever.replace(":", " h ")}, coucher ${m.coucher.replace(":", " h ")}${dureeJ ? ` (${dureeJ} de jour)` : ""}` : "", noel > 0 && noel <= 40 ? `plus que ${noel} jours avant Noël 🎄` : ""].filter(Boolean);
  const motJ = MOTIV[Math.floor(auj.getTime() / 864e5) % MOTIV.length]; // message positif du matin (Karl, 05/12/2026), le même que sur le site
  ajoute("reveil", "Chaque matin vers 7 h 30", "⏰", "Bon réveil à tous !", `Nous sommes ${jf(A)}`, [mt(A) ? "Météo : " + mt(A) : "", fete ? `Bonne fête aux ${fete.noms.join(", ")} !` : "", motJ].filter(Boolean),
    `⏰ Bon réveil à tous ! Nous sommes ${jf(A)}.\n\n${m ? `${(METEO[m.code] || ["🌡️", ""])[0]} La météo du jour à Vendôme : ${(METEO[m.code] || ["", ""])[1].toLowerCase()}, de ${m.min}° à ${m.max}°.${CLINS[m.code] ? " " + CLINS[m.code] : ""}\n\n` : ""}📅 L'éphéméride : ${eph.join(" · ")}\n\n💛 Le petit mot du jour : ${motJ}\n${lA.length ? `\n🎉 Aujourd'hui près de chez vous : ${lA.length} sortie${lA.length > 1 ? "s" : ""}, dont ${lA.slice(0, 2).map((e) => `${tit(e)} (${lieu(e)})`).join(" et ")}.\n` : ""}\nBelle journée à tous ! Il fait bon vivre dans le Vendômois ☀️`, U);
  { const d = new Date(A + "T12:00:00Z"); P[P.length - 1].data = { jour: JR[d.getUTCDay()], num: d.getUTCDate(), mois: MS[d.getUTCMonth()], an: d.getUTCFullYear(), nj, fete: fete ? fete.noms : [], lever: m && m.lever ? m.lever.replace(":", " h ") : "", coucher: m && m.coucher ? m.coucher.replace(":", " h ") : "", duree: dureeJ, noel: noel > 0 && noel <= 40 ? noel : 0,
    meteo: m ? { e: (METEO[m.code] || ["🌡️"])[0], t: (METEO[m.code] || ["", ""])[1], min: m.min, max: m.max } : null, mot: motJ, nbS: lA.length, sorties: lA.slice(0, 3).map((e) => `${tit(e)} · ${lieu(e)}`) }; }

  // 4. Ça ouvre à Vendôme
  const ouv = (await q("SELECT * FROM entreprises WHERE ville='vendome' AND type IN ('ouverture','reprise') AND date_annonce >= ? ORDER BY date_annonce DESC LIMIT 30", iso(new Date(auj.getTime() - 30 * 864e5)))).filter((e) => !/distance|internet|en ligne|e-commerce/i.test(e.activite || "") && !/domino/i.test(e.nom)).slice(0, 6);
  if (ouv.length) ajoute("ouvre", "Mardi", "🛍️", "Ça ouvre à Vendôme", "Bienvenue aux nouveaux !", ouv.map((e) => cap(net(e.nom))),
    `🛍️ Ça ouvre à Vendôme ! Bienvenue aux nouvelles entreprises du mois :\n\n${ouv.map((e) => `• ${cap(net(e.nom))}${e.activite ? " : " + coupe(e.activite, 70).toLowerCase() : ""}`).join("\n")}\n\nVous êtes l'un d'eux ? Votre fiche est offerte sur Kokoricool Vendôme. (Source : registre officiel BODACC)`, U + "#commercants");

  // 5. Au ciné cette semaine
  const films = (await cineData(env).catch(() => [])) || [];
  if (films.length) ajoute("cine", "Mercredi", "🎬", "Au ciné cette semaine", "À l'affiche au Majestic de Vendôme", films.slice(0, 6).map((f) => tf(f.titre)),
    `🎬 Cette semaine au cinéma de Vendôme :\n\n${films.slice(0, 10).map((f) => "• " + tf(f.titre)).join("\n")}\n\nLes séances et les affiches sont sur Kokoricool Vendôme. Bonne séance !`, U + "#coin");

  // 6. L'histoire de chez nous
  const h = (await q("SELECT slug, titre, chapo, texte FROM articles WHERE ville='vendome' AND statut='publie' AND rubrique='savoir' ORDER BY publie_le DESC LIMIT 1"))[0];
  if (h) ajoute("histoire", "Jeudi", "🏰", "L'histoire de chez nous", h.titre, [coupe(h.chapo || h.texte, 140)],
    `🏰 L'histoire de chez nous\n\n${net(h.titre)}\n\n${coupe(h.chapo || h.texte, 320)}\n\nLa suite (gratuite) sur Kokoricool Vendôme.`, `${U}/${h.slug}`);

  // 7. On marche ensemble ?
  const mc = ((await marchesProchaines(env).catch(() => [])) || [])[0];
  ajoute("marche", "Samedi matin", "🚶", "On marche ensemble ?", mc ? `Rendez-vous ${jf(String(mc.quand).slice(0, 10))}` : "Une balade ce week-end ?", mc ? [net(mc.lieu), mc.parcours ? net(mc.parcours) : ""].filter(Boolean) : ["Plus de 50 parcours balisés autour de Vendôme", "Proposez une marche, d'autres vous rejoignent"],
    mc ? `🚶 On marche ensemble ? ${mc.prenom ? net(mc.prenom) + " propose" : "Une marche est proposée"} ${jf(String(mc.quand).slice(0, 10))} à ${String(mc.quand).slice(11, 16).replace(":", " h ")}.\n\n📍 Rendez-vous : ${net(mc.lieu)}${mc.parcours ? "\n🥾 Parcours : " + net(mc.parcours) : ""}${mc.niveau ? "\nNiveau : " + net(mc.niveau) : ""}\n\nC'est gratuit et ouvert à tous : un clic sur « Je viens ! » sur Kokoricool Vendôme.` : `🚶 On marche ensemble ce week-end ?\n\nPlus de 50 parcours balisés à pied et à vélo autour de Vendôme. Proposez une marche en 1 minute sur Kokoricool Vendôme : les marcheurs du coin sont prévenus et vous rejoignent.`, U + "#marcher");

  // 8. Le plein le moins cher + ce qui change
  const carb = await cLire(env, "carb:vendome").catch(() => null), nat = (await q("SELECT slug, titre FROM articles WHERE ville='vendome' AND statut='publie' AND rubrique='national' AND publie_le >= ? ORDER BY publie_le DESC LIMIT 4", iso(new Date(auj.getTime() - 7 * 864e5))));
  const vl = (s) => String(s || "").toLowerCase().replace(/(^|[\s-])\S/g, (x) => x.toUpperCase());
  const pl = carb ? [carb.gazole && `Gazole ${carb.gazole.prix.toFixed(3).replace(".", ",")} € · ${carb.gazole.station ? carb.gazole.station + ", " : ""}${vl(carb.gazole.adresse)}, ${vl(carb.gazole.ville)}`, carb.e10 && `SP95-E10 ${carb.e10.prix.toFixed(3).replace(".", ",")} € · ${carb.e10.station ? carb.e10.station + ", " : ""}${vl(carb.e10.adresse)}, ${vl(carb.e10.ville)}`].filter(Boolean) : [];
  // Le plein chaque matin à 8 h (Karl, 10/12/2026) : gazole, SP95-E10 et SP98, prix officiels du jour, station et adresse
  const plC = carb ? [["gazole", "Gazole"], ["e10", "SP95-E10"], ["sp98", "SP98"]].filter(([k]) => carb[k]).map(([k, n]) => ({ k, n, prix: carb[k].prix.toFixed(3).replace(".", ",") + " €", station: carb[k].station || "Station", adresse: vl(carb[k].adresse), ville: vl(carb[k].ville) })) : [];
  if (plC.length) { ajoute("plein", "Chaque matin vers 8 h", "⛽", "Le bon plan du matin", "Le plein le moins cher", pl,
    `⛽ Le plein le moins cher autour de Vendôme aujourd'hui (${jf(A)}) :\n\n${plC.map((c) => `• ${c.n} : ${c.prix} chez ${c.station}, ${c.adresse}, ${c.ville}`).join("\n")}${dj === 0 && nat.length ? `\n\n🇫🇷 Ce qui change pour vous :\n${nat.map((a) => "• " + net(a.titre)).join("\n")}` : ""}\n\n(Prix officiels relevés par l'État, à 25 km autour de Vendôme.) Bonne route à tous ! Tous les prix sont sur Kokoricool Vendôme.`, U + "#plein");
    P[P.length - 1].mat = { t: "plein", date: jf(A), carb: plC }; }


  // 9-12. Les infos pratiques (Karl, 04/12/2026) : chiffres OpenStreetMap, jamais inventés
  const pr = await pratData(env).catch(() => null);
  if (pr) {
    const pk = pr.parking || [], gr = pk.filter((o) => o.d.includes("gratuit")), places = pk.reduce((n, o) => n + (o.cap || 0), 0);
    const bo = pr.borne || [], de = pr.dechet || [], ma = pr.marche || [];
    ajoute("pratique", "Une fois par semaine", "🧭", "Vendôme pratique", "Toutes les infos utiles au même endroit", [bo.length ? "Où recharger sa voiture" : "", pk.length ? "Les parkings" : "", ma.length ? `Les marchés et leurs horaires` : "", de.length ? "Les horaires des déchetteries" : "", "Pharmacies, toilettes, défibrillateurs"].filter(Boolean),
      `🧭 Retrouvez toutes les infos pratiques de Vendôme et alentours au même endroit !\n\n${bo.length ? "🔌 Où recharger sa voiture\n" : ""}${pk.length ? "🅿️ Les parkings\n" : ""}🧺 Les marchés et leurs jours\n♻️ Les horaires des déchetteries\n💊 Pharmacies, toilettes publiques, défibrillateurs\n\nTout est sur Kokoricool Vendôme, gratuitement. Enregistrez la page, elle vous servira !`, U + "#pratique");
    // Chiffre donné par Karl (05/12/2026) : 1 500 places de parking à Vendôme. AUCUN autre chiffre calculé (règle « on n'invente rien »).
    ajoute("parking", "Tous les 3 jours", "🅿️", "On arrête de dire ça !", "1 500 places de parking gratuites à Vendôme !", ["« Il n'y a pas de parking à Vendôme » ? Si !", "Retrouvez la liste des parkings sur Kokoricool Vendôme", "Profitons-en pour consommer local !"],
      `🅿️ On arrête de dire qu'il n'y a pas de parking à Vendôme !! 😉\n\nVendôme, c'est 1 500 places de parking gratuites.\n\nAlors on en profite pour aller chez nos commerçants et consommer local. 🛍️\n\nLa liste des parkings est sur Kokoricool Vendôme.`, U + "#garer");
    if (de.length) ajoute("dechet", "Vendredi ou dimanche", "♻️", "N'oubliez pas", "Les horaires des déchetteries", de.slice(0, 5).map((o) => `${o.nom}${o.d[0] ? " : " + o.d[0] : ""}`),
      `♻️ Le grand rangement du week-end ? N'oubliez pas : les horaires des déchetteries de Vendôme et alentours, ça se passe sur Kokoricool Vendôme !\n\n${de.slice(0, 6).map((o) => `• ${o.nom}${o.rue ? " (" + o.rue + ")" : ""}${o.d[0] ? " : " + o.d[0] : ""}`).join("\n")}\n\nToutes les infos pratiques sont sur Kokoricool Vendôme.`, U + "#pratique");
    // Marché du jour : seulement si les horaires disent qu'il y a marché aujourd'hui
    const CJ = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"], ix = (c) => CJ.indexOf(c);
    const ouvert = (h) => { for (const p of String(h || "").split(";")) { const m = p.trim().match(/^((?:[A-Z][a-z](?:-[A-Z][a-z])?,?)+)\s/); if (!m) continue; for (const r of m[1].split(",")) { const [a, b] = r.split("-"); if (b ? (ix(a) <= ix(b) ? dj >= ix(a) && dj <= ix(b) : dj >= ix(a) || dj <= ix(b)) : ix(a) === dj) return true; } } return false; };
    const nomJ = JR[dj] + "s", mOT = ((await marchesOT(env).catch(() => [])) || []).filter((o) => o.d[0] && new RegExp("\\b" + nomJ + "\\b").test(o.d[0]));
    const mj = mOT.length ? mOT : ma.filter((o) => ouvert(o.h));
    if (mj.length) ajoute("marchejour", "Aujourd'hui, jour de marché", "🧺", "N'oubliez pas", "Aujourd'hui, c'est jour de marché !", mj.slice(0, 5).map((o) => `${o.nom}${o.rue ? " · " + o.rue : ""}${o.d[0] ? " · " + o.d[0] : ""}`),
      `🧺 Aujourd'hui, c'est marché ! (${jf(A)})\n\n${mj.slice(0, 6).map((o) => `• ${o.nom}${o.rue ? " (" + o.rue + ")" : ""}${o.d[0] ? " : " + o.d[0].replace(/^Tous les \S+(?: et \S+)? ?/, "") : ""}`.replace(/ : $/, "")).join("\n")}\n\nBon marché à tous ! Tous les marchés sont sur Kokoricool Vendôme.`, U + "#pratique");
    if (mj.length && mOT.length) P[P.length - 1].mat = { t: "marche", date: jf(A), l: mj.slice(0, 4).map((o) => { const h = (o.d[0].match(/de (\d+ h(?: \d+)?) à (\d+ h(?: \d+)?)/) || []); const nc = o.nom.replace(/^Marché (hebdomadaire )?(de |d')/i, "") || o.nom; return { nom: nc.charAt(0).toUpperCase() + nc.slice(1), rue: String(o.rue || "").replace(/, ([^,]+)$/, (x, c) => nc.includes(c) ? "" : x), h1: h[1] || "", h2: h[2] || "" }; }) };
  }
  // Karl, 05/12/2026 : sorties du jour, assos, consommez local, chaque actu et chaque histoire publiées sur Facebook
  const lS = (await q("SELECT * FROM evenements WHERE ville = 'vendome' AND date_debut <= ? AND date_fin >= ? AND (categorie IS NULL OR categorie != 'annule') ORDER BY date_debut DESC, titre", A, A))
    .filter((e) => (new Date(e.date_fin) - new Date(e.date_debut)) / 864e5 <= 60 && !/t[ée]l[ée]proc[ée]dure|permanence|^march[ée]/i.test(e.titre))
    .sort((a, b) => ((new Date(a.date_fin) - new Date(a.date_debut)) > 6 * 864e5) - ((new Date(b.date_fin) - new Date(b.date_debut)) > 6 * 864e5) || (lieu(b) === "Vendôme") - (lieu(a) === "Vendôme"))
    .filter(((vu) => (e) => { const k = sansA(tit(e)).slice(0, 40); if (vu.has(k)) return false; vu.add(k); return true; })(new Set()));
  if (lS.length) { ajoute("sorties", "Chaque jour vers 10 h", "🎉", "Aujourd'hui près de chez vous", `${lS.length} sortie${lS.length > 1 ? "s" : ""} près de chez vous`, lS.slice(0, 5).map((e) => `${tit(e)} · ${lieu(e)}`),
    `🎉 On sort aujourd'hui ? ${lS.length} sortie${lS.length > 1 ? "s" : ""} à Vendôme et alentours, ${jf(A)} :\n\n${lS.slice(0, 8).map((e) => `• ${tit(e)} (${lieu(e)})`).join("\n")}${lS.length > 8 ? `\n… et ${lS.length - 8} autres` : ""}\n\nTout l'agenda du jour est sur Kokoricool Vendôme. Belle sortie à tous !`, U + "#agenda");
    P[P.length - 1].mat = { t: "sorties", date: jf(A), jour: JR[dj], n: lS.length, l: lS.slice(0, 5).map((e) => ({ t: tit(e), c: lieu(e) })) }; }
  if (false) ajoute("sorties", "Chaque jour vers 11 h", "🎉", "Que faire aujourd'hui ?", `${lA.length} sortie${lA.length > 1 ? "s" : ""} près de chez vous`, lA.slice(0, 5).map((e) => `${tit(e)} · ${lieu(e)}`),
    `🎉 Que faire aujourd'hui à Vendôme et alentours ? ${lA.length} sortie${lA.length > 1 ? "s" : ""} ${jf(A)} :\n\n${lA.slice(0, 8).map((e) => `• ${tit(e)} (${lieu(e)})`).join("\n")}${lA.length > 8 ? `\n… et ${lA.length - 8} autres` : ""}\n\nTout l'agenda du jour est sur Kokoricool Vendôme. Belle journée !`, U + "#agenda");
  const nbA = await assosCompte(env).catch(() => 0), asL = ((await assosListe(env).catch(() => [])) || []).filter((a) => !a.commune || a.commune === "Vendôme").slice(0, 30);
  if (nbA) ajoute("assos", "Tous les 3 jours", "🤝", "Elles font vivre la ville", "Retrouvez les associations de Vendôme", (asL.length > 5 ? Array.from({ length: 5 }, (_, i) => asL[(Math.floor(auj.getTime() / 864e5) * 5 + i) % asL.length]) : asL).map((a) => net(a.titre)),
    `🤝 Sport, culture, solidarité, loisirs… Retrouvez les associations de Vendôme sur Kokoricool Vendôme !\n\nUne envie de bouger, de donner un coup de main ou de rencontrer du monde ? Il y a forcément une asso pour vous. Merci à tous les bénévoles qui font vivre notre ville 💛\n\nVous êtes une association ? Publiez gratuitement vos actus et vos sorties sur Kokoricool Vendôme.`, U + "#assos");
  let comL = []; try { comL = (await annuaireRows(env)).filter(inscrit); } catch (e) {}
  if (comL.length) { const jn0 = Math.floor(auj.getTime() / 864e5), ok0 = comL.filter((r) => r.nomA && r.secteur && !/^Autres/.test(r.secteur)), ex = ok0.length ? Array.from({ length: Math.min(5, ok0.length) }, (_, i) => ok0[(jn0 * 7 + i * Math.floor(ok0.length / 5 || 1)) % ok0.length]) : []; ajoute("commerces", "Tous les 3 jours", "🛍️", "Consommez local !", "Découvrez les commerçants de Vendôme", ex.map((r) => net(r.nomA)),
    `🛍️ Consommez local ! Découvrez la liste des commerçants de Vendôme et alentours sur Kokoricool Vendôme : adresses, horaires, photos.\n\nChaque achat chez un commerçant du coin, c'est notre ville qui garde son cœur qui bat 💛\n\nVous êtes commerçant ? Votre fiche est offerte.`, U + "#commercants"); }
  { const cg = comL.filter((r) => r.gere && r.photo && r.nomA), jn2 = Math.floor(auj.getTime() / 864e5);
    if (cg.length) { const r = await cdjDuJour(env, cg, auj), phr = String(r.texte || "").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+/)[0] || "", mot = phr.length > 170 ? coupe(phr, 165) : phr;
      const adr = [r.rue, r.commune && !/vend[oô]me/i.test(r.commune) ? r.commune : "Vendôme"].filter(Boolean).join(", "), lienC = `${U}/?c=${encodeURIComponent(r.siret)}#commercants`;
      ajoute("cdj", "Chaque jour vers 11 h", "🏪", "Le commerçant du jour", `On passe le bonjour à « ${net(r.nomA)} » !`, [adr, r.horaires || ""].filter(Boolean),
        `🏪 Le commerçant du jour : on passe le bonjour à « ${net(r.nomA)} » !\n\n${mot ? `« ${mot} »\n\n` : ""}📍 ${adr}${r.horaires ? `\n🕐 ${net(r.horaires)}` : ""}${r.tel ? `\n📞 ${telFr(r.tel)}` : ""}\n\nAllez lui faire coucou ! Sa page est sur Kokoricool Vendôme.`, lienC);
      P[P.length - 1].mat = { t: "cdj", nom: net(r.nomA), photo: "https://vendome.kokoricool.fr" + r.photo, mot, adr, hor: r.horaires ? net(r.horaires) : "", siret: r.siret }; } }
  // Les visuels faits avec Karl, de temps en temps sur Facebook (Karl, 10/12/2026) : la Fédération (lundi) et « Votre asso, publiez gratuitement » (jeudi)
  ajoute("fede", "Le lundi vers 17 h", "🔑", "Consommez local !", "Fédération du Commerce Vendômois", [],
    `🔑 Amis commerçants, rejoignez la Fédération du Commerce Vendômois !\n\n🎁 Amis Vendômois, profitez de la Clé vendômoise et des chèques cadeaux : une idée cadeau qui fait plaisir et qui fait vivre nos commerces.\n\nToutes les infos sont sur Kokoricool Vendôme.`, `${U}/federation-du-commerce-vendomois-cle-vendomoise-cheques-cadeaux`);
  P[P.length - 1].mat = { t: "img", src: "https://kokoricool.fr/visuel/photo/vis-fede.webp" };
  ajoute("assovis", "Le jeudi vers 17 h", "📣", "Amis des associations", "Votre asso sur Kokoricool Vendôme", [],
    `📣 Amis des associations : publiez vos infos sur Kokoricool Vendôme, en illimité et gratuitement !\n\nLoto, concert, repas, tournoi, appel à bénévoles, belle réussite… Envoyez-nous votre affiche ou votre actu : quelques mots, une photo, et c'est en ligne après une rapide vérification.`, `${U}/votre-asso-dans-la-gazette-vendomoise`);
  P[P.length - 1].mat = { t: "img", src: "https://kokoricool.fr/visuel/photo/vis-asso.webp" };
  if (dj === 0) ajoute("dimanche", "Le dimanche vers 9 h", "🎨", "Bon dimanche !", "Nos idées pour ne pas s'ennuyer ce dimanche", ["Les sorties du jour près de chez vous", "Des balades gratuites au bord du Loir", "Des bricolages et activités pas chers", "Une recette à faire ensemble"],
    `☀️ Bon dimanche à tous !\n\nDimanche, on fait quoi ? Sorties du jour dans le Vendômois, balades gratuites, bricolages pas chers pour les petits et les grands, recette à faire ensemble… On vous a tout préparé sur Kokoricool Vendôme.`, `${U}/dimanche-a-vendome-${A}`);
  // Le soir à Vendôme, une fois de temps en temps à 18 h (Karl, 05/12/2026)
  { const jn1 = Math.floor(auj.getTime() / 864e5), rest = comL.filter((r) => r.nomA && /^Restaurants/.test(r.secteur || "") && /restau|pizz|kebab|sushi|burger|cr[êe]p|brasserie|bistro|grill|auberge|table|tartine|wok|thai|asia|italien|libanais|indien/i.test(r.nomA));
    const tire = (l, n) => l.length ? Array.from({ length: Math.min(n, l.length) }, (_, i) => l[(jn1 * 5 + i * Math.floor(l.length / n || 1)) % l.length]) : [];
    ajoute("atable", "De temps en temps vers 18 h", "🍽️", "C'est l'heure !", "Il est l'heure de se mettre à table !", ["Sur place", "À emporter", "En livraison", "Il y en a pour toutes les envies à Vendôme et alentours : découvrez-les !"],
      `🍽️ Il est l'heure de se mettre à table !\n\nEt si ce soir, on profitait d'un restau vendômois ? Sur place, à emporter ou en livraison, il y en a pour toutes les envies à Vendôme et alentours.\n\nDécouvrez la liste sur Kokoricool Vendôme, et bon appétit ! 😋`, U + "#commercants");
    ajoute("soiree", "De temps en temps vers 18 h", "🌙", "Ce soir à Vendôme", "Ce soir, on profite de notre belle ville !", ["Un bon restau", "Un verre entre amis", "Une séance au cinéma", "Une balade au bord du Loir"],
      `🌙 Ce soir, on profite de notre belle ville !\n\nUn bon restau, un verre entre amis, une séance au ciné… Vendôme et ses alentours ont tout ce qu'il faut pour passer une belle soirée.\n\nToutes les adresses et le programme du ciné sont sur Kokoricool Vendôme. Belle soirée à tous ! ✨`, U + "#commercants"); }
  const actF = (await q("SELECT id, slug, rubrique, titre, chapo, texte, source_nom, photo, photo_credit, origine FROM articles WHERE ville='vendome' AND statut='publie' AND rubrique NOT IN ('savoir','maires') AND publie_le >= ? ORDER BY publie_le DESC LIMIT 40", iso(new Date(auj.getTime() - 864e5)))).filter(positif).filter((a) => !RETIRES.has(a.slug)).filter((a) => a.rubrique === "positif" || a.rubrique === "national" || a.origine === "karl" || aZone(v)(a)).filter(unique()).slice(0, 20);
  for (const a of actF) ajoute("a-" + a.id, "Au fil de la journée", a.rubrique === "national" ? "🇫🇷" : "📰", a.rubrique === "national" ? "Ce qui change pour vous" : "À la une", a.titre, [coupe(sansQuestion(a.chapo || a.texte), 320)],
    `📰 ${net(a.titre)}\n\n${coupe(sansQuestion(a.chapo || a.texte), 360)}\n\nL'article complet, gratuit, sur Kokoricool Vendôme.`, `${U}/${a.slug}`);
  const hisF = await q("SELECT id, slug, titre, chapo, texte, photo, photo_credit FROM articles WHERE ville='vendome' AND statut='publie' AND rubrique='savoir' AND photo IS NOT NULL AND photo <> '' ORDER BY publie_le DESC LIMIT 40"); // sur Facebook, seulement les histoires avec leur photo (Karl, 05/12/2026)
  for (const a of hisF) ajoute("h-" + a.id, "2 fois par jour", "🏰", "Le patrimoine local", a.titre, [coupe(a.chapo || a.texte, 320)],
    `🏰 Le patrimoine local\n\n${net(a.titre)}\n\n${coupe(a.chapo || a.texte, 360)}\n\nLa suite (gratuite) sur Kokoricool Vendôme.`, `${U}/${a.slug}`);
  // Vraie photo du sujet (patrimoine, rue du Change, faubourg…) posée dans le visuel Gazette (Karl, 05/12/2026)
  for (const a of actF) if (a.origine === "fiche" || a.origine === "offre") { const x = P.find((q) => q.cle === "a-" + a.id); if (x) { x.fiche = 1; x.kicker = a.origine === "offre" ? "L'offre du moment" : "Bienvenue sur Kokoricool Vendôme"; } }
  for (const a of [...actF, ...hisF]) if (a.photo) { const x = P.find((q) => q.cle === (hisF.includes(a) ? "h-" : "a-") + a.id); if (x) { x.photo = wm(a.photo); x.credit = String(a.photo_credit || "").slice(0, 90); } }
  // Les posts positifs en couleur, chacun avec son gros symbole (Karl, 05/12/2026)
  const sty = (cle, st) => { const x = P.find((q) => q.cle === cle); if (x) x.style = st; };
  sty("assos", "coeur"); sty("pratique", "info"); sty("dechet", "info"); sty("marchejour", "info"); sty("sorties", "agenda"); sty("weekend", "agenda"); sty("commerces", "ici"); sty("parking", "P"); sty("plein", "pompe"); sty("atable", "ici"); sty("dimanche", "agenda"); sty("soiree", "agenda"); { const x = P.find((q) => q.cle === "plein"); if (x && pl.length) x.lignes = pl.slice(0, 3); }
  const jN = Math.floor(auj.getTime() / 864e5);
  const sav = bonsDuMois(auj).filter((b) => b[3] && /saviez|Fierté|Bon plan|saison/i.test(b[1])), cons = bonsDuMois(auj).filter((b) => b[3] && /conseil|défi/i.test(b[1]));
  const bS = sav[jN % sav.length], bC = cons[jN % cons.length];
  // Un jour sur deux à 13 h : un petit bonheur ou une fierté vendômoise (Karl, 07/12/2026), sinon le saviez-vous sourcé
  const pbs = bonsDuMois(auj).filter((b) => !b[3]), bP = pbs[Math.floor(jN / 2) % (pbs.length || 1)];
  if (bP && jN % 2) { ajoute("savoir", "Chaque jour vers 13 h", bP[0], bP[1], bP[2], [], `${bP[0]} ${bP[1]}\n\n${bP[2]}\n\nToutes les bonnes nouvelles de chez nous sont sur Kokoricool Vendôme.`, U); P[P.length - 1].style = "coeur"; }
  else if (bS) { ajoute("savoir", "Chaque jour vers 13 h", "❓", "Le saviez-vous ?", bS[2], [`Source : ${bS[3]}`], `❓ Le saviez-vous ?\n\n${bS[2]}\n\n(Source : ${bS[3]})\n\nD'autres petites pépites chaque jour sur Kokoricool Vendôme.`, U); P[P.length - 1].style = "question"; }
  if (bC) { ajoute("conseil", "Chaque jour vers 18 h", "💡", bC[1], bC[2], [`Source : ${bC[3]}`], `💡 ${bC[1]}\n\n${bC[2]}\n\n(Source : ${bC[3]})\n\nPrenez soin de vous, Kokoricool Vendôme veille sur votre bonne humeur.`, U); P[P.length - 1].style = "ampoule"; }
  { const dem = met && met[iso(new Date(auj.getTime() + 864e5))], jS = Math.round((Date.UTC(auj.getUTCFullYear(), 11, 21) - auj.getTime()) / 864e5);
    let b = ""; if (m && dem && dem.jour != null && m.jour != null && dem.jour > m.jour) { const g = Math.round((dem.jour - m.jour) / 60); b = g >= 1 ? `Demain, ${g} minute${g > 1 ? "s" : ""} de jour en plus !` : "Les jours rallongent, doucement mais sûrement !"; }
    else if (jS > 0 && jS <= 50) b = `Plus que ${jS} jour${jS > 1 ? "s" : ""} et les jours rallongent !`; else if (jS === 0) b = "C'est le jour le plus court : demain, ça rallonge !";
    if (b) { ajoute("soleil", "Un jour sur deux vers 18 h", "☀️", "Bonne nouvelle !", b, m && m.lever ? [`Lever ${m.lever.replace(":", " h ")} · coucher ${m.coucher.replace(":", " h ")}`] : [], `☀️ Bonne nouvelle : ${b.charAt(0).toLowerCase() + b.slice(1)}\n\n${m && m.lever ? `Aujourd'hui à Vendôme, le soleil se lève à ${m.lever.replace(":", " h ")} et se couche à ${m.coucher.replace(":", " h ")}.\n\n` : ""}On garde le sourire, les beaux jours reviennent ! 😎`, U); P[P.length - 1].style = "soleil"; } }
  // Le rendez-vous du jour en premier
  const duJ = { 1: "reveil", 2: "ouvre", 3: "cine", 4: "histoire", 5: "weekend", 6: "marche", 0: "plein" }[dj];
  P.sort((a, b) => (b.cle === "reveil") - (a.cle === "reveil") || (b.cle === "marchejour") - (a.cle === "marchejour") || (b.cle === duJ) - (a.cle === duJ) || (b.cle === "recap") - (a.cle === "recap"));
  return { posts: P, duJ, date: jf(A) };
}

// Pour les visuels Facebook « à la manière du site » (Karl, 07/12/2026)
export { BAN_CSS, banniere };

// Bas des articles de sorties (Karl, 07/12/2026) : où la sortie est annoncée, calculé pour de vrai (jamais « la plupart des médias » si ce n'est pas vrai)
const SITES = [[/petit vend|lepetitvendomois/i, null, "x"], [/office de tourisme|vendome-tourisme/i, "l’office de tourisme de Vendôme", "https://www.vendome-tourisme.fr/a-voir-a-faire/agenda/"], [/openagenda|territoires vend/i, "l’agenda des Territoires vendômois", "https://openagenda.com/territoires-vendomois"], [/hectare/i, "L’Hectare", "https://www.lhectare.fr/"], [/brocabrac/i, "Brocabrac", "https://brocabrac.fr/"], [/fest\.fr/i, "Fest.fr", "https://fest.fr/"], [/jds/i, "JDS", "https://www.jds.fr/vendome/agenda/"], [/^mairie de /i, null, null]];
async function aussiSur(env, a) {
  let ev = null; try { ev = await env.DB.prepare("SELECT * FROM evenements WHERE article_id = ?").bind(a.id).first(); } catch (e) {}
  const debut = `<div class="aus"><p>Infos données sous réserve de changement : pensez à vérifier auprès de l’organisateur.`;
  const st = `<style>.aus{margin:22px 0 0;padding-top:12px;border-top:1px solid #e6e8ee}.aus p{font:italic 500 14px/1.5 Figtree,sans-serif;color:#5b6478;margin:0}.aus a{color:#d7141a;font-weight:700}</style>`;
  if (!ev) return debut + "</p></div>" + st;
  const n = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  let pairs = [ev]; try { pairs = (await env.DB.prepare("SELECT source, url, titre FROM evenements WHERE ville IN ('vendome','archive-pv') AND date_debut = ?").bind(ev.date_debut).all()).results.filter((x) => x.url === ev.url || (n(x.titre) && (n(x.titre).includes(n(ev.titre)) || n(ev.titre).includes(n(x.titre))))); } catch (e) {}
  const vus = new Map();
  for (const x of pairs) { const t = (x.source || "") + " " + (x.url || ""); const s0 = SITES.find(([re]) => re.test(t)); if (!s0) continue; if (s0[2] === "x") continue; if (s0[1]) vus.set(s0[1], s0[2]); else if (x.source) vus.set(x.source, null); }
  const liste = [...vus].map(([nom, u]) => u ? `<a href="${u}" target="_blank" rel="noopener">${esc(nom)}</a>` : esc(nom));
  return debut + "</p></div>" + st; // Karl, 09/12/2026 : plus de « Retrouvez aussi cette sortie sur… » (risqué)
  const seulPV = false;
  const fin = seulPV ? ` Retrouvez aussi l’agenda complet du Vendômois sur ${liste[0]}.` : ` Retrouvez aussi cette sortie sur ${liste.length > 1 ? liste.slice(0, -1).join(", ") + " et " + liste[liste.length - 1] : liste[0]}.`;
  return debut + fin + "</p></div>" + st;
}

// ===== Météo du jour (Karl, 09/12/2026) : carte du fil « L'actu », données Open-Meteo, lien radar Pleinchamp =====
const RADAR = "https://www.pleinchamp.com/meteo/detail-radar/41100-vendome";
async function meteoJour(env) {
  const c = await cLire(env, "meteoj2:vendome"); if (c) return c;
  const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=47.7929&longitude=1.0656&current=temperature_2m&hourly=temperature_2m,weather_code,precipitation_probability,cloud_cover&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=Europe%2FParis&forecast_days=1");
  if (!r.ok) return null; const d = await r.json(); const D = d.daily || {}, H = d.hourly || {};
  if (!D.time || !H.time) return null;
  // Le temps qui marque la journée (Karl, 09/12/2026 : « pas de pluie s'il ne pleut pas vraiment ») : on regarde chaque heure de 8 h à 19 h,
  // la pluie, la neige ou l'orage ne comptent que si leur probabilité atteint 40 %, sinon on garde le ciel (nuages ou soleil)
  const ciel = (nu) => (nu < 25 ? 0 : nu < 55 ? 1 : nu < 85 ? 2 : 3);
  const vrai = (i) => { const w = H.weather_code[i], p = (H.precipitation_probability || [])[i] ?? 100; return w >= 51 && p < 40 ? ciel((H.cloud_cover || [])[i] ?? 90) : w; };
  const idx = H.time.map((t, i) => [Number(t.slice(11, 13)), i]).filter(([h]) => h >= 8 && h <= 19).map(([, i]) => i);
  const n = {}; for (const i of idx) { const w = vrai(i); const g = w >= 95 ? 95 : w >= 71 && w <= 77 ? 71 : w >= 51 ? 61 : w; n[g] = (n[g] || 0) + 1; }
  // précipitations sur au moins 3 heures : elles marquent la journée ; sinon le ciel le plus fréquent
  const pr = [95, 71, 61].find((g) => (n[g] || 0) >= 3);
  const code = pr != null ? (pr === 61 && (n[61] || 0) >= 7 ? 63 : pr) : Number(Object.entries(n).filter(([g]) => g < 51).sort((x, y) => y[1] - x[1])[0]?.[0] ?? 3);
  const h = (hh) => { const i = H.time.findIndex((t) => t.endsWith("T" + hh + ":00")); return i < 0 ? null : { t: Math.round(H.temperature_2m[i]), c: vrai(i) }; };
  const max = Math.round(D.temperature_2m_max[0]), min = Math.round(D.temperature_2m_min[0]);
  const o = { code, max, min, froid: max <= 6, pluie: D.precipitation_probability_max ? D.precipitation_probability_max[0] : null, vent: D.wind_speed_10m_max ? Math.round(D.wind_speed_10m_max[0]) : null, now: d.current ? Math.round(d.current.temperature_2m) : null, h: [["Matin", h("09")], ["Midi", h("13")], ["Soir", h("18")]] };
  await cEcrire(env, "meteoj2:vendome", o, 1); return o;
}
const libMeteo = (m) => { const M = METEO[m.code] || ["🌤️", "Temps variable"]; const t = m.code === 3 ? "Ciel gris" : M[1]; const f = m.max <= 6 ? "froid" : m.min <= 4 ? "frais" : ""; return [M[0], t + (f && m.code < 51 ? (m.code <= 1 ? ", mais " + f : " et " + f) : "")]; };
function meteoCarte(m, lien) {
  const M = libMeteo(m); const c = m.code;
  const ciel = c <= 1 ? "soleil" : c <= 3 || c === 45 || c === 48 ? "gris" : c >= 71 && c <= 77 ? "neige" : c >= 95 ? "orage" : "pluie";
  const gouttes = ciel === "pluie" || ciel === "orage" ? `<span class="mt-pl">${Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 7.3 + 3) % 100}%;animation-delay:${(i * 0.23) % 1.4}s"></i>`).join("")}</span>` : ciel === "neige" ? `<span class="mt-pl mt-ng">${Array.from({ length: 12 }, (_, i) => `<i style="left:${(i * 8.7 + 4) % 100}%;animation-delay:${(i * 0.37) % 3}s"></i>`).join("")}</span>` : "";
  const hs = m.h.filter((x) => x[1]).map(([n, x]) => `<span><small>${n}</small><span class="mt-ji">${(METEO[x.c] || ["🌤️"])[0]}</span><em>${x.t}°</em></span>`).join("");
  return `<a class="tc tc-mt mt-${ciel}" href="${lien || RADAR}"${lien ? "" : ' target="_blank" rel="noopener"'}>${gouttes}<span class="mt-k">La météo du jour · Vendôme</span><span class="mt-h"><span class="mt-e">${M[0]}</span><span class="mt-t"><strong>${m.min}°<span class="mt-sl">/</span>${m.max}°</strong><small>${esc(M[1])}${m.now != null ? ` · ${m.now}° en ce moment` : ""}</small></span></span>${hs ? `<span class="mt-j">${hs}</span>` : ""}<span class="mt-c">${m.pluie != null ? `<span>💧 Pluie ${m.pluie} %</span>` : ""}${m.vent != null ? `<span>🌬️ Vent ${m.vent} km/h</span>` : ""}</span><span class="mt-r"><u></u>${lien ? "La météo du jour et le radar ›" : "Voir le radar en temps réel ›"}</span></a>
<style>.tc-mt{display:flex;flex-direction:column;border-radius:18px;padding:16px;text-decoration:none;box-sizing:border-box;overflow:hidden}.tc.tc-mt,.tc-mt{position:relative;color:#fff;border:0;background:linear-gradient(165deg,#1e5fbf,#5aa3e8 60%,#9fd0f5);gap:10px;justify-content:space-between}.mt-gris{background:linear-gradient(165deg,#3d4b63,#6f7f99 60%,#a9b6c9)!important}.mt-pluie{background:linear-gradient(165deg,#1c2b47,#3a5378 60%,#6886ad)!important}.mt-orage{background:linear-gradient(165deg,#15132b,#3a2f5c 60%,#655a8c)!important}.mt-neige{background:linear-gradient(165deg,#5d7ea6,#a9c3df 60%,#e6eff8)!important}
.mt-k{font:900 12px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.5px;opacity:.95;position:relative}.mt-h{display:flex;align-items:center;gap:12px;position:relative}.mt-e{font-size:62px;line-height:1;filter:drop-shadow(0 6px 10px rgba(0,0,0,.25));animation:mtf 3.5s ease-in-out infinite}.mt-t strong{display:block;font:900 40px/1 Figtree,sans-serif}.mt-sl{opacity:.55;margin:0 4px;font-weight:400}.mt-t small{display:block;margin-top:5px;font:700 14px Figtree,sans-serif;opacity:.95}
.mt-j{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;position:relative}.mt-j span{background:rgba(255,255,255,.16);border-radius:12px;padding:6px 4px;text-align:center;backdrop-filter:blur(2px)}.mt-j small{display:block;font:800 11px Figtree,sans-serif;text-transform:uppercase;opacity:.9}.mt-j .mt-ji{display:block;font-size:24px;line-height:1.3;background:none!important;padding:0!important;border:0!important;box-shadow:none!important;backdrop-filter:none}.mt-j>span>small{background:none!important;padding:0!important}.mt-j em{font:900 15px Figtree,sans-serif;font-style:normal}
.mt-c{display:flex;flex-wrap:wrap;gap:6px;position:relative}.mt-c span{font:800 12.5px Figtree,sans-serif;background:rgba(11,26,63,.28);border-radius:99px;padding:4px 10px}
.mt-r{position:relative;display:inline-flex;align-items:center;gap:8px;align-self:flex-start;background:#fff;color:#0b1a3f;border-radius:99px;padding:8px 14px;font:900 13.5px Figtree,sans-serif}.mt-r u{width:9px;height:9px;border-radius:50%;background:#d7141a;box-shadow:0 0 0 0 rgba(215,20,26,.6);animation:mtp 1.6s infinite}
.mt-pl{position:absolute;inset:0;overflow:hidden;pointer-events:none}.mt-pl i{position:absolute;top:-20px;width:2px;height:16px;background:linear-gradient(transparent,rgba(255,255,255,.7));animation:mtd 1.4s linear infinite}.mt-ng i{width:6px;height:6px;border-radius:50%;background:#fff;opacity:.85;animation:mtn 3s linear infinite}
@keyframes mtf{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}@keyframes mtp{70%{box-shadow:0 0 0 9px rgba(215,20,26,0)}100%{box-shadow:0 0 0 0 rgba(215,20,26,0)}}@keyframes mtd{to{transform:translateY(520px)}}@keyframes mtn{to{transform:translate(18px,520px)}}
@media(prefers-reduced-motion:reduce){.mt-e,.mt-r u,.mt-pl i{animation:none}.mt-pl{display:none}}</style>`;
}

// Article météo du jour (Karl, 09/12/2026) : un seul article, remis à jour chaque jour avec la vraie prévision, lien radar Pleinchamp
export async function articleMeteo(env) {
  const m = await meteoJour(env); if (!m) return "pas de météo";
  const M = libMeteo(m); const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const date = `${JOURS[p.getDay()].toLowerCase()} ${p.getDate()} ${MOIS[p.getMonth()]}`;
  const slug = "meteo-du-jour-a-vendome";
  const titre = `La météo à Vendôme ce ${date} : ${M[1].toLowerCase()}, de ${m.min}° à ${m.max}°`;
  const chapo = `Parapluie ou lunettes de soleil ? Voici la météo du jour à Vendôme et alentours, et le radar en temps réel pour suivre les nuages minute par minute.`;
  const hs = m.h.filter((x) => x[1]).map(([n, x]) => `- ${n} : ${(METEO[x.c] || ["", "variable"])[1].toLowerCase()}, ${x.t}°`).join("\n");
  const texte = `Bonjour Vendôme ! Avant de sortir, un petit coup d'œil au ciel : aujourd'hui, ${M[1].toLowerCase()}, avec des températures de ${m.min}° à ${m.max}°.\n\n## La journée heure par heure\n${hs}${m.pluie != null ? `\n- Risque de pluie : ${m.pluie} %` : ""}${m.vent != null ? `\n- Vent jusqu'à ${m.vent} km/h` : ""}\n\n## Le radar en temps réel\nUne averse arrive ? Le soleil revient ? Suivez les nuages en direct au-dessus de Vendôme : [Voir le radar en temps réel](${RADAR})\n\n## Et aujourd'hui, on fait quoi ?\nQu'il pleuve ou qu'il fasse beau, il y a toujours une bonne idée près de chez vous : retrouvez les [sorties du jour dans l'agenda](/vendome#agenda) et nos [commerçants](/vendome#commercants).\n\nBelle journée à tous !`;
  const ex = await env.DB.prepare("SELECT id, substr(publie_le,1,10) j FROM articles WHERE ville='vendome' AND slug = ?").bind(slug).first();
  if (!ex) { await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, emoji, statut, origine, publie_le) VALUES ('vendome', ?, 'pratique', ?, ?, ?, 'Open-Meteo', '🌦️', 'publie', 'robot:meteo', datetime('now'))").bind(slug, titre, chapo, texte).run(); return "créé"; }
  const auj = new Date().toISOString().slice(0, 10);
  await env.DB.prepare(`UPDATE articles SET titre = ?, chapo = ?, texte = ?${ex.j !== auj ? ", publie_le = datetime('now')" : ""} WHERE id = ?`).bind(titre, chapo, texte, ex.id).run();
  return ex.j !== auj ? "nouveau jour" : "à jour";
}

async function meteoBloc(env) {
  const m = await meteoJour(env).catch(() => null); if (!m) return `<p><a class="mt-gros" href="${RADAR}" target="_blank" rel="noopener">Voir le radar en temps réel ›</a></p>`;
  return `<div class="mt-art">${meteoCarte(m)}</div><p class="mt-gb"><a href="${RADAR}" target="_blank" rel="noopener">🛰️ Voir le radar en temps réel</a></p><style>.mt-gb{text-align:center;margin:0 0 20px}.mt-gb a{display:inline-block;background:#d7141a;color:#fff!important;text-decoration:none;font:900 17px Figtree,sans-serif;padding:13px 24px;border-radius:99px;box-shadow:0 6px 16px rgba(215,20,26,.3)}</style><style>.mt-art{max-width:460px;margin:16px auto 22px}.mt-art .tc-mt{min-height:380px;box-shadow:0 10px 26px rgba(11,26,63,.18)}.mt-art .mt-e{font-size:72px}</style>`;
}

// Commerçant du jour : vrai tour de rôle, le moins récemment mis en avant passe (Karl, 10/12/2026 : promesse « au moins une fois par mois »)
async function cdjDuJour(env, cg, auj) {
  const j = auj.toISOString().slice(0, 10);
  try {
    const d = await env.DB.prepare("SELECT valeur FROM cache WHERE cle = ?").bind("cdj:" + j).first();
    const deja = d && cg.find((r) => r.siret === d.valeur); if (deja) return deja;
    const last = {}; const rs = await env.DB.prepare("SELECT cle, valeur FROM cache WHERE cle LIKE 'cdjlast:%'").all();
    for (const x of rs.results || []) last[x.cle.slice(8)] = x.valeur;
    const r = [...cg].sort((a, b) => String(last[a.siret] || "").localeCompare(String(last[b.siret] || "")) || String(a.siret).localeCompare(String(b.siret)))[0];
    await env.DB.batch([env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES (?, ?, ?)").bind("cdj:" + j, r.siret, Date.now() + 3 * 864e5),
      env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES (?, ?, ?)").bind("cdjlast:" + r.siret, j, Date.now() + 400 * 864e5)]);
    return r;
  } catch (e) { return cg[Math.floor(auj.getTime() / 864e5) % cg.length]; }
}

// Seuls les commerçants qui se sont inscrits eux-mêmes sont affichés au public (Karl, 10/12/2026 : « comme ça on ne froisse personne »). Le back-office garde la liste complète pour le démarchage.
export const inscrit = (r) => !!r.gere;

// Carte « Chers commerçants, inscrivez-vous, c'est gratuit ! » au format d'une façade (Karl, 10/12/2026), toujours affichée à la fin de la liste.
const CARTE_INVITE = `<article class="an-c an-inv" data-f="" data-q="inscrire commerce gratuit"><a href="/vendome/proposer?type=commerce" class="inv-a"><span class="inv-store"></span><span class="inv-fest"></span><span class="inv-m"><span class="inv-t">Chers commerçants,</span><span class="inv-s">inscrivez-vous !</span><span class="inv-g">C'est <b>gratuit</b> · 2 minutes</span></span><span class="inv-b">Je m'inscris →</span></a></article><style>.an-c.an-inv{container-type:inline-size;border:2px dashed #d7141a;border-radius:16px;overflow:hidden;background:#0b1a3f;transition:transform .25s,box-shadow .25s;padding:0!important}.an-inv:hover{transform:translateY(-5px) rotate(-.6deg);box-shadow:0 14px 30px rgba(215,20,26,.25)}.an-inv .inv-a{position:relative;display:flex!important;flex-direction:column;align-items:center;aspect-ratio:16/9;margin:0!important;padding:0 0 3.4cqw!important;border:0!important;border-radius:0!important;background:radial-gradient(ellipse at 50% 120%,#1d3270,#0b1a3f 70%)!important;text-decoration:none!important;box-sizing:border-box;text-align:center;overflow:hidden}.inv-store{display:block;width:100%;height:11cqw;flex:none;background:repeating-linear-gradient(90deg,#d7141a 0 6.25cqw,#fff 6.25cqw 12.5cqw)}.inv-fest{display:block;width:100%;height:3.2cqw;flex:none;background:radial-gradient(circle at 50% 0,#d7141a 3.1cqw,transparent 3.2cqw) -3.125cqw 0/12.5cqw 100% repeat-x,radial-gradient(circle at 50% 0,#fff 3.1cqw,transparent 3.2cqw) 3.125cqw 0/12.5cqw 100% repeat-x;transform-origin:top;animation:invS 2.8s ease-in-out infinite}@keyframes invS{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.3)}}.inv-m{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:0}.inv-t{font:800 5.2cqw/1 Figtree,sans-serif;color:#fff}.inv-s{font:700 13cqw/.9 Caveat,cursive;color:#ff5a5f;margin:.4cqw 0 .8cqw;transform:rotate(-3deg);text-shadow:0 .6cqw 1.6cqw rgba(0,0,0,.35)}.inv-g{font:600 3.7cqw/1 Figtree,sans-serif;color:#c9d2e6}.inv-g b{color:#fff}.inv-b{flex:none;background:#d7141a;color:#fff;border-radius:99px;padding:1.5cqw 5cqw;font:800 3.9cqw/1.1 Figtree,sans-serif;box-shadow:0 1cqw 2.4cqw rgba(0,0,0,.3);animation:invB 2.4s ease-in-out infinite}@keyframes invB{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}</style>`;

// 📣 Les offres du moment (Karl, 10/12/2026) : seulement quand au moins un commerçant a une offre en cours
const OFL = { promo: "🔥 Promo", remise: "💸 Remise", bon: "🎟️ Bon d'achat", flyer: "📄 Flyer du moment", nouveau: "✨ Nouveauté" };
export function offresH(rows) {
  const L = (rows || []).filter((r) => r.offre && OFL[r.offre.ty]);
  if (!L.length) return "";
  return `<div class="ofm"><div class="ofm-h"><span class="ofm-p">●</span><h3>Les offres du moment</h3><small>${L.length > 1 ? "chez vos commerçants" : "chez votre commerçant"}</small></div><div class="ofm-l">${L.map((r) => `<a class="ofm-c" href="?c=${encodeURIComponent(r.siret || "")}#commercants" data-s="${esc(r.siret || "")}"><span class="ofm-v"${r.offre.img ? ` style="background-image:url('${esc(r.offre.img).replace(/'/g, "%27")}')"` : ""}><i>${OFL[r.offre.ty]}</i></span><span class="ofm-b"><b>${esc(r.offre.tx || OFL[r.offre.ty])}</b><em>${esc(r.nomA)} · jusqu'au ${esc(r.offre.fin.slice(8, 10) + "/" + r.offre.fin.slice(5, 7))}</em></span></a>`).join("")}</div></div>
<style>.ofm{margin:6px 0 18px;padding:14px;border-radius:18px;background:linear-gradient(135deg,#fff5f5,#fff);border:1.5px solid #f3c4c6}.ofm-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin:0 2px 10px}.ofm-h h3{font:900 20px Figtree,sans-serif;color:#0b1a3f;margin:0}.ofm-h small{color:#667;font:600 13.5px Figtree,sans-serif}@media(max-width:560px){.ofm-h small{flex-basis:100%;padding-left:22px}}.ofm-p{color:#d7141a;font-size:14px;animation:ofmP 1.4s ease-in-out infinite}@keyframes ofmP{50%{opacity:.25}}
.ofm-l{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x mandatory;padding-bottom:2px}.ofm-l::-webkit-scrollbar{display:none}
.ofm-c{flex:0 0 270px;scroll-snap-align:start;display:flex;gap:12px;align-items:center;background:#fff;border-radius:14px;padding:8px;text-decoration:none;color:#0b1a3f;box-shadow:0 4px 14px rgba(11,26,63,.08);transition:transform .2s,box-shadow .2s}.ofm-c:hover{transform:translateY(-3px);box-shadow:0 10px 22px rgba(215,20,26,.18)}
.ofm-v{flex:0 0 78px;height:78px;border-radius:10px;background:linear-gradient(135deg,#e21a20,#a30e13) center/cover;display:flex;align-items:flex-end;justify-content:center;padding:5px;box-sizing:border-box}.ofm-v i{font:900 9.5px Figtree;font-style:normal;background:#fff;color:#d7141a;border-radius:99px;padding:3px 6px;text-transform:uppercase;letter-spacing:.03em;white-space:nowrap}
.ofm-v[style*=url]{background-size:contain;background-repeat:no-repeat;background-color:#0b1a3f}.ofm-b{display:grid;gap:4px;min-width:0}.ofm-b b{font:800 16px/1.2 "Roboto Condensed",Figtree,sans-serif;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ofm-b em{font:600 12.5px Figtree;font-style:normal;color:#667;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(prefers-reduced-motion:reduce){.ofm-p{animation:none}}</style>
<script>document.addEventListener("click",function(e){var a=e.target.closest(".ofm-c");if(!a)return;var c=document.querySelector('.an-c[data-s="'+a.dataset.s.replace(/"/g,"")+'"]');if(c){e.preventDefault();c.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(function(){c.click()},450)}})</script>`;
}
