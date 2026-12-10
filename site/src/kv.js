// ===== Essai « Kokoricool Vendôme » : le média de services de la ville (Karl, 01/12/2026) =====
// Page de test /essai-vendome, séparée de l'agence (rien de l'agence n'est modifié).
// Contenu 100 % automatique : agenda (office de tourisme), météo (Open-Meteo), carburant (État),
// ils ouvrent / ils ferment (BODACC), se soigner (FINESS). On ne recopie ni les textes ni les photos des sources :
// titre, date, lieu et lien vers la fiche d'origine seulement.
import { robotMairies } from "./mairies.js";
import { esc } from "./media.js";
import { LOGO } from "./agence.js";
import { robotCarburant, robotSante, robotAssos, robotVeille, robotArticlesVeille, robotPatrimoineZone, robotHistoire, robotDecouverte } from "./robots.js";
import { moderer } from "./communaute.js";
import { coinData, cineData } from "./coin.js";
import { robotCommerces, robotOuvertures, robotZone, robotSirenePros, importAcquisitor, robotSireneODS, robotOuverturesZone } from "./commerces.js";
import { robotAssosVille } from "./assos.js";
import { robotBodacc } from "./media.js";

export const OT_VENDOME = { nom: "Office de tourisme de Vendôme", liste: "https://www.vendome-tourisme.fr/a-voir-a-faire/agenda/" };
const UA = { "user-agent": "Mozilla/5.0 (compatible; KokoricoolBot/1.0; +https://kokoricool.fr)" };
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const DDL = `CREATE TABLE IF NOT EXISTS evenements (url TEXT PRIMARY KEY, ville TEXT NOT NULL, titre TEXT NOT NULL, quand TEXT, date_debut TEXT, date_fin TEXT, commune TEXT, categorie TEXT, image TEXT,
    description TEXT, horaires TEXT, prix TEXT, adresse TEXT, contact TEXT, source TEXT, detail INTEGER NOT NULL DEFAULT 0, article_id INTEGER, cree_le TEXT NOT NULL DEFAULT (datetime('now')))`;

export async function cLire(env, cle) {
  const c = await env.DB.prepare("SELECT valeur, expire FROM cache WHERE cle = ?").bind(cle).first();
  if (!c || c.expire < Date.now()) return null;
  try { return JSON.parse(c.valeur); } catch (e) { return null; }
}
export async function cEcrire(env, cle, v, heures) {
  await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES (?,?,?)").bind(cle, JSON.stringify(v), Date.now() + heures * 3600e3).run();
}
const deco = (s) => String(s || "").replace(/&#0?39;|&rsquo;|&#8217;/g, "’").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&laquo;/g, "«").replace(/&raquo;/g, "»").replace(/\s+/g, " ").trim();

// Lit l'Event (données structurées schema.org) d'une fiche de l'office de tourisme
export function lireEvent(h) {
  for (const m of String(h).matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let d; try { d = JSON.parse(m[1]); } catch (e) { continue; }
    const pile = [d];
    while (pile.length) {
      const x = pile.pop();
      if (Array.isArray(x)) { pile.push(...x); continue; }
      if (!x || typeof x !== "object") continue;
      if (/Event/.test(String(x["@type"] || "")) && x.startDate) {
        const a = (x.location && x.location.address) || {};
        return { titre: deco(x.name), debut: String(x.startDate).slice(0, 10), fin: String(x.endDate || x.startDate).slice(0, 10),
          commune: deco(a.addressLocality), adresse: deco([a.streetAddress, [a.postalCode, a.addressLocality].filter(Boolean).join(" ")].filter(Boolean).join(", ")),
          annule: /Cancelled/i.test(String(x.eventStatus || "")) };
      }
      pile.push(...Object.values(x));
    }
  }
  return null;
}

// Robot agenda : la liste une fois par jour, puis les fiches (dates, lieu) quelques-unes par passage, avec des pauses
export async function robotAgendaOT(env, v, src, parPassage = 12) {
  await env.DB.prepare(DDL).run();
  let nouveaux = 0, fiches = 0;
  const jour = new Date().toISOString().slice(0, 10);
  if (!(await cLire(env, `agot:${v.slug}:${jour}`))) {
    for (let p = 1; p <= 40; p++) {
      let h; try { const r = await fetch(src.liste + (p > 1 ? "?listpage=" + p : ""), { headers: UA }); if (!r.ok) break; h = await r.text(); } catch (e) { break; }
      let w = h.slice(h.indexOf("hawwwai-playlist-wrapper")); w = w.slice(0, w.indexOf("</ul>"));
      const liens = [...w.matchAll(/<a href="(https:[^"]+\/offres\/[^"]+)">([^<]+)<\/a>/g)];
      if (!liens.length) break;
      for (const [, url, titre] of liens) {
        const r = await env.DB.prepare("INSERT OR IGNORE INTO evenements (url, ville, titre, source) VALUES (?,?,?,?)").bind(url, v.slug, deco(titre).slice(0, 200), src.nom).run();
        nouveaux += r.meta?.changes || 0;
      }
      await attendre(2500);
    }
    await cEcrire(env, `agot:${v.slug}:${jour}`, 1, 30);
  }
  // Fiches jamais lues, puis rafraîchissement des fiches à venir lues il y a plus de 3 jours (horaires changés, annulations)
  const aFaire = (await env.DB.prepare(`SELECT url FROM evenements WHERE ville = ? AND source = ? AND (detail = 0 OR (date_fin >= date('now') AND cree_le < datetime('now','-3 days'))) ORDER BY detail, date_debut LIMIT ?`).bind(v.slug, src.nom, parPassage).all()).results;
  for (const e of aFaire) {
    try {
      const h = await (await fetch(e.url, { headers: UA })).text();
      const ev = lireEvent(h);
      if (ev) await env.DB.prepare("UPDATE evenements SET titre = ?, date_debut = ?, date_fin = ?, commune = ?, adresse = ?, categorie = ?, detail = 1, cree_le = datetime('now') WHERE url = ?")
        .bind(ev.titre || "?", ev.debut, ev.fin, ev.commune, ev.adresse, ev.annule ? "annule" : null, e.url).run();
      else await env.DB.prepare("UPDATE evenements SET detail = 1, cree_le = datetime('now') WHERE url = ?").bind(e.url).run();
      fiches++;
    } catch (err) { await env.DB.prepare("UPDATE evenements SET detail = 1, cree_le = datetime('now') WHERE url = ?").bind(e.url).run(); }
    await attendre(2500);
  }
  return { nouveaux, fiches };
}

// Les robots de la ville, appelés par la tâche planifiée (une fois par heure)
export async function robotsKV(env) {
  const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first();
  if (!v) return null;
  const r = { agenda: await robotAgendaOT(env, v, OT_VENDOME) };
  // Autres sources d'agenda (brocantes, marchés de Noël, Territoires vendômois), toutes les 6 heures
  if (!(await cLire(env, "agplus:vendome"))) { await cEcrire(env, "agplus:vendome", 1, 6); try { r.agendaPlus = await (await import("./agenda2.js")).robotAgendaPlus(env, v); } catch (e) {} }
  if (!(await cLire(env, "kvjour:" + new Date().toISOString().slice(0, 10)))) {
    await cEcrire(env, "kvjour:" + new Date().toISOString().slice(0, 10), 1, 30);
    try { r.bodacc = await robotBodacc(env, v.slug, v.nom_officiel || v.nom); } catch (e) {}
    // Plus d'articles « Ça ouvre » automatiques (Karl, 10/12/2026) : seul un commerçant / artisan qui nous rejoint a son article
    try { await env.DB.prepare("UPDATE articles SET statut = 'retire-ouv' WHERE ville = 'vendome' AND statut = 'publie' AND origine IN ('robot:ouvertures','robot:ouvertures-zone')").run(); } catch (e) {}
    try { await robotCarburant(env, v); } catch (e) {}
    try { if (!(await cLire(env, "sante:" + v.slug))) await robotSante(env, v); } catch (e) {}
    try { await robotAssos(env, v); } catch (e) {}
    try { await coinData(env); } catch (e) {}
    try { await cineData(env); } catch (e) {}
    try { await (await import("./pratique.js")).marchesOT(env); } catch (e) {}
  }
  try { r.commerces = (await robotCommerces(env)).phase; } catch (e) {}
  try { const z = await robotZone(env); if (!z.deja) r.zone = z; } catch (e) {}
  try { const so = await robotSireneODS(env); if (!so.deja) r.sirene = so; } catch (e) {} // répertoire officiel, une fois par semaine (09/12/2026)
  try { const aq = await importAcquisitor(env); if (!aq.deja) r.acquisitor = aq; } catch (e) {} // une fois par jour (Karl, 09/12/2026)
  try { if (!(await cLire(env, 'fcvmails:' + new Date().toISOString().slice(0, 10)))) { const { mailsFcv } = await import('./commerces.js'); r.mailsFcv = await mailsFcv(env); try { const { mailsOsm } = await import('./commerces.js'); r.mailsOsm = await mailsOsm(env); } catch (e) {} try { const { mailsMairies } = await import('./prospect.js'); r.mailsMairies = await mailsMairies(env); } catch (e) {} await cEcrire(env, 'fcvmails:' + new Date().toISOString().slice(0, 10), 1, 30); } } catch (e) {} // e-mails publiés par la Fédération, une fois par jour
  // L'actu en premier dans le quota IA gratuit (Karl, 05/12/2026 : « à la une il n'y a rien, fouille partout »)
  try { await robotVeille(env, v); } catch (e) {}
  // La rédaction Claude (3 fois par jour) : on publie ce qu'elle a déposé, puis on lui prépare les infos en attente
  try { const { importerRedaction, exporterVeille } = await import("./redaction.js"); r.redaction = await importerRedaction(env, v); r.aRediger = await exporterVeille(env, v); } catch (e) { r.redaction = String(e).slice(0, 80); }
  // Relais : l'IA gratuite de Cloudflare ne prend que les infos restées en attente plus de 12 h
  try { r.articles = await robotArticlesVeille(env, v, moderer, 3, false, 12); } catch (e) { r.articles = String(e).slice(0, 80); }
  // L'histoire de chez nous : monuments des communes à 20 km (une fois par semaine), puis une histoire par jour
  try { if (!(await cLire(env, "patzone2:vendome"))) { const { communes20 } = await import("./rattrapage.js"); r.patrimoine = await robotPatrimoineZone(env, v, await communes20(20)); try { const { robotPatrimoinePlus } = await import("./robots.js"); r.patrimoinePlus = await robotPatrimoinePlus(env, v, await communes20(20)); } catch (e) {} try { const { robotNature } = await import("./robots.js"); r.nature = await robotNature(env, v); } catch (e) {} try { const { patrimoineProche } = await import("./rattrapage.js"); r.proche = await patrimoineProche(env, v); } catch (e) {} await cEcrire(env, "patzone2:vendome", { n: r.patrimoine }, 24 * 7); } } catch (e) { r.patrimoine = String(e).slice(0, 80); }
  try { const { robotPositif } = await import("./positif.js"); r.positif = await robotPositif(env, v); } catch (e) { r.positif = String(e).slice(0, 80); }
  try { const { robotNational } = await import("./national.js"); r.national = await robotNational(env, v); } catch (e) { r.national = String(e).slice(0, 80); }
  try { const { robotArticlesSorties } = await import("./sorties.js"); r.sorties = await robotArticlesSorties(env, v); } catch (e) { r.sorties = String(e).slice(0, 80); }
  try { const { articleParkings } = await import("./pratique.js"); r.parkings = await articleParkings(env); } catch (e) { r.parkings = String(e).slice(0, 80); }
  try { const { articleAssos } = await import("./pratique.js"); r.assosAppel = await articleAssos(env); } catch (e) { r.assosAppel = String(e).slice(0, 80); }
  try { const { articleMeteo } = await import("./une.js"); r.meteo = await articleMeteo(env); } catch (e) { r.meteo = String(e).slice(0, 80); }
  try { const { articleMarche } = await import("./marche.js"); r.marche = await articleMarche(env); } catch (e) { r.marche = String(e).slice(0, 80); }
  try { const { photosHistoires } = await import("./robots.js"); r.photosHist = (await photosHistoires(env, 6)).photos; } catch (e) {}
  try { r.decouverte = await robotDecouverte(env, v); } catch (e) { r.decouverte = String(e).slice(0, 80); }
  try { r.histoire = await robotHistoire(env, v); } catch (e) { r.histoire = String(e).slice(0, 80); }
  try { r.assos = (await robotAssosVille(env)).phase; } catch (e) {}
  try { r.mairies = (await robotMairies(env)).phase; } catch (e) {}
  try { const { surveillerGazette } = await import("./redaction.js"); r.alertes = await surveillerGazette(env, v, r); } catch (e) {}
  // Kokoricool Vendôme (Karl, 03/12/2026 : « de l'article à fond ») : veille locale + 2 articles réécrits par passage (IA gratuite, dans le quota)
  return r;
}

// ----- La page -----
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const iso = (d) => d.toISOString().slice(0, 10);
const jourFr = (s) => { const d = new Date(s + "T12:00:00Z"); return `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; };
export const METEO = { 0: ["☀️", "Grand soleil"], 1: ["🌤️", "Plutôt beau"], 2: ["⛅", "Éclaircies"], 3: ["☁️", "Gris"], 45: ["🌫️", "Brouillard"], 48: ["🌫️", "Brouillard givrant"], 51: ["🌦️", "Bruine"], 53: ["🌦️", "Bruine"], 55: ["🌧️", "Bruine"], 61: ["🌧️", "Un peu de pluie"], 63: ["🌧️", "Pluie"], 65: ["🌧️", "Grosse pluie"], 71: ["🌨️", "Un peu de neige"], 73: ["🌨️", "Neige"], 75: ["❄️", "Beaucoup de neige"], 80: ["🌦️", "Averses"], 81: ["🌧️", "Averses"], 82: ["⛈️", "Fortes averses"], 95: ["⛈️", "Orages"], 96: ["⛈️", "Orages"], 99: ["⛈️", "Orages"] };
export const CLINS = { 0: "Lunettes de soleil de rigueur 😎", 1: "Parfait pour une balade au bord du Loir", 2: "Ça se tente dehors", 3: "Ciel gris, mais l'agenda est plein", 61: "Prévoyez le parapluie", 63: "Sortie au chaud recommandée", 65: "Journée canapé… ou expo !", 71: "Sortez les bonnets", 73: "Bonhomme de neige en vue ?", 80: "Entre deux averses, ça passe" };

export async function meteo(env, v) {
  const c = await cLire(env, "meteo2:" + v.slug);
  if (c) return c;
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${v.lat}&longitude=${v.lon}&daily=weathercode,temperature_2m_max,temperature_2m_min,sunrise,sunset,daylight_duration&timezone=Europe%2FParis&forecast_days=8`);
    if (!r.ok) return null;
    const d = (await r.json()).daily || {};
    const out = {}; (d.time || []).forEach((t, i) => { out[t] = { code: d.weathercode[i], max: Math.round(d.temperature_2m_max[i]), min: Math.round(d.temperature_2m_min[i]), lever: (d.sunrise || [])[i] ? d.sunrise[i].slice(11, 16) : null, coucher: (d.sunset || [])[i] ? d.sunset[i].slice(11, 16) : null, jour: (d.daylight_duration || [])[i] ?? null }; });
    await cEcrire(env, "meteo2:" + v.slug, out, 3);
    return out;
  } catch (e) { return null; }
}

export async function pageKV(env, essai = false, gaz = false) {
  await env.DB.prepare(DDL).run();
  const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first();
  // Aujourd'hui à Paris, et le week-end qui vient (ou en cours)
  const paris = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const auj = new Date(Date.UTC(paris.getFullYear(), paris.getMonth(), paris.getDate()));
  const dj = auj.getUTCDay();
  const sam = new Date(auj.getTime() + ((6 - dj + 7) % 7 - (dj === 0 ? 7 : 0)) * 864e5);
  const dim = new Date(sam.getTime() + 864e5);
  const S = iso(sam), D = iso(dim), A = iso(auj), dans14 = iso(new Date(auj.getTime() + 14 * 864e5));

  const evs = (await env.DB.prepare("SELECT * FROM evenements WHERE ville = 'vendome' AND detail = 1 AND date_debut IS NOT NULL AND date_fin >= ? AND date_debut <= ? AND (categorie IS NULL OR categorie != 'annule') ORDER BY date_debut, titre").bind(A, dans14).all()).results;
  const duree = (e) => (new Date(e.date_fin) - new Date(e.date_debut)) / 864e5;
  const ponctuel = evs.filter((e) => duree(e) <= 6);
  const longs = evs.filter((e) => duree(e) > 6 && e.date_debut <= D && e.date_fin >= S);
  const chez = (e) => !e.commune || /vend[oô]me/i.test(e.commune);
  const lieuCourt = (e) => e.commune && !chez(e) ? e.commune.replace(/-/g, "‑") : "Vendôme";
  const titre = (e) => e.titre.replace(/\s+à\s+[A-ZÉÈ][^à]*$/u, "").trim() || e.titre;
  const ligne = (e) => `<a class="ev" href="${esc(e.url)}" target="_blank" rel="noopener"><span class="ev-l ${chez(e) ? "ici" : ""}">${esc(lieuCourt(e))}</span><b>${esc(titre(e))}</b>${e.date_debut !== e.date_fin ? `<small>jusqu'au ${esc(jourFr(e.date_fin))}</small>` : ""}<i>→</i></a>`;
  const duJour = (j) => ponctuel.filter((e) => e.date_debut <= j && e.date_fin >= j).sort((a, b) => chez(b) - chez(a) || a.titre.localeCompare(b.titre));
  const met = await meteo(env, v);
  const carteJour = (j, nom) => {
    const l = duJour(j), m = met && met[j], mm = m && (METEO[m.code] || ["🌡️", ""]);
    return `<div class="jour"><div class="jour-t"><h3>${nom} <span>${esc(jourFr(j).split(" ").slice(1).join(" "))}</span></h3>${m ? `<div class="met" title="${esc(mm[1])}"><b>${mm[0]}</b><span>${m.min}° / ${m.max}°</span></div>` : ""}</div>
      ${m && CLINS[m.code] ? `<p class="clin">${esc(CLINS[m.code])}</p>` : ""}
      ${l.length ? l.map(ligne).join("") : `<p class="vide">Rien de trouvé pour l'instant. Vous organisez quelque chose ? <a href="#info">Dites-le-nous</a>.</p>`}</div>`;
  };
  const apres = ponctuel.filter((e) => e.date_debut > D).slice(0, 12);

  // Données pratiques (rafraîchies au besoin)
  let carb = await cLire(env, "carb:vendome"); if (!carb) { try { carb = await robotCarburant(env, v); } catch (e) {} }
  let sante = await cLire(env, "sante:vendome"); if (!sante) { try { sante = await robotSante(env, v); } catch (e) {} }
  const ouv = (await env.DB.prepare("SELECT * FROM entreprises WHERE ville = 'vendome' AND type IN ('ouverture','reprise') ORDER BY date_annonce DESC LIMIT 30").all()).results.filter((e) => !/distance|internet|en ligne|e-commerce/i.test(e.activite || "")).slice(0, 6);
  const euro = (n) => Number(n).toFixed(3).replace(".", ",") + " €";
  const maj = (s) => { s = String(s || ""); return s && s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s.charAt(0).toUpperCase() + s.slice(1); };
  const pharmas = (sante || []).filter((x) => x.ico === "💊").length;
  const wa = `https://wa.me/33610174626?text=${encodeURIComponent("Bonjour Kokoricool, une info pour Vendôme : ")}`;

  const DATEFR = paris.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(/^./, (c) => c.toUpperCase());
  const corps = `
${gaz ? `<header class="gz-h"><div class="kv-w"><div class="gz-top"><span>${esc(DATEFR)}</span><span>Vendôme et alentours</span><span>Gratuit, tous les jours</span></div><div class="gz-titre"><small>La</small>Gazette<em>de Vendôme</em></div><div class="gz-sous"><span class="gz-tamp">100 % positif ✓</span><span class="gz-off">Le média positif, offert par</span><a class="gz-lk" href="/">${LOGO}</a></div>${essai ? '<p class="kv-essai">Page d\'essai · non publiée</p>' : ""}</div></header>` : `<header class="kv-h"><div class="kv-w"><div class="kv-logo">${LOGO}<span class="kv-v">Vendôme</span></div><p class="kv-base">Kokoricool vous offre <b>l'actu positive</b> de Vendôme.</p>${essai ? '<p class="kv-essai">Page d\'essai · non publiée</p>' : ""}</div></header>`}
<main class="kv-w">
  <section><div class="sec-t"><h2>🎉 Ce week-end à Vendôme et autour</h2><span>${ponctuel.filter((e) => e.date_debut <= D && e.date_fin >= S).length} sorties</span></div>
    <div class="jours">${carteJour(S, "Samedi")}${carteJour(D, "Dimanche")}</div>
    ${longs.length ? `<details class="longs"><summary>Et aussi, à voir en ce moment (expos, animations) · ${longs.length}</summary>${longs.map(ligne).join("")}</details>` : ""}
  </section>
  ${apres.length ? `<section><div class="sec-t"><h2>📅 Les jours d'après</h2></div><div class="apres">${apres.map((e) => `<a class="ev" href="${esc(e.url)}" target="_blank" rel="noopener"><span class="ev-d">${esc(jourFr(e.date_debut).replace(/^(\w+) /, (m, a) => a.slice(0, 3) + ". "))}</span><span class="ev-l ${chez(e) ? "ici" : ""}">${esc(lieuCourt(e))}</span><b>${esc(titre(e))}</b><i>→</i></a>`).join("")}</div></section>` : ""}
  <section class="pratique">
    ${carb && Object.keys(carb).length ? `<div class="carte"><h3>⛽ Le plein le moins cher</h3>${Object.values(carb).map((c) => `<p><b>${esc(c.nom)} · ${euro(c.prix)}</b><span>${esc(maj(c.adresse))}, ${esc(maj(c.ville))}</span></p>`).join("")}<small>Prix officiels · stations à 15 km</small></div>` : ""}
    ${ouv.length ? `<div class="carte"><h3>🏪 Ça ouvre à Vendôme</h3>${ouv.map((e) => `<p><b>${esc(maj(e.nom))}</b><span>${esc(e.activite || "")}${e.rue ? " · " + esc(e.rue) : ""}</span></p>`).join("")}<small>Annonces légales (BODACC) · c'est vous ? <a href="${wa}">Présentez-vous</a></small></div>` : ""}
    ${sante && sante.length ? `<div class="carte"><h3>🩺 Se soigner</h3><p><b>${pharmas} pharmacies à Vendôme</b><span>La nuit, le dimanche ou un jour férié : la pharmacie de garde au <a href="tel:3237">32 37</a></span></p><p><b>Urgence vitale : le <a href="tel:15">15</a></b><span>Médecin de garde le soir et le week-end : le <a href="tel:116117">116 117</a></span></p><small>Répertoire officiel FINESS</small></div>` : ""}
  </section>
  <section class="info" id="info"><h2>Une sortie, un nouveau commerce, une info ?</h2><p>Envoyez-nous votre affiche en photo ou votre post Facebook : on s'occupe du reste, gratuitement.</p><a class="btn" href="${wa}">Envoyer sur WhatsApp →</a></section>
  <p class="src">Sorties : ${esc(OT_VENDOME.nom)} (chaque titre mène à sa fiche d'origine, vérifiez les horaires avant de partir) · Météo : Open-Meteo · Carburant : prix officiels de l'État · Commerces : BODACC · Santé : FINESS. On en a oublié une ? <a href="${wa}">Dites-le-nous</a>.</p>
</main>
<footer class="kv-f"><div class="kv-w">Kokoricool Vendôme · par <a href="/">Kokoricool, la boîte de kom… mais pas que !</a> · Votre commerce ici ? <a href="/contact?message=Je%20veux%20%C3%AAtre%20mis%20en%20avant%20sur%20Kokoricool%20Vend%C3%B4me">Parlons-en</a></div></footer>`;

  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${essai ? '<meta name="robots" content="noindex">' : '<link rel="canonical" href="https://kokoricool.fr/vendome"><meta name="description" content="Sorties du week-end, météo, carburant le moins cher, nouveaux commerces, se soigner : l’actu positive de Vendôme et alentours, offerte par Kokoricool.">'}
<title>${gaz ? "Kokoricool Vendôme · le média positif offert par Kokoricool" : "L'actu positive de Vendôme · by Kokoricool"}</title><link rel="icon" href="/img/pin.webp">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@700;800;900&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>
:root{--bleu:#0b2a8a;--rouge:#d7141a;--nuit:#0b1c3d;--encre:#16203a;--gris:#6b7280;--fond:#f4f6fb;--ligne:#e5e8f0}
*{box-sizing:border-box}body{margin:0;background:var(--fond);color:var(--encre);font:16px/1.5 Inter,system-ui,sans-serif}
a{color:inherit}.kv-w{max-width:1060px;margin:0 auto;padding:0 16px}
.lk{font:900 40px/1 Figtree,system-ui,sans-serif;letter-spacing:-1px;display:inline-flex;align-items:baseline;padding-top:12px}.lk-b{color:var(--bleu)}.lk-r{color:var(--rouge)}.lk-i{position:relative}.lk-d{position:absolute;left:50%;bottom:.66em;transform:translateX(-42%);width:.6em;display:block}.lk-d svg{width:100%;height:auto;display:block}
.kv-h{background:#fff;border-bottom:1px solid var(--ligne);padding:18px 0 16px}
.kv-logo{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.kv-v{font:900 22px/1 Figtree,sans-serif;color:#fff;background:var(--rouge);padding:7px 14px 8px;border-radius:8px;transform:rotate(-4deg);box-shadow:4px 4px 0 var(--bleu);margin-top:8px}
.kv-base{margin:8px 0 0;font:800 18px/1.3 Figtree,sans-serif;color:var(--nuit)}.kv-base b{color:var(--rouge)}
.kv-essai{margin:4px 0 0;font-size:12px;color:var(--gris)}
section{margin:26px 0}.sec-t{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:12px}
h2{font:900 24px/1.2 Figtree,sans-serif;color:var(--nuit);margin:0}.sec-t span{color:var(--gris);font-size:14px;white-space:nowrap}
.jours{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.jour{background:#fff;border:1px solid var(--ligne);border-radius:16px;padding:16px}
.jour-t{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:4px}
.jour h3{margin:0;font:900 22px/1 Figtree,sans-serif;color:var(--bleu)}.jour h3 span{font-weight:700;font-size:15px;color:var(--gris)}
.met{display:flex;align-items:center;gap:6px;background:var(--fond);border-radius:999px;padding:4px 12px 4px 8px}.met b{font-size:22px}.met span{font-weight:700;font-size:14px}
.clin{margin:2px 0 10px;font-size:13px;color:var(--gris);font-style:italic}
.ev{display:flex;align-items:center;gap:10px;padding:10px 4px;border-top:1px solid var(--ligne);text-decoration:none}
.ev:hover b{color:var(--rouge)}.ev b{flex:1;font-weight:700;font-size:15px;line-height:1.3}.ev small{color:var(--gris);font-size:12px;white-space:nowrap}.ev i{color:var(--rouge);font-style:normal;font-weight:900}
.ev-l{flex:none;font:800 11px/1 Figtree,sans-serif;text-transform:uppercase;letter-spacing:.3px;background:var(--fond);color:var(--gris);padding:5px 8px;border-radius:999px;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ev-l.ici{background:#fde8e9;color:var(--rouge)}
.ev-d{flex:none;width:78px;font:800 13px/1.2 Figtree,sans-serif;color:var(--bleu)}
.vide{color:var(--gris);font-size:14px}.vide a{color:var(--rouge);font-weight:700}
.longs{margin-top:14px;background:#fff;border:1px solid var(--ligne);border-radius:16px;padding:12px 16px}.longs summary{cursor:pointer;font-weight:700;color:var(--bleu)}
.apres{background:#fff;border:1px solid var(--ligne);border-radius:16px;padding:4px 16px}.apres .ev:first-child{border-top:0}
.pratique{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.carte{background:#fff;border:1px solid var(--ligne);border-radius:16px;padding:16px}.carte h3{margin:0 0 8px;font:900 18px/1.2 Figtree,sans-serif;color:var(--nuit)}
.carte p{margin:0 0 10px}.carte p b{display:block;font-size:15px}.carte p span{display:block;font-size:13px;color:var(--gris)}.carte small{font-size:12px;color:var(--gris)}.carte a{color:var(--rouge);font-weight:700}
.info{background:var(--nuit);color:#fff;border-radius:20px;padding:26px 22px;text-align:center}.info h2{color:#fff}.info p{opacity:.85;margin:8px 0 16px}
.btn{display:inline-block;background:var(--rouge);color:#fff;text-decoration:none;font:800 16px/1 Figtree,sans-serif;padding:14px 22px;border-radius:999px}
.src{font-size:12px;color:var(--gris)}.src a{color:var(--rouge)}
.kv-f{padding:24px 0 40px;color:var(--gris);font-size:13px}.kv-f a{color:var(--bleu);font-weight:700}
@media (max-width:800px){.jours,.pratique{grid-template-columns:1fr}.lk{font-size:34px}h2{font-size:21px}.ev-d{width:64px}}
</style>${gaz ? `<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,800;0,900;1,700&display=swap" rel="stylesheet"><style>
body{background:#f5efe1;color:#1b1b1b}
.gz-h{padding:14px 0 0;background:#f5efe1}
.gz-top{display:flex;justify-content:space-between;gap:10px;border-top:3px solid #1b1b1b;border-bottom:1px solid #1b1b1b;padding:6px 0;font:700 12px Inter,sans-serif;text-transform:uppercase;letter-spacing:.6px}
.gz-titre{text-align:center;font:900 clamp(54px,9vw,112px)/.95 "Playfair Display",Georgia,serif;letter-spacing:-1px;padding:14px 0 4px;color:#111}
.gz-titre small{display:block;font:italic 700 clamp(20px,2.4vw,30px)/1 "Playfair Display",serif;letter-spacing:0;margin-bottom:-4px}
.gz-titre em{display:block;font:italic 700 clamp(22px,3vw,40px)/1.1 "Playfair Display",serif;color:var(--rouge);letter-spacing:0}
.gz-sous{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;border-top:1px solid #1b1b1b;border-bottom:3px double #1b1b1b;padding:8px 0 10px;margin-top:8px}
.gz-off{font:italic 700 16px "Playfair Display",serif}
.gz-lk{text-decoration:none}.gz-lk .lk{font-size:30px;padding-top:8px}
.gz-tamp{font:900 14px Figtree,sans-serif;text-transform:uppercase;color:var(--rouge);border:3px solid var(--rouge);padding:4px 10px;border-radius:4px;transform:rotate(-6deg);letter-spacing:1px;opacity:.9}
h2{font:900 26px/1.15 "Playfair Display",Georgia,serif;color:#111}
.sec-t{border-bottom:2px solid #111;padding-bottom:6px}
.jour,.apres,.carte,.longs{background:#fffdf7;border:1px solid #1b1b1b;border-radius:0;box-shadow:none}
.jour h3{font:900 24px "Playfair Display",serif;color:#111}
.carte h3{font:900 19px "Playfair Display",serif}
.ev{border-top:1px dashed #b9b0a0}.ev-l{background:#efe7d6;border-radius:2px}.ev-l.ici{background:var(--rouge);color:#fff}
.ev-d{color:#111}.met{background:#efe7d6}
.info{background:#111;border-radius:0}.btn{border-radius:2px}
.kv-f{border-top:3px double #111;margin-top:10px}
@media (max-width:800px){.gz-top span:last-child{display:none}.gz-top{font-size:10.5px}}
</style>` : ""}</head><body>${corps}</body></html>`;
}

// Est-ce que le texte parle de Vendôme ou d'une commune des alentours ? (Karl, 05/12/2026)
// Une commune à accent (Lancé, Azé, Rocé…) se cherche AVEC son accent : sinon « lance » (le verbe) passait pour Lancé.
export function testeZone(v) {
  const sA = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const noms = ["Vendôme", "Vendômois", v?.nom_officiel || v?.nom || "", ...String(v?.alentours || "").split(",")].map((x) => x.trim()).filter((x) => x.length > 2);
  const plain = [], acc = [];
  for (const n of noms) (sA(n) === n.toLowerCase() || sA(n).length > 6 ? plain : acc).push(n);
  const motifCS = (l, f) => l.length ? new RegExp("(?<![\\p{L}\\d-])(" + l.map(f).join("|") + ")(?![\\p{L}\\d-])", "u") : null; // communes courtes à accent : majuscule exigée (« Lancé » ≠ « a lancé »)
  const motif = (l, f) => l.length ? new RegExp("(?<![\\p{L}\\d-])(" + l.map(f).join("|") + ")(?![\\p{L}\\d-])", "iu") : null; // « Meslay » ne doit pas valider « Meslay-le-Grenet » (Karl, 05/12/2026)
  const reP = motif([...new Set(plain.map(sA))], (x) => x.replace(/[^a-z0-9]+/g, ".?"));
  const reA = motifCS([...new Set(acc)], (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s'’-]+/g, ".?"));
  return (t) => (reP && reP.test(sA(t))) || (reA && reA.test(String(t || "")));
}
