// Rattrapage de l'actu (Karl, 04/12/2026 : « toutes les actus à 20 km depuis 15 jours, sans exception, dans les moindres détails »).
// 1) les communes à moins de 20 km de Vendôme rejoignent les recherches (réglage « alentours ») ;
// 2) toutes les tranches de recherche sont passées (Bing Actualités par thème et par commune, fils de la NR et des mairies) ;
// 3) chaque info locale devient un article complet, daté du jour de l'info d'origine (sources toujours citées).
// Le tri « 100 % positif » de Kokoricool Vendôme reste appliqué (pas de drames, pas de faits divers).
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
    // Karl, 05/12/2026 : « Vendôme + 15 km plutôt que 20 » : la liste est remplacée, pas complétée
    const noms = [...new Set(cs.filter((c) => c.nom !== "Vendôme").map((c) => c.nom))];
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

// Patrimoine : on reste à proximité (Karl, 07/12/2026 : « on doit rester à proximité, là tu vas loin » ;
// « sur le site remplace ceux qui sont un peu loin »). Patrimoine : 20 km maximum :
// les lieux plus loin sont mis de côté (utilise = 'loin', rien n'est effacé) et, avec retirer = true,
// leurs histoires déjà publiées sont retirées du site (statut 'retire', gardées en archives).
export const R_PAT = 20; // Karl, 07/12/2026 : « 30 km trop loin, 20 oui parfait, max »
export async function patrimoineProche(env, v, retirer = false) {
  const sA = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const proches = await communes20(R_PAT);
  if (proches.length < 10) return { err: "liste des communes indisponible" };
  const ok = new Set(proches.map((c) => sA(c.nom))); ok.add(sA(v.nom));
  const rows = (await env.DB.prepare("SELECT merimee, nom, commune, wiki, utilise FROM patrimoine WHERE ville = ?").bind(v.slug).all()).results;
  const loin = rows.filter((m) => m.commune && !ok.has(sA(m.commune)));
  let deCote = 0, retires = [];
  for (const m of loin) {
    if (retirer && /^\d{4}-/.test(m.utilise || "")) {
      const a = await env.DB.prepare("SELECT id, titre FROM articles WHERE ville = ? AND statut = 'publie' AND origine IN ('robot:histoire','robot:decouverte') AND ((? IS NOT NULL AND source_url = ?) OR instr(titre, ?) > 0)").bind(v.slug, m.wiki, m.wiki, m.nom).all();
      for (const x of a.results) { await env.DB.prepare("UPDATE articles SET statut = 'retire' WHERE id = ?").bind(x.id).run(); retires.push(`${x.titre} (${m.commune})`); }
    }
    if (m.utilise !== "loin" && (m.utilise == null || m.utilise === "sans-photo" || m.utilise === "sans-source" || retirer)) {
      await env.DB.prepare("UPDATE patrimoine SET utilise = 'loin' WHERE ville = ? AND merimee = ?").bind(v.slug, m.merimee).run(); deCote++;
    }
  }
  // lieux à moins de 20 km mis de côté par erreur : on les remet dans le stock
  let remis = 0; for (const m of rows) if (m.utilise === "loin" && (!m.commune || ok.has(sA(m.commune)))) { await env.DB.prepare("UPDATE patrimoine SET utilise = NULL WHERE ville = ? AND merimee = ?").bind(v.slug, m.merimee).run(); remis++; }
  return { proches: proches.length, loin: loin.length, deCote, remis, retires };
}
