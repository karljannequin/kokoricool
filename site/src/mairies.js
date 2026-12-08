// Les actus des mairies autour de Vendôme (Karl, 04/12/2026 : « prends ta source sur les sites des mairies de Vendôme + 15 km »).
// Une fois par semaine : communes à moins de 15 km (geo.api.gouv.fr), site de chaque mairie (annuaire officiel service-public),
// recherche de leur fil d'actualités (RSS) ; chaque fil trouvé devient une source de veille de Vendôme. Les noms des communes
// rejoignent le réglage « alentours » (recherches d'actualités). Quelques communes par passage, pour ménager les sites.
import { cLire, cEcrire } from "./kv.js";
import { lireFil } from "./robots.js";

const UA = { "user-agent": "Mozilla/5.0 (compatible; GazetteVendomoise/1.0; +https://lagazettevendomoise.fr)", accept: "text/html,application/xhtml+xml,application/rss+xml,application/xml;q=0.9,*/*;q=0.8" };
const CENTRE = [47.793, 1.066], RAYON = 15;
const km = (a, b, c, d) => { const p = Math.PI / 180, x = Math.sin((c - a) * p / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin((d - b) * p / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function communes() {
  const out = [];
  for (const dep of ["41", "28", "72"]) {
    const r = await fetch(`https://geo.api.gouv.fr/departements/${dep}/communes?fields=nom,code,centre,population`, { headers: UA, signal: AbortSignal.timeout(15000) });
    if (!r.ok) continue;
    for (const c of await r.json()) { const [lo, la] = c.centre?.coordinates || []; if (la == null) continue; const d = km(CENTRE[0], CENTRE[1], la, lo); if (d <= RAYON) out.push({ nom: c.nom, insee: c.code, km: Math.round(d * 10) / 10, pop: c.population || 0 }); }
  }
  return out.sort((a, b) => a.km - b.km);
}

async function siteMairie(insee) {
  const w = encodeURIComponent(`code_insee_commune="${insee}" and pivot like "mairie"`);
  const r = await fetch(`https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records?where=${w}&limit=5&select=nom,site_internet,pivot`, { headers: UA, signal: AbortSignal.timeout(12000) });
  if (!r.ok) return "";
  for (const x of (await r.json()).results || []) {
    let s = x.site_internet; try { s = typeof s === "string" ? JSON.parse(s) : s; } catch (e) {}
    const u = Array.isArray(s) ? (s[0]?.valeur || s[0]?.url || "") : (typeof s === "string" ? s : "");
    if (/^https?:\/\//.test(u) && !/service-public|facebook|annuaire|lannuaire/i.test(u)) return u;
  }
  return "";
}

async function filDe(site) {
  const essais = [];
  try {
    const r = await fetch(site, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(10000) });
    if (r.ok) {
      const base = r.url, h = (await r.text()).slice(0, 300000);
      for (const m of h.matchAll(/<link[^>]+type=["']application\/(rss|atom)\+xml["'][^>]*>/gi)) { const u = (m[0].match(/href=["']([^"']+)/i) || [])[1]; if (u && !/comments/i.test(u)) essais.push(new URL(u, base).href); }
      for (const m of h.matchAll(/href=["']([^"']*(?:rss|feed)[^"']*)["']/gi)) if (!/comments|facebook|twitter/i.test(m[1])) essais.push(new URL(m[1], base).href);
      const o = new URL(base).origin;
      essais.push(o + "/feed/", o + "/actualites/feed/", o + "/rss.xml", o + "/?feed=rss2", o + "/actualites/rss", o + "/spip.php?page=backend");
    }
  } catch (e) { return ""; }
  for (const u of [...new Set(essais)].slice(0, 8)) {
    try {
      const r = await fetch(u, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(8000) });
      if (!r.ok) continue;
      const t = await r.text();
      if (!/<(rss|feed|rdf:RDF)\b/i.test(t.slice(0, 2000))) continue;
      const items = lireFil(t);
      if (items.length) return r.url;
    } catch (e) {}
  }
  return "";
}

export async function robotMairies(env) {
  let e = (await cLire(env, "mairies:etat")) || { phase: "liste" };
  if (e.phase === "fini") { if (Date.now() - Date.parse(e.fini) < 7 * 864e5) return e; e = { phase: "liste" }; }
  try {
    if (e.phase === "liste") {
      const cs = await communes();
      if (!cs.length) { e.err = "geo.api indisponible"; await cEcrire(env, "mairies:etat", e, 24 * 30); return e; }
      e = { phase: "sites", cs, i: 0, fils: 0 };
      // Les communes voisines rejoignent les recherches d'actualités de Vendôme
      const v = await env.DB.prepare("SELECT alentours FROM villes WHERE slug = 'vendome'").first();
      const deja = String(v?.alentours || "").split(",").map((x) => x.trim()).filter(Boolean);
      const noms = [...new Set([...deja, ...cs.filter((c) => c.nom !== "Vendôme").map((c) => c.nom)])];
      await env.DB.prepare("UPDATE villes SET alentours = ? WHERE slug = 'vendome'").bind(noms.join(", ")).run();
    } else if (e.phase === "sites") {
      for (const c of e.cs.slice(e.i, e.i + 6)) {
        c.site = await siteMairie(c.insee).catch(() => "");
        if (c.site) { c.fil = await filDe(c.site).catch(() => ""); }
        if (c.fil) {
          await env.DB.prepare("INSERT OR IGNORE INTO sources (ville, nom, url, type, actif) VALUES ('vendome', ?, ?, 'veille', 1)").bind("Mairie de " + c.nom, c.fil).run();
          e.fils++;
        }
        await pause(300);
      }
      e.i += 6;
      if (e.i >= e.cs.length) { e.phase = "fini"; e.fini = new Date().toISOString(); }
    }
  } catch (x) { e.err = String(x).slice(0, 160); }
  await cEcrire(env, "mairies:etat", e, 24 * 30);
  return e;
}
