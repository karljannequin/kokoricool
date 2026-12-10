// Liste des commerçants de Vendôme (Karl, 04/12/2026 : « ok pour les commerçants »).
// Croise deux sources publiques et gratuites :
//  1) le répertoire officiel des entreprises (Sirene, via recherche-entreprises.api.gouv.fr, sans clé) : établissements ACTIFS de la commune ;
//  2) OpenStreetMap (la carte collaborative) : les boutiques réellement visibles dans la rue, avec leur enseigne.
// « Sûr » = présent dans les deux. Vie privée : jamais le nom d'un entrepreneur individuel (seulement son enseigne s'il en a une).
import { cLire, cEcrire } from "./kv.js";
import { slugify } from "./media.js";

const INSEE = "41269";
const UA = { "user-agent": "Kokoricool-Gazette/1.0 (kokoricool.fr)", accept: "application/json" };
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
import { fichesAppliquer } from "./fiche.js";
const DDL = `CREATE TABLE IF NOT EXISTS commerces (siret TEXT PRIMARY KEY, ville TEXT NOT NULL, nom TEXT, enseigne TEXT, ei INTEGER NOT NULL DEFAULT 0,
  naf TEXT, activite TEXT, rue TEXT, adresse TEXT, lat REAL, lon REAL, creation TEXT, osm_nom TEXT, osm_id TEXT, osm_type TEXT, site TEXT, tel TEXT, horaires TEXT,
  maj TEXT NOT NULL DEFAULT (datetime('now')))`;

const COLS = ["logo TEXT", "photo TEXT", "fb TEXT", "insta TEXT", "fcv INTEGER NOT NULL DEFAULT 0", "fcv_nom TEXT", "fcv_cat TEXT", "cle INTEGER NOT NULL DEFAULT 0", "cheque INTEGER NOT NULL DEFAULT 0", "commune TEXT", "img_osm TEXT", "wd TEXT", "vis INTEGER NOT NULL DEFAULT 0"];
async function schema(env) {
  await env.DB.prepare(DDL).run();
  if (!(await cLire(env, "comm:cols3"))) { try { await env.DB.prepare("ALTER TABLE commerces ADD COLUMN masque INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {} await cEcrire(env, "comm:cols3", 1, 24 * 365); }
  if (!(await cLire(env, "comm:cols4"))) { try { await env.DB.prepare("ALTER TABLE commerces ADD COLUMN sect_aq TEXT").run(); } catch (e) {} await cEcrire(env, "comm:cols4", 1, 24 * 365); }
  if (await cLire(env, "comm:cols2")) return;
  for (const c of COLS) { try { await env.DB.prepare("ALTER TABLE commerces ADD COLUMN " + c).run(); } catch (e) {} }
  await cEcrire(env, "comm:cols2", 1, 24 * 365);
}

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
    osm.push({ id: x.type[0] + x.id, nom: t.name || t.brand || "", type: t.shop || t.amenity || t.craft || t.office || t.tourism, la, lo, site: t.website || t["contact:website"] || "", tel: t.phone || t["contact:phone"] || "", h: t.opening_hours || "", img: t.logo || t.image || "", wd: t["brand:wikidata"] || "", fb: t["contact:facebook"] || "", ig: t["contact:instagram"] || "", rue: [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ") });
  }
  await cEcrire(env, "comm:osm", osm, 24 * 8);
  // Les boutiques de la carte absentes du répertoire (Karl, 04/12 : « il y a plus de commerces que ça ») : refaites à chaque passage
  await env.DB.prepare("DELETE FROM commerces WHERE ville = 'vendome' AND siret LIKE 'osm:%' AND fcv = 0").run();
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
      st.push(env.DB.prepare("UPDATE commerces SET osm_nom=?, osm_id=?, osm_type=?, site=?, tel=?, horaires=?, img_osm=?, wd=?, fb=COALESCE(fb, NULLIF(?, '')), insta=COALESCE(insta, NULLIF(?, '')) WHERE siret=?").bind(best.nom, best.id, best.type, best.site, best.tel, best.h, best.img, best.wd, best.fb, best.ig, c.siret));
    }
  }
  const nb = st.length;
  for (const o of osm) {
    if (!o.nom || pris.has(o.id) || /^(parking|toilettes|wc|distributeur)$/i.test(o.nom.trim())) continue;
    st.push(env.DB.prepare(`INSERT INTO commerces (siret, ville, nom, enseigne, ei, naf, activite, rue, adresse, lat, lon, osm_nom, osm_id, osm_type, site, tel, horaires, img_osm, wd, fb, insta, vis, maj)
      VALUES (?, 'vendome', '', ?, 0, '', '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULLIF(?, ''), NULLIF(?, ''), 0, datetime('now')) ON CONFLICT(siret) DO NOTHING`)
      .bind("osm:" + o.id, o.nom, o.rue.replace(/^\d+\s*/, ""), o.rue, o.la, o.lo, o.nom, o.id, o.type, o.site, o.tel, o.h, o.img, o.wd, o.fb, o.ig));
  }
  for (let i = 0; i < st.length; i += 50) await env.DB.batch(st.slice(i, i + 50));
  e.osmSeuls = st.length - nb;
  e.osmNommes = osm.filter((o) => o.nom).length; e.croises = nb;
  e.phase = "fcv";
}

// Les adhérents de la Fédération du Commerce Vendômois (achetezvendomois.fr, partenaire de Kokoricool Vendôme) : logo, site, téléphone,
// réseaux, Clé Vendômoise et chèques cadeaux. Logos copiés dans notre stockage (une seule lecture par semaine, on ménage leur site).
const FCV = "https://achetezvendomois.fr/";
const FCV_CATS = { 1: "Mode, chaussures", 2: "Pharmacie, optique, santé", 3: "Restaurants, cafés", 4: "Maison, loisirs, culture", 5: "Services", 6: "Maison, loisirs, culture" };
const dec = (t) => String(t || "").replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/<[^>]+>/g, "").trim();
const chiffres = (t) => String(t || "").replace(/\D/g, "").replace(/^33/, "0").slice(-10);
const jolie = (t) => { t = dec(t); return t === t.toUpperCase() ? t.toLowerCase().replace(/(^|[\s'(/-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : t; };
async function listeFcv(env) {
  const adh = [];
  for (let c = 1; c <= 6; c++) {
    for (let p = 1; p <= 6; p++) {
      let s = "";
      try { const r = await fetch(`${FCV}commerces.php?page=${p}&categorie=${c}&q=`, { headers: { "user-agent": UA["user-agent"] }, signal: AbortSignal.timeout(12000) }); s = await r.text(); } catch (x) { break; }
      const lignes = s.split('class="tab-row"').slice(1);
      for (const b of lignes) {
        const nom = (b.match(/class="field-name">\s*(?:<a[^>]*>)?([^<]+)/) || [])[1];
        if (!nom) continue;
        const logo = (b.match(/tab-column-img">[\s\S]*?<img src="([^"]+)"/) || [])[1] || "";
        adh.push({
          nom: jolie(nom), cat: c,
          site: (b.match(/class="field-name">\s*<a href="([^"]+)"/) || [])[1] || "",
          logo: logo ? FCV + logo.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/+/g, "/") : "",
          rue: dec((b.match(/class="field-adresse">([^<]*)/) || [])[1]),
          adr: dec((b.match(/class="field-adresse-complete">([^<]*)/) || [])[1]),
          tel: chiffres((b.match(/href="tel:([^"]+)"/) || [])[1]),
          fb: (b.match(/href="(https?:\/\/(?:www\.)?facebook\.com\/[^"]+)"/) || [])[1] || "",
          ig: (b.match(/href="(https?:\/\/(?:www\.)?instagram\.com\/[^"]+)"/) || [])[1] || "",
          cle: /field-logo-cv/.test(b) ? 1 : 0, cheque: /field-logo-cc/.test(b) ? 1 : 0,
        });
      }
      if (lignes.length < 10) break;
      await attendre(300);
    }
  }
  return adh;
}
async function etapeFcv(env, e) {
  let adh = await cLire(env, "comm:fcvliste");
  if (!adh || e.fcvI == null) {
    adh = await listeFcv(env);
    if (adh.length < 20) { e.err = "fédération illisible (" + adh.length + ")"; e.phase = "visuels"; return; }
    const vus = new Set(); adh = adh.filter((a) => { const n = norm(a.nom); if (!n || vus.has(n)) return false; vus.add(n); return true; });
    await cEcrire(env, "comm:fcvliste", adh, 24 * 8);
    await env.DB.prepare("UPDATE commerces SET fcv = 0 WHERE ville = 'vendome'").run();
    e.fcvI = 0; e.fcvPris = []; e.fcv = { adherents: adh.length, lies: 0, ajoutes: 0, logos: 0 };
    return;
  }
  const lot = adh.slice(e.fcvI, e.fcvI + 20);
  const pris = new Set(e.fcvPris || []);
  const { results: rows } = await env.DB.prepare("SELECT siret, nom, enseigne, osm_nom, tel FROM commerces WHERE ville = 'vendome'").all();
  const st = [];
  let lies = 0, ajoutes = 0, logos = 0;
  await Promise.all(lot.map(async (a) => {
    const na = norm(a.nom);
    let cleLogo = "";
    if (a.logo) {
      cleLogo = "photo/fcv/" + na.replace(/ /g, "-").slice(0, 60) + "." + ((a.logo.match(/\.(png|jpe?g|webp|gif|svg)$/i) || [, "jpg"])[1].toLowerCase());
      try {
        const r = await fetch(encodeURI(a.logo), { headers: { "user-agent": UA["user-agent"] }, signal: AbortSignal.timeout(10000) });
        const ct = r.headers.get("content-type") || "";
        if (r.ok && /^image\//.test(ct)) { await env.IMAGES.put(cleLogo, await r.arrayBuffer(), { httpMetadata: { contentType: ct, cacheControl: "public, max-age=604800" } }); logos++; } else cleLogo = "";
      } catch (x) { cleLogo = ""; }
    }
    const logoUrl = cleLogo ? "/visuel/" + cleLogo : "";
    const commune = (a.adr.match(/\d{5}\s+(.+)$/) || [])[1] || "Vendôme";
    const cle = "fcv:" + na.replace(/ /g, "-");
    const nomEg = (r) => [r.osm_nom, r.enseigne, r.nom].some((n) => norm(n) === na);
    const nomProche = (r) => [r.osm_nom, r.enseigne].some((n) => { const x = norm(n); return x && x.length > 4 && na.length > 4 && (x.includes(na) || na.includes(x)); });
    const libre = rows.filter((r) => !pris.has(r.siret) && !String(r.siret).startsWith("fcv:"));
    const m = libre.find((r) => a.tel && r.tel && chiffres(r.tel) === a.tel) || libre.find(nomEg) || libre.find(nomProche) || null;
    if (m) pris.add(m.siret);
    if (m) {
      lies++;
      st.push(env.DB.prepare("UPDATE commerces SET fcv=1, fcv_nom=?, fcv_cat=?, cle=?, cheque=?, logo=COALESCE(NULLIF(?, ''), logo), site=COALESCE(NULLIF(site, ''), ?), tel=COALESCE(NULLIF(tel, ''), ?), fb=COALESCE(NULLIF(?, ''), fb), insta=COALESCE(NULLIF(?, ''), insta), commune=? WHERE siret=?")
        .bind(a.nom, FCV_CATS[a.cat], a.cle, a.cheque, logoUrl, a.site, a.tel, a.fb, a.ig, commune, m.siret));
    } else {
      ajoutes++;
      st.push(env.DB.prepare("INSERT OR REPLACE INTO commerces (siret, ville, nom, ei, activite, rue, adresse, fcv, fcv_nom, fcv_cat, cle, cheque, logo, site, tel, fb, insta, commune) VALUES (?, 'vendome', ?, 0, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(cle, a.nom, FCV_CATS[a.cat], a.rue, a.adr, a.nom, FCV_CATS[a.cat], a.cle, a.cheque, logoUrl, a.site, a.tel, a.fb, a.ig, commune));
    }
  }));
  if (st.length) await env.DB.batch(st);
  e.fcv.lies += lies; e.fcv.ajoutes += ajoutes; e.fcv.logos += logos;
  e.fcvI += lot.length; e.fcvPris = [...pris];
  if (e.fcvI >= adh.length) { e.phase = "visuels"; delete e.fcvI; delete e.fcvPris; await env.DB.prepare("DELETE FROM commerces WHERE ville = 'vendome' AND siret LIKE 'fcv:%' AND fcv = 0").run(); }
}

// Visuels des autres commerces, depuis leurs propres sources : logo indiqué dans OpenStreetMap, logo de la marque (Wikimedia Commons,
// licence libre), sinon l'icône et l'image de partage de leur propre site. 12 commerces par passage.
const absolu = (u, base) => { try { return new URL(u.replace(/&amp;/g, "&"), base).href; } catch (e) { return ""; } };
export async function visuelsSite(site) {
  const r = await fetch(siteOk(site), { headers: { "user-agent": "Mozilla/5.0 (compatible; KokoricoolVendome/1.0; +https://vendome.kokoricool.fr)", accept: "text/html" }, redirect: "follow", signal: AbortSignal.timeout(8000) });
  if (!r.ok) return {};
  const base = r.url, s = (await r.text()).slice(0, 200000);
  const meta = (k) => { const m = s.match(new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]*>`, "i")); return m ? (m[0].match(/content=["']([^"']+)/i) || [])[1] || "" : ""; };
  const liens = [...s.matchAll(/<link[^>]+>/gi)].map((m) => m[0]);
  const lien = (re) => { let best = "", taille = -1; for (const l of liens) { if (!re.test((l.match(/rel=["']([^"']+)/i) || [])[1] || "")) continue; const h = (l.match(/href=["']([^"']+)/i) || [])[1]; const t = parseInt((l.match(/sizes=["'](\d+)/i) || [])[1] || "0"); if (h && t > taille) { best = h; taille = t; } } return best; };
  let logo = (s.match(/"logo"\s*:\s*(?:\{[^}]*?"url"\s*:\s*)?"([^"]+\.(?:png|jpe?g|webp|svg)[^"]*)"/i) || [])[1] || "";
  if (!logo) { const im = s.match(/<img[^>]+(?:class|id|alt)=["'][^"']*logo[^"']*["'][^>]*>/i); if (im) logo = (im[0].match(/(?:data-src|src)=["']([^"']+)/i) || [])[1] || ""; }
  if (!logo || /^data:/.test(logo)) logo = lien(/apple-touch-icon/i) || lien(/^(shortcut )?icon$/i);
  const photo = meta("og:image") || meta("twitter:image");
  return { logo: logo ? absolu(logo, base) : "", photo: photo ? absolu(photo, base) : "" };
}
async function logoWikidata(q) {
  const r = await fetch(`https://www.wikidata.org/wiki/Special:EntityData/${encodeURIComponent(q)}.json`, { headers: UA, signal: AbortSignal.timeout(8000) });
  if (!r.ok) return "";
  const j = await r.json(), ent = Object.values(j.entities || {})[0] || {};
  const f = ent.claims?.P154?.[0]?.mainsnak?.datavalue?.value;
  return f ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=240` : "";
}
async function etapeVisuels(env, e) {
  const { results: rows } = await env.DB.prepare("SELECT siret, site, img_osm, wd, logo, photo FROM commerces WHERE ville = 'vendome' AND (osm_id IS NOT NULL OR fcv = 1) AND vis = 0 LIMIT 12").all();
  if (!rows.length) { e.phase = "fini"; e.fini = new Date().toISOString(); return; }
  await Promise.all(rows.map(async (c) => {
    let logo = c.logo || "", photo = c.photo || "";
    try { if (!logo && /^https?:\/\/.+\.(png|jpe?g|webp|svg)/i.test(c.img_osm || "")) logo = c.img_osm; } catch (x) {}
    try { if (!logo && c.wd) logo = await logoWikidata(c.wd.split(";")[0]); } catch (x) {}
    try { if (c.site && (!logo || !photo)) { const v = await visuelsSite(c.site); logo = logo || v.logo || ""; photo = photo || v.photo || ""; } } catch (x) {}
    if (/linktr\.ee|linktree|wix(static)?\.com\/favicon|squarespace|favicon\.ico$|s\.w\.org|pagesjaunes|solocal/i.test(logo)) logo = "";
    await env.DB.prepare("UPDATE commerces SET logo=NULLIF(?, ''), photo=NULLIF(?, ''), vis=1 WHERE siret=?").bind(logo, photo, c.siret).run();
  }));
  e.vis = (e.vis || 0) + rows.length;
}

// Une étape par passage (limites de Cloudflare) ; liste refaite chaque semaine
// ===== Commerces et artisans & pros de la zone à 15 km (Karl, 08/12/2026) =====
// OpenStreetMap seulement (gratuit) : on garde ce qui a un nom ; commune = celle écrite sur la carte, sinon la plus proche.
// Jamais les professions qui exercent sous leur nom (médecins, avocats, notaires…). Une fois par semaine.
const N0 = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
// ===== Artisans & pros depuis le répertoire officiel Sirene (Karl, 09/12/2026 : « il en manque des tonnes, on met tout ») =====
// Toutes les communes à 15 km. Garde-fous : sociétés = nom + métier + adresse ; entrepreneur individuel = seulement avec une enseigne,
// commune seule (jamais la rue : souvent son domicile) ; non-diffusibles, SCI / sociétés civiles, associations, organismes publics,
// holdings, professions qui exercent sous leur nom (69.10 avocats / notaires, santé) et pompes funèbres jamais pris.
const SP_REQS = [
  "section_activite_principale=F",
  "activite_principale=45.20A,45.20B,45.40Z,81.30Z,81.21Z,81.22Z,81.29A,81.29B,95.11Z,95.12Z,95.21Z,95.22Z,95.23Z,95.24Z,95.25Z,95.29Z,33.12Z,33.14Z,33.20A,33.20B,33.20C,16.23Z,25.11Z,25.62B,01.61Z,02.40Z,38.11Z",
  "activite_principale=69.20Z,71.11Z,71.12A,71.12B,71.20B,62.01Z,62.02A,62.09Z,63.11Z,73.11Z,73.12Z,74.10Z,74.20Z,74.90B,80.10Z,82.11Z,82.19Z,82.30Z,49.32Z,49.41A,49.41B,49.42Z,52.29A,77.11A,77.32Z,77.39Z,78.10Z,78.20Z,18.12Z,96.09Z,58.11Z",
];
export async function robotSirenePros(env, max = 8, force) {
  await schema(env);
  let e = (await cLire(env, "spro:etat")) || {};
  if (e.fini && !force && Date.now() - e.fini < 7 * 864e5) return { deja: e.fini, vus: e.vus };
  if (e.fini || force) e = {};
  if (force) await env.DB.prepare("DELETE FROM commerces WHERE siret LIKE 'sp:%' AND siret NOT IN (SELECT siret FROM fiches)").run().catch(() => {});
  if (!e.cs) { const cs = (await cLire(env, "communes20")) || []; if (!cs.length) return { err: "communes manquantes" }; e = { cs: cs.filter((c) => c.insee).map((c) => [c.insee, c.nom]), ci: 0, req: 0, page: 1, vus: 0, debut: new Date().toISOString().slice(0, 19).replace("T", " ") }; }
  let pages = 0;
  while (e.ci < e.cs.length && pages < max) {
    const [insee, nomC] = e.cs[e.ci];
    const u = `https://recherche-entreprises.api.gouv.fr/search?${SP_REQS[e.req]}&code_commune=${insee}&etat_administratif=A&per_page=25&limite_matching_etablissements=30&page=${e.page}`;
    let j = null;
    try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(15000) }); pages++; if (r.status === 429) { (e.dbg = e.dbg || {}).q429 = (e.dbg.q429 || 0) + 1; break; } if (r.ok) j = await r.json(); else e.err = "sirene " + r.status; } catch (x) { pages++; e.err = String(x).slice(0, 80); }
    for (const x of (j && j.results) || []) {
      const nj = String(x.nature_juridique || "");
      const D = (e.dbg = e.dbg || {}); const sk = (k) => { D[k] = (D[k] || 0) + 1; };
      if (/^(65|7|8|9)/.test(nj) && nj !== "1000") { sk("nj" + nj.slice(0, 2)); continue; } // sociétés civiles (SCI…), public, associations
      if (x.statut_diffusion && x.statut_diffusion !== "O") { sk("diff"); continue; }
      const ei = nj === "1000" || x.complements?.est_entrepreneur_individuel ? 1 : 0;
      for (const t of x.matching_etablissements || []) {
        if (t.etat_administratif && t.etat_administratif !== "A") { sk("ferme"); continue; }
        if (t.commune && t.commune !== insee) { sk("autrecommune"); continue; }
        if (t.statut_diffusion_etablissement && t.statut_diffusion_etablissement !== "O") { sk("diffEt"); continue; }
        const naf = t.activite_principale || x.activite_principale || "";
        if (/^(69\.10|86\.|87\.|88\.|96\.03|64\.20|68\.)/.test(naf)) { sk("naf"); continue; }
        if (ei && !((t.liste_enseignes || []).filter(Boolean).length || t.nom_commercial)) { sk("eiSansEnseigne"); continue; }
        const ens = (t.liste_enseignes || []).filter(Boolean).join(" / ") || t.nom_commercial || "";
        const nom = ei ? ens : (ens || x.nom_raison_sociale || x.nom_complet || "");
        // Jamais un nom de personne : enseigne / raison sociale faite seulement du nom ou prénom d'un dirigeant (ou de l'entrepreneur)
        const mots = N0(nom).split(" ").filter((w) => w.length > 1 && !/^(sarl|sas|sasu|eurl|sa|ets|entreprise|ent|et|fils|cie|freres)$/.test(w));
        // Entrepreneur individuel : rien qui reprenne son nom. Société : écartée seulement si elle porte le prénom ET le nom d'un dirigeant (« Bertin Frédéric ») ; « Garage Dupont » passe (nom de société public).
        const dirs = (x.dirigeants || []).filter((d) => d.type_dirigeant !== "personne morale");
        const estPers = ei ? mots.every((w) => new Set(N0(x.nom_complet).split(" ")).has(w)) || mots.some((w) => w.length > 2 && N0(x.nom_complet).split(" ").includes(w))
          : dirs.some((d) => { const nm = N0(d.nom).split(" "), pr = N0(d.prenoms).split(" ").filter(Boolean); return mots.some((w) => nm.includes(w)) && mots.some((w) => pr.includes(w)); });
        if (!mots.length || estPers) { sk("nomPersonne"); continue; }
        if (!nom || /\[ND\]/.test(nom + " " + (t.adresse || "")) || /holding|patrimoine|\bsci\b|invest/i.test(nom) || INTERDIT.test(nom)) continue;
        const ad = ei ? "" : String(t.adresse || "").replace(/\s*\d{5}\s.*$/, "").trim();
        await env.DB.prepare(`INSERT INTO commerces (siret, ville, nom, enseigne, ei, naf, activite, rue, adresse, commune, lat, lon, osm_type, creation, maj) VALUES (?, 'vendome', ?, ?, ?, ?, '', ?, ?, ?, ?, ?, 'pro_entreprise', ?, datetime('now'))
          ON CONFLICT(siret) DO UPDATE SET nom=excluded.nom, enseigne=excluded.enseigne, ei=excluded.ei, naf=excluded.naf, rue=excluded.rue, adresse=excluded.adresse, commune=excluded.commune, lat=excluded.lat, lon=excluded.lon, maj=datetime('now')`)
          .bind("sp:" + t.siret, ei ? "" : nom, ens || (ei ? nom : ""), ei, naf, ad.replace(/^\d+\s*(bis|ter)?\s*/i, ""), ad, nomC, ei ? null : Number(t.latitude) || null, ei ? null : Number(t.longitude) || null, t.date_creation || "").run();
        e.vus++;
      }
    }
    if (j) { e.total = e.total || {}; e.total[insee + ':' + e.req] = j.total_results; }
    if (!j || e.page >= Math.min(j.total_pages || 1, 40)) { e.page = 1; e.req++; if (e.req >= SP_REQS.length) { e.req = 0; e.ci++; } } else e.page++;
    await attendre(700);
  }
  if (e.ci >= e.cs.length) {
    await env.DB.prepare("DELETE FROM commerces WHERE siret LIKE 'sp:%' AND maj < ? AND siret NOT IN (SELECT siret FROM fiches)").bind(e.debut).run().catch(() => {});
    e.fini = Date.now();
  }
  await cEcrire(env, "spro:etat", e, 24 * 30);
  return { commune: e.cs[Math.min(e.ci, e.cs.length - 1)]?.[1], ci: e.ci, sur: e.cs.length, vus: e.vus, fini: !!e.fini, err: e.err, dbg: e.dbg, total: e.total };
}

export async function robotZone(env, force) {
  await schema(env);
  const fait = await cLire(env, "zone:fait");
  if (fait && !force) return { deja: fait };
  const cs = (await cLire(env, "communes20")) || [];
  if (!cs.length) return { err: "communes manquantes" };
  const C = { lat: 47.7929, lon: 1.0656 };
  const com = `nwr(around:21000,${C.lat},${C.lon})`;
  const q = `[out:json][timeout:90];(${com}["shop"];${com}["amenity"~"^(restaurant|cafe|bar|pub|fast_food|ice_cream|pharmacy|fuel)$"];${com}["craft"];${com}["office"~"^(accountant|it|company|architect|consulting|employment_agency|advertising_agency|telecommunication|surveyor|engineer|tax_advisor|financial|logistics|moving_company|graphic_design|coworking|estate_agent|insurance)$"];${com}["tourism"="hotel"];);out center tags;`;
  let j = null;
  for (const u of ["https://overpass.openstreetmap.fr/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"]) {
    try { const r = await fetch(u, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { ...UA, "content-type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(28000) }); if (!r.ok) continue; j = JSON.parse(await r.text()); break; } catch (x) {}
  }
  if (!j) return { err: "osm indisponible" };
  const dk = (a, b, c, d) => Math.hypot((a - c) * 111, (b - d) * 74);
  const deja = new Set(((await env.DB.prepare("SELECT osm_id FROM commerces WHERE ville = 'vendome' AND osm_id IS NOT NULL AND siret NOT LIKE 'z:%'").all()).results || []).map((x) => x.osm_id));
  const parNom = new Map(cs.map((c) => [N0(c.nom), c]));
  let tous = (await cLire(env, "communes41b")) || [];
  if (!tous.length) { try { for (const d of ["41", "72", "28"]) { const r = await fetch(`https://geo.api.gouv.fr/departements/${d}/communes?fields=nom,centre`, { headers: UA, signal: AbortSignal.timeout(15000) }); if (r.ok) for (const x of await r.json()) if (x.centre) tous.push({ nom: x.nom, lat: x.centre.coordinates[1], lon: x.centre.coordinates[0] }); } if (tous.length > 500) await cEcrire(env, "communes41b", tous, 24 * 30); } catch (e) {} }
  const st = []; let n = 0, ignores = 0;
  for (const x of j.elements || []) {
    const t = x.tags || {}, la = x.lat ?? x.center?.lat, lo = x.lon ?? x.center?.lon, id = x.type[0] + x.id;
    const nom = t.name || t.brand || "";
    if (la == null || !nom || t.disused || t.shop === "vacant" || deja.has(id)) continue;
    if (/^(parking|toilettes|wc|distributeur)$/i.test(nom.trim()) || INTERDIT.test(nom)) continue;
    if (/^(doctor|dentist|lawyer|notary|physician|psychologist|therapist|healthcare|nurse)/.test(t.office || t.healthcare || t.craft || "")) { ignores++; continue; }
    // Commune : celle écrite sur la carte, sinon la plus proche parmi TOUTES les communes du coin ; hors zone 15 km = écarté (ex. Montoire, rangé à tort dans Lavardin, 08/12/2026)
    const ville = t["addr:city"] ? N0(t["addr:city"]) : "";
    let c = ville ? parNom.get(ville) : null;
    if (!c && ville && tous.some((v) => N0(v.nom) === ville)) continue;
    if (!c) { const pr = (tous.length ? tous : cs).reduce((m, v) => (dk(la, lo, v.lat, v.lon) < dk(la, lo, m.lat, m.lon) ? v : m)); c = parNom.get(N0(pr.nom)); if (!c || dk(la, lo, c.lat, c.lon) > 5) continue; }
    const type = t.craft || t.office || t.shop || t.amenity || t.tourism || "";
    const enVendome = c.nom === "Vendôme";
    // Dans Vendôme, les commerces viennent déjà du robot principal : ici seulement les artisans et pros
    if (enVendome && !t.craft && !t.office) continue;
    if (enVendome && /^(bakery|confectionery|caterer|shoemaker|photographer|hairdresser|estate_agent|insurance)$/.test(type)) continue;
    const rue = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
    st.push(env.DB.prepare(`INSERT INTO commerces (siret, ville, nom, enseigne, ei, naf, activite, rue, adresse, commune, lat, lon, osm_nom, osm_id, osm_type, site, tel, horaires, fb, insta, vis, maj)
      VALUES (?, 'vendome', '', ?, 0, '', '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULLIF(?, ''), NULLIF(?, ''), 0, datetime('now'))
      ON CONFLICT(siret) DO UPDATE SET enseigne=excluded.enseigne, rue=excluded.rue, adresse=excluded.adresse, commune=excluded.commune, lat=excluded.lat, lon=excluded.lon, osm_nom=excluded.osm_nom, osm_type=excluded.osm_type, site=excluded.site, tel=excluded.tel, horaires=excluded.horaires, maj=datetime('now')`)
      .bind("z:" + id, nom, rue.replace(/^\d+\s*/, ""), rue, c.nom, la, lo, nom, id, type, t.website || t["contact:website"] || "", t.phone || t["contact:phone"] || "", t.opening_hours || "", t["contact:facebook"] || "", t["contact:instagram"] || ""));
    n++;
  }
  for (let i = 0; i < st.length; i += 50) await env.DB.batch(st.slice(i, i + 50));
  // Ce qui a disparu de la carte depuis plus d'un mois (et n'est pas tenu par son commerçant) est retiré
  await env.DB.prepare("DELETE FROM commerces WHERE siret LIKE 'z:%' AND maj < datetime('now','-35 days') AND siret NOT IN (SELECT siret FROM fiches)").run().catch(() => {});
  // Relance forcée : ce qui n'a pas été revu à ce passage disparaît (rien n'est perdu côté fiches tenues)
  if (force && n > 50) await env.DB.prepare("DELETE FROM commerces WHERE siret LIKE 'z:%' AND maj < datetime('now','-10 minutes') AND siret NOT IN (SELECT siret FROM fiches)").run().catch(() => {});
  const r = { lus: (j.elements || []).length, gardes: n, ignores, communes: tous.length, quand: new Date().toISOString() };
  await cEcrire(env, "zone:fait", r, 24 * 7);
  return r;
}

export async function robotCommerces(env) {
  await schema(env);
  await couvertures(env, 3).catch(() => {});
  let e = (await cLire(env, "comm:etat")) || { phase: "sirene", req: 0, page: 1 };
  if (e.phase === "fini" && (!e.fcv || !e.fcv4)) { e.phase = "fcv"; e.fcv4 = 1; delete e.fcvI; }
  if (e.phase === "fini" && !e.vis2) { e.phase = "visuels"; e.vis2 = 1; e.vis = 0; await env.DB.prepare("UPDATE commerces SET logo = NULL, photo = NULL, vis = 0 WHERE ville = 'vendome' AND (logo IS NULL OR logo NOT LIKE '/visuel/%')").run(); }
  if (e.phase === "fini" && !e.osm2) { e.phase = "osm"; e.osm2 = 1; }
  if (e.phase === "osm") delete e.fcvI;
  if (e.phase === "fini") {
    if (Date.now() - Date.parse(e.fini) < 7 * 864e5) return e;
    e = { phase: "sirene", req: 0, page: 1 };
    await env.DB.prepare("UPDATE commerces SET vis = 0 WHERE ville = 'vendome'").run();
  }
  if (await cLire(env, "comm:verrou")) return e;
  await cEcrire(env, "comm:verrou", 1, 0.02);
  try {
    if (e.phase === "sirene") await etapeSirene(env, e);
    else if (e.phase === "osm") await etapeOsm(env, e);
    else if (e.phase === "fcv") await etapeFcv(env, e);
    else if (e.phase === "visuels") await etapeVisuels(env, e);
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
  const stats = { total: rows.length, fcv1: rows.filter((r) => r.fcv == 1).length, fcvRows: rows.filter((r) => String(r.siret).startsWith("fcv:")).length, fcvRowsF1: rows.filter((r) => String(r.siret).startsWith("fcv:") && r.fcv == 1).length, logos: rows.filter((r) => r.logo).length, villes: [...new Set(rows.map((r) => r.ville))] };
  try { stats.articles = (await env.DB.prepare("SELECT statut, count(*) n FROM articles WHERE ville='vendome' GROUP BY statut").all()).results; } catch (x) {}
  const statsTxt = `<!--STATS ${JSON.stringify(stats)}-->`;
  const osm = (await cLire(env, "comm:osm")) || [];
  const groupe = (l) => { const g = {}; for (const r of l) (g[r.activite] = g[r.activite] || []).push(r); return Object.entries(g).sort((a, b) => b[1].length - a[1].length); };
  const nomDe = (r) => r.osm_nom || r.enseigne || r.nom || "<i>Entrepreneur individuel sans enseigne</i>";
  const liste = (l) => groupe(l).map(([f, xs]) => `<h3>${esc(f)} <small>(${xs.length})</small></h3><ul>${xs.map((r) => `<li><b>${r.osm_nom || r.enseigne || r.nom ? esc(nomDe(r)) : nomDe(r)}</b> · ${esc(r.rue || "")}${r.site ? ` · <a href="${esc(r.site)}" target="_blank" rel="noopener">site</a>` : ""}</li>`).join("")}</ul>`).join("");
  return statsTxt + `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Commerçants de Vendôme · contrôle</title>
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
export async function compteCommerces(env) { try { return (await env.DB.prepare("SELECT COUNT(*) n FROM commerces WHERE ville = 'vendome' AND (osm_id IS NOT NULL OR fcv = 1 OR (COALESCE(enseigne, '') <> '' AND lat IS NOT NULL))").first()).n || 0; } catch (e) { return 0; } }
// Secteurs fins (Karl, 04/12/2026 : « rechercher par secteur : restaurant, banque, chocolaterie, boulanger… »)
const SECT = [
  ["Boulangeries, pâtisseries", "🥖", /^(bakery|pastry)$/, /boulang|p[âa]tiss|fournil|pain/i, /^(10\.71|47\.24)/],
  ["Chocolatiers, confiseries", "🍫", /^(chocolate|confectionery)$/, /chocola|confis|macaron/i, /^10\.82/],
  ["Traiteurs", "🥘", /^(caterer)$/, /traiteur|plats? cuisin|plats? [àa] emporter/i, /^56\.21/],
  ["Restaurants", "🍽️", /^(restaurant|fast_food)$/, /restaurant|pizz|kebab|sushi|burger|cr[êe]per|brasserie|bistro|grill/i, /^56\.10/],
  ["Cafés, bars", "☕", /^(cafe|bar|pub)$/, /caf[ée]|bar|pub|tabac/i, /^56\.30/],
  ["Glaciers", "🍦", /^ice_cream$/, /glac/i, null],
  ["Boucheries, charcuteries", "🥩", /^butcher$/, /boucher|charcut|volaill/i, /^47\.22/],
  ["Fromagers, cavistes, épiceries fines", "🧀", /^(cheese|wine|deli|tea|coffee|spices|alcohol)$/, /fromag|cave|vins?\b|caviste|[ée]picerie fine|th[ée]s?\b/i, /^47\.(25|29)/],
  ["Primeurs, poissonneries", "🥕", /^(greengrocer|seafood)$/, /primeur|fruits|poisson/i, /^47\.2[13]/],
  ["Supermarchés, épiceries", "🛒", /^(supermarket|convenience|general|frozen_food)$/, /super|carrefour|leclerc|intermarch|lidl|aldi|casino|[ée]picerie|u express|spar|franprix/i, /^47\.1/],
  ["Banques, assurances", "🏦", /^(bank|insurance)$/, /banque|cr[ée]dit|caisse d'[ée]pargne|bnp|soci[ée]t[ée] g[ée]n[ée]rale|lcl|la poste|assuran|mutuelle|maif|macif|axa|groupama/i, /^(64|65|66)/],
  ["Pharmacies", "💊", /^(pharmacy|chemist|medical_supply)$/, /pharmac/i, /^47\.73/],
  ["Opticiens, audition", "👓", /^(optician|hearing_aids)$/, /optic|optique|audition|acousti|\baudio|audipl/i, /^47\.78A/],
  ["Coiffeurs, barbiers", "💇", /^(hairdresser|barber)$/, /coiff|barb/i, /^96\.02A/],
  ["Beauté, bien-être", "💅", /^(beauty|cosmetics|massage|perfumery|tattoo|nails)$/, /beaut[ée]|esth[ée]ti|ongl|spa\b|massage|parfum/i, /^96\.0[24]/],
  ["Mode, chaussures", "👗", /^(clothes|shoes|fashion_accessories|bag|boutique)$/, /mode|v[êe]tement|chauss|pr[êe]t-[àa]-porter/i, /^47\.7[12]/],
  ["Bijouteries", "💍", /^(jewelry|watches)$/, /bijou|horlog|joaill/i, /^47\.77/],
  ["Fleuristes", "💐", /^(florist|garden_centre)$/, /fleur/i, /^47\.76/],
  ["Librairies, papeteries", "📚", /^(books|stationery)$/, /librair|papeter|bureau vall[ée]e|fournitures de bureau|espace culturel/i, /^47\.61/],
  ["Tabac, presse", "📰", /^(tobacco|newsagent|e-cigarette)$/, /tabac|presse|journaux|cigarette|vap|\bcbd\b/i, /^47\.(26|62)/],
  ["Maison, déco, bricolage", "🏡", /^(furniture|interior_decoration|doityourself|hardware|houseware|kitchen|bed|curtain|paint|carpet|lighting|antiques|second_hand|charity)$/, /meuble|d[ée]co|brico|quincaill|cuisine|literie|brocant/i, /^47\.5/],
  ["High-tech, téléphonie", "📱", /^(electronics|mobile_phone|computer|hifi|appliance)$/, /t[ée]l[ée]phon|informatique|[ée]lectrom|orange|sfr|bouygues|free/i, /^47\.4/],
  ["Sport, loisirs, jouets", "⚽", /^(sports|outdoor|bicycle|toys|games|music|musical_instrument|art|craft|photo|video_games|pet|fishing)$/, /sport|v[ée]lo|cycle|\bbike\b|jouet|jeux|musique|animal|photo|fitness|basic.?fit|laser ?time|festiland|kids|bowling|escape/i, /^(47\.6[45]|74\.20|93\.13)/],
  ["Bois de chauffage", "🪵", /^(firewood)$/, /bois de chauffage|b[ûu]ches?|granul[ée]s|\bbois\b/i, /^(02\.20|16\.10|46\.73|02\.40)/],
  ["Producteurs locaux", "🌾", /^(farm|winery|brewery|distillery|beekeeper)$/, /ferme|vigne|vignoble|domaine viticole|brasserie artisanale|mielle|apicult/i, /^01\./],
  ["Garages, auto, moto", "🚗", /^(car|car_repair|car_parts|motorcycle|tyres|agricultural_engines)$/, /garage|auto|moto|pneu|carross/i, /^45\./],
  ["Bâtiment, travaux", "🧱", /^(plumber|electrician|carpenter|roofer|painter|plasterer|tiler|stonemason|builder|hvac|heating_engineer|glaziery|joiner|cabinet_maker|floorer|insulation|metal_construction|window_construction|scaffolder|blacksmith|construction_company|chimney_sweeper|well_digger|parquet_layer)$/, /plomb|[ée]lectricit|[ée]lectricien|ma[çc]on|couvreur|couverture|charpent|menuis|peintre|peinture|carrel|chauffag|isolation|b[âa]timent|\bbtp\b|terrass|plaqu|r[ée]novation|ramon/i, /^(41|42|43)\./],
  ["Jardin, paysage", "🌳", /^(gardener|landscaper|tree_surgeon)$/, /paysag|jardin|[ée]lagag/i, /^81\.30/],
  ["Artisans, réparation", "🛠️", /^(electronics_repair|computer_repair|upholsterer|watchmaker|sculptor|pottery|printer|sign_maker|handicraft|saddler|bookbinder|glass|goldsmith|piano_tuner|clockmaker|signmaker)$/, /tapiss|[ée]b[ée]nist|ferronn|imprim|enseigne|d[ée]pannage|r[ée]paration/i, /^(33\.|95\.1|18\.)/],
  ["Industrie, fabrication", "🏭", /^(factory|industrial)$/, /industri|usinage|m[ée]canique g[ée]n|recyclage|m[ée]taux|chaudronn|fonderie/i, /^(1[3-9]|2[0-9]|3[0-3])\./],
  ["Bureaux, conseil, services", "💼", /^(accountant|it|company|architect|consulting|employment_agency|advertising_agency|telecommunication|surveyor|engineer|tax_advisor|financial|logistics|cleaning|security|moving_company|graphic_design|coworking)$/, /comptab|architect|g[ée]om[èe]tre|conseil|informatique|expert|nettoyage|d[ée]m[ée]nag|int[ée]rim|communication|transport/i, /^(62|69\.2|71\.1|73|70\.2|78|81\.2|49\.4)/],
  ["Stations-service", "⛽", /^fuel$/, null, /^47\.30/],
  ["Agences immobilières", "🔑", /^estate_agent$/, /immobili/i, /^68\.31/],
  ["Hôtels, campings", "🛏️", /^(hotel|camp_site|guest_house)$/, /h[ôo]tel|camping|chambres? d.h[ôo]tes|g[îi]te/i, /^55\./],
  ["Taxis, VTC", "🚕", /^taxi$/, /taxi|\bvtc\b/i, /^49\.32/],
  ["Auto-écoles", "🚙", /^driving_school$/, /conduite|permis|auto.?[ée]cole/i, /^85\.53/],
  ["Pressing, cordonnerie, services", "🧺", /^(dry_cleaning|laundry|shoemaker|shoe_repair|copyshop|travel_agency|funeral_directors|locksmith|tailor)$/, /pressing|cordonn|cl[ée]s|retouche|voyage|pompes fun/i, /^(95\.2|96\.01|79\.11)/],
];
// Cas vérifiés à la main (PNA = apiculture et lutte contre les nuisibles, pas un restaurant)
const FORCE = [[/^orange$/i, "High-tech, téléphonie"], [/intermarch|promocash|salp market/i, "Supermarchés, épiceries"], [/h[ôo]tel des ventes|inatec|cuisine centrale|valeurs culinaires|meddley/i, "Bureaux, conseil, services"], [/auto promo/i, "Garages, auto, moto"], [/boucherie/i, "Boucheries, charcuteries"], [/total access|relais du val/i, "Stations-service"], [/amalg.ame|troc.n|gifi|vaisselle|cash express|ressourcerie/i, "Maison, déco, bricolage"], [/restaurant|table portug|hotpot/i, "Restaurants"], [/imprimerie|ateliers vuitton|abattoirs/i, "Artisans, réparation"], [/orthop[ée]d/i, "Pharmacies"], [/maroquin|palais du b[ée]b[ée]/i, "Mode, chaussures"], [/frans bonhomme|4ac solar|abp solution/i, "Bâtiment, travaux"], [/\biad\b/i, "Agences immobilières"], [/terres de la bible/i, "Librairies, papeteries"], [/sodex|compass group|restalliance|api restauration|elior/i, "Bureaux, conseil, services"], [/meilhon/i, "Traiteurs"], [/bureau vall[ée]e|papeterie|librairie/i, "Librairies, papeteries"], [/\borpi\b|century ?21|lafor[eê]t|guy hoquet|st[ée]phane plaza|square habitat|nestenn|\bera immo|immobili|\bimmo\b/i, "Agences immobilières"], [/\bpna\b|adn ?41|nuisib|d[ée]ratis|apicult/i, "Pressing, cordonnerie, services"], [/fitness|musculation|\bgym\b|crossfit|salle de sport/i, "Sport, loisirs, jouets"]];
// Domino's interdit sur tous les sites de Karl (concurrent de Speedy Pizz), Karl 04/12/2026
export const INTERDIT = /domino/i;
// Les deux rubriques de Kokoricool Vendôme (Karl, 08/12/2026) : « Les commerçants » (on y va acheter, manger, se faire plaisir)
// et « Artisans & pros » (on les appelle pour des travaux, une réparation, un service)
export const PRO_SECT = new Set(["Industrie, fabrication", "Taxis, VTC", "Bois de chauffage", "Garages, auto, moto", "Bâtiment, travaux", "Jardin, paysage", "Artisans, réparation", "Bureaux, conseil, services", "Autres artisans et pros"]);
export const genreDe = (r) => (PRO_SECT.has(r.secteur) ? "pro" : "commerce");
export const secteur = (r) => {
  const t = r.osm_type || "", n = r.nomA || "", naf = r.naf || "";
  for (const [re, nom] of FORCE) if (re.test(n)) return SECT.find((x) => x[0] === nom); // cas vérifiés à la main : passent avant tout
  if (r.sect_aq) { const x = SECT.find((x) => x[0] === r.sect_aq); if (x) return x; } // secteur donné par Acquisitor (09/12/2026)
  if (String(r.siret || "").startsWith("so:") && naf) { const x = SECT.find((x) => x[4] && x[4].test(naf)); if (x) return x; } // répertoire officiel : le métier déclaré avant le nom (« Samuel Lafleur » n'est pas fleuriste)
  if (t === "pro_entreprise") { const x = SECT.find((x) => PRO_SECT.has(x[0]) && x[4] && naf && x[4].test(naf)) || SECT.find((x) => PRO_SECT.has(x[0]) && x[3] && x[3].test(n + " " + (r.activite || ""))); return x || ["Autres artisans et pros", "🔧"]; }
  // Le nom d'abord quand il est sans ambiguïté (« 12/10 Opticien » rangé en pharmacie par sa fiche…)
  for (const x of SECT) if (/^(Opticiens|Chocolatiers|Banques|Boulangeries|Fleuristes|Bijouteries|Coiffeurs|Agences|Traiteurs|Librairies)/.test(x[0]) && x[3] && x[3].test(n)) return x;
  for (const k of [2, 3, 4]) for (const x of SECT) { if (k === 2 && x[2] && x[2].test(t)) return x; if (k === 4 && x[4] && x[4].test(naf)) return x; }
  for (const x of SECT) if (x[3] && x[3].test(n + " " + (r.fcv_cat || ""))) return x;
  return ["Autres commerces", "🏪"];
};
// Commerces publiés (répertoire officiel + carte, ou adhérents de la Fédération), avec leur secteur
export { schema as schemaCommerces };
export const telFr = (t) => { t = String(t || ""); const n = t.replace(/[^+\d]/g, "").replace(/^\+33/, "0"); return n.length === 10 ? n.replace(/(\d\d)(?=\d)/g, "$1 ") : t; };

export async function annuaireRows(env, extra) {
  await schema(env);
  const { results: rows } = await env.DB.prepare("SELECT * FROM commerces WHERE ville = 'vendome' AND COALESCE(masque, 0) = 0 AND (osm_id IS NOT NULL OR fcv = 1 OR siret LIKE 'prop:%' OR siret LIKE 'bodacc:%' OR siret LIKE 'sp:%' OR siret LIKE 'aq:%' OR siret LIKE 'so:%')").all();
  const joli = (n) => (n && n === n.toUpperCase() && /[A-Z]{2}/.test(n) ? n.toLowerCase().replace(/(^|[\s'\-\/(])(\p{L})/gu, (m, a, c) => a + c.toUpperCase()).replace(/\b(Et|De|Du|Des|La|Le|Les|En|Sur|Aux?)\b/g, (m, w, i) => (i ? w.toLowerCase() : w)).replace(/\b(Sarl|Sas|Sasu|Eurl|Sa|Snc|Btp|Bmw|Pvc|Vtc|Vl|Pl|Ht|Ce|Rge)\b/g, (m) => m.toUpperCase()) : n);
  const auto = (r) => /^(sp|aq|so):/.test(String(r.siret));
  for (const r of rows) if (auto(r)) { r.enseigne = joli(r.enseigne); r.nom = joli(r.nom); }
  for (const r of rows) if (r.siret && ((r.siret.startsWith("prop:") && r.naf === "pro") || r.siret.startsWith("sp:") || (r.siret.startsWith("aq:") && r.osm_type === "pro"))) r.osm_type = "pro_entreprise";
  // Acquisitor « artisan » : on cherche d'abord le vrai métier par le nom (esthéticienne → Beauté, coiffeur…), sinon secteur artisans (Karl, 09/12/2026)
  for (const r of rows) if (String(r.siret).startsWith("aq:") && !r.sect_aq) { const x = secteur({ ...r, osm_type: "", nomA: r.enseigne || r.nom }); if (x && x[0] !== "Autres commerces") r.sect_aq = x[0]; }
  { const aqS = new Set(rows.filter((r) => String(r.siret).startsWith("aq:")).map((r) => r.siret.slice(3))); for (let i = rows.length - 1; i >= 0; i--) if (/^(sp|so):/.test(String(rows[i].siret)) && aqS.has(rows[i].siret.slice(3))) rows.splice(i, 1);
    const soS = new Set(rows.filter((r) => String(r.siret).startsWith("so:")).map((r) => r.siret.slice(3))); for (let i = rows.length - 1; i >= 0; i--) if (String(rows[i].siret).startsWith("sp:") && soS.has(rows[i].siret.slice(3))) rows.splice(i, 1); }
  // Nom de commune toujours écrit pareil (ex. « SAINT OUEN » / « Saint Ouen » → « Saint-Ouen », 08/12/2026)
  const ofc = new Map(((await cLire(env, "communes20")) || []).map((c) => [N0(c.nom), c.nom])); ofc.set("vendome", "Vendôme");
  for (const r of rows.concat(extra || [])) { r.commune = ofc.get(N0(r.commune)) || (r.commune && r.commune === r.commune.toUpperCase() ? r.commune.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, (m) => m.toUpperCase()) : r.commune); }
  for (const r of rows.concat(extra || [])) { r.activite = r.activite || (r.osm_type ? famOsm(r) : (r.fcv_cat || famOsm(r))); r.rue = rueJolie(r.rue); r.nomA = r.nomA || r.osm_nom || r.fcv_nom || r.enseigne || r.nom; r.commune = r.commune || "Vendôme"; const x = secteur(r); r.secteur = x[0]; r.emo = x[1]; r.genre = genreDe(r); }
  { const vu = new Set(rows.filter((r) => !auto(r)).map((r) => norm(r.nomA) + "|" + N0(r.commune))); const v2 = new Set();
    const rg = (r) => ({ aq: 1, so: 2, sp: 3 })[String(r.siret).slice(0, 2)] || 0; rows.sort((a, b) => rg(a) - rg(b));
    for (let i = 0; i < rows.length; i++) { const r = rows[i]; if (!auto(r)) continue; const k = norm(r.nomA) + "|" + N0(r.commune); if (vu.has(k) || v2.has(k)) { rows.splice(i, 1); i--; } else v2.add(k); } }
  const tous = (await fichesAppliquer(env, rows.concat(extra || []))).filter((r) => !INTERDIT.test([r.nomA, r.nom, r.enseigne, r.osm_nom, r.fcv_nom, r.site].join(" ")));
  dedoublonne(tous); // Karl, 09/12/2026 : « plein de trucs doublés »
  // Entrepreneur en nom propre sans enseigne ni métier reconnu : une carte vide n'aide personne (Karl, 09/12/2026 : « plein d'erreurs »)
  for (let i = tous.length - 1; i >= 0; i--) { const r = tous[i]; if (/^(so|sp):/.test(String(r.siret)) && !r.gere && !String(r.enseigne || "").trim() && secteur(r)[0].startsWith("Autres")) tous.splice(i, 1); }
  for (const r of tous) if (r.tel) r.tel = telFr(r.tel); // numéros écrits « 02 54 77 03 73 » partout (Karl, 07/12/2026)
  tous.sort((a, b) => ((b.epingle || 0) - (a.epingle || 0)) || (!!b.offre - !!a.offre) || (!!b.gere - !!a.gere) || String(b.gere || "").localeCompare(String(a.gere || "")) || (!!b.logo - !!a.logo) || ((b.fcv || 0) - (a.fcv || 0)) || String(a.nomA).localeCompare(String(b.nomA), "fr"));
  return tous;
}
// Doublons (Karl, 09/12/2026) : on garde la fiche la plus riche (tenue par le commerçant > Fédération > carte / lecteurs > Acquisitor > répertoire officiel)
const rangF = (r) => (r.gere ? 0 : r.fcv ? 1 : /^(sp|so):/.test(String(r.siret)) ? 4 : String(r.siret).startsWith("aq:") ? 3 : 2);
const nomK = (t) => N0(t).replace(/\b(sarl|sas|sasu|eurl|sa|snc|ets|etablissements|selarl|scp|ste|societe)\b/g, "").replace(/\s+/g, "");
const rueK = (t) => N0(String(t || "").split(",")[0].replace(/^[\s\d/-]+(bis|ter|[a-z])?\b/i, "")).replace(/\b(rue|avenue|av|bd|boulevard|place|pl|faubourg|fbg|route|rte|chemin|allee|impasse|quai|cours|de|du|des|la|le|les|d|l)\b/g, "").replace(/\s+/g, "");
const GEN = /^(boulangerie|patisserie|pharmacie|restaurant|garage|salon|coiffure|cabinet|maison|institut|agence|boucherie|le|la|les|l|au|aux|chez|sarl|sas)/;
const debutK = (a, b) => { while (GEN.test(a) && GEN.test(b) && a.match(GEN)[0] === b.match(GEN)[0]) { const g = a.match(GEN)[0]; a = a.slice(g.length); b = b.slice(g.length); } let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
function dedoublonne(rows) {
  rows.sort((a, b) => rangF(a) - rangF(b));
  const vus = [], sirets = new Set(), out = [];
  for (const r of rows) {
    const dg = (String(r.siret || "").match(/\d{14}/) || [""])[0];
    if (dg && sirets.has(dg)) continue;
    const nk = nomK(r.nomA), rk = rueK(r.rue), c = N0(r.commune);
    const lat = Number(r.lat), lon = Number(r.lon);
    const dbl = vus.find((v) => v.c === c && (
      (v.nk === nk && nk.length > 2 && (!v.rk || !rk || v.rk === rk)) ||
      (rk && v.rk === rk && Math.min(nk.length, v.nk.length) >= 5 && (nk.startsWith(v.nk) || v.nk.startsWith(nk) || debutK(nk, v.nk) >= 8)) || // « Speedy Pizz » = « Speedy Pizz & Co » à la même adresse
      (rangF(r) >= 3 && v.sect === r.secteur && lat && v.lat && Math.hypot((lat - v.lat) * 111000, (lon - v.lon) * 75000) < 15)));
    if (dg) sirets.add(dg); // même un doublon écarté garde son SIRET : sa copie du répertoire ne revient pas
    if (dbl) continue;
    vus.push({ nk, rk, c, lat: lat || 0, lon: lon || 0, sect: r.secteur });
    out.push(r);
  }
  rows.length = 0; rows.push(...out);
}
export const secteursDe = (rows) => { const m = {}; for (const r of rows) { m[r.secteur] = m[r.secteur] || [r.emo, 0]; m[r.secteur][1]++; } return Object.entries(m).sort((a, b) => (a[0] === "Autres commerces") - (b[0] === "Autres commerces") || b[1][1] - a[1][1]); };
export const carteCommerce = (r, i) => {
    const f = r.secteur || r.activite || "Autres commerces", c = COUL[i % COUL.length];
    const it = r.lat && r.lon ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([r.nomA || r.nom || "", r.rue || r.adresse || "", r.commune || "Vendôme"].filter(Boolean).join(" "))}` : "";
    // Couverture paysage universelle (Karl, 04/12/2026 : « les logos c'est affreux, une couverture paysage rectangle ») :
    // photos du commerçant d'abord, sinon la photo du secteur (IA gratuite, sans texte ni logo), sinon un dégradé.
    const fond = r.gere && r.photo ? `url('${esc(r.photo).replace(/'/g, "%27")}') center/cover,` : `url('/visuel/photo/sect-${slugSect(f)}.jpg?v=${COUV_V}b') center/cover,`;
    const OF = { promo: "🔥 Promo", remise: "💸 Remise", bon: "🎟️ Bon d'achat", flyer: "📄 Flyer du moment", nouveau: "✨ Nouveauté" };
    const of = r.offre && OF[r.offre.ty] ? r.offre : null;
    const ofFace = of ? `<div class="an-of${of.img ? " an-of-i" : ""}"${of.img ? ` style="--u:url('${esc(of.img).replace(/'/g, "%27")}')"` : ""}><span class="an-of-r">${OF[of.ty]}</span>${of.tx ? `<b class="an-of-t">${esc(of.tx)}</b>` : ""}<em class="an-of-f">Jusqu'au ${esc(of.fin.slice(8, 10) + "/" + of.fin.slice(5, 7))}</em></div><span class="an-of-b">${OF[of.ty].split(" ")[0]} Offre du moment</span>` : "";
    const vis = `<div class="an-fa an-cv${of ? " an-cv-of" : ""}" style="background:${fond}linear-gradient(135deg,#0b1a3f,${c})"><span class="an-sc">${r.emo || EMO[f] || "🏪"} ${esc(f)}</span><b>${esc(r.nomA)}</b>${ofFace}</div>`;
    const promo0 = r.promo ? `<div class="an-pr">🔥 ${esc(r.promo)}${r.promo_fin ? ` <small>jusqu'au ${esc(r.promo_fin.slice(8, 10) + "/" + r.promo_fin.slice(5, 7))}</small>` : ""}</div>` : "";
    const cmd = r.commande === "oui" ? (r.commande_lien ? `<a class="an-cmd" href="${esc(r.commande_lien)}" target="_blank" rel="noopener">🛒 Commander en ligne</a>` : `<span class="an-cmd">🛒 Commande en ligne</span>`) : r.commande === "non" ? `<span class="an-cmd an-cmd0">🏪 Sur place uniquement</span>` : "";
    const phs = (r.photos || []).length > 1 ? `<button class="an-phs" type="button" data-ph="${esc(JSON.stringify(r.photos))}">📷 ${r.photos.length} photos</button>` : "";
    const badges = [r.fcv ? `<span class="an-bd">🤝 Fédération du commerce</span>` : "", r.cle ? `<span class="an-bd">🔑 Clé Vendômoise</span>` : "", r.cheque ? `<span class="an-bd">🎁 Chèques cadeaux</span>` : ""].join("");
    return `<article class="an-c" data-s="${esc(r.siret || "")}" data-f="${esc(f)}" data-q="${esc((r.nomA + " " + f + " " + (r.rue || "") + " " + r.commune).toLowerCase())}">${vis}<script type="application/json" class="an-j">${JSON.stringify({ t: r.texte || "", s: f, e: r.emo || EMO[f] || "🏪", n: r.nomA, a: [String(r.rue || "").replace(/^-?\d+\s+(?=\d)/, ""), r.commune].filter(Boolean).join(", "), tel: r.tel || "", h: r.horaires ? horairesFr(r.horaires) : "", site: r.site ? siteOk(r.site) : "", fb: r.fb || "", ig: r.insta || "", av: r.avis || "", of: of ? { l: OF[of.ty], t: of.tx, i: of.img, f: of.fin, ty: of.ty } : 0, cmd: r.commande === "oui" ? (r.commande_lien || "1") : "", b: [r.fcv ? "Fédération du commerce" : "", r.cle ? "Clé Vendômoise" : "", r.cheque ? "Chèques cadeaux" : ""].filter(Boolean), fcv: r.fcv ? 1 : 0, cle: r.cle ? 1 : 0, chq: r.cheque ? 1 : 0, g: r.gere ? 1 : 0, rv: r.gere ? "" : `/vendome/proposer?type=revendiquer&nom=${encodeURIComponent(r.nomA)}&adresse=${encodeURIComponent(r.rue || "")}`, ph: (r.photos || []).slice(0, 6) }).replace(/</g, "\\u003c")}</script>
<details class="an-b an-d">${promo0}<summary>Adresse, horaires, liens</summary>${badges ? `<div class="an-bds">${badges}</div>` : ""}<p>📍 ${esc(r.rue || "")}${r.rue ? ", " : ""}${esc(r.commune)}</p>${r.tel ? `<p>📞 <a href="tel:${esc(r.tel.replace(/\s/g, ""))}">${esc(r.tel)}</a></p>` : ""}${r.horaires ? `<p>🕒 ${esc(horairesFr(r.horaires))}</p>` : ""}${cmd || phs ? `<div class="an-x">${cmd}${phs}</div>` : ""}
<div class="an-l">${r.avis ? `<a class="an-av" href="${esc(r.avis)}" target="_blank" rel="noopener">⭐ Avis Google</a>` : ""}${r.site ? `<a href="${esc(siteOk(r.site))}" target="_blank" rel="noopener">Site</a>` : ""}${r.fb ? `<a href="${esc(r.fb)}" target="_blank" rel="noopener">Facebook</a>` : ""}${r.insta ? `<a href="${esc(r.insta)}" target="_blank" rel="noopener">Instagram</a>` : ""}${r.gere ? `<span class="an-ok">✓ Fiche tenue par le commerçant</span>` : ""}${`<a class="an-m" href="/vendome/proposer?type=revendiquer&nom=${encodeURIComponent(r.nomA)}&adresse=${encodeURIComponent(r.rue || "")}${r.siret ? "&siret=" + encodeURIComponent(r.siret) : ""}">C'est mon commerce</a>`}</div></details></article>`;
  }
export const ANN_CSS = `.an-cv-of{overflow:hidden}.an-of{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:flex-end;padding:12px 14px;box-sizing:border-box;color:#fff;text-align:left;background:linear-gradient(135deg,#e21a20,#a30e13);opacity:0;animation:anOf 9s ease-in-out 1.5s infinite}.an-of::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(-45deg,rgba(255,255,255,.07) 0 12px,transparent 12px 24px)}.an-of-i{background:#0b1a3f}.an-of-i::before{inset:-24px;z-index:-1;background:var(--u) center/cover no-repeat;filter:blur(16px) brightness(.55)}.an-of-i::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(rgba(11,26,63,0) 55%,rgba(11,26,63,.75)),var(--u) center/contain no-repeat}.an-fa .an-of-i b.an-of-t{align-self:flex-start;background:rgba(11,26,63,.85);padding:5px 9px;border-radius:8px;font-size:17px}.an-of>*{position:relative}.an-fa .an-of span.an-of-r{position:absolute;top:10px;left:10px;background:#fff;color:#d7141a;border-radius:99px;padding:4px 10px;font:900 11.5px Figtree,sans-serif;letter-spacing:.05em;text-transform:uppercase;box-shadow:0 3px 10px rgba(0,0,0,.2)}.an-fa .an-of b.an-of-t{font:800 19px/1.15 "Roboto Condensed",Figtree,sans-serif;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.3);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin:0 0 4px}.an-of-f{font:700 12px Figtree,sans-serif;font-style:normal;opacity:.95}.an-of-b{position:absolute;z-index:3;top:10px;left:10px;background:#d7141a;color:#fff;border-radius:99px;padding:4px 10px;font:800 11.5px Figtree,sans-serif;box-shadow:0 3px 10px rgba(215,20,26,.45);animation:anOfB 9s ease-in-out 1.5s infinite}@keyframes anOf{0%,40%{opacity:0;transform:scale(1.04)}48%,92%{opacity:1;transform:scale(1)}100%{opacity:0}}@keyframes anOfB{0%,40%{opacity:1}46%,94%{opacity:0}100%{opacity:1}}@media(prefers-reduced-motion:reduce){.an-of,.an-of-b{animation:none}}
.an-d>summary{list-style:none;cursor:pointer;font:700 13.5px Figtree,sans-serif;color:#0b1a3f;display:flex;justify-content:space-between;align-items:center}.an-d>summary::-webkit-details-marker{display:none}.an-d>summary::after{content:"";width:8px;height:8px;border-right:2.2px solid #d7141a;border-bottom:2.2px solid #d7141a;transform:rotate(45deg);margin:-4px 4px 0 0;transition:transform .2s}.an-d[open]>summary::after{transform:rotate(-135deg);margin-top:4px}.an-d[open]>summary{margin-bottom:8px}.an-d{padding:10px 14px!important}.an-fa.an-cv{width:100%;box-sizing:border-box;display:flex;height:auto;aspect-ratio:16/9;justify-content:flex-end;align-items:flex-start;text-align:left;padding:12px 14px}.an-fa.an-cv::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(11,26,63,0) 35%,rgba(11,26,63,.88))}.an-fa.an-cv b{position:relative;z-index:1;color:#fff;font-size:19px;text-shadow:0 1px 6px rgba(0,0,0,.4)}.an-sc{position:absolute;z-index:1;top:10px;left:10px;background:rgba(255,255,255,.94);color:#0b1a3f;border-radius:99px;padding:4px 10px;font:700 12px Figtree,sans-serif}
.an-h{margin:22px 0 6px}.an-h h1{font:900 clamp(26px,5vw,40px) 'Playfair Display',serif;margin:0;color:#0b1a3f}.an-h p{color:#444;margin:6px 0 0}
.an-r{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 10px}.an-r input{flex:1 1 260px;border:1.5px solid #dde1ea;border-radius:99px;padding:11px 18px;font:16px Figtree,sans-serif}
.an-f{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:6px;margin-bottom:12px}.an-f button{flex:0 0 auto;border:1.5px solid #dde1ea;background:#fff;border-radius:99px;padding:8px 14px;font:700 14px Figtree,sans-serif;cursor:pointer;color:#0b1a3f}.an-f button.on{background:#0b1a3f;color:#fff;border-color:#0b1a3f}
.an-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;margin-bottom:26px}
.an-c{border:1.5px solid #dde1ea;border-radius:16px;overflow:hidden;background:#fff;transition:transform .25s,box-shadow .25s}.an-c:hover{transform:translateY(-5px);box-shadow:0 14px 30px rgba(11,26,63,.12)}
.an-fa{position:relative;height:118px;background:#f6f1e7;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 12px 12px;text-align:center}
.an-st{position:absolute;top:0;left:0;right:0;height:30px;background:repeating-linear-gradient(90deg,var(--c) 0 22px,#fff 22px 44px);-webkit-mask:radial-gradient(circle 11px at 11px 30px,transparent 10px,#000 11px) 0 0/22px 100%;mask:radial-gradient(circle 11px at 11px 30px,transparent 10px,#000 11px) 0 0/22px 100%}
.an-e{font-size:30px;margin-bottom:4px}.an-fa b{font:800 17px/1.15 'Roboto Condensed',Figtree,sans-serif;color:#0b1a3f;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.an-b{padding:12px 14px 14px}.an-b small{font:800 11.5px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#d7141a}.an-b p{margin:5px 0;font-size:14px;color:#333}.an-b a{color:#0b1a3f}
.an-l{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.an-l a{border:1.5px solid #0b1a3f;border-radius:99px;padding:5px 11px;font:700 12.5px Figtree,sans-serif;text-decoration:none}.an-l a:hover{background:#0b1a3f;color:#fff}.an-l .an-m{border-color:#d7141a;color:#d7141a}.an-l .an-av{border-color:#e8a400;color:#8a5d00}.an-ok{font:700 12px Figtree,sans-serif;color:#1f7a45;align-self:center}
.an-pr{background:#d7141a;color:#fff;font:800 13.5px/1.25 Figtree,sans-serif;padding:7px 12px}.an-pr small{font-weight:600;opacity:.85}
.an-x{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.an-cmd{display:inline-block;background:#e9f7ee;color:#1f6d3e;border-radius:99px;padding:4px 10px;font:700 12.5px Figtree,sans-serif;text-decoration:none}.an-cmd0{background:#f1f2f5;color:#4a5368}
.an-phs{border:0;background:#0b1a3f;color:#fff;border-radius:99px;padding:4px 10px;font:700 12.5px Figtree,sans-serif;cursor:pointer}
.an-gal{position:fixed;inset:0;background:rgba(5,12,30,.92);z-index:99;display:flex;align-items:center;justify-content:center;gap:12px;padding:16px}.an-gal img{max-width:min(92vw,1000px);max-height:84vh;border-radius:12px}.an-gal button{position:absolute;border:0;background:#fff;color:#0b1a3f;border-radius:99px;width:44px;height:44px;font:800 22px Figtree;cursor:pointer}.an-gal .x{top:14px;right:14px}.an-gal .p{left:14px}.an-gal .n{right:14px}
.an-lo{background:#fff}.an-pl{flex:1;display:flex;align-items:center;justify-content:center;width:100%;padding:36px 8px 4px;min-height:0}.an-pl img{max-width:78%;max-height:64px;object-fit:contain}
.an-lo b{font-size:14px}.an-e2{display:none}.an-ko .an-pl{display:none}.an-ko .an-e2{display:block}
.an-ph{background:var(--ph) center/cover}.an-ph::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 40%,rgba(11,26,63,.85))}.an-ph b{position:relative;z-index:1;color:#fff}
.an-bds{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 2px}.an-bd{background:#fff4d6;color:#7a4b00;border-radius:99px;padding:3px 8px;font:700 11.5px Figtree,sans-serif}
.an-s{font-size:12.5px;color:#666;margin:0 0 26px}.an-v{display:none;color:#666}`;
export async function pageAnnuaire(env, tete, ENTETE, PIED) {
  const rows = (await annuaireRows(env)).filter((r) => !!r.gere);
  const ordre = secteursDe(rows).map(([f, [e, n]]) => [f, n, e]);
  const carte = carteCommerce;
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  return tete(`Les ${rows.length} commerçants de Vendôme · Kokoricool Vendôme`, `L'annuaire des commerces de Vendôme : restaurants, boulangeries, boutiques, coiffeurs… adresse, téléphone, horaires et site.`) + ENTETE + `
<style>${ANN_CSS}</style>
<div class="an-h"><h1>Les commerçants de Vendôme</h1><p>${rows.length} commerces de Vendôme et alentours, avec leur adresse et, quand on les a, leur téléphone, leurs horaires et leur site. Allez les voir, ils font vivre la ville !</p></div>
<div class="an-r"><input type="search" id="anq" placeholder="Rechercher : boulangerie, coiffeur, nom…" aria-label="Rechercher un commerce"></div>
<div class="an-f" id="anf"><button class="on" data-f="">Tous (${rows.length})</button>${ordre.map(([f, n, e]) => `<button data-f="${esc(f)}">${e} ${esc(f)} (${n})</button>`).join("")}</div>
<div class="an-g" id="ang">${rows.map(carte).join("")}</div><p class="an-v" id="anv">Aucun commerce trouvé. Il manque le vôtre ? <a href="/vendome/proposer?type=commerce">Ajoutez-le gratuitement</a>.</p>
<p class="an-s">Sources : Fédération du Commerce Vendômois (adhérents, logos, Clé Vendômoise et chèques cadeaux : <a href="https://achetezvendomois.fr/" target="_blank" rel="noopener">achetezvendomois.fr</a>), répertoire officiel des entreprises (Sirene) et OpenStreetMap (© les contributeurs OpenStreetMap) ; logos et images de partage issus des sites des commerçants eux-mêmes. Un logo à changer ou à retirer ? Une info à corriger, un commerce qui manque ? <a href="/vendome/proposer?type=commerce">Dites-le-nous</a>.</p>
${ANN_JS}<script>(function(){var q=document.getElementById("anq"),f="",cs=[].slice.call(document.querySelectorAll(".an-c")),v=document.getElementById("anv");function m(){var t=q.value.toLowerCase().trim(),n=0;cs.forEach(function(c){var ok=(!f||c.dataset.f===f)&&(!t||c.dataset.q.indexOf(t)>=0);c.style.display=ok?"":"none";if(ok)n++});v.style.display=n?"none":"block"}
q.oninput=m;document.getElementById("anf").onclick=function(e){var b=e.target.closest("button");if(!b)return;f=b.dataset.f;[].forEach.call(this.children,function(x){x.classList.toggle("on",x===b)});m()}})();</script>
` + PIED(`${d.getDate()} ${["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][d.getMonth()]} ${d.getFullYear()}`) + `</body></html>`;
}

// Galerie des photos d'un commerçant
export const ANN_JS = `<style>.an-bl{position:absolute;z-index:3;top:10px;left:10px;background:#d7141a;color:#fff;border-radius:99px;padding:5px 11px;font:800 12px Figtree,sans-serif;box-shadow:0 4px 12px rgba(215,20,26,.45);animation:anBl 1.4s ease-in-out infinite}@keyframes anBl{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.55;transform:scale(.96)}}.anp-pr small{display:block;font:800 11px Figtree,sans-serif;letter-spacing:.1em;text-transform:uppercase;opacity:.85;margin-bottom:3px}.anp-pr b{display:block;font:800 17px/1.3 Figtree,sans-serif}.anp-pr em{display:block;font:600 12.5px Figtree,sans-serif;font-style:normal;opacity:.85;margin-top:3px}.anp-of{position:relative;background:linear-gradient(135deg,#e21a20,#a30e13);color:#fff;border-radius:16px;padding:16px 16px 14px;margin:0 0 18px;box-shadow:0 10px 24px rgba(215,20,26,.3);overflow:hidden;display:grid;gap:8px}.anp-of::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(-45deg,rgba(255,255,255,.07) 0 12px,transparent 12px 24px);pointer-events:none}.anp-of>*{position:relative}.anp-of-r{justify-self:start;background:#fff;color:#d7141a;border-radius:99px;padding:4px 11px;font:900 12px Figtree,sans-serif;letter-spacing:.05em;text-transform:uppercase}.anp-of img{width:100%;max-height:min(300px,45vh);object-fit:contain;background:#fff;border-radius:10px;cursor:zoom-in}.anp-of b{font:800 21px/1.2 "Roboto Condensed",Figtree,sans-serif}.anp-of em{font:700 13px Figtree,sans-serif;font-style:normal;opacity:.95}.anp-pr{animation:anpIn .55s cubic-bezier(.2,1.2,.4,1) both,anBl 2s 1.5s ease-in-out infinite!important}@media(max-width:760px){.an-cv::after{display:none!important}}/* sur la photo, une seule ligne en bas : nom à gauche, famille à droite (Karl, 07/12/2026) */.an-cv>b{position:absolute!important;z-index:2;left:10px;bottom:10px;right:calc(42% + 18px);font-size:17px!important;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.an-cv .an-sc{top:auto!important;left:auto!important;right:8px;bottom:10px;z-index:2;max-width:42%;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11.5px!important}.an-cv::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(11,26,63,0) 55%,rgba(11,26,63,.75));pointer-events:none}.an-c:has(.an-j) .an-d{display:none}.an-c:has(.an-j){cursor:pointer}.an-cv{cursor:pointer}.an-cv::after{content:"Entrer dans la boutique ›";position:absolute;right:10px;top:10px;bottom:auto;z-index:3;background:rgba(255,255,255,.95);color:#0b1a3f;border-radius:99px;padding:4px 11px;font:800 12px Figtree,sans-serif;opacity:0;transition:opacity .2s}.an-c:hover .an-cv::after{opacity:1}@media(hover:none){.an-cv::after{opacity:1}}
.anp{position:fixed;inset:0;z-index:95;background:rgba(8,16,40,.62);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:18px;animation:anpF .25s}
.anp-b{position:relative;background:#fffdf8;border-radius:24px;max-width:600px;width:100%;max-height:90vh;overflow-y:auto;box-shadow:0 30px 80px rgba(0,0,0,.45);animation:anpU .5s cubic-bezier(.2,1.25,.4,1);scrollbar-width:thin}
.anp-st{position:sticky;top:0;z-index:3;height:40px;background:repeating-linear-gradient(90deg,#d7141a 0 34px,#fff 34px 68px);transform-origin:top;animation:anpSt .8s .15s cubic-bezier(.3,1.6,.5,1) both;box-shadow:0 6px 10px rgba(0,0,0,.12)}
.anp-st::after{content:"";position:absolute;left:0;right:0;top:100%;height:17px;background:radial-gradient(circle at 17px 0,#d7141a 16px,transparent 17px) 0 0/68px 17px,radial-gradient(circle at 51px 0,#fff 16px,transparent 17px) 0 0/68px 17px;filter:drop-shadow(0 4px 3px rgba(0,0,0,.15))}
.anp-v{position:relative;height:300px;overflow:hidden;margin-top:0}.anp-v i{position:absolute;inset:0;background-size:cover!important;background-position:center top!important;animation:anpKB 16s ease-in-out infinite alternate}
.anp-v::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 88%,rgba(255,253,248,.9))}
.anp-c>.anp-en{position:relative;z-index:4;margin:26px auto 14px;width:max-content;top:0;transform-origin:50% -22px;animation:anpEnA .7s .7s cubic-bezier(.3,1.6,.5,1) both,anpEn 3.2s 1.4s ease-in-out infinite}
.anp-en::before,.anp-en::after{content:"";position:absolute;top:-22px;width:2px;height:22px;background:#6b5640}.anp-en::before{left:18px}.anp-en::after{right:18px}
.anp-en span{display:block;background:#0b1a3f;color:#fff;border:3px solid #f2d16b;border-radius:10px;padding:7px 16px;font:800 13px Figtree,sans-serif;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;box-shadow:0 8px 16px rgba(0,0,0,.3)}
.anp-c{position:relative;padding:0 30px 30px;margin-top:0;color:#0b1a3f;font-family:Figtree,sans-serif}
.anp-c>*{animation:anpIn .55s cubic-bezier(.2,1.2,.4,1) both}
.anp-n{font:900 40px/1.05 'Playfair Display',serif;margin:0;text-align:center}
.anp-u{display:block;width:150px;height:12px;margin:6px auto 12px}.anp-u path{stroke:#d7141a;stroke-width:4;fill:none;stroke-linecap:round;stroke-dasharray:200;stroke-dashoffset:200;animation:anpTr .9s 1s ease forwards}
.anp-a{text-align:center;font:italic 15.5px 'Playfair Display',serif;color:#5b6478;margin:0 0 18px}
.anp-pr{text-align:center;background:#d7141a;color:#fff;border-radius:14px;padding:11px 16px;font:800 15px Figtree,sans-serif;margin:0 0 18px;transform:rotate(-1.5deg);box-shadow:0 6px 16px rgba(215,20,26,.3)}
.anp-q{position:relative;background:#fff;border:1.5px solid #eee3cc;border-radius:18px;padding:22px 22px 16px;margin:6px 0 20px;box-shadow:0 8px 24px rgba(11,26,63,.07)}
.anp-q::before{content:"“";position:absolute;top:-30px;left:14px;font:900 80px/1 'Playfair Display',serif;color:#d7141a}
.anp-q p{margin:0;font:16.5px/1.65 Figtree,sans-serif;color:#1d2742;white-space:pre-line}.anp-q small{display:block;text-align:right;margin-top:10px;font:italic 14px 'Playfair Display',serif;color:#8a6d3b}
.anp-i{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 0 18px}
.anp-i div{background:#f6f1e7;border-radius:16px;padding:14px;text-align:center;transition:transform .2s}.anp-i div:hover{transform:translateY(-3px) rotate(-1deg)}.anp-i b{display:block;font-size:26px;margin-bottom:4px}.anp-i em{display:block;font:800 11px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d7141a;font-style:normal;margin-bottom:4px}.anp-i span{font:600 14.5px/1.4 Figtree,sans-serif}.anp-i a{color:#0b1a3f;text-decoration:none;font-weight:800}
.anp-bd{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:0 0 20px}.anp-bd span{background:#fff;border:1.5px dashed #c9a75a;color:#7a5b1e;border-radius:8px;padding:5px 12px;font:800 12.5px Figtree,sans-serif;transform:rotate(-2deg)}.anp-bd span:nth-child(2n){transform:rotate(2deg)}
.anp-fed{position:relative;overflow:hidden;animation:anpIn .55s cubic-bezier(.2,1.2,.4,1) both,anpHalo 3.5s 1.5s ease-in-out infinite!important;display:flex;align-items:center;gap:14px;background:#fef7ec;border:1.5px solid #f3dcc3;border-left:5px solid #c2185b;border-radius:14px;padding:10px 14px;margin:0 0 20px;text-decoration:none;color:#0b1a3f;transition:transform .2s}.anp-fed:hover{transform:translateY(-2px)}.anp-fed::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.85),transparent);transform:skewX(-20deg);animation:anpBr 3.5s 1.5s ease-in-out infinite;pointer-events:none}.anp-fed b::before{content:"★";margin-right:6px;color:#f2b705;display:inline-block;animation:anpEt 1.8s ease-in-out infinite}@keyframes anpBr{0%,50%{left:-60%}80%,100%{left:130%}}@keyframes anpHalo{0%,50%,100%{box-shadow:0 0 0 0 rgba(194,24,91,0)}65%{box-shadow:0 0 0 4px rgba(194,24,91,.18),0 8px 22px rgba(194,24,91,.25)}}@keyframes anpEt{50%{transform:scale(1.35) rotate(20deg)}}.anp-fl{flex:0 0 112px;display:flex;flex-direction:column;align-items:center;text-align:center}.anp-fl img{width:auto;height:62px}.anp-fl em{font:800 10px/1.15 Figtree,sans-serif;font-style:normal;letter-spacing:.04em;text-transform:uppercase;color:#c2185b;margin-top:3px}.anp-fed b{display:block;font:800 15px Figtree,sans-serif;color:#c2185b}.anp-fed small{display:block;font:600 12.5px Figtree,sans-serif;color:#5b6478}.anp-fed p{display:flex;flex-wrap:wrap;gap:6px;margin:7px 0 0}.anp-fed p span{background:#fff;border-radius:99px;padding:3px 10px;font:700 12px Figtree,sans-serif;color:#7a5b1e;border:1px solid #f3dcc3}@media(max-width:760px){.anp-i{grid-template-columns:1fr 1fr}.anp-i div:first-child:nth-last-child(odd){grid-column:1/-1}.anp-i div:last-child:nth-child(even):first-child{grid-column:auto}}@media(max-width:420px){.anp-fl{flex-basis:96px}.anp-fl img{height:54px}}
.anp-ac{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.anp-ac a{display:inline-flex;align-items:center;gap:6px;border:2px solid #0b1a3f;color:#0b1a3f;border-radius:99px;padding:10px 18px;font:800 14.5px Figtree,sans-serif;text-decoration:none;transition:.2s}.anp-ac a:hover{background:#0b1a3f;color:#fff;transform:translateY(-2px)}
.anp-ac a.p{background:#d7141a;border-color:#d7141a;color:#fff;box-shadow:0 8px 18px rgba(215,20,26,.35)}.anp-ac a.p i{display:inline-block;font-style:normal;animation:anpRi 1.6s 1.5s infinite}
.anp-ph{display:flex;gap:8px;overflow-x:auto;margin:0 0 18px;padding-bottom:4px}.anp-ph img{flex:0 0 auto;width:92px;height:70px;object-fit:cover;border-radius:10px;cursor:pointer;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.15)}.anp-rv{color:#d7141a!important;font-weight:800;text-decoration:underline}.anp-g{text-align:center;margin-top:18px;font:700 12.5px Figtree,sans-serif;color:#1e7a3c}
.anp-x{position:absolute;top:56px;right:14px;z-index:5;width:40px;height:40px;border-radius:50%;border:0;background:#fff;color:#0b1a3f;font-size:24px;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}.anp-x:hover{background:#d7141a;color:#fff}
@media(max-width:760px){.anp{padding:0;align-items:flex-end}.anp-b{border-radius:22px 22px 0 0;max-height:93vh;animation:anpM .45s cubic-bezier(.2,1,.3,1)}.anp-v{height:240px}.anp-c{padding:0 20px 28px}.anp-n{font-size:32px}.anp-st{position:relative;height:36px;border-radius:22px 22px 0 0}.anp-v{height:auto;min-height:160px}.anp-v i{animation:none}.anp-x{top:50px}}
@keyframes anpF{from{opacity:0}}@keyframes anpU{from{transform:translateY(40px) scale(.94);opacity:0}}@keyframes anpM{from{transform:translateY(100%)}}
@keyframes anpSt{from{transform:scaleY(0)}}@keyframes anpKB{from{transform:scale(1)}to{transform:scale(1.07)}}
@keyframes anpEnA{from{transform:translateY(-60px) rotate(-20deg);opacity:0}}@keyframes anpEn{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}@keyframes anpIn{from{opacity:0;transform:translateY(22px)}}@keyframes anpTr{to{stroke-dashoffset:0}}
@keyframes anpRi{0%,40%,100%{transform:rotate(0)}5%,15%,25%{transform:rotate(-18deg)}10%,20%,30%{transform:rotate(18deg)}}
@media(prefers-reduced-motion:reduce){.anp *{animation:none!important}.anp-u path{stroke-dashoffset:0}}</style>
<script>/* lien d'un article vers la vitrine d'un commerçant : /vendome?c=<siret>#commercants (07/12/2026) */(function(){var k=new URLSearchParams(location.search).get("c");if(!k)return;setTimeout(function(){var c=[].slice.call(document.querySelectorAll(".an-c")).filter(function(x){return x.dataset.s===k})[0];if(!c)return;c.style.display="";c.scrollIntoView({block:"center"});var v=c.querySelector(".an-cv");if(v)v.click()},700)})();document.addEventListener("click",function(e){var c=e.target.closest(".an-c");if(!c||e.target.closest("a,button,.an-d")||e.target.closest(".anp"))return;var v=c.querySelector(".an-cv"),j=c.querySelector(".an-j");if(!j||!v)return;var d=JSON.parse(j.textContent);
function E(t,cl,tx){var x=document.createElement(t);if(cl)x.className=cl;if(tx!=null)x.textContent=tx;return x}
function A(h,tx,cl){var a=E("a",cl||"",tx);a.href=h;if(!/^tel:/.test(h)){a.target="_blank";a.rel="noopener"}return a}
var m=E("div","anp"),b=E("div","anp-b"),x=E("button","anp-x","×"),st=E("div","anp-st"),pv=E("div","anp-v"),ph=E("i"),en=E("div","anp-en"),cc=E("div","anp-c");x.type="button";x.setAttribute("aria-label","Fermer");b.setAttribute("role","dialog");
ph.style.background=v.style.background;pv.appendChild(ph);function R(u){if(innerWidth>760||!u)return;var im=new Image();im.onload=function(){if(im.naturalWidth)pv.style.aspectRatio=im.naturalWidth+"/"+im.naturalHeight};im.src=u}var bi=getComputedStyle(v).backgroundImage||"",k1=bi.indexOf("url(");if(k1>=0)R(bi.slice(k1+4,bi.indexOf(")",k1)).split(String.fromCharCode(34)).join(""));en.appendChild(E("span","",d.e+" "+d.s));
var n=0;function add(el){el.style.animationDelay=(.55+n++*.09)+"s";cc.appendChild(el)}
add(E("h2","anp-n",d.n));var u=document.createElementNS("http://www.w3.org/2000/svg","svg");u.setAttribute("class","anp-u");u.setAttribute("viewBox","0 0 150 12");u.innerHTML='<path d="M4 8 C40 2, 90 12, 146 4"/>';add(u);
if(d.a)add(E("p","anp-a","📍 "+d.a));if(d.of){var pz=E("div","anp-of");pz.appendChild(E("span","anp-of-r",d.of.l));if(d.of.i){var oi=E("img");oi.src=d.of.i;oi.alt="";oi.onclick=function(){window.open(d.of.i,"_blank")};pz.appendChild(oi)}if(d.of.t)pz.appendChild(E("b","",d.of.t));pz.appendChild(E("em","","Jusqu'au "+d.of.f.slice(8,10)+"/"+d.of.f.slice(5,7)+"/"+d.of.f.slice(0,4)+(d.of.ty==="bon"||d.of.ty==="remise"?" · à présenter en caisse":"")));add(pz)}
if(d.t){var q=E("div","anp-q");q.appendChild(E("p","",d.t));q.appendChild(E("small","","— Le mot du commerçant"));add(q)}
var g=E("div","anp-i");function T(ic,k,val){if(!val)return;var t=E("div");t.appendChild(E("b","",ic));t.appendChild(E("em","",k));var sp=E("span");if(typeof val==="string")sp.textContent=val;else sp.appendChild(val);t.appendChild(sp);g.appendChild(t)}
T("📍","Adresse",d.a);T("📞","Téléphone",d.tel?A("tel:"+d.tel.replace(/\\s/g,""),d.tel):"");T("🕒","Horaires",d.h);if(d.cmd)T("🛒","Commande",d.cmd!=="1"?A(d.cmd,"Commander en ligne ›"):"En ligne possible");if(g.children.length)add(g);
if(d.fcv){var fe=E("a","anp-fed");fe.href="https://achetezvendomois.fr/";fe.target="_blank";fe.rel="noopener";var lf=E("span","anp-fl"),lg=E("img");lg.src="/visuel/photo/fed-bonhommes.webp?v=1";lg.alt="";lf.appendChild(lg);lf.appendChild(E("em","","Fédération du Commerce Vendômois"));fe.appendChild(lf);var ft=E("div");ft.appendChild(E("b","","Commerce adhérent"));ft.appendChild(E("small","","de la Fédération du Commerce Vendômois"));if(d.cle||d.chq){var ch=E("p");if(d.cle)ch.appendChild(E("span","","🔑 Clé vendômoise"));if(d.chq)ch.appendChild(E("span","","🎁 Chèques cadeaux acceptés"));ft.appendChild(ch)}fe.appendChild(ft);add(fe)}
else if(d.b.length){var bd=E("div","anp-bd");d.b.forEach(function(t){bd.appendChild(E("span","",t))});add(bd)}
var ac=E("div","anp-ac");if(d.tel){var ca=A("tel:"+d.tel.replace(/\\s/g,""),"","p");ca.innerHTML="<i>📞</i> Appeler";ac.appendChild(ca)}if(d.site)ac.appendChild(A(d.site,"🌐 Site internet"));if(d.fb)ac.appendChild(A(d.fb,"Facebook"));if(d.ig)ac.appendChild(A(d.ig,"Instagram"));if(d.av)ac.appendChild(A(d.av,"⭐ Avis Google"));if(ac.children.length)add(ac);
if(d.ph&&d.ph.length>1){var gl=E("div","anp-ph");d.ph.forEach(function(u){var im=E("img");im.src=u;im.alt="";im.loading="lazy";im.onclick=function(){ph.style.background="url('"+u+"') center top/cover";R(u)};gl.appendChild(im)});cc.insertBefore(gl,cc.children[3]||null)}if(d.g)add(E("div","anp-g","✓ Fiche tenue par le commerçant"));else if(d.rv){var rv=A(d.rv,"C'est mon commerce ›","anp-rv");rv.removeAttribute("target");var w=E("div","anp-g");w.appendChild(rv);add(w)}
cc.insertBefore(en,cc.firstChild);b.appendChild(st);b.appendChild(x);b.appendChild(pv);b.appendChild(cc);m.appendChild(b);document.body.appendChild(m);document.body.style.overflow="hidden";
function f(){m.remove();document.body.style.overflow="";document.removeEventListener("keydown",k)}function k(ev){if(ev.key==="Escape")f()}m.addEventListener("click",function(ev){if(ev.target===m||ev.target===x)f()});document.addEventListener("keydown",k)});</script>
<script>document.addEventListener("click",function(e){var b=e.target.closest(".an-phs");if(!b)return;var ph=JSON.parse(b.dataset.ph),i=0,d=document.createElement("div");d.className="an-gal";d.innerHTML='<img alt=""><button class="p" aria-label="Précédente">‹</button><button class="n" aria-label="Suivante">›</button><button class="x" aria-label="Fermer">×</button>';var im=d.querySelector("img");function v(){im.src=ph[(i+ph.length)%ph.length]}v();d.onclick=function(x){if(x.target.classList.contains("p")){i--;v()}else if(x.target.classList.contains("n")){i++;v()}else if(x.target!==im)d.remove()};document.body.appendChild(d)});</script>`;

// ----- Couvertures des secteurs : une photo par secteur, générée une seule fois par l'IA gratuite de Cloudflare (flux-1-schnell, quota offert)
export const COUV_V = 2;
export const slugSect = (f) => String(f || "autres").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const COUV = {
  "Boulangeries, pâtisseries": "rustic French bakery counter with fresh baguettes, croissants and pastries",
  "Chocolatiers, confiseries": "elegant display of handmade chocolates and colorful macarons",
  "Restaurants": "beautifully set restaurant table with a delicious French dish, wine glass, warm cozy dining room",
  "Cafés, bars": "French café terrace with coffee cups and croissants on a small round table",
  "Glaciers": "colorful Italian ice cream tubs in a gelato display",
  "Boucheries, charcuteries": "French butcher shop display with quality meat, charcuterie and sausages",
  "Fromagers, cavistes, épiceries fines": "French cheese platter with wine bottles and fine grocery products on wooden shelves",
  "Primeurs, poissonneries": "fresh fruits and vegetables crates at a market stall",
  "Supermarchés, épiceries": "bright grocery store aisle with fresh produce and shopping basket",
  "Banques, assurances": "modern bright office desk with documents, pen and calculator",
  "Pharmacies": "clean modern pharmacy shelves with medicine boxes, green cross atmosphere",
  "Opticiens, audition": "stylish eyeglasses displayed on shelves in a bright optician shop",
  "Coiffeurs, barbiers": "modern hair salon interior with chairs, mirrors, scissors and combs",
  "Beauté, bien-être": "relaxing spa beauty setting with towels, candles, cosmetics and flowers",
  "Mode, chaussures": "boutique clothing rack with stylish clothes and shoes",
  "Bijouteries": "elegant jewelry display with rings and necklaces on velvet",
  "Fleuristes": "colorful flower shop with bouquets and buckets of fresh flowers",
  "Tabac, presse, librairies": "cozy bookshop with shelves full of books and magazines",
  "Maison, déco, bricolage": "warm home decoration shop with lamps, cushions and furniture",
  "High-tech, téléphonie": "smartphones and laptops on a clean white tech store table",
  "Sport, loisirs, jouets": "sports equipment, bicycle and colorful balls in a sports shop",
  "Garages, auto, moto": "clean professional car repair garage with tools and a car on a lift",
  "Stations-service": "modern fuel pump nozzle at a clean gas station",
  "Agences immobilières": "house keys on a table in front of a pretty French stone house",
  "Hôtels": "cozy hotel room with a neatly made bed and soft light",
  "Pressing, cordonnerie, services": "craftsman workbench with tools, neat professional workshop",
  "Autres commerces": "charming French small town shop window with goods on display",
  "Bâtiment, travaux": "renovation work on a French stone house, scaffolding, bricks and builder tools, sunny day",
  "Jardin, paysage": "beautiful landscaped garden with fresh lawn, trimmed hedges and a wheelbarrow",
  "Artisans, réparation": "artisan workshop with wooden workbench and hand tools neatly hung on the wall",
  "Bureaux, conseil, services": "bright modern office desk with laptop, notebook, coffee cup and green plants",
  "Bois de chauffage": "neatly stacked split firewood logs under a wooden shelter in the French countryside",
  "Autres artisans et pros": "professional toolbox and work gloves on a wooden table, warm light",
};
export async function couvertures(env, max) {
  const faites = (await cLire(env, "couv:faites" + COUV_V)) || [];
  const out = {};
  for (const [f, sujet] of Object.entries(COUV)) {
    const k = slugSect(f);
    if (faites.includes(k) || Object.keys(out).length >= max) continue;
    try {
      const r = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt: `Professional realistic photograph, magazine quality, warm natural light, wide landscape composition. ${sujet}. No text, no letters, no logos, no brand names, no signs, no people faces.`, steps: 6 });
      if (r && r.image) { await env.IMAGES.put("photo/sect-" + k + ".jpg", Uint8Array.from(atob(r.image), (c) => c.charCodeAt(0)), { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=86400" } }); faites.push(k); out[k] = "ok"; }
    } catch (e) { out[k] = String(e).slice(0, 80); break; }
  }
  await cEcrire(env, "couv:faites" + COUV_V, faites, 24 * 365);
  return { faites: faites.length, total: Object.keys(COUV).length, out };
}

// ===== « Ça ouvre à Vendôme » devient automatique (Karl, 05/12/2026) =====
// Chaque création ou reprise publiée au BODACC (table entreprises, robotBodacc) = un article de Kokoricool Vendôme + une fiche dans les commerçants.
// Rien d'inventé : seulement le nom affichable (société ou enseigne, jamais un entrepreneur individuel), l'activité déclarée et la rue.
const joli = (t) => String(t || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/(^|[\s\-'’(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(Sarl|Sas|Sasu|Eurl|Snc|Sa)\b/g, (m) => m.toUpperCase()).replace(/(?<=\S )(De|Du|Des|La|Le|Les|Et|Aux|Au|Sur|En)(?= )/g, (m) => m.toLowerCase()).replace(/(?<=\S )(D|L)'/g, (m) => m.toLowerCase() + "'").replace(/''/g, "'");
export async function robotOuvertures(env, depuis = "2026-12-01") {
  await schema(env);
  const { results } = await env.DB.prepare("SELECT * FROM entreprises WHERE ville = 'vendome' AND type IN ('ouverture','reprise') AND date_annonce >= ? ORDER BY date_annonce").bind(depuis).all();
  let art = 0, fic = 0;
  for (const e of results) {
    if (/distance|internet|en ligne|e-commerce|vente par correspondance/i.test(e.activite || "") || INTERDIT.test(e.nom || "")) continue;
    const nom = joli(e.nom), rue = joli(e.rue), act = String(e.activite || "").replace(/\s+/g, " ").trim().replace(/\.$/, "");
    const r1 = await env.DB.prepare("INSERT OR IGNORE INTO commerces (siret, ville, nom, enseigne, ei, activite, rue, creation, commune, vis) VALUES (?,?,?,?,0,?,?,?,?,1)")
      .bind("bodacc:" + e.id, "vendome", nom, nom, act.slice(0, 200) || null, rue || null, e.date_annonce, "Vendôme").run();
    await env.DB.prepare("UPDATE commerces SET rue = ? WHERE siret = ?").bind(rue || null, "bodacc:" + e.id).run();
    fic += r1.meta?.changes || 0;
    const slug = ("ca-ouvre-" + slugify(nom)).slice(0, 90);
    const deja = await env.DB.prepare("SELECT origine FROM articles WHERE ville = 'vendome' AND slug = ?").bind(slug).first();
    const dF = new Date(e.date_annonce + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    const rep = e.type === "reprise";
    const titre = rep ? `Nouveau départ pour « ${nom} » à Vendôme !` : `Ça ouvre à Vendôme : bienvenue à « ${nom} » !`;
    const chapo = rep ? `L'entreprise change de mains : la reprise a été publiée au registre officiel le ${dF}.` : `Une nouvelle entreprise s'installe à Vendôme : sa création a été publiée au registre officiel le ${dF}.`;
    const texte = `${rep ? `« ${nom} » démarre un nouveau chapitre à Vendôme : sa reprise vient d'être publiée au Bulletin officiel des annonces civiles et commerciales (BODACC), le ${dF}.` : `Bonne nouvelle pour le commerce vendômois : « ${nom} » vient de voir le jour. Sa création a été publiée au Bulletin officiel des annonces civiles et commerciales (BODACC), le ${dF}.`}\n\n${act ? `## Ce qu'on y trouve\n\nActivité déclarée au registre officiel : « ${act} ».\n\n` : ""}${rue ? `## Où ?\n\n${rue}, à Vendôme.\n\n` : ""}## Bienvenue !\n\nToute l'équipe de Kokoricool Vendôme souhaite une belle réussite à cette ${rep ? "nouvelle équipe" : "nouvelle adresse"}. Chaque commerce qui ${rep ? "continue" : "ouvre"} fait vivre Vendôme : on n'hésite pas à aller leur dire bonjour !\n\nVous êtes le gérant ? Votre fiche est offerte dans les commerçants de Kokoricool Vendôme : photos, horaires, promos… Il suffit de cliquer sur « C'est mon commerce ».`;
    if (deja) { if (deja.origine === "robot:ouvertures") await env.DB.prepare("UPDATE articles SET titre = ?, chapo = ?, texte = ? WHERE ville = 'vendome' AND slug = ?").bind(titre, chapo, texte, slug).run(); continue; }
    await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, emoji, statut, origine, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?, MIN(datetime('now'), datetime(?)))")
      .bind("vendome", slug, "actu", titre, chapo, texte, "BODACC (registre officiel)", null, rep ? "🔄" : "🛍️", "publie", "robot:ouvertures", e.date_annonce + " 09:00:00").run();
    art++;
  }
  return { lus: results.length, articles: art, fiches: fic };
}

// « Ça ouvre près de chez vous » (Karl, 09/12/2026) : chaque établissement créé dans les 20 km (répertoire officiel Sirene, lignes so:)
// devient un court article sans IA. Entrepreneur individuel seulement avec une enseigne (jamais son nom de personne), et jamais sa rue.
export async function robotOuverturesZone(env, depuis = "2026-11-01", max = 8) {
  await schema(env);
  const { results } = await env.DB.prepare("SELECT * FROM commerces WHERE siret LIKE 'so:%' AND (ei = 0 OR enseigne IS NOT NULL) AND creation >= ? AND COALESCE(masque,0) = 0 ORDER BY creation LIMIT 200").bind(depuis).all();
  let art = 0;
  for (const e of results) {
    if (art >= max) break;
    const nom = joli(e.nom || ""); if (!nom || nom.length < 3 || INTERDIT.test(nom)) continue;
    const commune = e.commune || "Vendôme";
    const slug = ("ca-ouvre-" + slugify(nom + " " + commune)).slice(0, 90);
    if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = 'vendome' AND (slug = ? OR slug = ?)").bind(slug, ("ca-ouvre-" + slugify(nom)).slice(0, 90)).first()) continue;
    const [sec, emo] = secteur(e);
    const dF = new Date(String(e.creation).slice(0, 10) + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    const rue = e.rue ? rueJolie(e.rue) : "";
    const titre = `Ça ouvre à ${commune} : bienvenue à « ${nom} » !`;
    const chapo = `Une nouvelle entreprise s'installe à ${commune} : elle est inscrite au répertoire officiel des entreprises depuis le ${dF}.`;
    const texte = `Bonne nouvelle pour ${commune} : « ${nom} » vient de voir le jour. L'établissement est inscrit au répertoire officiel des entreprises (Sirene, Insee) depuis le ${dF}.\n\n${sec && sec !== "Autres commerces" ? `## Son domaine\n\n${sec}.\n\n` : ""}${rue ? `## Où le trouver ?\n\n${rue}, ${commune}.\n\n` : ""}## Bienvenue !\n\nToute l'équipe de Kokoricool Vendôme souhaite une belle réussite à cette nouvelle entreprise. Vous la connaissez, ou c'est la vôtre ? Elle peut compléter gratuitement sa fiche sur Kokoricool Vendôme (photos, horaires, présentation) avec « C'est mon commerce ».`;
    await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, emoji, statut, origine, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?, datetime('now'))")
      .bind("vendome", slug, "actu", titre.slice(0, 140), chapo, texte, "Répertoire Sirene (Insee)", null, emo || "🛍️", "publie", "robot:ouvertures-zone").run();
    art++;
  }
  return { lus: results.length, articles: art };
}

// ===== Import des entreprises recensées par Acquisitor (Karl, 09/12/2026) =====
// Acquisitor dépose R2 gazette/import/entreprises.json ; Kokoricool Vendôme l'intègre UNE FOIS PAR JOUR (Karl : « une fois par jour ça suffit »).
// Lignes publiques `aq:<siret>` (jamais l'e-mail) ; e-mails et téléphones gardés à part dans la table privée `demarchage` (liste à démarcher du back-office).
const AQ_EXCLU = /\b(sci|soci[ée]t[ée] civile|holding|gestion de patrimoine|notaire|avocat|huissier|commissaire de justice|m[ée]decin|infirmi|kin[ée]|ost[ée]opath|dentist|sage-femme|v[ée]t[ée]rinaire|pompes fun[èe]bres)\b/i;
export async function importAcquisitor(env, force) {
  await schema(env);
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS demarchage (siret TEXT PRIMARY KEY, nom TEXT, genre TEXT, secteur TEXT, commune TEXT, tel TEXT, email TEXT, site TEXT, statut TEXT NOT NULL DEFAULT 'a_inviter', historique TEXT, cree_le TEXT NOT NULL DEFAULT (datetime('now')), maj TEXT NOT NULL DEFAULT (datetime('now')))").run();
  // Intégré une seule fois par nouveau fichier (le fichier est refait une fois par jour)
  const h = await env.IMAGES.head("gazette/import/entreprises.json");
  if (!h) return { fichier: 0 };
  if (!force && (await cLire(env, "aq:import")) === h.etag) return { deja: 1 };
  await cEcrire(env, "aq:import", h.etag, 24 * 30);
  const o = await env.IMAGES.get("gazette/import/entreprises.json");
  if (!o) return { fichier: 0 };
  let L; try { L = JSON.parse(await o.text()); } catch (e) { return { erreur: "fichier illisible" }; }
  if (!Array.isArray(L)) L = (L && L.entreprises) || [];
  const zone = new Map(((await cLire(env, "communes20")) || []).map((c) => [N0(c.nom), c.nom])); zone.set("vendome", "Vendôme");
  const debut = new Date(Date.now() - 60000).toISOString().replace("T", " ").slice(0, 19);
  let pub = 0, ecart = 0, mails = 0, lot = [];
  for (const x of L) {
    const nom = String(x.nom || "").replace(/\s+/g, " ").trim().slice(0, 120);
    let siret = String(x.siret || "").replace(/\D/g, ""); if (siret.length !== 14 && nom) siret = "n" + slugify(nom + "-" + (x.commune || "")).slice(0, 60); // sans SIRET : clé nom + commune
    const commune = zone.get(N0(x.commune || ""));
    const naf = String(x.naf || "");
    if (!siret || !nom || !commune || INTERDIT.test(nom) || AQ_EXCLU.test(nom + " " + (x.secteur || "")) || /^(86|69\.10|75|96\.03|64\.20|68\.20|65)/.test(naf)) { ecart++; continue; }
    const ei = x.entrepreneur_individuel ? 1 : 0, pro = x.genre === "pro";
    const site = /^https?:\/\//.test(x.site || "") ? String(x.site).slice(0, 300) : null, tel = String(x.telephone || "").slice(0, 30) || null;
    lot.push(env.DB.prepare(`INSERT INTO commerces (siret, ville, nom, enseigne, ei, naf, rue, commune, site, tel, osm_type, sect_aq, vis, maj) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,datetime('now'))
      ON CONFLICT(siret) DO UPDATE SET nom=excluded.nom, enseigne=excluded.enseigne, ei=excluded.ei, naf=excluded.naf, rue=excluded.rue, commune=excluded.commune, site=excluded.site, tel=excluded.tel, osm_type=excluded.osm_type, sect_aq=excluded.sect_aq, maj=excluded.maj`)
      .bind("aq:" + siret, "vendome", nom, nom, ei, naf || null, ei ? null : (String(x.adresse || "").slice(0, 200) || null), commune, site, tel, pro ? "pro" : null, x.secteur ? String(x.secteur).slice(0, 80) : null));
    pub++;
    const email = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(x.email || "") ? String(x.email).toLowerCase() : null;
    if (email) mails++;
    lot.push(env.DB.prepare(`INSERT INTO demarchage (siret, nom, genre, secteur, commune, tel, email, site) VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(siret) DO UPDATE SET nom=excluded.nom, genre=excluded.genre, secteur=excluded.secteur, commune=excluded.commune, tel=COALESCE(excluded.tel, demarchage.tel), email=COALESCE(excluded.email, demarchage.email), site=COALESCE(excluded.site, demarchage.site), maj=datetime('now')`)
      .bind("aq:" + siret, nom, pro ? "pro" : "commerce", x.secteur || null, commune, tel, email, site));
    if (lot.length >= 80) { await env.DB.batch(lot); lot = []; } // par paquets : une ligne à la fois dépassait les limites de Cloudflare
  }
  if (lot.length) await env.DB.batch(lot);
  // Ce qui n'est plus dans le fichier sort de Kokoricool Vendôme (sauf fiche tenue par l'entreprise) ; la liste de démarchage garde son historique
  if (pub > 20) await env.DB.prepare("DELETE FROM commerces WHERE siret LIKE 'aq:%' AND maj < ? AND siret NOT IN (SELECT siret FROM fiches WHERE siret IS NOT NULL)").bind(debut).run();
  return { lus: L.length, publies: pub, ecartes: ecart, avec_email: mails };
}

// ===== Répertoire officiel Sirene, par public.opendatasoft.com (Karl, 09/12/2026 : « il y a fleuriste, garagiste, coiffeur, vendeur de bois, esthéticienne à Pezou, pourquoi ça n'apparaît pas ? ») =====
// L'API recherche-entreprises refuse Cloudflare : on lit la copie publique du même répertoire (Licence Ouverte). Une fois par semaine.
// Commerces, artisans et services de proximité des communes à 20 km, établissements actifs et diffusibles seulement.
// Entrepreneur en nom propre accepté (Karl : « ils en ont besoin pour leur notoriété ») : son nom commercial, sinon prénom + nom, et la commune seule (jamais la rue).
const NAF_OK = /^(10\.1[13]|10\.7[12]|10\.82|11\.0[12]|47\.|56\.|96\.0[124]|95\.|45\.|43\.|41\.20|81\.2[129]|81\.30|02\.20|02\.40|16\.10|46\.73|49\.32|55\.|74\.20|77\.|79\.11|68\.31|93\.1[23]|85\.53|69\.20|71\.11|73\.11|62\.0|80\.10|25\.|31\.0|33\.1|18\.1|01\.13|01\.21|01\.47|01\.49)/;
export async function robotSireneODS(env, force) {
  await schema(env);
  const etat = (await cLire(env, "sod:etat")) || {};
  if (!force && etat.fait && Date.now() - etat.fait < 7 * 864e5) return { deja: 1 };
  const cs = (await cLire(env, "communes20")) || []; const codes = [...new Set(cs.map((c) => c.insee || c.code).filter(Boolean).concat("41269"))];
  if (codes.length < 10) return { erreur: "communes20 sans codes" };
  const sel = "siret,denominationusuelleetablissement,enseigne1etablissement,denominationunitelegale,prenomusuelunitelegale,prenom1unitelegale,nomusageunitelegale,nomunitelegale,categoriejuridiqueunitelegale,activiteprincipaleetablissement,adresseetablissement,codecommuneetablissement,libellecommuneetablissement,geolocetablissement,datecreationetablissement";
  const ofc = new Map(cs.map((c) => [c.insee || c.code, c.nom])); ofc.set("41269", "Vendôme");
  const debut = new Date(Date.now() - 60000).toISOString().replace("T", " ").slice(0, 19);
  let lus = 0, gardes = 0, err = "";
  for (let i = 0; i < codes.length; i += 20) {
    const where = `codecommuneetablissement in (${codes.slice(i, i + 20).map((c) => `"${c}"`).join(",")}) and etatadministratifetablissement="Actif" and statutdiffusionetablissement="O"`;
    let L = [];
    try { const r = await fetch(`https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/economicref-france-sirene-v3/exports/json?select=${sel}&where=${encodeURIComponent(where)}`); if (!r.ok) { err = "HTTP " + r.status; continue; } L = await r.json(); } catch (e) { err = String(e).slice(0, 80); continue; }
    const st = [];
    for (const x of L) {
      lus++;
      const naf = x.activiteprincipaleetablissement || "", cj = String(x.categoriejuridiqueunitelegale || "");
      if (!NAF_OK.test(naf) || /^(65|7|9|8)/.test(cj)) continue; // pas de SCI, de public, d'associations
      const ei = cj === "1000";
      const pers = [x.prenomusuelunitelegale || x.prenom1unitelegale, x.nomusageunitelegale || x.nomunitelegale].filter(Boolean).join(" ");
      const nom = x.denominationusuelleetablissement || x.enseigne1etablissement || (ei ? pers : x.denominationunitelegale);
      if (!nom || /\[ND\]/.test(nom) || /holding|patrimoine|\bsci\b|invest/i.test(nom) || INTERDIT.test(nom)) continue;
      const commune = ofc.get(x.codecommuneetablissement); if (!commune) continue;
      const g = x.geolocetablissement || {};
      st.push(env.DB.prepare(`INSERT INTO commerces (siret, ville, nom, enseigne, ei, naf, rue, commune, lat, lon, creation, vis, maj) VALUES (?,?,?,?,?,?,?,?,?,?,?,1,datetime('now'))
        ON CONFLICT(siret) DO UPDATE SET nom=excluded.nom, enseigne=excluded.enseigne, ei=excluded.ei, naf=excluded.naf, rue=excluded.rue, commune=excluded.commune, lat=excluded.lat, lon=excluded.lon, maj=excluded.maj`)
        .bind("so:" + x.siret, "vendome", nom, (ei && nom === pers) ? null : nom, ei ? 1 : 0, naf, ei ? null : (x.adresseetablissement || null), commune, ei ? null : (g.lat ?? null), ei ? null : (g.lon ?? null), x.datecreationetablissement || null));
      gardes++;
    }
    for (let k = 0; k < st.length; k += 50) await env.DB.batch(st.slice(k, k + 50));
  }
  if (gardes > 200 && !err) await env.DB.prepare("DELETE FROM commerces WHERE siret LIKE 'so:%' AND maj < ? AND siret NOT IN (SELECT siret FROM fiches WHERE siret IS NOT NULL)").bind(debut).run();
  if (!err) await cEcrire(env, "sod:etat", { fait: Date.now(), lus, gardes }, 24 * 30);
  return { lus, gardes, err };
}

// ===== E-mails publiés par la Fédération du Commerce Vendômois (Karl, 10/12/2026 : « il y en a bien plus de visibles ») =====
// La Fédération publie l'e-mail de ses adhérents sur achetezvendomois.fr (liens mailto) : on les ajoute à la liste de démarchage (jamais affichés sur le site).
export async function mailsFcv(env) {
  await schema(env);
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS demarchage (siret TEXT PRIMARY KEY, nom TEXT, genre TEXT, secteur TEXT, commune TEXT, tel TEXT, email TEXT, site TEXT, statut TEXT NOT NULL DEFAULT 'a_inviter', historique TEXT, cree_le TEXT NOT NULL DEFAULT (datetime('now')), maj TEXT NOT NULL DEFAULT (datetime('now')))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS crm (cle TEXT PRIMARY KEY, hist TEXT)").run();
  const rows = [];
  for (let p = 1; p <= 15; p++) {
    let s = "";
    try { const r = await fetch(`${FCV}commerces.php?page=${p}&categorie=&q=`, { headers: { "user-agent": UA["user-agent"] }, signal: AbortSignal.timeout(12000) }); s = await r.text(); } catch (x) { break; }
    const lignes = s.split('class="tab-row"').slice(1);
    for (const b of lignes) {
      const nom = (b.match(/class="field-name">\s*(?:<a[^>]*>)?([^<]+)/) || [])[1];
      const mail = ((b.match(/href="mailto:([^"?]+)/i) || [])[1] || "").trim().toLowerCase();
      if (!nom || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(mail)) continue;
      rows.push({ nom: jolie(nom), mail, tel: chiffres((b.match(/href="tel:([^"]+)"/) || [])[1]), site: (b.match(/class="field-name">\s*<a href="([^"]+)"/) || [])[1] || "" });
    }
    if (lignes.length < 10) break;
    await attendre(300);
  }
  const C = (await env.DB.prepare("SELECT siret, nom, enseigne, fcv_nom, tel, commune FROM commerces WHERE ville = 'vendome' AND COALESCE(masque,0) = 0").all()).results || [];
  const parNom = new Map(), parTel = new Map();
  for (const c of C) { for (const n of [c.fcv_nom, c.enseigne, c.nom]) { const k = norm(n); if (k && !parNom.has(k)) parNom.set(k, c); } const t = chiffres(c.tel); if (t.length === 10 && !parTel.has(t)) parTel.set(t, c); }
  const jour = new Date().toISOString().slice(0, 16).replace("T", " ");
  let ajoutes = 0, deja = 0; const lot = [];
  for (const x of rows) {
    const c = parNom.get(norm(x.nom)) || (x.tel.length === 10 && parTel.get(x.tel)) || null;
    const cle = c ? c.siret : "fcv:" + slugify(x.nom).slice(0, 60);
    const ex = await env.DB.prepare("SELECT email FROM demarchage WHERE siret = ?").bind(cle).first();
    if (ex && ex.email) { deja++; continue; }
    ajoutes++;
    lot.push(env.DB.prepare(`INSERT INTO demarchage (siret, nom, genre, commune, tel, email, site, historique) VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(siret) DO UPDATE SET email = COALESCE(demarchage.email, excluded.email), tel = COALESCE(demarchage.tel, excluded.tel), site = COALESCE(demarchage.site, excluded.site), maj = datetime('now')`)
      .bind(cle, c ? (c.enseigne || c.nom) : x.nom, "commerce", (c && c.commune) || "Vendôme", x.tel || null, x.mail, x.site || null, "E-mail publié par la Fédération du Commerce Vendômois"));
    lot.push(env.DB.prepare("INSERT INTO crm (cle, hist) VALUES (?, '') ON CONFLICT(cle) DO NOTHING").bind(cle));
    lot.push(env.DB.prepare("UPDATE crm SET hist = COALESCE(hist,'') || ? WHERE cle = ?").bind(jour + " 🔎 E-mail publié par la Fédération du Commerce : " + x.mail + "\n", cle));
  }
  for (let i = 0; i < lot.length; i += 60) await env.DB.batch(lot.slice(i, i + 60));
  return { lus: rows.length, ajoutes, deja };
}

// ===== E-mails et sites inscrits sur OpenStreetMap (Karl, 10/12/2026 : « cherche en d'autres ») =====
// Commerces et artisans à 21 km dont la fiche OpenStreetMap porte un e-mail (email / contact:email) ou un site : ajoutés à la liste de démarchage (jamais affichés).
export async function mailsOsm(env) {
  await schema(env);
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS demarchage (siret TEXT PRIMARY KEY, nom TEXT, genre TEXT, secteur TEXT, commune TEXT, tel TEXT, email TEXT, site TEXT, statut TEXT NOT NULL DEFAULT 'a_inviter', historique TEXT, cree_le TEXT NOT NULL DEFAULT (datetime('now')), maj TEXT NOT NULL DEFAULT (datetime('now')))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS crm (cle TEXT PRIMARY KEY, hist TEXT)").run();
  const A = "around:21000,47.7929,1.0656";
  const q = `[out:json][timeout:60];(nwr(${A})[name][email];nwr(${A})[name]["contact:email"];nwr(${A})[name][website][~"^(shop|craft|office)$"~"."];nwr(${A})[name]["contact:website"][~"^(shop|craft|office)$"~"."];nwr(${A})[name][website][amenity~"^(restaurant|cafe|bar|pub|fast_food|ice_cream)$"];);out tags center;`;
  let j = null;
  for (const u of ["https://overpass.openstreetmap.fr/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"]) {
    try { const r = await fetch(u, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { ...UA, "content-type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(40000) }); if (!r.ok) continue; j = JSON.parse(await r.text()); break; } catch (x) {}
  }
  if (!j) return { erreur: "osm indisponible" };
  const C = (await env.DB.prepare("SELECT siret, nom, enseigne, lat, lon, commune FROM commerces WHERE ville = 'vendome' AND COALESCE(masque,0) = 0").all()).results || [];
  const km = (a, b, c, d) => Math.hypot((a - c) * 111.2, (b - d) * 74.6);
  const jour = new Date().toISOString().slice(0, 16).replace("T", " ");
  let lus = 0, mails = 0, sites = 0, sans = 0; const lot = [];
  for (const x of j.elements || []) {
    const t = x.tags || {}, la = x.lat ?? x.center?.lat, lo = x.lon ?? x.center?.lon;
    if (/^(townhall|school|place_of_worship|social_facility|community_centre|library|doctors|dentist|clinic|hospital)$/.test(t.amenity || "") || t.healthcare) continue;
    const mail = String(t.email || t["contact:email"] || "").split(/[;,\s]/)[0].trim().toLowerCase();
    const site = String(t.website || t["contact:website"] || "").split(";")[0].trim();
    const okM = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(mail) ? mail : "", okS = /^https?:\/\//.test(site) && !/facebook|instagram|pagesjaunes/.test(site) ? site : "";
    if (!okM && !okS) continue;
    lus++;
    const no = norm(t.name); if (!no) continue;
    let best = null, bd = 9;
    for (const c of C) {
      const ok = [norm(c.enseigne), norm(c.nom)].some((n) => n && (n === no || (n.length > 3 && no.length > 3 && (n.includes(no) || no.includes(n)))));
      if (!ok) continue;
      const d = c.lat && c.lon && la ? km(c.lat, c.lon, la, lo) : 0.5;
      if (d < 0.3 && d < bd) { bd = d; best = c; }
    }
    if (!best) { sans++; continue; }
    const ex = await env.DB.prepare("SELECT email, site FROM demarchage WHERE siret = ?").bind(best.siret).first();
    const neufM = okM && !(ex && ex.email), neufS = okS && !(ex && ex.site);
    if (!neufM && !neufS) continue;
    if (neufM) mails++; else sites++;
    lot.push(env.DB.prepare(`INSERT INTO demarchage (siret, nom, genre, commune, email, site, historique) VALUES (?,?,?,?,?,?,?)
      ON CONFLICT(siret) DO UPDATE SET email = COALESCE(demarchage.email, excluded.email), site = COALESCE(demarchage.site, excluded.site), maj = datetime('now')`)
      .bind(best.siret, best.enseigne || best.nom, "commerce", best.commune || "Vendôme", okM || null, okS || null, okM ? "E-mail inscrit sur OpenStreetMap" : "Site inscrit sur OpenStreetMap"));
    if (neufM) {
      lot.push(env.DB.prepare("INSERT INTO crm (cle, hist) VALUES (?, '') ON CONFLICT(cle) DO NOTHING").bind(best.siret));
      lot.push(env.DB.prepare("UPDATE crm SET hist = COALESCE(hist,'') || ? WHERE cle = ?").bind(jour + " 🔎 E-mail inscrit sur OpenStreetMap : " + okM + "\n", best.siret));
    }
  }
  for (let i = 0; i < lot.length; i += 60) await env.DB.batch(lot.slice(i, i + 60));
  return { lus, nouveaux_emails: mails, nouveaux_sites: sites, non_rapproches: sans };
}
