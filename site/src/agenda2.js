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
        out.push({ titre: deco(x.name), debut: String(x.startDate), fin: String(x.endDate || x.startDate), commune: deco(a.addressLocality), lat: +g.latitude, lon: +g.longitude, url: x.url || "", organisateur: deco((Array.isArray(x.organizer) ? x.organizer[0] : x.organizer || {}).name || ""), annule: /Cancelled/i.test(String(x.eventStatus || "")) });
        continue;
      }
      pile.push(...Object.values(x));
    }
  }
  return out;
}

const MOIS = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12 };
const zoneDe = (v) => { const noms = ["vendome", ...String(v.alentours || "").split(",").map((x) => norm(x)).filter((x) => x.length > 2)]; return (c) => { const n = norm(c); return noms.some((z) => n === z || n.startsWith(z + " ") || n.includes(" " + z)); }; };

// fest.fr (microdonnées Event ; robots.txt : 20 s entre deux pages, on respecte)
export async function fest(lire) {
  const out = [];
  for (const [i, u] of ["https://www.fest.fr/agenda/loir-et-cher/vendome?distance=20", "https://www.fest.fr/agenda/loir-et-cher/vendome?distance=20&start=20"].entries()) {
    if (i) await new Promise((r) => setTimeout(r, 21000));
    for (const sec of (await lire(u)).split('<section class="item"').slice(1)) {
      const url = (sec.match(/itemprop="url" href="([^"]+)"/) || [])[1], titre = (sec.match(/itemprop="name">([^<]+)</) || [])[1];
      const commune = (sec.match(/itemprop="addressLocality">([^<]+)</) || [])[1], deb = (sec.match(/itemprop="startDate" content="([^"]+)"/) || [])[1];
      const fin = (sec.match(/itemprop="endDate" content="([^"]+)"/) || [])[1];
      if (url && titre && deb) out.push({ titre: deco(titre), debut: deb, fin: fin || deb, commune: deco(commune), url, source: "fest.fr" });
    }
  }
  return out;
}

// L'Hectare, scène conventionnée (programme de la saison, y compris les spectacles en tournée dans les villages)
export async function hectare(lire) {
  const h = await lire("https://www.lhectare.fr/spectacles"), out = [];
  for (const m of h.matchAll(/<article class="saison-(\d{4})-(\d{4})[^"]*"[\s\S]*?<a href="(\/spectacles\/[^"]+)"[\s\S]*?<h2>([^<]+)<\/h2>\s*<span class="spectacle-sous-titre">([\s\S]*?)<\/span>/g)) {
    const [, a1, a2, lien, titre, st] = m;
    const p = [...st.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((x) => deco(x[1].replace(/<[^>]+>/g, "")));
    const dt = norm(p[0] || ""), lieu = p[1] || "";
    const dm = [...dt.matchAll(/(\d{1,2})(?:er)? ?(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)?/g)].filter((x) => x[1]);
    const moisFin = (dt.match(/(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)(?!.*(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre))/) || [])[1];
    if (!dm.length || !moisFin) continue;
    const iso = (j, mo) => { const n = MOIS[mo]; return `${n >= 8 ? a1 : a2}-${String(n).padStart(2, "0")}-${String(j).padStart(2, "0")}`; };
    const d = iso(dm[0][1], dm[0][2] || moisFin), f = iso(dm[dm.length - 1][1], moisFin);
    out.push({ titre: "L'Hectare : " + deco(titre), debut: d, fin: f, commune: lieu.split(/[,/]/)[0].trim() || "Vendôme", lieu, url: "https://www.lhectare.fr" + lien, source: "L'Hectare" });
  }
  return out;
}

// Les sorties annoncées dans l'actu locale (veille) : l'IA ne garde que celles dont la date et la commune sont écrites noir sur blanc
async function depuisActus(env, v) {
  const faits = (await env.DB.prepare("SELECT valeur FROM cache WHERE cle = 'agveille:ids'").first().catch(() => null));
  const vus = new Set(faits ? JSON.parse(faits.valeur) : []);
  const items = (await env.DB.prepare("SELECT id, titre, resume, lien, media, date FROM veille WHERE ville = ? AND local = 1 AND cree_le > datetime('now','-14 days') ORDER BY id DESC LIMIT 300").bind(v.slug).all()).results
    .filter((x) => !vus.has(x.id) && /march[ée] de no[eë]l|concert|loto|t[ée]l[ée]thon|spectacle|salon|exposition|expo |bourse|brocante|vide-grenier|randonn|soir[ée]e|f[êe]te|festival|th[ée][âa]tre|conf[ée]rence|atelier|repas|thé dansant|bal |course|tournoi|portes ouvertes|inauguration|march[ée]|animation|cin[ée]-|veill[ée]e/i.test(x.titre + " " + (x.resume || ""))).slice(0, 12);
  const { iaDisponible } = await import("./media.js");
  const out = [], auj = new Date().toISOString().slice(0, 10);
  for (const it of items) {
    vus.add(it.id);
    if (!env.AI || !(await iaDisponible(env, 8))) break;
    const pub = String(it.date || "").slice(0, 10) || auj;
    let rep;
    try {
      const r = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", { messages: [
        { role: "system", content: `Tu extrais les événements publics à venir annoncés dans une brève de presse locale. Article publié le ${pub}. Réponds UNIQUEMENT en JSON : {"events":[{"titre":"nom court de l'événement","date":"AAAA-MM-JJ","fin":"AAAA-MM-JJ ou vide","heure":"14h ou vide","commune":"commune"}]}. Seulement si la date (jour précis) ET la commune sont écrites dans le texte ; n'invente rien ; un événement déjà passé ou sans date précise = ne pas le mettre. Si rien : {"events":[]}.` },
        { role: "user", content: `Titre : ${it.titre}\nTexte : ${String(it.resume || "").slice(0, 1500)}` }], max_tokens: 400 });
      const t = typeof r.response === "object" ? JSON.stringify(r.response) : String(r.response || "");
      rep = JSON.parse((t.match(/\{[\s\S]*\}/) || ["{}"])[0]);
    } catch (e) { continue; }
    for (const e of (rep.events || []).slice(0, 4)) {
      if (!/^\d{4}-\d\d-\d\d$/.test(e.date || "") || e.date < auj || !e.titre) continue;
      { const { dateEcrite } = await import("./agendamairies.js"); if (!dateEcrite(e.date, it.titre + " " + (it.resume || ""))) continue; } // 100 % factuel
      out.push({ titre: deco(e.titre), debut: e.date + (e.heure ? "" : ""), fin: /^\d{4}-\d\d-\d\d$/.test(e.fin || "") ? e.fin : e.date, commune: deco(e.commune), heureTxt: e.heure ? "à " + e.heure : null, url: it.lien, source: it.media || "Presse locale" });
    }
  }
  await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES ('agveille:ids', ?, ?)").bind(JSON.stringify([...vus].slice(-2000)), Date.now() + 365 * 864e5).run();
  return out;
}

// Le Petit Vendômois (Karl, 04/12/2026) : leur agenda complet en flux calendrier public (lepetitvendomois.fr/?mec-ical-feed=1).
// On ne garde que les dates ponctuelles (les cours et marchés hebdomadaires répétés toute l'année sont écartés).
export async function petitVendomois(lire) {
  const t = (await lire("https://lepetitvendomois.fr/?mec-ical-feed=1")).replace(/\r?\n[ \t]/g, "");
  const out = [];
  const iso = (x) => { const m = String(x || "").match(/(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d))?/); return m ? `${m[1]}-${m[2]}-${m[3]}` + (m[4] ? `T${m[4]}:${m[5]}` : "") : ""; };
  for (const ev of t.split("BEGIN:VEVENT").slice(1)) {
    if (/^RRULE/m.test(ev)) continue;
    const g = (k) => { const m = ev.match(new RegExp("^" + k + "(?:;[^:\\r\\n]*)?:(.*)$", "m")); return m ? m[1].trim() : ""; };
    const titre = deco(g("SUMMARY").replace(/\\,/g, ",").replace(/\\;/g, ";")), url = g("URL");
    if (!titre || !url) continue;
    const commune = deco(g("LOCATION").replace(/\\,/g, ",")).replace(/\s*\(\d{2}\)\s*$/, "").split(",")[0];
    const org = (deco(g("DESCRIPTION").replace(/\\n/g, " ").replace(/\\,/g, ",")).match(/\bOrg(?:\.|anis[ée]e?s?) par ([^.;]{3,60})/i) || [])[1] || "";
    out.push({ titre, debut: iso(g("DTSTART")), fin: iso(g("DTEND")) || iso(g("DTSTART")), commune, url, organisateur: org.trim(), source: "Le Petit Vendômois" });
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
  // Le Réseau des agendas (Karl, 05/12/2026 : « être la vitrine de l'agenda ») : mêmes pages, un site par thème (50 km autour de Vendôme, filtré ensuite sur nos communes)
  for (const d of ["noel.org", "vide-greniers.org", "vide-maisons.org", "vide-dressing.org", "vente-solidaire.org", "marche-populaire.com", "bourse-aux-jouets.org", "bourse-aux-vetements.org", "bourse-puericulture.org"])
    for (const e of events(await lire(`https://${d}/evenements/Vendome-41`))) trouves.push({ ...e, source: d });
  try {
    const j = JSON.parse(await lire("https://openagenda.com/agendas/10820794/events.v2.json?size=300&relative[]=current&relative[]=upcoming"));
    for (const e of j.events || []) {
      const t = e.nextTiming || e.firstTiming || {}, l = e.location || {};
      trouves.push({ titre: deco((e.title || {}).fr), debut: t.begin || "", fin: (e.lastTiming || t).end || t.begin || "", commune: deco(l.city), lat: +l.latitude, lon: +l.longitude, url: `https://openagenda.com/territoires-vendomois/events/${e.slug}`, source: "Territoires vendômois (OpenAgenda)" });
    }
  } catch (e) {}
  try { trouves.push(...(await intensite(env, lire, v))); } catch (e) {} // Radio Intensité (robots.txt : tout autorisé)
  // Le Petit Vendômois : calendrier plus lu (Karl, 09/12/2026 : on ne garde que les sorties annoncées ailleurs ; leurs anciennes sorties sont rangées en ville « archive-pv »)
  try { trouves.push(...(await hectare(lire))); } catch (e) {}
  try { trouves.push(...(await fest(lire))); } catch (e) {}
  // JDS (jds.fr, robots.txt autorise tout) : programme du Minotaure et des spectacles de Vendôme. Leurs heures sont souvent fausses : on garde la date seulement.
  try {
    const vus = new Set(JSON.parse((await env.DB.prepare("SELECT valeur FROM cache WHERE cle = 'jds:vus'").first().catch(() => null))?.valeur || "[]"));
    const liens = new Set();
    for (const u of ["https://www.jds.fr/vendome/agenda/", "https://www.jds.fr/vendome/agenda/?&page=2", "https://www.jds.fr/vendome/agenda/?&page=3"])
      for (const m of (await lire(u)).matchAll(/href="(https:\/\/www\.jds\.fr\/vendome\/(?!actu\/|agenda\/)[^"]+-\d+_A)"/g)) liens.add(m[1]);
    let n = 0;
    for (const u of liens) { if (vus.has(u) || n >= 25) continue; n++; vus.add(u); for (const e of events(await lire(u))) trouves.push({ ...e, debut: e.debut.slice(0, 10), fin: (e.fin || e.debut).slice(0, 10), url: e.url || u, source: "JDS (jds.fr)" }); }
    await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES ('jds:vus', ?, ?)").bind(JSON.stringify([...vus].slice(-1500)), Date.now() + 365 * 864e5).run();
  } catch (e) {}
  try { const { robotAgendaAssos } = await import("./agendamairies.js"); trouves.push(...(await robotAgendaAssos(env, v)).out); } catch (e) {} // sites des assos + Fédération (Karl, 07/12/2026)
  try { trouves.push(...(await annonceur(env, lire))); } catch (e) {}
  try { trouves.push(...(await depuisActus(env, v))); } catch (e) {}
  try { const { robotAgendaMairies } = await import("./agendamairies.js"); trouves.push(...(await robotAgendaMairies(env, v)).out); } catch (e) {} // Karl, 05/12/2026 : les sites des mairies
  try { await env.DB.prepare("ALTER TABLE evenements ADD COLUMN organisateur TEXT").run(); } catch (e) {}
  for (const e of trouves) if (e.organisateur && e.url) try { await env.DB.prepare("UPDATE evenements SET organisateur = ? WHERE url = ? AND organisateur IS NULL").bind(String(e.organisateur).slice(0, 90), e.url).run(); } catch (x) {}
  const dansZone = zoneDe(v);
  // Déjà connus (office de tourisme ou autre source) : même titre + même jour + même commune
  const deja = new Set((await env.DB.prepare("SELECT titre, date_debut, commune FROM evenements WHERE ville = ? AND date_fin >= date('now')").bind(v.slug).all()).results.map((x) => norm(x.titre) + "|" + x.date_debut + "|" + norm(x.commune)));
  const auj = new Date().toISOString().slice(0, 10);
  let n = 0;
  for (const e of trouves) {
    if (!e.titre || !e.url || !e.debut || e.annule) continue;
    if (isFinite(e.lat) && isFinite(e.lon) && e.lat) { if (km(LAT, LON, e.lat, e.lon) > RAYON) continue; } else if (!dansZone(e.commune)) continue; // sans coordonnées : la commune doit être à 20 km
    const d = e.debut.slice(0, 10), f = (e.fin || e.debut).slice(0, 10) < d ? d : (e.fin || e.debut).slice(0, 10);
    if (f < auj) continue;
    const cle = norm(e.titre) + "|" + d + "|" + norm(e.commune);
    if (deja.has(cle)) continue;
    // Même sortie déjà vue sous un titre proche le même jour dans la même commune (« Marché de Noël » / « Marché de Noël de X »)
    if ([...deja].some((k) => { const [t, dd, c] = k.split("|"); return dd === d && c === norm(e.commune) && (t.includes(norm(e.titre)) || norm(e.titre).includes(t)); })) continue;
    deja.add(cle);
    const r = await env.DB.prepare("INSERT OR IGNORE INTO evenements (url, ville, titre, date_debut, date_fin, commune, horaires, source, detail, organisateur) VALUES (?,?,?,?,?,?,?,?,1,?)")
      .bind(e.source === "L'Hectare" || e.heureTxt ? e.url + "#" + d : e.url, v.slug, e.titre.slice(0, 200), d, f, e.commune || null, e.heureTxt || e.lieu || heure(e.debut), e.source, e.organisateur ? String(e.organisateur).slice(0, 90) : null).run();
    if (r.meta && r.meta.changes) n++;
  }
  return { trouves: trouves.length, ajoutes: n };
}

// Radio Intensité (intensite.net, robots.txt : tout autorisé) : agenda des communes du 41, fiches « COMMUNE (41) - Titre ».
// Liste par leurs plans de site du mois (et du précédent) ; seuls les faits sont gardés (titre, jour, heure, commune) ; 15 nouvelles fiches par passage.
export async function intensite(env, lire, v) {
  const dansZone = zoneDe(v);
  const vus = new Set(JSON.parse((await env.DB.prepare("SELECT valeur FROM cache WHERE cle = 'int:vus3'").first().catch(() => null))?.valeur || "[]"));
  const d = new Date(), m0 = d.toISOString().slice(0, 7), d1 = new Date(d.getFullYear(), d.getMonth() - 1, 15), m1 = `${d1.getFullYear()}-${String(d1.getMonth() + 1).padStart(2, "0")}`;
  const liens = [];
  for (const m of [m0, m1]) for (const x of (await lire(`https://www.intensite.net/sitemap-v3-${m}.xml`)).matchAll(/<loc>(https:\/\/www\.intensite\.net\/([a-z0-9-]+?)-41-([a-z0-9-]+))<\/loc>/g)) {
    if (/conseil-municipal|conseil-communautaire/.test(x[3])) continue;
    if (dansZone(x[2].replace(/-/g, " "))) liens.push(x[1]);
  }
  const out = []; let n = 0;
  const MS = { janvier: "01", fevrier: "02", mars: "03", avril: "04", mai: "05", juin: "06", juillet: "07", aout: "08", septembre: "09", octobre: "10", novembre: "11", decembre: "12" };
  const iso = (j, mo, a, h, mi) => { const mm = MS[norm(mo)]; return mm ? `${a}-${mm}-${String(j).padStart(2, "0")}` + (h ? `T${String(h).padStart(2, "0")}:${mi || "00"}` : "") : ""; };
  for (const u of [...new Set(liens)]) {
    if (vus.has(u) || n >= 15) continue;
    n++; await new Promise((r) => setTimeout(r, 1500));
    const h = await lire(u); if (!h) continue; vus.add(u);
    const t1 = deco(((h.match(/<h1[^>]*>([^<]+)/) || [])[1] || "").trim()), mt = t1.match(/^(.+?)\s*\(41\)\s*-\s*(.+)$/);
    if (!mt) continue;
    const ent = { agrave: "à", eacute: "é", egrave: "è", ecirc: "ê", ucirc: "û", ocirc: "ô", icirc: "î", ccedil: "ç", Agrave: "À", Eacute: "É", nbsp: " ", amp: "&", quot: '"', rsquo: "’" };
    const txt = h.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, "\n").replace(/&([a-zA-Z]+);/g, (m, k) => ent[k] || m).replace(/&#x27;|&#39;/g, "’").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n");
    const re = /(\d{1,2})\s+([a-zéû]+)\s+(\d{4})(?:\s+à\s+(\d{1,2})h(\d{2})?)?/gi;
    const i = txt.search(/\nDate\n/); if (i < 0) continue;
    const ds = [...txt.slice(i, i + 200).matchAll(re)];
    if (!ds.length) continue;
    const deb = iso(ds[0][1], ds[0][2], ds[0][3], ds[0][4], ds[0][5]), fin = ds[1] ? iso(ds[1][1], ds[1][2], ds[1][3]) : deb.slice(0, 10);
    const cp = txt.match(/\n41\d{3}\n([^\n]{2,60})\n/);
    const commune = cp ? cp[1].trim() : mt[1].toLowerCase().replace(/(^|[ -])\S/g, (c) => c.toUpperCase());
    if (/annul|report[ée]/i.test(mt[2])) continue;
    if (deb) out.push({ titre: mt[2].trim(), debut: deb, fin: fin || deb.slice(0, 10), commune, url: u, source: "Radio Intensité" });
  }
  await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES ('int:vus3', ?, ?)").bind(JSON.stringify([...vus].slice(-2000)), Date.now() + 365 * 864e5).run();
  return out;
}

// L'Annonceur (lannonceur.fr, robots.txt : tout autorisé, 10 s entre deux pages) : agenda de Vendôme, fiches avec données structurées.
// Seuls les faits sont gardés (titre, jour, commune, organisateur) ; 6 nouvelles fiches par passage.
async function annonceur(env, lire) {
  const pause = () => new Promise((r) => setTimeout(r, 10500));
  const vus = new Set(JSON.parse((await env.DB.prepare("SELECT valeur FROM cache WHERE cle = 'ann:vus'").first().catch(() => null))?.valeur || "[]"));
  const liste = await lire("https://lannonceur.fr/agenda/41-loir-et-cher/vendome/");
  const liens = [...new Set([...liste.matchAll(/href="(\/agenda\/evenement\/[^"]+\.html)"/g)].map((m) => "https://lannonceur.fr" + m[1]))];
  const out = []; let n = 0;
  for (const u of liens) {
    if (vus.has(u) || n >= 6) continue;
    n++; vus.add(u); await pause();
    for (const e of events(await lire(u))) out.push({ ...e, url: e.url || u, source: "L'Annonceur" });
  }
  await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES ('ann:vus', ?, ?)").bind(JSON.stringify([...vus].slice(-1500)), Date.now() + 365 * 864e5).run();
  return out;
}
