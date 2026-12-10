// Les associations de Vendôme (Karl, 04/12/2026 : « toutes les infos, toutes les sources, un max de visuels, leur logo a minima »).
// Sources : Journal officiel des associations (toutes les déclarations publiées pour Vendôme : nom, objet, domaine, site),
// OpenStreetMap (clubs et lieux associatifs avec leur site), puis le logo et l'image de partage de leur propre site.
// Vie privée : le siège d'une asso est souvent le domicile d'un bénévole, on n'affiche jamais l'adresse.
import { cLire, cEcrire } from "./kv.js";
import { visuelsSite } from "./commerces.js";

const DDL = `CREATE TABLE IF NOT EXISTS assos (rna TEXT PRIMARY KEY, ville TEXT NOT NULL, titre TEXT, objet TEXT, domaine TEXT, sous TEXT, site TEXT,
  creation TEXT, derniere TEXT, lat REAL, lon REAL, logo TEXT, photo TEXT, vis INTEGER NOT NULL DEFAULT 0, maj TEXT NOT NULL DEFAULT (datetime('now')))`;
const JO = "https://journal-officiel-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/jo_associations/exports/json";
const UA = { "user-agent": "Kokoricool-Gazette/1.0 (kokoricool.fr)" };
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\b(association|asso|amicale|club|les|le|la|l|de|du|des|d|et|vendome|vendomois|vendomoise)\b/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const jolie = (t) => { t = String(t || "").trim().replace(/\.$/, ""); return t === t.toUpperCase() ? t.toLowerCase().replace(/(^|[\s'(/-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(De|Du|Des|La|Le|Les|Et|D'|L'|En|Au|Aux|À|Pour|Sur)\b/g, (m) => m.toLowerCase()).replace(/^./, (c) => c.toUpperCase()) : t; };
const nc = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
async function schema(env) { await env.DB.prepare(DDL).run(); try { await env.DB.prepare("ALTER TABLE assos ADD COLUMN commune TEXT").run(); } catch (x) {} }
const estVendome = (a) => !a.commune || a.commune === "Vendôme";
const maj1 = (t) => { t = String(t || "").trim(); return t.charAt(0).toUpperCase() + t.slice(1); };

async function etapeJo(env, e) {
  // Vendôme + les communes à 20 km (Karl, 10/12/2026 : « rajoute celles des villes aux alentours »)
  const cs = [{ nom: "Vendôme", insee: "41269" }, ...(((await cLire(env, "communes20").catch(() => null)) || []).filter((c) => c.nom !== "Vendôme"))];
  const parNom = new Map(cs.map((c) => [nc(c.nom), c]));
  const ou = encodeURIComponent(`commune_actuelle in (${cs.map((c) => '"' + c.nom.replace(/"/g, "") + '"').join(",")}) or codepostal_actuel = "41100"`);
  const r = await fetch(`${JO}?where=${ou}&select=numero_rna,titre,objet,typeavis,dateparution,datedeclaration,siteweb,domaine_activite_libelle_categorise,commune_actuelle,codepostal_actuel,geo_point&limit=-1`, { headers: UA, signal: AbortSignal.timeout(25000) });
  if (!r.ok) { e.err = "JO " + r.status; return; }
  const lignes = await r.json();
  const par = new Map();
  for (const x of lignes) {
    const cm = parNom.get(nc(x.commune_actuelle)) || (!x.commune_actuelle && x.codepostal_actuel === "41100" ? cs[0] : null);
    if (!cm || String(x.codepostal_actuel || "").slice(0, 2) !== String(cm.insee).slice(0, 2)) continue; // homonymes d'autres départements écartés
    const k = x.numero_rna || "t:" + norm(x.titre);
    if (!k || k === "t:") continue;
    const a = par.get(k) || { rna: k, dissoute: false, creation: "", derniere: "", commune: cm.nom };
    if (x.typeavis === "Dissolution") a.dissoute = true;
    if (x.typeavis === "Création") a.creation = x.datedeclaration || x.dateparution;
    if (!a.derniere || x.dateparution > a.derniere) {
      a.derniere = x.dateparution;
      if (x.titre) a.titre = x.titre;
      a.commune = cm.nom;
      if (x.objet) a.objet = x.objet;
      if (x.geo_point) { a.lat = x.geo_point.lat; a.lon = x.geo_point.lon; }
    }
    a.titre = a.titre || x.titre; a.objet = a.objet || x.objet;
    if (x.siteweb) a.site = x.siteweb;
    const d = (x.domaine_activite_libelle_categorise || [])[0];
    if (d) { a.domaine = d.split("/")[0]; a.sous = d.split("/")[1] || ""; }
    par.set(k, a);
  }
  const garde = [...par.values()].filter((a) => !a.dissoute && a.titre);
  await env.DB.prepare("DELETE FROM assos WHERE ville = 'vendome'").run();
  const st = garde.map((a) => env.DB.prepare("INSERT OR REPLACE INTO assos (rna, ville, titre, objet, domaine, sous, site, creation, derniere, lat, lon, commune) VALUES (?, 'vendome', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(a.rna, jolie(a.titre), a.objet ? maj1(a.objet).slice(0, 600) : null, a.domaine || null, a.sous || null, a.site || null, a.creation || null, a.derniere || null, a.lat ?? null, a.lon ?? null, a.commune || "Vendôme"));
  for (let i = 0; i < st.length; i += 50) await env.DB.batch(st.slice(i, i + 50));
  e.jo = { communes: cs.length, parCommune: Object.fromEntries(Object.entries(garde.reduce((m, a) => ((m[a.commune] = (m[a.commune] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, 15)), declarations: lignes.length, assos: par.size, actives: garde.length, avecSite: garde.filter((a) => a.site).length };
  e.phase = "osm";
}

// Clubs, salles et lieux associatifs de Vendôme dans OpenStreetMap : on récupère leur site quand le JO ne l'a pas
async function etapeOsm(env, e) {
  const q = `[out:json][timeout:50];area["ref:INSEE"="41269"]["boundary"="administrative"]->.a;(nwr(area.a)["club"]["name"];nwr(area.a)["sport"]["name"]["website"];nwr(area.a)["amenity"~"^(community_centre|social_centre|arts_centre)$"]["name"];nwr(area.a)["office"~"^(association|ngo|charity)$"]["name"];);out center tags;`;
  let j = null;
  for (const u of ["https://overpass.openstreetmap.fr/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass-api.de/api/interpreter"]) {
    try { const r = await fetch(u, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { ...UA, "content-type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(25000) }); if (r.ok) { j = await r.json(); break; } } catch (x) {}
  }
  e.phase = "visuels";
  if (!j) { e.errOsm = "osm indisponible"; return; }
  const osm = (j.elements || []).map((x) => ({ nom: x.tags.name, site: x.tags.website || x.tags["contact:website"] || "", logo: x.tags.logo || "", fb: x.tags["contact:facebook"] || "" })).filter((o) => o.site || o.logo);
  const { results: rows } = await env.DB.prepare("SELECT rna, titre FROM assos WHERE ville = 'vendome' AND (commune IS NULL OR commune = 'Vendôme')").all();
  const st = [];
  for (const o of osm) {
    const no = norm(o.nom);
    if (no.length < 4) continue;
    const m = rows.find((r) => { const n = norm(r.titre); return n && (n === no || (n.length > 5 && (n.includes(no) || no.includes(n)))); });
    if (m) st.push(env.DB.prepare("UPDATE assos SET site = COALESCE(site, NULLIF(?, '')), logo = COALESCE(logo, NULLIF(?, '')) WHERE rna = ?").bind(o.site || o.fb, /^https?:\/\/.+\.(png|jpe?g|webp|svg)/i.test(o.logo) ? o.logo : "", m.rna));
  }
  if (st.length) await env.DB.batch(st);
  e.osm = { lieux: osm.length, relies: st.length };
}

async function etapeVisuels(env, e) {
  const { results: rows } = await env.DB.prepare("SELECT rna, site, logo FROM assos WHERE ville = 'vendome' AND site IS NOT NULL AND vis = 0 LIMIT 10").all();
  if (!rows.length) { e.phase = "fini"; e.fini = new Date().toISOString(); return; }
  await Promise.all(rows.map(async (a) => {
    let logo = a.logo || "", photo = "";
    try { if (!/facebook\.com|instagram\.com/i.test(a.site)) { const v = await visuelsSite(a.site); logo = logo || v.logo || ""; photo = v.photo || ""; } } catch (x) {}
    if (/linktr\.ee|linktree|wix(static)?\.com\/favicon|squarespace|mystrikingly|favicon\.ico$|wordpress\.com\/i\/|s\.w\.org/i.test(logo)) logo = "";
    await env.DB.prepare("UPDATE assos SET logo = NULLIF(?, ''), photo = NULLIF(?, ''), vis = 1 WHERE rna = ?").bind(logo, photo, a.rna).run();
  }));
  e.vis = (e.vis || 0) + rows.length;
}

export async function robotAssosVille(env) {
  await schema(env);
  let e = (await cLire(env, "assos:etat")) || { phase: "jo" };
  if (!e.v5) e = { phase: "jo" };
  e.v5 = 1;
  if (e.phase === "fini") { if (Date.now() - Date.parse(e.fini) < 7 * 864e5) return e; e = { phase: "jo" }; }
  if (await cLire(env, "assos:verrou")) return e;
  await cEcrire(env, "assos:verrou", 1, 0.02);
  try {
    if (e.phase === "jo") await etapeJo(env, e);
    else if (e.phase === "osm") await etapeOsm(env, e);
    else if (e.phase === "visuels") await etapeVisuels(env, e);
  } catch (x) { e.err = String(x).slice(0, 160); }
  await cEcrire(env, "assos:etat", e, 24 * 30);
  await env.DB.prepare("DELETE FROM cache WHERE cle = 'assos:verrou'").run();
  return e;
}

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// Familles : d'après le domaine déclaré au Journal officiel, le nom et l'objet (beaucoup d'assos sont rangées en « Domaines divers »)
const DOM = [
  ["Sport", "⚽", /sport|foot|basket|tennis|judo|karat|gym|p[ée]tanque|cyclo|\bv[ée]lo|rando|marche|natation|nage|rugby|handball|volley|athl[ée]|boxe|yoga|escrime|\btir\b|golf|[ée]quitation|cheval|aviron|cano[ëe]|kayak|badminton|roller|skate|musculation|fitness|arts martiaux|aïkido|taekwondo|plein air|\bcourses? (à pied|nature)|trail|triathlon|billard|bowling|[ée]checs|\bmoto|\bauto(mobile)?s?\b|karting|plong[ée]e|danse sportive|baignade/],
  ["Culture & musique", "🎭", /cultur|musique|musical|chorale|choral|chant|th[ée][âa]tre|cin[ée]ma|\bart(s|istes?|istique)?\b|peinture|danse|festival|concert|photo|litt[ée]ra|livre|lecture|po[ée]sie|orchestre|harmonie|fanfare|spectacle|cirque|exposition|sculpture/],
  ["Patrimoine & histoire", "🏰", /patrimoine|histoire|historique|archives|monument|mus[ée]e|g[ée]n[ée]alogie|tourisme|ch[âa]teau|abbaye/],
  ["Solidarité & santé", "🤝", /solidar|caritati|humanitaire|entraide|\baide\b|aider|social|sant[ée]|malad|handicap|cancer|\bdons?\b|b[ée]n[ée]vol|secours|insertion|pr[ée]vention|soins|m[ée]dico|personnes [âa]g[ée]es|famille/],
  ["École & jeunesse", "🎒", /[ée]cole|[ée]l[èe]ves|parents|coll[èe]ge|lyc[ée]e|[ée]ducation|formation|jeunes|jeunesse|enfant|scout|[ée]tudiant/],
  ["Nature & animaux", "🌿", /animaux|animal|\bchats?\b|chiens?\b|nature|environnement|jardin|p[êe]che|chasse|cadre de vie|[ée]colog|biodiversit|oiseau|apicult|abeille|potager/],
  ["Mémoire & anciens combattants", "🎖️", /anciens combattants|m[ée]moire|souvenir|militaire|arm[ée]e|r[ée]sistance|d[ée]port[ée]/],
  ["Loisirs & fêtes", "🎉", /loisir|f[êe]te|comit[ée] des f[êe]tes|amicale|club|\bjeux?\b|animation|soci[ée]t[ée] de|rencontre|convivial/],
  ["Citoyenneté & vie locale", "🗳️", /d[ée]fense|droits|politique|citoyen|quartier|riverain|locataire|consommat|vie locale|d[ée]veloppement local|[ée]conomi|commer[çc]|emploi|entreprise/],
  ["Spiritualité", "🕊️", /religi|spirituel|paroisse|[ée]glise|culte|philosophi/],
];
const dom = (a) => { const t = [a.domaine, a.sous, a.titre, a.objet].join(" ").toLowerCase(); const x = DOM.find(([, , re]) => re.test(t)); return x ? [x[0], x[1]] : ["Autres", "🤝"]; };
const COUL = ["#d7141a", "#0b1a3f", "#1f6feb", "#2e8b57", "#c9761a", "#7a3fb0"];
const ts = (s) => String(s || "");
const court = (t, n) => { t = ts(t); return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, "") + "…" : t; };
const urlOk = (u) => (/^https?:\/\//i.test(u || "") ? u : u ? "https://" + u : "");

export async function assosListe(env, n = 0) {
  try {
    await schema(env);
    const { results } = await env.DB.prepare(`SELECT * FROM assos WHERE ville = 'vendome' AND (derniere >= date('now','-10 years') OR site IS NOT NULL) ORDER BY (logo IS NOT NULL) DESC, (site IS NOT NULL) DESC, derniere DESC${n ? " LIMIT " + n : ""}`).all();
    return results;
  } catch (e) { return []; }
}
export async function assosCompte(env) { try { return (await env.DB.prepare("SELECT COUNT(*) n FROM assos WHERE ville = 'vendome' AND (commune IS NULL OR commune = 'Vendôme') AND (derniere >= date('now','-10 years') OR site IS NOT NULL)").first()).n || 0; } catch (e) { return 0; } }

// Une carte d'asso (gazette et annuaire)
export const familleAsso = (a) => dom(a);
export const famillesAssos = (rows) => { const m = {}; for (const a of rows) { const [f, e] = dom(a); m[f] = m[f] || [e, 0]; m[f][1]++; } return Object.entries(m).sort((a, b) => (a[0] === "Autres") - (b[0] === "Autres") || b[1][1] - a[1][1]); };
export function carteAsso(a, i = 0) {
  const [f, emo] = dom(a), c = COUL[i % COUL.length];
  const vis = a.logo
    ? `<div class="as-v as-lo"><img src="${esc(a.logo)}" alt="Logo ${esc(a.titre)}" loading="lazy" onerror="this.parentNode.classList.add('as-ko')"><span class="as-e">${emo}</span></div>`
    : a.photo
      ? `<div class="as-v as-ph" style="background-image:url('${esc(a.photo).replace(/'/g, "%27")}')"></div>`
      : `<div class="as-v" style="--c:${c}"><span class="as-e as-e1">${emo}</span><b>${esc(court(a.titre, 40))}</b></div>`;
  return `<article class="as-c" data-f="${esc(f)}" data-q="${esc((a.titre + " " + f + " " + ts(a.sous) + " " + ts(a.objet)).toLowerCase())}">${vis}<div class="as-b"><small>${emo} ${esc(f)}</small><h3>${esc(a.titre)}</h3></div></article>`;
}
export const ASSO_CSS = `.as-d>summary{list-style:none;cursor:pointer;font:700 13.5px Figtree,sans-serif;color:#0b1a3f;display:flex;justify-content:space-between;align-items:center;margin-top:4px}.as-d>summary::-webkit-details-marker{display:none}.as-d>summary::after{content:"";width:8px;height:8px;border-right:2.2px solid #d7141a;border-bottom:2.2px solid #d7141a;transform:rotate(45deg);margin:-4px 4px 0 0;transition:transform .2s}.as-d[open]>summary::after{transform:rotate(-135deg);margin-top:4px}.as-d[open]>summary{margin-bottom:8px}.as-b h3{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.as-c{position:relative;border:1.5px solid #dde1ea;border-radius:16px;overflow:hidden;background:#fff;display:flex;flex-direction:column;transition:transform .25s,box-shadow .25s;padding:0!important}.as-c:hover{transform:translateY(-5px);box-shadow:0 14px 30px rgba(11,26,63,.12)}
.as-v{position:relative;height:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:color-mix(in srgb,var(--c,#0b1a3f) 10%,#fff);text-align:center;padding:10px;border-bottom:1.5px solid #eef0f4}
.as-v b{font:800 15px/1.15 'Roboto Condensed',Figtree,sans-serif;color:#0b1a3f;margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.as-e{font-size:34px}.as-lo{background:#fff}.as-lo img{max-width:80%;max-height:92px;object-fit:contain}.as-lo .as-e{display:none}.as-ko img{display:none}.as-ko .as-e{display:block}
.as-ph{background:#eef0f4 center/cover}
.as-b{padding:12px 14px 14px;display:flex;flex-direction:column;flex:1}.as-b small{font:800 11px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#d7141a}
.as-b h3{font:800 17px/1.2 'Roboto Condensed',Figtree,sans-serif;color:#0b1a3f;margin:5px 0 4px}.as-b p{font-size:13.5px;line-height:1.4;color:#444;margin:0 0 8px}
.as-l{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto}.as-l a{border:1.5px solid #0b1a3f;border-radius:99px;padding:5px 11px;font:700 12.5px Figtree,sans-serif;text-decoration:none;color:#0b1a3f}.as-l a:hover{background:#0b1a3f;color:#fff}.as-l .as-m{border-color:#d7141a;color:#d7141a}
.as-b em{position:absolute;top:8px;right:8px;background:#fff;border:1px solid #dde1ea;border-radius:99px;padding:2px 8px;font:700 11px Figtree,sans-serif;font-style:normal;color:#5a6378}`;

export async function pageAssos(env, tete, ENTETE, PIED) {
  const rows = (await assosListe(env)).filter(estVendome);
  const fams = {}; for (const a of rows) { const f = dom(a)[0]; fams[f] = (fams[f] || 0) + 1; }
  const ordre = Object.entries(fams).sort((a, b) => b[1] - a[1]);
  const emoF = (f) => (DOM.find((x) => x[0] === f) || [, "🤝"])[1];
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  return tete(`Les ${rows.length} associations de Vendôme · Kokoricool Vendôme`, `L'annuaire des associations de Vendôme : sport, culture, solidarité, loisirs… ce qu'elles font, leur site et comment les rejoindre.`) + ENTETE + `
<style>${ASSO_CSS}.an-h{margin:22px 0 6px}.an-h h1{font:900 clamp(26px,5vw,40px) 'Playfair Display',serif;margin:0;color:#0b1a3f}.an-h p{color:#444;margin:6px 0 0}
.an-r{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 10px}.an-r input{flex:1 1 260px;border:1.5px solid #dde1ea;border-radius:99px;padding:11px 18px;font:16px Figtree,sans-serif}
.an-f{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:6px;margin-bottom:12px}.an-f button{flex:0 0 auto;border:1.5px solid #dde1ea;background:#fff;border-radius:99px;padding:8px 14px;font:700 14px Figtree,sans-serif;cursor:pointer;color:#0b1a3f}.an-f button.on{background:#0b1a3f;color:#fff;border-color:#0b1a3f}
.as-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;margin-bottom:20px}.as-c.cache{display:none}
.as-plus{display:block;margin:0 auto 26px;border:1.5px solid #0b1a3f;background:#fff;border-radius:99px;padding:11px 22px;font:800 15px Figtree,sans-serif;color:#0b1a3f;cursor:pointer}
.an-s{font-size:12.5px;color:#666;margin:0 0 26px}.an-v{display:none;color:#666}</style>
<div class="an-h"><h1>Les associations de Vendôme</h1><p>${rows.length} associations actives à Vendôme (une déclaration au Journal officiel ces 10 dernières années, ou un site) : sport, culture, solidarité, loisirs… Elles font vivre la ville, allez les voir (et pourquoi pas, devenez bénévole) !</p></div>
<div class="an-r"><input type="search" id="asq" placeholder="Rechercher : foot, théâtre, danse, chorale, nom…" aria-label="Rechercher une association"></div>
<div class="an-f" id="asf"><button class="on" data-f="">Toutes (${rows.length})</button>${ordre.map(([f, n]) => `<button data-f="${esc(f)}">${emoF(f)} ${esc(f)} (${n})</button>`).join("")}</div>
<div class="as-g" id="asg">${rows.map(carteAsso).join("")}</div><button class="as-plus" id="asp" type="button">Voir plus d'associations</button><p class="an-v" id="asv">Aucune association trouvée. Il manque la vôtre ? <a href="/vendome/proposer?type=actu">Parlez-nous d'elle</a>.</p>
<p class="an-s">Sources : Journal officiel des associations (déclarations publiées pour Vendôme ; on garde les associations non dissoutes qui ont fait une déclaration ces 10 dernières années ou qui ont un site, les autres sont sans doute en sommeil), OpenStreetMap (© les contributeurs OpenStreetMap) ; logos et images issus des sites des associations elles-mêmes. Par respect pour les bénévoles, nous n'affichons pas l'adresse du siège. Une info à corriger, un logo à changer ? <a href="/vendome/proposer?type=actu">Dites-le-nous</a>.</p>
<script>(function(){var q=document.getElementById("asq"),f="",cs=[].slice.call(document.querySelectorAll(".as-c")),v=document.getElementById("asv"),p=document.getElementById("asp"),lim=48;function m(){var t=q.value.toLowerCase().trim(),n=0;cs.forEach(function(c){var ok=(!f||c.dataset.f===f)&&(!t||c.dataset.q.indexOf(t)>=0);if(ok)n++;c.classList.toggle("cache",!ok||n>lim)});v.style.display=n?"none":"block";p.style.display=n>lim?"block":"none"}
q.oninput=function(){lim=48;m()};p.onclick=function(){lim+=48;m()};document.getElementById("asf").onclick=function(e){var b=e.target.closest("button");if(!b)return;f=b.dataset.f;lim=48;[].forEach.call(this.children,function(x){x.classList.toggle("on",x===b)});m()};m()})();</script>
` + PIED(`${d.getDate()} ${["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][d.getMonth()]} ${d.getFullYear()}`) + `</body></html>`;
}

export async function pageAssosEssai(env, go) {
  let e = go ? await robotAssosVille(env) : await cLire(env, "assos:etat");
  const n = await assosCompte(env);
  let dist = []; try { dist = (await env.DB.prepare("SELECT substr(derniere,1,4) an, count(*) n FROM assos WHERE ville='vendome' GROUP BY an ORDER BY an").all()).results; } catch (x) {}
  return `<!doctype html><meta charset="utf-8"><title>Assos · contrôle</title><meta name="robots" content="noindex"><body style="font:15px system-ui;padding:16px"><h1>Associations de Vendôme : contrôle</h1><p>${n} associations en base.</p><!--DIST ${JSON.stringify(dist)}--><pre>${esc(JSON.stringify(e, null, 1))}</pre><!--${JSON.stringify(e)}--></body>`;
}

// Assos en menus déroulants par famille, sans logo (Karl, 09/12/2026 : « les logos servent à rien et moches », trop de scroll)
export function assosMenus(rows) {
  if (!rows.length) return "";
  const pc = {}; for (const a of rows) (pc[a.commune || "Vendôme"] ||= []).push(a);
  const cs = Object.entries(pc).sort((a, b) => (a[0] === "Vendôme" ? -1 : b[0] === "Vendôme" ? 1 : a[0].localeCompare(b[0], "fr")));
  if (cs.length < 2) return assosMenus1(rows);
  return `<label class="ann-cl asm-cl">📍 <select class="ann-c" aria-label="Choisir la commune" onchange="var v=this.value;[].forEach.call(document.querySelectorAll('.asm-b'),function(b){b.hidden=b.dataset.c!==v})">${cs.map(([c, L]) => `<option value="${esc(c)}">${esc(c)} (${L.length})</option>`).join("")}</select></label>${cs.map(([c, L], i) => `<div class="asm-b" data-c="${esc(c)}"${i ? " hidden" : ""}>${assosMenus1(L)}</div>`).join("")}<style>.asm-cl{display:inline-flex;align-items:center;gap:6px;margin:4px 0 12px;font:800 14px Figtree,sans-serif;color:#0b1a3f}.asm-cl .ann-c{border:1.5px solid #0b1a3f;border-radius:99px;padding:8px 14px;font:700 15px Figtree,sans-serif;color:#0b1a3f;background:#fff;max-width:80vw}</style>`;
}
function assosMenus1(rows) {
  const g = {}; for (const a of rows) { const [f, e] = dom(a); (g[f] ||= { e, L: [] }).L.push(a); }
  const cats = Object.entries(g).sort((a, b) => (a[0] === "Autres") - (b[0] === "Autres") || b[1].L.length - a[1].L.length);
  const li = (a) => `<details class="pq-l pq-d"><summary><b>${esc(a.titre)}</b><i>▾</i></summary><div class="pq-x">${a.objet ? `<p>${esc(court(a.objet, 300))}</p>` : ""}${a.creation ? `<p>📅 Créée en ${esc(String(a.creation).slice(0, 4))}</p>` : ""}${a.site ? `<p><a href="${esc(urlOk(a.site))}" target="_blank" rel="noopener">🌐 Site internet</a></p>` : ""}</div></details>`;
  const col = (part) => `<div class="pq-c">${part.map(([f, { e, L }]) => `<details class="sa-d"><summary>${e} ${esc(f)} <em>${L.length}</em></summary><div class="sa-l">${L.sort((a, b) => a.titre.localeCompare(b.titre, "fr")).map(li).join("")}</div></details>`).join("")}</div>`;
  return `<div class="pq asm">${col(cats.filter((x, i) => i % 2 === 0))}${col(cats.filter((x, i) => i % 2 === 1))}</div><style>.asm{grid-template-columns:1fr 1fr!important;margin-top:4px}.asm .pq-c{padding:6px 16px}.asm .pq-c>details:first-child{border-top:0}.asm .pq-d summary::before,.asm .sa-d>summary::before{content:none!important}@media(max-width:620px){.asm{display:block!important}.asm .pq-c{margin-bottom:0;border-radius:0}.asm .pq-c:first-child{border-radius:16px 16px 0 0;border-bottom:0}.asm .pq-c:last-child{border-radius:0 0 16px 16px;border-top:1px solid #eef0f4}}</style>`;
}
