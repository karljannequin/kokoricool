// Rattrapage de l'actu (Karl, 04/12/2026 : « toutes les actus à 20 km depuis 15 jours, sans exception, dans les moindres détails »).
// 1) les communes à moins de 20 km de Vendôme rejoignent les recherches (réglage « alentours ») ;
// 2) toutes les tranches de recherche sont passées (Bing Actualités par thème et par commune, fils de la NR et des mairies) ;
// 3) chaque info locale devient un article complet, daté du jour de l'info d'origine (sources toujours citées).
// Le tri « 100 % positif » de la Gazette reste appliqué (pas de drames, pas de faits divers).
import { cLire, cEcrire } from "./kv.js";
import { robotVeille, robotArticlesVeille } from "./robots.js";
import { moderer } from "./communaute.js";

const CENTRE = [47.793, 1.066], RAYON = 20;
const km = (a, b, c, d) => { const p = Math.PI / 180, x = Math.sin((c - a) * p / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin((d - b) * p / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };

export async function communes20(rayon = RAYON) {
  const out = [];
  for (const dep of ["41", "28", "72"]) {
    try {
      const r = await fetch(`https://geo.api.gouv.fr/departements/${dep}/communes?fields=nom,code,centre,population`, { signal: AbortSignal.timeout(15000) });
      if (!r.ok) continue;
      for (const c of await r.json()) { const [lo, la] = c.centre?.coordinates || []; if (la == null) continue; const d = km(CENTRE[0], CENTRE[1], la, lo); if (d <= rayon) out.push({ nom: c.nom, insee: c.code, km: Math.round(d * 10) / 10, pop: c.population || 0, lat: la, lon: lo }); }
    } catch (e) {}
  }
  return out.sort((a, b) => a.km - b.km);
}

export async function robotRattrapage(env, quoi) {
  const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first();
  let e = (await cLire(env, "ratt:etat")) || {};
  if (quoi === "communes" || !e.cs) {
    const cs = await communes20();
    if (!cs.length) return { err: "geo.api indisponible" };
    e = { cs: cs.map((c) => ({ nom: c.nom, insee: c.insee, km: c.km, pop: c.pop, lat: c.lat, lon: c.lon })), k: 0 };
    const deja = String(v.alentours || "").split(",").map((x) => x.trim()).filter(Boolean);
    const noms = [...new Set([...deja, ...cs.filter((c) => c.nom !== "Vendôme").map((c) => c.nom)])];
    await env.DB.prepare("UPDATE villes SET alentours = ? WHERE slug = 'vendome'").bind(noms.join(", ")).run();
    await cEcrire(env, "ratt:etat", e, 24 * 60);
    await cEcrire(env, "communes20", e.cs, 24 * 365);
    return { communes: cs.length };
  }
  if (quoi === "veille") {
    const v2 = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first();
    const avant = (await env.DB.prepare("SELECT COUNT(*) n FROM veille WHERE ville = 'vendome'").first()).n;
    await robotVeille(env, v2, fetch, e.k || 0);
    e.k = (e.k || 0) + 1;
    await cEcrire(env, "ratt:etat", e, 24 * 60);
    const apres = (await env.DB.prepare("SELECT COUNT(*) n FROM veille WHERE ville = 'vendome'").first()).n;
    return { tranche: e.k, nouvelles: apres - avant, total: apres };
  }
  if (quoi === "rouvrir") { // infos écartées par l'ancien tri « 100 % positif » : on les remet en file (Karl, 04/12/2026 : toute l'actu)
    const r = await env.DB.prepare("UPDATE veille SET statut = 'nouveau' WHERE ville = 'vendome' AND local = 1 AND statut = 'traite' AND COALESCE(date, cree_le) > datetime('now','-16 days') AND lien NOT IN (SELECT source_url FROM articles WHERE ville = 'vendome' AND source_url IS NOT NULL)").run();
    return { rouvertes: r.meta.changes };
  }
  if (quoi === "articles") {
    const n = await robotArticlesVeille(env, v, moderer, 5, true);
    const reste = (await env.DB.prepare("SELECT COUNT(*) n FROM veille WHERE ville = 'vendome' AND local = 1 AND statut = 'nouveau' AND COALESCE(date, cree_le) > datetime('now','-16 days')").first()).n;
    return { articles: n, reste };
  }
  return e;
}
