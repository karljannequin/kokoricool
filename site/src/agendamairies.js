// L'agenda des mairies (Karl, 05/12/2026 : « tu dois absolument lire les sites des mairies »).
// Pour chaque mairie à 15 km (sites trouvés par robotMairies, annuaire officiel service-public) :
// 1) calendrier WordPress « The Events Calendar » (API publique), 2) flux calendrier iCal, 3) données d'événements (JSON-LD) de la page agenda,
// 4) sinon, la page agenda est lue par l'IA gratuite (seulement quand elle a changé) : on ne garde que les sorties avec un jour précis.
// On respecte les sites qui bloquent les robots (pas de contournement) et on espace les appels.
import { cLire, cEcrire } from "./kv.js";

const UA = { "user-agent": "Mozilla/5.0 (compatible; GazetteVendomoise/1.0; +https://lagazettevendomoise.fr)", accept: "text/html,application/json,text/calendar,*/*;q=0.8" };
const deco = (s) => String(s || "").replace(/&#0?39;|&rsquo;|&#8217;/g, "’").replace(/&#8211;/g, "–").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&nbsp;|&#160;/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const slug = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const MOISF = ["janvier", "f[ée]vrier", "mars", "avril", "mai", "juin", "juillet", "ao[uû]t", "septembre", "octobre", "novembre", "d[ée]cembre"];
// La date d'une sortie trouvée par l'IA doit être écrite dans la source : le jour + le mois (« 12 décembre » ou « 12/12 »), sinon on la jette
export const dateEcrite = (d, src) => { const j = +d.slice(8, 10), m = +d.slice(5, 7); const t = String(src || "").toLowerCase(); return new RegExp(`\\b0?${j}(?:er)?\\s*(?:${MOISF[m - 1]})`, "i").test(t) || new RegExp(`\\b0?${j}[/.-]0?${m}\\b`).test(t); };
const RE_AG = /agenda|[ée]v[ée]nement|evenement|manifestation|animations?|sortir|f[eê]tes|calendrier|events?\b/i;

async function lire(u, ms = 12000) {
  try { const r = await fetch(u, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(ms) }); if (!r.ok) return { ok: false, s: r.status }; return { ok: true, t: await r.text(), url: r.url, ct: r.headers.get("content-type") || "" }; } catch (e) { return { ok: false, s: 0 }; }
}
async function robotsOk(o, path) {
  const r = await lire(o + "/robots.txt", 6000); if (!r.ok) return true;
  let actif = false, bloque = false;
  for (const l of r.t.split(/\r?\n/)) {
    const m = l.match(/^\s*(user-agent|disallow)\s*:\s*(.*)$/i); if (!m) continue;
    if (/user-agent/i.test(m[1])) actif = m[2].trim() === "*";
    else if (actif && m[2].trim() && path.startsWith(m[2].trim().replace(/\*.*$/, ""))) bloque = true;
  }
  return !bloque;
}

function jsonld(h) {
  const out = [];
  for (const m of String(h).matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let d; try { d = JSON.parse(m[1]); } catch (e) { continue; }
    const pile = [d];
    while (pile.length) {
      const x = pile.pop(); if (Array.isArray(x)) { pile.push(...x); continue; } if (!x || typeof x !== "object") continue;
      if (/Event/.test(String(x["@type"] || "")) && x.startDate && x.name) { const a = (x.location || {}).address || {}; out.push({ titre: deco(x.name), debut: String(x.startDate), fin: String(x.endDate || x.startDate), commune: deco(typeof a === "string" ? "" : a.addressLocality), url: x.url || "" }); continue; }
      pile.push(...Object.values(x));
    }
  }
  return out;
}
function ical(t) {
  t = String(t).replace(/\r?\n[ \t]/g, ""); const out = [];
  const iso = (x) => { const m = String(x || "").match(/(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d))?/); return m ? `${m[1]}-${m[2]}-${m[3]}` + (m[4] ? `T${m[4]}:${m[5]}` : "") : ""; };
  for (const ev of t.split("BEGIN:VEVENT").slice(1)) {
    if (/^RRULE/m.test(ev)) continue;
    const g = (k) => { const m = ev.match(new RegExp("^" + k + "(?:;[^:\\r\\n]*)?:(.*)$", "m")); return m ? m[1].trim().replace(/\\,/g, ",").replace(/\\;/g, ";").replace(/\\n/g, " ") : ""; };
    out.push({ titre: deco(g("SUMMARY")), debut: iso(g("DTSTART")), fin: iso(g("DTEND")) || iso(g("DTSTART")), commune: "", lieu: deco(g("LOCATION")), url: g("URL") });
  }
  return out;
}

// Trouve comment lire l'agenda d'un site (une fois par semaine)
async function sonder(site) {
  let o; try { o = new URL(site).origin; } catch (e) { return { type: "aucun" }; }
  const tr = await lire(`${o}/wp-json/tribe/events/v1/events?per_page=50`, 9000);
  if (tr.ok && /"events"\s*:/.test(tr.t)) return { type: "tribe", url: `${o}/wp-json/tribe/events/v1/events?per_page=50` };
  for (const p of ["/?mec-ical-feed=1", "/?ical=1", "/events/?ical=1", "/agenda/?ical=1", "/evenements/?ical=1"]) {
    const r = await lire(o + p, 8000); if (r.ok && /BEGIN:VEVENT/.test(r.t)) return { type: "ical", url: o + p };
  }
  const acc = await lire(site); if (!acc.ok) return { type: "aucun", err: acc.s };
  if (jsonld(acc.t).length) return { type: "jsonld", url: acc.url };
  const liens = [...new Set([...acc.t.matchAll(/<a[^>]+href="([^"#]+)"[^>]*>([\s\S]{0,120}?)<\/a>/g)].filter((m) => RE_AG.test(m[1] + " " + deco(m[2]))).map((m) => { try { return new URL(m[1], acc.url).href; } catch (e) { return ""; } }).filter((u) => u.startsWith(o) && !/\.(pdf|jpe?g|png)$/i.test(u)))].slice(0, 4);
  for (const u of liens) {
    const r = await lire(u); if (!r.ok) continue;
    if (jsonld(r.t).length) return { type: "jsonld", url: r.url };
    const ic = r.t.match(/href="([^"]*(?:ical=1|\.ics)[^"]*)"/i); if (ic) { try { const iu = new URL(deco(ic[1]), r.url).href; const x = await lire(iu); if (x.ok && /BEGIN:VEVENT/.test(x.t)) return { type: "ical", url: iu }; } catch (e) {} }
  }
  if (liens.length) { const path = new URL(liens[0]).pathname; if (await robotsOk(o, path)) return { type: "ia", url: liens[0] }; return { type: "bloque", url: liens[0] }; }
  return { type: "aucun" };
}

export async function extraireIA(env, texte, commune, url, qui) {
  const { iaDisponible } = await import("./media.js");
  if (!env.AI || !(await iaDisponible(env, 8))) return null;
  const auj = new Date().toISOString().slice(0, 10);
  try {
    const r = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", { messages: [
      { role: "system", content: `Tu lis la page « agenda » du site ${qui || "de la mairie de " + commune}. Nous sommes le ${auj}. Extrais les événements publics À VENIR. Réponds UNIQUEMENT en JSON : {"events":[{"titre":"nom court","date":"AAAA-MM-JJ","fin":"AAAA-MM-JJ ou vide","heure":"14h ou vide","commune":"commune si une autre que ${commune}, sinon vide","lieu":"salle ou lieu si écrit"}]}. Seulement les événements dont le jour précis est écrit (sinon ignore-les). N'invente rien. Si rien : {"events":[]}.` },
      { role: "user", content: texte.slice(0, 7000) }], max_tokens: 900 });
    const t = typeof r.response === "object" ? JSON.stringify(r.response) : String(r.response || "");
    const j = JSON.parse((t.match(/\{[\s\S]*\}/) || ["{}"])[0]);
    return (j.events || []).filter((e) => /^\d{4}-\d\d-\d\d$/.test(e.date || "") && e.date >= auj && e.titre && dateEcrite(e.date, texte)).slice(0, 30)
      .map((e) => ({ titre: deco(e.titre), debut: e.date, fin: /^\d{4}-\d\d-\d\d$/.test(e.fin || "") && e.fin >= e.date ? e.fin : e.date, commune: deco(e.commune) || commune, lieu: [e.heure ? "à " + e.heure : "", deco(e.lieu)].filter(Boolean).join(" · "), url: url + "#" + slug(e.titre) + "-" + e.date }));
  } catch (e) { return null; }
}

export async function robotAgendaMairies(env, v, force = false) {
  const etat = (await cLire(env, "mairies:etat")) || {};
  const cs = (etat.cs || []).filter((c) => c.site && !/vendome\.eu/i.test(c.site)).map((c) => ({ ...c, source: "Mairie de " + c.nom })); // vendome.eu bloque les robots (418) : on ne force pas
  return robotAgendaSites(env, cs, "agm", force);
}

// Sites des associations recensées + Fédération du Commerce Vendômois (Karl, 07/12/2026 : « on prend tout partout »)
export async function robotAgendaAssos(env, v, force = false) {
  let as = []; try { as = (await env.DB.prepare("SELECT titre, site FROM assos WHERE ville = ? AND vis = 1 AND site IS NOT NULL AND site <> ''").bind(v.slug).all()).results; } catch (e) {}
  const cs = as.filter((a) => /^https?:/.test(a.site) && !/facebook|instagram|helloasso|linktr|youtube|wix\.com\/?$/i.test(a.site)).map((a) => ({ nom: "Vendôme", site: a.site, source: a.titre, qui: "de l'association « " + a.titre + " » (Vendôme)" }));
  cs.unshift({ nom: "Vendôme", site: "https://achetezvendomois.fr/events.php", fixe: { type: "ia", url: "https://achetezvendomois.fr/events.php" }, source: "Fédération du Commerce Vendômois", qui: "de la Fédération du Commerce Vendômois (commerçants de Vendôme)" });
  return robotAgendaSites(env, cs, "aga", force);
}

async function robotAgendaSites(env, cs, cle, force) {
  let plan = (await cLire(env, cle + ":plan")) || {};
  const out = [], rapport = [];
  // Sonder 8 sites par passage (les plus anciens d'abord), plan gardé 7 jours par site
  const aSonder = cs.filter((c) => force || !plan[c.site] || Date.now() - (plan[c.site].quand || 0) > 7 * 864e5).slice(0, 8);
  for (const c of aSonder) { plan[c.site] = { ...(c.fixe || await sonder(c.site)), quand: Date.now(), nom: c.source }; }
  if (aSonder.length) await cEcrire(env, cle + ":plan", plan, 24 * 30);
  const hachs = (await cLire(env, cle + ":hash")) || {};
  let nIA = 0;
  for (const c of cs) {
    const p = plan[c.site]; if (!p || !p.url) continue;
    let evs = [];
    if (p.type === "tribe") {
      const r = await lire(p.url); try { for (const e of (JSON.parse(r.t).events || [])) evs.push({ titre: deco(e.title), debut: String(e.start_date || "").replace(" ", "T"), fin: String(e.end_date || e.start_date || "").replace(" ", "T"), commune: deco(e.venue && e.venue.city) || c.nom, lieu: deco(e.venue && e.venue.venue), url: e.url }); } catch (x) {}
    } else if (p.type === "ical") {
      const r = await lire(p.url); if (r.ok) evs = ical(r.t).map((e) => ({ ...e, commune: c.nom, url: e.url || p.url + "#" + slug(e.titre) + "-" + e.debut.slice(0, 10) }));
    } else if (p.type === "jsonld") {
      const r = await lire(p.url); if (r.ok) evs = jsonld(r.t).map((e) => ({ ...e, commune: e.commune || c.nom, url: e.url || p.url + "#" + slug(e.titre) + "-" + e.debut.slice(0, 10) }));
    } else if (p.type === "ia" && nIA < 4) {
      const r = await lire(p.url); if (!r.ok) continue;
      const txt = deco(r.t.replace(/<(script|style|nav|header|footer)[\s\S]*?<\/\1>/gi, " "));
      const h = [...new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(txt.slice(0, 20000))))].slice(0, 8).map((b) => b.toString(16)).join("");
      if (!force && hachs[c.site] && hachs[c.site].h === h) { evs = hachs[c.site].evs || []; }
      else { nIA++; const x = await extraireIA(env, txt, c.nom, p.url, c.qui); if (x) { evs = x; hachs[c.site] = { h, evs: x }; } }
    }
    for (const e of evs) out.push({ ...e, source: c.source, organisateur: e.organisateur || (/^Mairie de /.test(c.source) ? c.source : c.source) });
    rapport.push({ commune: c.source, type: p.type, n: evs.length });
  }
  await cEcrire(env, cle + ":hash", hachs, 24 * 30);
  return { out, rapport, plan: Object.values(plan).map((p) => ({ nom: p.nom, type: p.type, url: p.url })) };
}
