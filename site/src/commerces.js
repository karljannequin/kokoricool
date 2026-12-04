// Liste des commerçants de Vendôme (Karl, 04/12/2026 : « ok pour les commerçants »).
// Croise deux sources publiques et gratuites :
//  1) le répertoire officiel des entreprises (Sirene, via recherche-entreprises.api.gouv.fr, sans clé) : établissements ACTIFS de la commune ;
//  2) OpenStreetMap (la carte collaborative) : les boutiques réellement visibles dans la rue, avec leur enseigne.
// « Sûr » = présent dans les deux. Vie privée : jamais le nom d'un entrepreneur individuel (seulement son enseigne s'il en a une).
import { cLire, cEcrire } from "./kv.js";

const INSEE = "41269";
const UA = { "user-agent": "Kokoricool-Gazette/1.0 (kokoricool.fr)", accept: "application/json" };
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const DDL = `CREATE TABLE IF NOT EXISTS commerces (siret TEXT PRIMARY KEY, ville TEXT NOT NULL, nom TEXT, enseigne TEXT, ei INTEGER NOT NULL DEFAULT 0,
  naf TEXT, activite TEXT, rue TEXT, adresse TEXT, lat REAL, lon REAL, creation TEXT, osm_nom TEXT, osm_id TEXT, osm_type TEXT, site TEXT, tel TEXT, horaires TEXT,
  maj TEXT NOT NULL DEFAULT (datetime('now')))`;

// Requêtes Sirene : commerce, hébergement-restauration, services aux personnes ; + boulangeries, charcuteries, photo, agences
const REQS = [
  "section_activite_principale=G,I,S",
  "activite_principale=10.71B,10.71C,10.71D,10.13B,74.20Z,79.11Z,93.13Z,68.31Z",
];
// On garde seulement les activités de commerce de proximité
const GARDER = /^(47\.|56\.|55\.10|45\.11|45\.20|45\.32|45\.40|96\.01|96\.02|96\.04|95\.2|10\.71|10\.13|74\.20|79\.11|93\.13|68\.31)/;
const EXCLURE = /^(47\.91|47\.99)/; // vente à distance, vente hors magasin
export const FAMILLES = [
  [/^47\.1/, "Alimentation générale"], [/^(47\.2|10\.71|10\.13)/, "Métiers de bouche"], [/^56\./, "Restaurants, cafés"], [/^55\.10/, "Hôtels"],
  [/^47\.7[1-2]/, "Mode, chaussures"], [/^47\.7[3-4]/, "Pharmacie, optique, santé"], [/^47\.7[5-9]/, "Beauté, fleurs, cadeaux"], [/^47\.[56]/, "Maison, loisirs, culture"],
  [/^47\.30/, "Stations-service"], [/^45\./, "Auto, moto"], [/^96\./, "Coiffure, beauté, pressing"], [/^95\.2/, "Réparation, cordonnerie"],
  [/^68\.31/, "Agences immobilières"], [/^(74\.20|79\.11|93\.13)/, "Photo, voyages, sport"], [/^47\.8/, "Marchés"], [/./, "Autres commerces"],
];
export const famille = (naf) => (FAMILLES.find(([r]) => r.test(naf || "")) || [, "Autres commerces"])[1];

const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\b(sarl|sas|sasu|eurl|sa|snc|ets|etablissements|le|la|les|l|de|du|des|et|au|aux|chez)\b/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const dist = (a, b, c, d) => { const R = 6371e3, r = Math.PI / 180, x = (d - b) * r * Math.cos(((a + c) / 2) * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * R; };

async function etapeSirene(env, e) {
  let pages = 0;
  while (e.req < REQS.length && pages < 6) {
    const u = `https://recherche-entreprises.api.gouv.fr/search?${REQS[e.req]}&code_commune=${INSEE}&etat_administratif=A&per_page=25&limite_matching_etablissements=50&page=${e.page}`;
    const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(15000) });
    pages++;
    if (r.status === 429) { await attendre(1500); continue; }
    if (!r.ok) { e.err = `sirene ${r.status} ${(await r.text()).slice(0, 160)}`; e.req++; e.page = 1; continue; }
    const j = await r.json();
    for (const x of j.results || []) {
      const ei = x.nature_juridique === "1000" || x.complements?.est_entrepreneur_individuel ? 1 : 0;
      for (const t of x.matching_etablissements || []) {
        if (t.etat_administratif && t.etat_administratif !== "A") continue;
        if (t.commune && t.commune !== INSEE) continue;
        const naf = t.activite_principale || x.activite_principale || "";
        if (!GARDER.test(naf) || EXCLURE.test(naf)) continue;
        const ens = (t.liste_enseignes || []).filter(Boolean).join(" / ") || t.nom_commercial || x.siege?.nom_commercial || "";
        const ad = t.adresse || "";
        const rue = ad.replace(/\b\d{5}\b.*$/, "").replace(/^\s*\d+\s*(bis|ter)?\s*/i, "").trim();
        await env.DB.prepare(`INSERT INTO commerces (siret, ville, nom, enseigne, ei, naf, activite, rue, adresse, lat, lon, creation, maj) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,datetime('now'))
          ON CONFLICT(siret) DO UPDATE SET nom=excluded.nom, enseigne=excluded.enseigne, ei=excluded.ei, naf=excluded.naf, rue=excluded.rue, adresse=excluded.adresse, lat=excluded.lat, lon=excluded.lon, maj=datetime('now')`)
          .bind(t.siret, "vendome", ei ? "" : (x.nom_raison_sociale || x.nom_complet || ""), ens, ei, naf, famille(naf), rue, ad, Number(t.latitude) || null, Number(t.longitude) || null, t.date_creation || "").run();
        e.vus = (e.vus || 0) + 1;
      }
    }
    e.total = e.total || {}; e.total[e.req] = j.total_results;
    if (e.page >= (j.total_pages || 1) || e.page >= 400) { e.req++; e.page = 1; } else e.page++;
    await cEcrire(env, "comm:etat", e, 24 * 30);
    await attendre(250);
  }
  if (e.req >= REQS.length) e.phase = "osm";
}

async function etapeOsm(env, e) {
  const q = `[out:json][timeout:60];area["ref:INSEE"="${INSEE}"]["boundary"="administrative"]->.a;(nwr(area.a)["shop"];nwr(area.a)["amenity"~"^(restaurant|cafe|bar|pub|fast_food|ice_cream|pharmacy|fuel)$"];nwr(area.a)["craft"~"^(bakery|confectionery|caterer|shoemaker|photographer|hairdresser)$"];nwr(area.a)["office"="estate_agent"];nwr(area.a)["tourism"="hotel"];);out center tags;`;
  let j = null;
  for (const u of ["https://overpass.openstreetmap.fr/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"]) {
    try {
      const r = await fetch(u, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { ...UA, "content-type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(25000) });
      if (!r.ok) continue;
      j = JSON.parse(await r.text()); break;
    } catch (x) {}
  }
  if (!j) { e.err = "osm indisponible"; return; }
  const osm = [];
  for (const x of j.elements || []) {
    const t = x.tags || {}, la = x.lat ?? x.center?.lat, lo = x.lon ?? x.center?.lon;
    if (la == null || t.disused || t["disused:shop"] || t.shop === "vacant") continue;
    osm.push({ id: x.type[0] + x.id, nom: t.name || t.brand || "", type: t.shop || t.amenity || t.craft || t.office || t.tourism, la, lo, site: t.website || t["contact:website"] || "", tel: t.phone || t["contact:phone"] || "", h: t.opening_hours || "" });
  }
  await cEcrire(env, "comm:osm", osm, 24 * 8);
  const { results: rows } = await env.DB.prepare("SELECT siret, nom, enseigne, lat, lon FROM commerces WHERE ville = 'vendome'").all();
  await env.DB.prepare("UPDATE commerces SET osm_nom = NULL, osm_id = NULL WHERE ville = 'vendome'").run();
  const pris = new Set();
  const st = [];
  for (const c of rows) {
    const n1 = norm(c.enseigne), n2 = norm(c.nom);
    let best = null, bd = 1e9;
    for (const o of osm) {
      if (!o.nom || pris.has(o.id)) continue;
      const no = norm(o.nom);
      if (!no) continue;
      const nomOk = [n1, n2].some((n) => n && (n === no || (n.length > 3 && no.length > 3 && (n.includes(no) || no.includes(n)))));
      if (!nomOk) continue;
      const d = c.lat && c.lon ? dist(c.lat, c.lon, o.la, o.lo) : 0;
      if (d < 400 && d < bd) { best = o; bd = d; }
    }
    if (best) {
      pris.add(best.id);
      st.push(env.DB.prepare("UPDATE commerces SET osm_nom=?, osm_id=?, osm_type=?, site=?, tel=?, horaires=? WHERE siret=?").bind(best.nom, best.id, best.type, best.site, best.tel, best.h, c.siret));
    }
  }
  for (let i = 0; i < st.length; i += 50) await env.DB.batch(st.slice(i, i + 50));
  e.osm = osm.length; e.osmNommes = osm.filter((o) => o.nom).length; e.croises = st.length;
  e.phase = "fini"; e.fini = new Date().toISOString();
}

// Une étape par passage (limites de Cloudflare) ; liste refaite chaque semaine
export async function robotCommerces(env) {
  await env.DB.prepare(DDL).run();
  let e = (await cLire(env, "comm:etat")) || { phase: "sirene", req: 0, page: 1 };
  if (e.phase === "fini") {
    if (Date.now() - Date.parse(e.fini) < 7 * 864e5) return e;
    e = { phase: "sirene", req: 0, page: 1 };
  }
  if (await cLire(env, "comm:verrou")) return e;
  await cEcrire(env, "comm:verrou", 1, 0.02);
  try {
    if (e.phase === "sirene") await etapeSirene(env, e);
    else if (e.phase === "osm") await etapeOsm(env, e);
  } catch (x) { e.err = String(x).slice(0, 160); }
  await cEcrire(env, "comm:etat", e, 24 * 30);
  await env.DB.prepare("DELETE FROM cache WHERE cle = 'comm:verrou'").run();
  return e;
}

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Page de contrôle pour Karl (non indexée) : combien, et lesquels
export async function pageCommercesEssai(env) {
  await env.DB.prepare(DDL).run();
  const e = (await cLire(env, "comm:etat")) || {};
  const { results: rows } = await env.DB.prepare("SELECT * FROM commerces WHERE ville = 'vendome' ORDER BY activite, COALESCE(NULLIF(osm_nom,''), NULLIF(enseigne,''), nom)").all();
  const surs = rows.filter((r) => r.osm_id), autres = rows.filter((r) => !r.osm_id);
  const osm = (await cLire(env, "comm:osm")) || [];
  const groupe = (l) => { const g = {}; for (const r of l) (g[r.activite] = g[r.activite] || []).push(r); return Object.entries(g).sort((a, b) => b[1].length - a[1].length); };
  const nomDe = (r) => r.osm_nom || r.enseigne || r.nom || "<i>Entrepreneur individuel sans enseigne</i>";
  const liste = (l) => groupe(l).map(([f, xs]) => `<h3>${esc(f)} <small>(${xs.length})</small></h3><ul>${xs.map((r) => `<li><b>${r.osm_nom || r.enseigne || r.nom ? esc(nomDe(r)) : nomDe(r)}</b> · ${esc(r.rue || "")}${r.site ? ` · <a href="${esc(r.site)}" target="_blank" rel="noopener">site</a>` : ""}</li>`).join("")}</ul>`).join("");
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Commerçants de Vendôme · contrôle</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:900px;margin:0 auto;padding:16px;color:#0b1a3f}h1{font-size:24px}.k{display:flex;gap:10px;flex-wrap:wrap}.k div{background:#f5f6f8;border-radius:12px;padding:12px 16px}.k b{display:block;font-size:26px}.k .s{background:#e8f6ec}h2{margin-top:28px;border-bottom:2px solid #d7141a}h3{margin:16px 0 4px;font-size:16px}ul{margin:0;padding-left:18px}small{color:#666}</style></head><body>
<h1>Commerçants de Vendôme : le contrôle</h1>
<p>${e.phase === "fini" ? `Liste à jour du ${esc(String(e.fini).slice(0, 10))}.` : `Le robot travaille (étape : ${esc(e.phase || "pas commencé")}). Revenez dans une heure.`}${e.err ? ` <small>Dernier souci : ${esc(e.err)}</small>` : ""}</p>
<div class="k"><div class="s"><b>${surs.length}</b>sûrs (dans les deux sources)</div><div><b>${rows.length}</b>actifs au répertoire officiel</div><div><b>${osm.filter((o) => o.nom).length}</b>boutiques sur la carte OpenStreetMap</div></div>
<h2>Les sûrs (${surs.length})</h2>${liste(surs)}
<h2>Seulement au répertoire officiel (${autres.length}) : à vérifier</h2><p><small>Souvent : siège sans boutique, activité arrêtée mais pas déclarée, ou commerce absent de la carte.</small></p>${liste(autres)}
</body></html>`;
}

// ----- L'annuaire public (Karl, 04/12/2026 : « tu me les mets tous en ligne ») : seulement les commerces « sûrs » (répertoire officiel + carte)
const EMO = { "Restaurants, cafés": "🍽️", "Métiers de bouche": "🥖", "Beauté, fleurs, cadeaux": "💐", "Maison, loisirs, culture": "🏡", "Coiffure, beauté, pressing": "💇", "Auto, moto": "🚗", "Mode, chaussures": "👗", "Pharmacie, optique, santé": "💊", "Alimentation générale": "🛒", "Agences immobilières": "🔑", "Hôtels": "🛏️", "Photo, voyages, sport": "📸", "Stations-service": "⛽", "Réparation, cordonnerie": "🔧", "Marchés": "🧺", "Autres commerces": "🏪" };
const COUL = ["#d7141a", "#0b1a3f", "#1f6feb", "#2e8b57", "#c9761a", "#7a3fb0"];
const JRS = { Mo: "lun", Tu: "mar", We: "mer", Th: "jeu", Fr: "ven", Sa: "sam", Su: "dim", PH: "fériés" };
const horairesFr = (h) => String(h || "").replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, (m) => JRS[m]).replace(/\boff\b/g, "fermé").replace(/;\s*/g, " · ").replace(/,/g, ", ").slice(0, 140);
const siteOk = (u) => /^https?:\/\//i.test(u || "") ? u : (u ? "https://" + u : "");
const OSMF = [[/^(bakery|butcher|pastry|cheese|confectionery|deli|seafood|chocolate|wine|greengrocer|tea|coffee)$/, "Métiers de bouche"], [/^(restaurant|cafe|bar|pub|fast_food|ice_cream)$/, "Restaurants, cafés"], [/^(hairdresser|beauty|cosmetics|massage|dry_cleaning|laundry)$/, "Coiffure, beauté, pressing"], [/^(pharmacy|optician|hearing_aids|medical_supply)$/, "Pharmacie, optique, santé"], [/^(clothes|shoes|fashion_accessories|bag|jewelry|watches)$/, "Mode, chaussures"], [/^(supermarket|convenience|general|frozen_food)$/, "Alimentation générale"], [/^(florist|gift|perfumery|tobacco|newsagent)$/, "Beauté, fleurs, cadeaux"], [/^(car|car_repair|car_parts|motorcycle|tyres)$/, "Auto, moto"], [/^fuel$/, "Stations-service"], [/^estate_agent$/, "Agences immobilières"], [/^hotel$/, "Hôtels"]];
const famOsm = (r) => { const x = OSMF.find(([re]) => re.test(r.osm_type || "")); return x ? x[1] : (r.activite || "Autres commerces"); };
const rueJolie = (s) => String(s || "").replace(/^(B|BIS|TER|C|D)\s+/i, "").toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(De|Du|Des|La|Le|Les|Et|D'|L')\b/g, (m) => m.toLowerCase()).replace(/^./, (c) => c.toUpperCase());
export async function compteCommerces(env) { try { return (await env.DB.prepare("SELECT COUNT(*) n FROM commerces WHERE ville = 'vendome' AND osm_id IS NOT NULL").first()).n || 0; } catch (e) { return 0; } }
export async function pageAnnuaire(env, tete, ENTETE, PIED) {
  await env.DB.prepare(DDL).run();
  const { results: rows } = await env.DB.prepare("SELECT * FROM commerces WHERE ville = 'vendome' AND osm_id IS NOT NULL ORDER BY osm_nom COLLATE NOCASE").all();
  for (const r of rows) { r.activite = famOsm(r); r.rue = rueJolie(r.rue); }
  const fams = {}; for (const r of rows) fams[r.activite] = (fams[r.activite] || 0) + 1;
  const ordre = Object.entries(fams).sort((a, b) => b[1] - a[1]);
  const carte = (r, i) => {
    const f = r.activite || "Autres commerces", c = COUL[i % COUL.length];
    const it = r.lat && r.lon ? `https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lon}#map=19/${r.lat}/${r.lon}` : "";
    return `<article class="an-c" data-f="${esc(f)}" data-q="${esc((r.osm_nom + " " + f + " " + (r.rue || "")).toLowerCase())}"><div class="an-fa" style="--c:${c}"><i class="an-st"></i><span class="an-e">${EMO[f] || "🏪"}</span><b>${esc(r.osm_nom)}</b></div>
<div class="an-b"><small>${esc(f)}</small><p>📍 ${esc(r.rue || "")}, Vendôme</p>${r.tel ? `<p>📞 <a href="tel:${esc(r.tel.replace(/\s/g, ""))}">${esc(r.tel)}</a></p>` : ""}${r.horaires ? `<p>🕒 ${esc(horairesFr(r.horaires))}</p>` : ""}
<div class="an-l">${r.site ? `<a href="${esc(siteOk(r.site))}" target="_blank" rel="noopener">Site</a>` : ""}${it ? `<a href="${it}" target="_blank" rel="noopener">Itinéraire</a>` : ""}<a class="an-m" href="/vendome/proposer?type=revendiquer&nom=${encodeURIComponent(r.osm_nom)}&adresse=${encodeURIComponent(r.rue || "")}">C'est mon commerce</a></div></div></article>`;
  };
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  return tete(`Les ${rows.length} commerçants de Vendôme · La Gazette vendômoise`, `L'annuaire des commerces de Vendôme : restaurants, boulangeries, boutiques, coiffeurs… adresse, téléphone, horaires et site.`) + ENTETE + `
<style>.an-h{margin:22px 0 6px}.an-h h1{font:900 clamp(26px,5vw,40px) 'Playfair Display',serif;margin:0;color:#0b1a3f}.an-h p{color:#444;margin:6px 0 0}
.an-r{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 10px}.an-r input{flex:1 1 260px;border:1.5px solid #dde1ea;border-radius:99px;padding:11px 18px;font:16px Figtree,sans-serif}
.an-f{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:6px;margin-bottom:12px}.an-f button{flex:0 0 auto;border:1.5px solid #dde1ea;background:#fff;border-radius:99px;padding:8px 14px;font:700 14px Figtree,sans-serif;cursor:pointer;color:#0b1a3f}.an-f button.on{background:#0b1a3f;color:#fff;border-color:#0b1a3f}
.an-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;margin-bottom:26px}
.an-c{border:1.5px solid #dde1ea;border-radius:16px;overflow:hidden;background:#fff;transition:transform .25s,box-shadow .25s}.an-c:hover{transform:translateY(-5px);box-shadow:0 14px 30px rgba(11,26,63,.12)}
.an-fa{position:relative;height:118px;background:#f6f1e7;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 12px 12px;text-align:center}
.an-st{position:absolute;top:0;left:0;right:0;height:30px;background:repeating-linear-gradient(90deg,var(--c) 0 22px,#fff 22px 44px);-webkit-mask:radial-gradient(circle 11px at 11px 30px,transparent 10px,#000 11px) 0 0/22px 100%;mask:radial-gradient(circle 11px at 11px 30px,transparent 10px,#000 11px) 0 0/22px 100%}
.an-e{font-size:30px;margin-bottom:4px}.an-fa b{font:800 17px/1.15 'Roboto Condensed',Figtree,sans-serif;color:#0b1a3f;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.an-b{padding:12px 14px 14px}.an-b small{font:800 11.5px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#d7141a}.an-b p{margin:5px 0;font-size:14px;color:#333}.an-b a{color:#0b1a3f}
.an-l{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.an-l a{border:1.5px solid #0b1a3f;border-radius:99px;padding:5px 11px;font:700 12.5px Figtree,sans-serif;text-decoration:none}.an-l a:hover{background:#0b1a3f;color:#fff}.an-l .an-m{border-color:#d7141a;color:#d7141a}
.an-s{font-size:12.5px;color:#666;margin:0 0 26px}.an-v{display:none;color:#666}</style>
<div class="an-h"><h1>Les commerçants de Vendôme</h1><p>${rows.length} commerces de Vendôme, avec leur adresse et, quand on les a, leur téléphone, leurs horaires et leur site. Allez les voir, ils font vivre la ville !</p></div>
<div class="an-r"><input type="search" id="anq" placeholder="Rechercher : boulangerie, coiffeur, nom…" aria-label="Rechercher un commerce"></div>
<div class="an-f" id="anf"><button class="on" data-f="">Tous (${rows.length})</button>${ordre.map(([f, n]) => `<button data-f="${esc(f)}">${EMO[f] || "🏪"} ${esc(f)} (${n})</button>`).join("")}</div>
<div class="an-g" id="ang">${rows.map(carte).join("")}</div><p class="an-v" id="anv">Aucun commerce trouvé. Il manque le vôtre ? <a href="/vendome/proposer?type=commerce">Ajoutez-le gratuitement</a>.</p>
<p class="an-s">Sources : répertoire officiel des entreprises (Sirene) et OpenStreetMap (© les contributeurs OpenStreetMap). Seuls les commerces présents dans les deux sont affichés. Une info à corriger, un commerce qui manque ? <a href="/vendome/proposer?type=commerce">Dites-le-nous</a>.</p>
<script>(function(){var q=document.getElementById("anq"),f="",cs=[].slice.call(document.querySelectorAll(".an-c")),v=document.getElementById("anv");function m(){var t=q.value.toLowerCase().trim(),n=0;cs.forEach(function(c){var ok=(!f||c.dataset.f===f)&&(!t||c.dataset.q.indexOf(t)>=0);c.style.display=ok?"":"none";if(ok)n++});v.style.display=n?"none":"block"}
q.oninput=m;document.getElementById("anf").onclick=function(e){var b=e.target.closest("button");if(!b)return;f=b.dataset.f;[].forEach.call(this.children,function(x){x.classList.toggle("on",x===b)});m()}})();</script>
` + PIED(`${d.getDate()} ${["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][d.getMonth()]} ${d.getFullYear()}`) + `</body></html>`;
}
