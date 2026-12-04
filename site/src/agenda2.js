// ===== Plus de sorties dans l'agenda (Karl, 04/12/2026 : « demain il y a bien plus que 17 sorties, augmente tes sources ») =====
// En plus de l'office de tourisme : brocabrac.fr et vide-greniers.org (marchés de Noël, bourses, vide-greniers ;
// données structurées schema.org, robots.txt autorise) et l'agenda public OpenAgenda « Territoires Vendômois ».
// Seulement à 20 km de la ville, sans doublon (même titre + même jour + même commune). Jamais de texte recopié : titre, date, commune, lien.
const UA = { "user-agent": "Mozilla/5.0 (compatible; KokoricoolBot/1.0; +https://kokoricool.fr)" };
const deco = (s) => String(s || "").replace(/&#0?39;|&rsquo;|&#8217;/g, "’").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const km = (a, b, c, d) => { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const heure = (s) => { const m = String(s || "").match(/T(\d\d):(\d\d)/); return m && m[1] !== "00" ? `à ${+m[1]} h${m[2] !== "00" ? " " + m[2] : ""}` : null; };

// Les Event de données structurées d'une page de liste
function events(h) {
  const out = [];
  for (const m of String(h).matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let d; try { d = JSON.parse(m[1]); } catch (e) { continue; }
    const pile = [d];
    while (pile.length) {
      const x = pile.pop();
      if (Array.isArray(x)) { pile.push(...x); continue; }
      if (!x || typeof x !== "object") continue;
      if (/Event/.test(String(x["@type"] || "")) && x.startDate && x.name) {
        const loc = x.location || {}, a = loc.address || {}, g = loc.geo || {};
        out.push({ titre: deco(x.name), debut: String(x.startDate), fin: String(x.endDate || x.startDate), commune: deco(a.addressLocality), lat: +g.latitude, lon: +g.longitude, url: x.url || "", annule: /Cancelled/i.test(String(x.eventStatus || "")) });
        continue;
      }
      pile.push(...Object.values(x));
    }
  }
  return out;
}

export async function robotAgendaPlus(env, v) {
  const LAT = 47.7929, LON = 1.0656, RAYON = 20;
  const trouves = [];
  const lire = async (u) => { try { const r = await fetch(u, { headers: UA }); return r.ok ? await r.text() : ""; } catch (e) { return ""; } };
  for (const u of ["https://brocabrac.fr/41/vendome/", "https://brocabrac.fr/41/vendome/?p=2", "https://brocabrac.fr/41/vendome/?p=3"])
    for (const e of events(await lire(u))) trouves.push({ ...e, source: "brocabrac.fr" });
  for (const e of events(await lire("https://vide-greniers.org/evenements/Loir-et-Cher"))) trouves.push({ ...e, source: "vide-greniers.org" });
  try {
    const j = JSON.parse(await lire("https://openagenda.com/agendas/10820794/events.v2.json?size=300&relative[]=current&relative[]=upcoming"));
    for (const e of j.events || []) {
      const t = e.nextTiming || e.firstTiming || {}, l = e.location || {};
      trouves.push({ titre: deco((e.title || {}).fr), debut: t.begin || "", fin: (e.lastTiming || t).end || t.begin || "", commune: deco(l.city), lat: +l.latitude, lon: +l.longitude, url: `https://openagenda.com/territoires-vendomois/events/${e.slug}`, source: "Territoires vendômois (OpenAgenda)" });
    }
  } catch (e) {}
  // Déjà connus (office de tourisme ou autre source) : même titre + même jour + même commune
  const deja = new Set((await env.DB.prepare("SELECT titre, date_debut, commune FROM evenements WHERE ville = ? AND date_fin >= date('now')").bind(v.slug).all()).results.map((x) => norm(x.titre) + "|" + x.date_debut + "|" + norm(x.commune)));
  const auj = new Date().toISOString().slice(0, 10);
  let n = 0;
  for (const e of trouves) {
    if (!e.titre || !e.url || !e.debut || e.annule) continue;
    if (!isFinite(e.lat) || !isFinite(e.lon) || km(LAT, LON, e.lat, e.lon) > RAYON) continue;
    const d = e.debut.slice(0, 10), f = (e.fin || e.debut).slice(0, 10) < d ? d : (e.fin || e.debut).slice(0, 10);
    if (f < auj) continue;
    const cle = norm(e.titre) + "|" + d + "|" + norm(e.commune);
    if (deja.has(cle)) continue;
    // Même sortie déjà vue sous un titre proche le même jour dans la même commune (« Marché de Noël » / « Marché de Noël de X »)
    if ([...deja].some((k) => { const [t, dd, c] = k.split("|"); return dd === d && c === norm(e.commune) && (t.includes(norm(e.titre)) || norm(e.titre).includes(t)); })) continue;
    deja.add(cle);
    const r = await env.DB.prepare("INSERT OR IGNORE INTO evenements (url, ville, titre, date_debut, date_fin, commune, horaires, source, detail) VALUES (?,?,?,?,?,?,?,?,1)")
      .bind(e.url, v.slug, e.titre.slice(0, 200), d, f, e.commune || null, heure(e.debut), e.source).run();
    if (r.meta && r.meta.changes) n++;
  }
  return { trouves: trouves.length, ajoutes: n };
}
