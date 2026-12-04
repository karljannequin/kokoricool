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
