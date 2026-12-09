// « Vendôme pratique » de la Gazette (Karl, 04/12/2026) : parkings, toilettes publiques, déchetteries, marchés,
// défibrillateurs, bornes de recharge, pharmacies. Données libres OpenStreetMap (ODbL, crédit affiché), relues chaque semaine.
import { cLire, cEcrire } from "./kv.js";
const LAT = 47.7929, LON = 1.0656;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const dist = (la, lo) => { const r = Math.PI / 180, x = (lo - LON) * r * Math.cos(((la + LAT) / 2) * r), y = (la - LAT) * r; return Math.round(Math.sqrt(x * x + y * y) * 6371000); };
const aD = (m) => m < 950 ? `à ${Math.max(100, Math.round(m / 100) * 100)} m du centre` : `à ${(m / 1000).toFixed(m < 9500 ? 1 : 0).replace(".", ",")} km`;
const iti = (la, lo) => `https://www.google.com/maps/search/?api=1&query=${la}%2C${lo}`; // Google Maps direct (Karl, 05/12/2026 : « pas OpenStreetMap »)
const JOURS = { Mo: "lun.", Tu: "mar.", We: "mer.", Th: "jeu.", Fr: "ven.", Sa: "sam.", Su: "dim.", PH: "fériés", off: "fermé" };
const heures = (h) => String(h || "").replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|off)\b/g, (m) => JOURS[m]).replace(/;\s*/g, " · ").replace(/,/g, ", ").replace(/:00\b/g, "h").replace(/(\d{2}):(\d{2})/g, "$1h$2").slice(0, 120);

const SPEC = { general: "Médecin généraliste", centre: "Centre de santé", laboratory: "Laboratoire d'analyses", dentist: "Dentiste", dentistry: "Dentiste", physiotherapist: "Kinésithérapeute", physiotherapy: "Kinésithérapeute", nurse: "Infirmier", midwife: "Sage-femme", psychotherapist: "Psychologue", optometrist: "Ophtalmologie", ophthalmology: "Ophtalmologie", speech_therapist: "Orthophoniste", podiatrist: "Podologue", radiology: "Radiologie", gynaecology: "Gynécologie", paediatrics: "Pédiatrie", dermatology: "Dermatologie", cardiology: "Cardiologie", doctor: "Médecin" };
export async function pratData(env) {
  const c = await cLire(env, "prat14:vendome");
  if (c) return c;
  const v = "47.765,1.02,47.82,1.11", l = "47.66,0.86,47.93,1.27";
  const q = `[out:json][timeout:25];(nwr["amenity"="parking"](${v});nwr["amenity"="toilets"](${v});nwr["amenity"="recycling"]["recycling_type"="centre"](${l});nwr["amenity"="marketplace"](${l});nwr["emergency"="defibrillator"](${v});nwr["amenity"="charging_station"](${v});nwr["amenity"="pharmacy"](${v});nwr["amenity"="bank"](${v});nwr["amenity"="library"](${l});nwr["amenity"~"^(hospital|clinic)$"](${l});nwr["healthcare"~"^(hospital|clinic)$"](${l});nwr["amenity"~"^(doctors|dentist)$"](${v});nwr["healthcare"~"^(centre|laboratory|doctor|dentist|physiotherapist|nurse|midwife|psychotherapist|optometrist|speech_therapist|podiatrist)$"](${v}););out center tags;`;
  const d = { parking: [], wc: [], dechet: [], marche: [], defib: [], borne: [], pharma: [], banque: [], biblio: [], hopital: [], sante: [] };
  try {
    let j = null;
    for (const u of ["https://overpass.openstreetmap.fr/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass-api.de/api/interpreter"]) {
      try {
        const r = await fetch(u, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "Kokoricool-Gazette/1.0 (kokoricool.fr)", accept: "application/json" }, signal: AbortSignal.timeout(15000) });
        if (r.ok) { j = JSON.parse(await r.text()); break; }
      } catch (e) {}
    }
    if (!j) throw new Error("overpass");
    for (const e of j.elements || []) {
      const t = e.tags || {}, la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
      if (la == null || /^(private|customers|no|permit)$/.test(t.access || "")) continue;
      const rue = t["addr:street"] ? `${t["addr:housenumber"] ? t["addr:housenumber"] + " " : ""}${t["addr:street"]}` : "";
      const ville = t["addr:city"] || "";
      const o = { nom: t.name || "", rue: [rue, ville && !/^vend[ôo]me$/i.test(ville) ? ville : ""].filter(Boolean).join(", "), m: dist(la, lo), lien: iti(la, lo), d: [], la, lo, tel: t.phone || t["contact:phone"] || "", site: t.website || t["contact:website"] || "", h: t.opening_hours || "", marque: t.brand || "" };
      if (t.amenity === "parking") {
        if (/underground|multi-storey/.test(t.parking || "")) o.d.push("couvert");
        if (t.capacity) o.d.push(`${t.capacity} places`);
        if (t.fee === "yes") o.d.push("payant"); else if (t.fee === "no") o.d.push("gratuit");
        if (t["capacity:disabled"] && t["capacity:disabled"] !== "no") o.d.push("places PMR");
        o.cap = +t.capacity || 0;
        if (!o.nom && o.cap < 25) continue;
        o.nom ||= "Parking"; d.parking.push(o);
      } else if (t.amenity === "toilets") {
        o.nom ||= "Toilettes publiques";
        if (t.fee === "no") o.d.push("gratuit"); else if (t.fee === "yes") o.d.push("payant");
        if (t.wheelchair === "yes") o.d.push("accessible fauteuil");
        if (t.changing_table === "yes") o.d.push("table à langer");
        if (t.opening_hours) o.d.push(heures(t.opening_hours) === "24/7" ? "24 h/24" : heures(t.opening_hours));
        d.wc.push(o);
      } else if (t.amenity === "recycling") {
        o.nom ||= "Déchetterie"; if (t.opening_hours) o.d.push(heures(t.opening_hours)); d.dechet.push(o);
      } else if (t.amenity === "marketplace") {
        o.nom ||= "Marché"; if (t.opening_hours) o.d.push(heures(t.opening_hours)); d.marche.push(o);
      } else if (t.emergency === "defibrillator") {
        o.nom = t.name || t["defibrillator:location"] || t.description || "Défibrillateur";
        if (t.indoor === "yes") o.d.push("à l'intérieur"); if (t.opening_hours === "24/7") o.d.push("accessible 24 h/24");
        d.defib.push(o);
      } else if (t.amenity === "charging_station") {
        o.nom = "Borne de recharge"; if (t.capacity) o.d.push(`${t.capacity} prise${t.capacity > 1 ? "s" : ""}`); if (t.fee === "no") o.d.push("gratuit");
        d.borne.push(o);
      } else if (t.amenity === "bank") {
        o.nom ||= t.brand || t.operator || ""; if (o.nom) d.banque.push(o);
      } else if (t.amenity === "library") {
        if (!o.nom) continue; if (t.opening_hours) o.d.push(heures(t.opening_hours)); d.biblio.push(o);
      } else if (/^(hospital|clinic)$/.test(t.amenity || "") || /^(hospital|clinic)$/.test(t.healthcare || "")) {
        // Hôpitaux, cliniques, urgences (Karl, 09/12/2026)
        o.nom ||= t.operator || ""; if (!o.nom) continue; if (t.emergency === "yes") o.d.push("Urgences"); if (t.opening_hours) o.d.push(heures(t.opening_hours)); d.hopital.push(o);
      } else if (t.amenity !== "pharmacy" && t.healthcare !== "pharmacy" && (/^(doctors|dentist)$/.test(t.amenity || "") || t.healthcare)) {
        // Médecins et santé (Karl, 09/12/2026) : données publiques OpenStreetMap, nom tel qu'il est affiché
        if (!o.nom) continue; const sp = SPEC[t["healthcare:speciality"]] || SPEC[t.healthcare] || (t.amenity === "dentist" ? "Dentiste" : t.amenity === "doctors" ? "Médecin" : "");
        if (sp) o.d.push(sp); if (t.opening_hours) o.d.push(heures(t.opening_hours)); d.sante.push(o);
      } else if (t.amenity === "pharmacy") {
        if (!o.nom) continue; if (t.opening_hours) o.d.push(heures(t.opening_hours)); d.pharma.push(o);
      }
    }
    // Adresses (Karl, 04/12/2026 : « on s'en fout de la distance, on met les adresses ») : une seule demande groupée à la Base Adresse Nationale
    const majC = (t) => t.replace(/(^|[\s'-])(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase()).replace(/-(Sur|Sous|Le|La|Les|En|De|Du|Des|Aux|Lès|Et)(?=-)/g, (m) => m.toLowerCase());
    const tous = Object.values(d).flat();
    try {
      const fd = new FormData();
      fd.append("data", new Blob(["i,lat,lon\n" + tous.map((o, i) => `${i},${o.la},${o.lo}`).join("\n")], { type: "text/csv" }), "a.csv");
      fd.append("lat", "lat"); fd.append("lon", "lon");
      const r = await fetch("https://data.geopf.fr/geocodage/reverse/csv", { method: "POST", body: fd, signal: AbortSignal.timeout(20000) });
      const lignes = (await r.text()).trim().split(/\r?\n/), cols = lignes.shift().split(",");
      const lit = (l) => { const o = []; let c = "", q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === "," && !q) { o.push(c); c = ""; } else c += ch; } o.push(c); return o; };
      for (const l of lignes) {
        const x = lit(l), g = (k) => x[cols.indexOf(k)] || "", o = tous[+g("i")]; if (!o) continue;
        o.commune = g("result_city");
        const voie = g("result_street") || g("result_name");
        if (!o.rue || !/\d|rue|av|place|bd|chemin|route|all/i.test(o.rue)) o.rue = voie;
        if (o.commune && !o.rue.includes(o.commune)) o.rue = [o.rue, o.commune].filter(Boolean).join(", ");
      }
    } catch (e) {}
    // Une photo de la rue (Karl, 05/12/2026 : « voir la photo ») : Panoramax, photos de rue libres (CC BY-SA), la plus proche à 40 m
    // Déchetteries et marchés sans nom : on dit dans quelle commune ils sont (Karl, 04/12/2026 : « il faut les citer »)
    for (const o of [...d.dechet, ...d.marche]) {
      if (/^(Déchetterie|Marché)$/.test(o.nom) && o.commune) o.nom = `${o.nom} de ${o.commune}`;
      o.nom = o.nom.replace(/(\s(?:de|d’|d')\s?)(.+)$/i, (m, a, b) => a + majC(b));
    }
    for (const k in d) d[k] = d[k].filter((o, i, L) => !L.slice(0, i).some((x) => x.nom === o.nom && Math.abs(x.m - o.m) < 200 && !/^(Toilettes publiques|Défibrillateur|Borne de recharge|Parking|Marché)$/.test(o.nom)));
    for (const k in d) d[k].sort((a, b) => k === "parking" ? (!!b.nom.length - !!a.nom.length) || a.m - b.m : a.m - b.m);
    await cEcrire(env, "prat14:vendome", d, 24 * 7);
  } catch (e) { await cEcrire(env, "prat14:vendome", d, 1); }
  return d;
}

const CATS = [
  ["parking", "🅿️", "Se garer", "parkings"], ["wc", "🚻", "Toilettes publiques", "toilettes"], ["pharma", "💊", "Pharmacies", "pharmacies"], ["hopital", "🏥", "Hôpital, cliniques, urgences", "lieux"],
  ["marche", "🧺", "Les marchés", "marchés"], ["dechet", "♻️", "Déchetteries", "déchetteries"], ["defib", "❤️", "Défibrillateurs", "défibrillateurs"], ["borne", "🔌", "Recharger sa voiture", "bornes"], ["biblio", "📚", "Médiathèques", "médiathèques"],
];
const telFr = (t) => { const n = t.replace(/[^+\d]/g, "").replace(/^\+33/, "0"); return n.length === 10 ? n.replace(/(\d\d)(?=\d)/g, "$1 ") : t; };
// Pas de lien vers une carte (Karl, 05/12/2026 : « détailler mais pas mettre de GPS ») : nom, adresse, jours et horaires écrits
const ligne = (o) => `<details class="pq-l pq-d"><summary><b>${esc(o.nom)}</b><small>${esc(o.rue || "")}</small><i>▾</i></summary><div class="pq-x">${o.rue ? `<p>📍 ${esc(o.rue)}</p>` : ""}${o.d.map((x) => `<p>${/\d\dh|\d h|lun|mar|mer|jeu|ven|sam|dim|Tous les/i.test(x) ? "🕒" : "ℹ️"} ${esc(x)}</p>`).join("")}${o.tel ? `<p><a href="tel:${esc(o.tel.replace(/[^+\d]/g, ""))}">📞 ${esc(telFr(o.tel))}</a></p>` : ""}${o.site ? `<p><a href="${esc(o.site)}" target="_blank" rel="noopener">🌐 Site internet</a></p>` : ""}</div></details>`;

// Carte « à la façon de Vendôme pratique » pour d'autres listes (liens utiles, mairies, radios : Karl, 09/12/2026)
export const cartePrat = (e, t, n, L) => L.length ? `<div class="pq-c"><h3><span>${e}</span>${t}<em>${L.length} ${n}</em></h3>${L.slice(0, 4).map(ligne).join("")}${L.length > 4 ? `<details><summary>Voir les ${L.length - 4} autres</summary>${L.slice(4, 60).map(ligne).join("")}</details>` : ""}</div>` : "";
export function pratHtml(d, carb, plus = "") {
  const cartes = CATS.filter(([k]) => d[k]?.length).map(([k, e, t, n]) => {
    const L = d[k];
    return `<div class="pq-c"${k === "parking" ? ' id="garer"' : ""}><h3><span>${e}</span>${t}${k === "parking" ? "" : `<em>${L.length} ${n}</em>`}</h3>${L.slice(0, 4).map(ligne).join("")}${L.length > 4 ? `<details><summary>Voir les ${L.length - 4} autres</summary>${L.slice(4, 40).map(ligne).join("")}</details>` : ""}${k === "parking" ? `<a class="pq-add" href="/vendome/proposer?type=parking">➕ Signaler un parking utile</a>` : ""}</div>`;
  }).join("");
  return `
<div class="pq">${cartes}${carb ? `<div class="pq-c"><h3><span>⛽</span>Le plein le moins cher<em>prix du jour</em></h3>${carb}</div>` : ""}${plus}</div>
<p class="coin-src">Lieux : © les contributeurs OpenStreetMap. Une info manque ou a changé ? <a href="/vendome/proposer?type=actu">Dites-le-nous</a>.</p>`;
}

export const PRAT_CSS = `.pq-u{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:0 0 16px}.pq-u a{background:#fff3f3;border-radius:14px;padding:10px 6px;text-align:center;font:600 12.5px/1.25 Figtree;color:#0b1a3f}.pq-u b{display:block;font:900 22px Figtree;color:var(--rouge)}
.pq{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.pq-c{border:1.5px solid #dde1ea;border-radius:16px;padding:14px 16px;background:#fff}
.pq-c h3{display:flex;align-items:center;gap:8px;margin:0 0 8px;font:800 18px Figtree;color:#0b1a3f}.pq-c h3 span{font-size:22px}.pq-c h3 em{margin-left:auto;font:600 12px Figtree;color:#7a8299;font-style:normal;background:#f2f4f8;border-radius:99px;padding:3px 9px;white-space:nowrap}
.pq-l{display:grid;grid-template-columns:1fr auto;gap:0 8px;padding:8px 0;border-top:1px solid #eef0f4;color:#0b1a3f}.pq-l b{font:700 15px/1.25 Figtree}.pq-l small{grid-column:1;font:500 12.5px/1.35 Figtree;color:#5f6b88}.pq-l i{grid-row:1/3;grid-column:2;align-self:center;color:var(--rouge);font-style:normal;font-weight:800}.pq-l:hover b{color:var(--rouge)}.pq-d{display:block}.pq-c .pq-d summary::before,.pq-c .pq-d[open] summary::before{content:none}.pq-c .pq-d summary{margin:0;font:inherit;color:inherit;display:grid;grid-template-columns:1fr auto;gap:0 8px;cursor:pointer;list-style:none}.pq-d summary::-webkit-details-marker{display:none}.pq-d[open] summary i{transform:rotate(180deg)}.pq-x{padding:6px 0 4px}.pq-x p{margin:4px 0;font:500 14px/1.4 Figtree;color:#33405c}.pq-x a{color:var(--rouge);font-weight:800}.pq-x img{display:block;width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin-top:8px}.pq-cr{display:block;font:500 11px Figtree;color:#94a3b8;margin-top:3px}
.pq-add{display:inline-block;margin-top:10px;font:800 13.5px Figtree;color:var(--rouge)}.pq-t{display:inline-block;margin:-2px 0 6px;font:700 13px Figtree;color:var(--rouge)}.pq-c details summary{cursor:pointer;margin-top:6px;font:700 13.5px Figtree;color:#0b1a3f;list-style:none}.pq-c details summary::before{content:"＋ "}.pq-c details[open] summary::before{content:"− "}
@media(max-width:980px){.pq{grid-template-columns:repeat(2,1fr)}.pq-u{grid-template-columns:repeat(3,1fr)}}@media(max-width:620px){.pq{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin-right:-14px;padding:0 14px 8px 0;gap:12px}.pq::-webkit-scrollbar{display:none}.pq-c{flex:0 0 86%;scroll-snap-align:start;box-sizing:border-box}}`;

// Les marchés avec leur jour, leurs horaires et leur adresse (Karl, 05/12/2026 : « c'est pas marqué quel jour ni l'adresse ») :
// fiches de l'office de tourisme (marchés à l'année de l'agenda), relues une fois par semaine.
export async function marchesOT(env) {
  const c = await cLire(env, "marches7:vendome"); if (c) return c;
  const rows = (await env.DB.prepare("SELECT url, titre, commune, adresse FROM evenements WHERE ville = 'vendome' AND titre LIKE 'March%' AND url LIKE 'https://www.vendome-tourisme.fr/%' AND date_fin >= date('now') AND julianday(date_fin) - julianday(date_debut) > 60 ORDER BY titre").all()).results;
  const J = { "09.02.01": "dimanche", "09.02.02": "lundi", "09.02.03": "mardi", "09.02.04": "mercredi", "09.02.05": "jeudi", "09.02.06": "vendredi", "09.02.07": "samedi" }; // vérifié sur la page (Karl, 05/12/2026 : jours faux) : 09.02.06 = « Vendredi »
  const hh = (t) => { const [h, m] = String(t).split(":"); return `${+h} h${m && m !== "00" ? " " + m : ""}`; };
  const out = [];
  for (const r of rows.slice(0, 30)) {
    let jours = [], hor = "";
    try {
      const h = await (await fetch(r.url, { headers: { "user-agent": "Mozilla/5.0 (compatible; KokoricoolBot/1.0; +https://kokoricool.fr)" }, signal: AbortSignal.timeout(15000) })).text();
      jours = [...new Set([...h.matchAll(/"_multipleDay":\{"code":"09\.02\.0\d","label":"([A-Za-zéÉ]+)"/g)].map((m) => ({ monday: "lundi", tuesday: "mardi", wednesday: "mercredi", thursday: "jeudi", friday: "vendredi", saturday: "samedi", sunday: "dimanche" })[m[1].toLowerCase()] || m[1].toLowerCase()))]; // le jour écrit en toutes lettres par l'office de tourisme
      if (!jours.length) jours = [...new Set([...h.matchAll(/"day":"(09\.02\.0\d)","schedules"/g)].map((m) => J[m[1]]).filter(Boolean))];
      const s = h.match(/"schedules":\[\{"startTime":"(\d\d:\d\d):\d\d","endTime":"(\d\d:\d\d):\d\d"/);
      if (s) hor = `de ${hh(s[1])} à ${hh(s[2])}`;
    } catch (e) {}
    const ordre = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
    jours.sort((a, b) => ordre.indexOf(a) - ordre.indexOf(b));
    const quand = jours.length ? `Tous les ${jours.map((j) => j + "s").join(" et ")}${hor ? " " + hor : ""}` : hor ? "Horaires : " + hor : "";
    const nom = r.titre.replace(/\s+à\s+Vend[ôo]me$/i, "").replace(/^Marché à /, "Marché d'").replace(/Marché d'([^AEIOUYÉ])/, "Marché de $1");
    out.push({ nom, rue: String(r.adresse || r.commune || "").replace(/,?\s*\d{5}\s+[^,]+$/, "").replace(/^(.+), \1/, "$1") + (r.commune && !/vend[ôo]me/i.test(r.commune) ? ", " + r.commune : ""), d: quand ? [quand] : [], m: /vend[ôo]me/i.test(r.commune || "") ? 0 : 1 });
    await new Promise((ok) => setTimeout(ok, 1500));
  }
  // Position par l'adresse (Base Adresse Nationale), puis photo de la rue
  for (const o of out) { try { const g = await (await fetch("https://data.geopf.fr/geocodage/search?limit=1&q=" + encodeURIComponent(o.rue), { signal: AbortSignal.timeout(8000) })).json(); const c = g.features?.[0]?.geometry?.coordinates; if (c) { o.lo = c[0]; o.la = c[1]; } } catch (e) {} }
  for (const o of out) o.rue = o.rue.replace(/, ([^,]+), \1$/, ", $1");
  out.sort((a, b) => a.m - b.m || a.nom.localeCompare(b.nom));
  await cEcrire(env, "marches7:vendome", out, out.some((o) => o.d.length) ? 24 * 7 : 2);
  return out;
}

// Photo de rue la plus proche (Panoramax, réseau public de photos de rue, licence CC BY-SA)
export async function photosRue(liste) {
  const un = async (o) => {
    try {
      const d = 0.0004, r = await fetch(`https://api.panoramax.xyz/api/search?bbox=${o.lo - d},${o.la - d},${+o.lo + d},${+o.la + d}&limit=20`, { signal: AbortSignal.timeout(8000) });
      const j = await r.json(); const f = (j.features || []).find((x) => { const fov = x.properties?.["pers:interior_orientation"]?.field_of_view; return fov && fov < 180; }); // jamais de photo à 360° (déformée)
      const h = f && (f.assets?.sd?.href || f.assets?.thumb?.href); if (h) o.ph = h;
    } catch (e) {}
  };
  for (let i = 0; i < liste.length; i += 8) await Promise.all(liste.slice(i, i + 8).map(un));
}

// « Profitez de nos parkings gratuits, merci Vendôme ! » (Karl, 05/12/2026 : « ça devient rare, c'est important de le souligner »)
// Article écrit sans IA, uniquement à partir des parkings marqués gratuits sur OpenStreetMap (nom, adresse, places). Mis à jour chaque semaine.
export async function articleParkings(env) {
  const d = await pratData(env); const L = (d.parking || []).filter((o) => o.d.includes("gratuit") && /vend[oô]me/i.test(o.rue || "Vendôme") && !/,/.test((o.rue || "").replace(/, Vend[oô]me$/i, "")));
  const libres = (d.parking || []).filter((o) => o.d.includes("gratuit"));
  if (libres.length < 3) return 0;
  const places = libres.reduce((n, o) => n + (parseInt((o.d.find((x) => /places$/.test(x)) || "0"), 10) || 0), 0);
  const slug = "parkings-gratuits-a-vendome-merci-vendome";
  const titre = `Se garer gratuitement à Vendôme, c'est encore possible : merci Vendôme !`;
  const chapo = `À Vendôme, plusieurs parkings sont gratuits, à deux pas du centre. Voici ceux que nous avons recensés, avec leurs adresses.`;
  const texte = `À Vendôme, on a la chance de pouvoir se garer gratuitement à deux pas des commerces, du marché et des balades. C'est précieux, et ça mérite d'être dit : merci Vendôme !\n\n## Les parkings gratuits\n${libres.slice(0, 40).map((o) => `- ${o.nom || "Parking"}${o.rue ? " · " + o.rue : ""}${o.d.find((x) => /places$/.test(x)) ? " · " + o.d.find((x) => /places$/.test(x)) : ""}`).join("\n")}\n\n## En pratique\n- Cette liste vient de la carte collaborative OpenStreetMap : les règles sur place (zone bleue, durée limitée, jours de marché) priment toujours.\n- Toutes les infos pratiques (parkings, toilettes, marchés, déchetteries) sont dans la rubrique Vendôme pratique de la Gazette.\n\nGarez-vous malin, et profitez-en pour faire un tour chez nos commerçants !`;
  if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville='vendome' AND slug = ?").bind(slug).first()) { await env.DB.prepare("UPDATE articles SET titre = ?, chapo = ?, texte = ? WHERE ville='vendome' AND slug = ?").bind(titre, chapo, texte, slug).run(); return 0; }
  await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, emoji, statut, origine, publie_le) VALUES ('vendome',?, 'pratique', ?,?,?, 'OpenStreetMap (contributeurs)', NULL, '🅿️', 'publie', 'robot:parkings', datetime('now'))").bind(slug, titre, chapo, texte).run();
  return 1;
}

// Article régulier « Votre asso dans la Gazette » (Karl, 07/12/2026) : sans IA, remonté en tête des actus chaque lundi
export async function articleAssos(env) {
  const slug = "votre-asso-dans-la-gazette-vendomoise";
  const titre = "Associations de Vendôme et alentours : votre actu dans la Gazette, c'est gratuit !";
  const chapo = "Un événement, un appel à bénévoles, une belle réussite ? Envoyez-nous votre affiche : on en parle gratuitement dans la Gazette vendômoise.";
  const texte = `Loto, concert, repas, vide-greniers, tournoi, exposition, nouvelle activité, recherche de bénévoles… Les associations font vivre Vendôme et ses alentours, et la Gazette vendômoise leur ouvre ses pages.\n\n## Comment ça marche ?\n\n- Remplissez le formulaire de la Gazette : [Envoyer mon affiche ou mon actu](/vendome/proposer?type=actu)\n- Ajoutez votre affiche ou une photo, la date et le lieu\n- Après une rapide vérification, votre info est publiée dans la Gazette (et dans l'agenda si c'est une sortie)\n\n## C'est gratuit\n\nAucun frais, aucun abonnement : la Gazette vendômoise est offerte par Kokoricool, la boîte de kom atypique de Vendôme.\n\n## Votre asso n'est pas encore dans la liste ?\n\nAjoutez-la ou mettez sa fiche à jour (logo, site, présentation) : [Ajouter ou revendiquer mon asso](/vendome/proposer?type=asso)\n\nÀ très vite dans la Gazette !`;
  const ph = "/visuel/photo/asso-actu.webp";
  const ex = await env.DB.prepare("SELECT id, publie_le FROM articles WHERE ville='vendome' AND slug = ?").bind(slug).first();
  if (!ex) { await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, emoji, statut, origine, publie_le, photo, photo_credit) VALUES ('vendome', ?, 'actu', ?, ?, ?, 'La Gazette vendômoise', '📣', 'publie', 'robot:assos-appel', datetime('now'), ?, 'Visuel : La Gazette vendômoise')").bind(slug, titre, chapo, texte, ph).run(); return "créé"; }
  await env.DB.prepare("UPDATE articles SET titre = ?, chapo = ?, texte = ?, photo = ? WHERE id = ?").bind(titre, chapo, texte, ph, ex.id).run();
  // Chaque lundi, l'article remonte en tête des actus
  const lundi = new Date().getUTCDay() === 1, vieux = Date.now() - Date.parse(String(ex.publie_le).replace(" ", "T") + "Z") > 5 * 864e5;
  if (lundi && vieux) { await env.DB.prepare("UPDATE articles SET publie_le = datetime('now') WHERE id = ?").bind(ex.id).run(); return "remonté"; }
  return "à jour";
}

// ===== Médecins et santé : TOUS, sans exception (Karl, 09/12/2026) =====
// Sources officielles en Licence Ouverte : annuaire des professionnels de santé de l'Assurance Maladie (ameli) et fichier FINESS
// des établissements (ministère de la Santé), via public.opendatasoft.com, à 20 km de Vendôme. Relu une fois par semaine.
const ODS = "https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets";
const PTV = "geom'POINT(1.0656 47.7929)', 20km";
const JRS = ["", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const FIN_HORS = /asile|jeunes travailleurs|maisons relais|entreprise adaptée|prévention spécialisée|lieux de vie|pharmacie d'officine|propharmacie|groupement de coopération/i;
const jol = (t) => String(t || "").toLowerCase().replace(/(^|[\s'’\-(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(De|Du|Des|La|Le|Les|Et|Aux|Au|Sur|En|D|L)\b(?!$)/g, (m, w, i) => (i ? w.toLowerCase() : w)).replace(/\b(d|l)\s/g, "$1'").replace(/\bSt\b/g, "Saint").replace(/\bCh\b/g, "CH").replace(/\b(Ehpad|Esat|Ssiad|Cmp|Cattp|Ime|Mas|Savs|Saa|Cpts|Cmpp|Ssr)\b/gi, (m) => m.toUpperCase());
const hh = (t) => (t ? t.slice(11, 16).replace(":00", "h").replace(":", "h") : "");
export async function santeData(env, force) {
  if (!force) { const c = await cLire(env, "sante1:vendome"); if (c) return c; }
  const noms = {};
  for (const dep of ["41", "72", "28", "37"]) try { for (const c of await (await fetch(`https://geo.api.gouv.fr/departements/${dep}/communes?fields=nom,code`)).json()) noms[c.code] = c.nom; } catch (e) {}
  const pros = new Map();
  const L = await (await fetch(`${ODS}/annuaire-des-professionnels-de-sante/exports/json?where=${encodeURIComponent(`within_distance(coordonnees, ${PTV})`)}`)).json();
  for (const x of L) {
    if (!x.nom || !x.libelle_profession) continue;
    const k = x.nom + "|" + x.adresse3 + "|" + x.libelle_profession;
    const o = pros.get(k) || { n: jol(x.nom), p: x.libelle_profession, a: jol(x.adresse3 || ""), c: noms[x.code_commune] || jol(String(x.adresse || "").split(/\s\s/).pop().slice(6)), t: x.telephone ? String(x.telephone).replace(/\./g, " ") : "", v: x.convention || "", h: {}, r: new Set() };
    if (x.jour && x.heure_debut) { (o.h[x.jour] ||= []).push(hh(x.heure_debut) + "-" + hh(x.heure_fin)); }
    if (x.type_consultation) o.r.add({ avc_rdv: "sur rendez-vous", non_r: "sans rendez-vous", a_dom: "à domicile" }[x.type_consultation] || "");
    pros.set(k, o);
  }
  const P = [...pros.values()].map((o) => ({ ...o, h: Object.keys(o.h).sort().map((j) => JRS[j] + " " + [...new Set(o.h[j])].join(", ")).join(" · "), r: [...o.r].filter(Boolean).join(", ") }));
  let E = [];
  try {
    const F = await (await fetch(`${ODS}/healthref-france-finess/exports/json?where=${encodeURIComponent(`within_distance(coord, ${PTV})`)}`)).json();
    E = F.filter((x) => !FIN_HORS.test(x.libcategetab || "")).map((x) => ({ n: jol(x.rslongue || x.rs), p: x.libcategetab, a: jol(x.address || ""), c: x.com_name || "", t: x.telephone ? String(x.telephone).replace(/(\d\d)(?=\d)/g, "$1 ") : "" }));
  } catch (e) {}
  const d = { pros: P.sort((a, b) => a.n.localeCompare(b.n, "fr")), etabs: E.sort((a, b) => a.n.localeCompare(b.n, "fr")), maj: new Date().toISOString().slice(0, 10) };
  if (P.length) await cEcrire(env, "sante1:vendome", d, 24 * 7);
  return d;
}
export function santeHtml(d) {
  if (!d || !(d.pros || []).length) return "";
  const tous = d.pros.concat((d.etabs || []).map((e) => ({ ...e, et: 1 })));
  const cs = {}; for (const x of tous) cs[x.c] = (cs[x.c] || 0) + 1;
  const cl = Object.entries(cs).sort((a, b) => (b[0] === "Vendôme") - (a[0] === "Vendôme") || a[0].localeCompare(b[0], "fr"));
  return `<div class="sa" id="sante"><h3><span>🩺</span>Médecins et santé<em>${tous.length} professionnels et lieux de soin</em></h3>
<p class="sa-i">Tous les professionnels de santé et les établissements de soins à moins de 20 km de Vendôme. Touchez un nom pour l'adresse, le téléphone et les horaires.</p>
<div class="sa-f"><select class="sa-c" aria-label="Commune">${cl.map(([c, n]) => `<option${c === "Vendôme" ? " selected" : ""}>${c}</option>`).join("")}<option value="">Toutes les communes</option></select><input type="search" class="sa-q" placeholder="🔎 Un nom, une spécialité…" aria-label="Rechercher"></div>
<div class="sa-p"></div><div class="sa-l"></div><button type="button" class="sa-plus">Voir plus</button>
<p class="coin-src">Sources officielles : annuaire des professionnels de santé de l'Assurance Maladie et fichier FINESS du ministère de la Santé (Licence Ouverte), mis à jour le ${d.maj.split("-").reverse().join("/")}. Les horaires peuvent changer : appelez avant de vous déplacer.</p>
<script type="application/json" id="sa-j">${JSON.stringify(tous).replace(/</g, "\\u003c")}</script>
<script>(function(){var D=JSON.parse(document.getElementById("sa-j").textContent),R=document.getElementById("sante"),C=R.querySelector(".sa-c"),Q=R.querySelector(".sa-q"),P=R.querySelector(".sa-p"),L=R.querySelector(".sa-l"),B=R.querySelector(".sa-plus"),f="",lim=12;
function e(t){return String(t||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fam(x){return x.et?"🏥 Établissements de santé":x.p}
function base(){var c=C.value;return D.filter(function(x){return !c||x.c===c})}
function pills(){var m={};base().forEach(function(x){m[fam(x)]=(m[fam(x)]||0)+1});var k=Object.keys(m).sort(function(a,b){return m[b]-m[a]});P.innerHTML='<button data-f=""'+(f?"":' class="on"')+'>Tous ('+base().length+')</button>'+k.map(function(a){return '<button data-f="'+e(a)+'"'+(f===a?' class="on"':"")+'>'+e(a)+' <em>'+m[a]+'</em></button>'}).join("")}
function li(x){return '<details class="pq-l pq-d"><summary><b>'+e(x.n)+'</b><small>'+e(x.p)+' · '+e(x.c)+'</small><i>▾</i></summary><div class="pq-x">'+(x.a?'<p>📍 '+e(x.a)+', '+e(x.c)+'</p>':'')+(x.t?'<p><a href="tel:'+e(x.t.replace(/\\s/g,""))+'">📞 '+e(x.t)+'</a></p>':'')+(x.h?'<p>🕒 '+e(x.h)+'</p>':'')+(x.r?'<p>ℹ️ Consultations '+e(x.r)+'</p>':'')+(x.v?'<p>ℹ️ '+e(x.v)+'</p>':'')+'</div></details>'}
function m(){var t=Q.value.toLowerCase().trim(),V=base().filter(function(x){return(!f||fam(x)===f)&&(!t||(x.n+" "+x.p+" "+x.c).toLowerCase().indexOf(t)>=0)});L.innerHTML=V.slice(0,lim).map(li).join("")||'<p class="vide">Rien trouvé ici.</p>';B.style.display=V.length>lim?"":"none";B.textContent="Voir plus ("+(V.length-lim)+")"}
C.onchange=function(){f="";lim=12;pills();m()};Q.oninput=function(){lim=12;m()};P.onclick=function(ev){var b=ev.target.closest("button");if(!b)return;f=b.dataset.f;lim=12;pills();m()};B.onclick=function(){lim+=24;m()};pills();m()})();</script></div>`;
}
export const SANTE_CSS = `.sa{margin-top:16px;border:1.5px solid #dde1ea;border-radius:16px;padding:14px 16px;background:#fff}.sa h3{display:flex;align-items:center;gap:8px;margin:0 0 6px;font:800 18px Figtree;color:#0b1a3f}.sa h3 span{font-size:22px}.sa h3 em{margin-left:auto;font:600 12px Figtree;color:#7a8299;font-style:normal;background:#f2f4f8;border-radius:99px;padding:3px 9px}.sa-i{margin:0 0 10px;font:500 14px/1.45 Figtree;color:#5b6478}.sa-f{display:flex;gap:8px;flex-wrap:wrap}.sa-c{border:1.5px solid #0b1a3f;border-radius:99px;padding:8px 14px;font:700 15px Figtree;color:#0b1a3f;background:#fff;max-width:80vw}.sa-q{flex:1 1 220px;border:1.5px solid #dde1ea;border-radius:99px;padding:9px 16px;font:16px Figtree}.sa-p{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:10px 2px 6px}.sa-p::-webkit-scrollbar{display:none}.sa-p button{flex:0 0 auto;border:1.5px solid #dde1ea;background:#fff;border-radius:99px;padding:7px 13px;font:700 13.5px Figtree;cursor:pointer;color:#0b1a3f}.sa-p button em{font-style:normal;color:#8a93a8;font-weight:600}.sa-p button.on{background:#0b1a3f;color:#fff;border-color:#0b1a3f}.sa-p button.on em{color:#cfd6e6}.sa-l{display:grid;grid-template-columns:repeat(3,1fr);gap:0 18px}.sa-plus{display:block;margin:10px auto 0;border:1.5px solid #0b1a3f;background:#fff;color:#0b1a3f;border-radius:99px;padding:8px 18px;font:800 14px Figtree;cursor:pointer}@media(max-width:980px){.sa-l{grid-template-columns:1fr 1fr}}@media(max-width:620px){.sa-l{grid-template-columns:1fr}}`;
