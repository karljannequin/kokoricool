// « Vendôme pratique » de Kokoricool Vendôme (Karl, 04/12/2026) : parkings, toilettes publiques, déchetteries, marchés,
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
export const cartePrat = (e, t, n, L) => L.length ? `<details class="pq-c pq-f"><summary><h3><span>${e}</span>${t}<em>${L.length} ${n}</em></h3></summary><div class="pq-in">${L.slice(0, 60).map(ligne).join("")}</div></details>` : "";
const PQ_JS = `<script>(function(){function o(){var h=location.hash.slice(1);if(!h)return;var d=document.getElementById(h);if(d&&d.tagName==="DETAILS"){d.open=true;setTimeout(function(){d.scrollIntoView({block:"start"})},50)}}addEventListener("hashchange",o);document.addEventListener("click",function(e){var a=e.target.closest('a[href$="#garer"],a[href$="#sante"],a[href$="#plein"]');if(a)setTimeout(o,0)})})();</script>`;
export function pratHtml(d, carb, plus = "", avant = "") {
  const cartes = CATS.filter(([k]) => d[k]?.length).map(([k, e, t, n]) => {
    const L = d[k];
    return `<details class="pq-c pq-f"${k === "parking" ? ' id="garer"' : k === "marche" ? ' id="marches"' : ""}><summary><h3><span>${e}</span>${t}<em>${L.length} ${n}</em></h3></summary><div class="pq-in">${L.slice(0, 40).map(ligne).join("")}${k === "parking" ? `<a class="pq-add" href="/vendome/proposer?type=parking">➕ Signaler un parking utile</a>` : ""}</div></details>`;
  }).join("");
  return `
<div class="pq">${avant}${cartes}${carb ? `<details class="pq-c pq-f" id="plein"><summary><h3><span>⛽</span>Le plein le moins cher<em>prix du jour</em></h3></summary><div class="pq-in">${carb}</div></details>` : ""}${plus}</div>
${PQ_JS}<p class="coin-src">Lieux : © les contributeurs OpenStreetMap. Une info manque ou a changé ? <a href="/vendome/proposer?type=actu">Dites-le-nous</a>.</p>`;
}

export const PRAT_CSS = `.pq-f>summary{min-height:64px;box-sizing:border-box;display:flex;align-items:center}.pq-f>summary h3{font:800 16px/1.25 Figtree,sans-serif!important;width:100%}.pq-f>summary h3 span{font-size:22px!important}.pq-f>summary h3 em{display:none!important}.pq-f>summary h3::after{margin-left:auto!important}.asm .pq-c>details>summary,.asm .pq-c>details>summary *{font-family:Figtree,sans-serif!important;font-size:16px!important;font-weight:800!important;color:#0b1a3f}.asm .pq-c>details>summary i,.asm .pq-c>details>summary em{font-size:13px!important;font-weight:700!important;color:#7a8299}.pq{align-items:start}.pq-f{padding:0!important}.pq-f>summary{list-style:none;cursor:pointer;padding:14px 16px}.pq-f>summary::-webkit-details-marker{display:none}.pq-f>summary h3{margin:0!important}.pq-f>summary h3::after{content:"▾";color:var(--rouge);font-weight:800;margin-left:8px}.pq-f[open]>summary h3::after{transform:rotate(180deg)}.pq-f>summary::before,.pq-f[open]>summary::before{content:none!important}.pq-in{padding:0 16px 14px;max-height:420px;overflow-y:auto}@media(max-width:620px){.pq{display:grid!important;grid-template-columns:1fr!important;margin-right:0!important;padding:0!important;gap:8px!important}.pq-c{flex:none!important}}.pq-u{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:0 0 16px}.pq-u a{background:#fff3f3;border-radius:14px;padding:10px 6px;text-align:center;font:600 12.5px/1.25 Figtree;color:#0b1a3f}.pq-u b{display:block;font:900 22px Figtree;color:var(--rouge)}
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
  const texte = `À Vendôme, on a la chance de pouvoir se garer gratuitement à deux pas des commerces, du marché et des balades. C'est précieux, et ça mérite d'être dit : merci Vendôme !\n\n## Les parkings gratuits\n${libres.slice(0, 40).map((o) => `- ${o.nom || "Parking"}${o.rue ? " · " + o.rue : ""}${o.d.find((x) => /places$/.test(x)) ? " · " + o.d.find((x) => /places$/.test(x)) : ""}`).join("\n")}\n\n## En pratique\n- Cette liste vient de la carte collaborative OpenStreetMap : les règles sur place (zone bleue, durée limitée, jours de marché) priment toujours.\n- Toutes les infos pratiques (parkings, toilettes, marchés, déchetteries) sont dans la rubrique Vendôme pratique de Kokoricool Vendôme.\n\nGarez-vous malin, et profitez-en pour faire un tour chez nos commerçants !`;
  if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville='vendome' AND slug = ?").bind(slug).first()) { await env.DB.prepare("UPDATE articles SET titre = ?, chapo = ?, texte = ? WHERE ville='vendome' AND slug = ?").bind(titre, chapo, texte, slug).run(); return 0; }
  await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, emoji, statut, origine, publie_le) VALUES ('vendome',?, 'pratique', ?,?,?, 'OpenStreetMap (contributeurs)', NULL, '🅿️', 'publie', 'robot:parkings', datetime('now'))").bind(slug, titre, chapo, texte).run();
  return 1;
}

// 3 articles réguliers avec les visuels de Karl (09/12/2026 : « je veux les voir régulièrement ») : sans IA.
// Chacun remonte en tête des actus une fois par semaine (asso le lundi, parking le mercredi, Fédération le vendredi),
// et s'affiche dans le fil comme une grande carte image (origine 'robot:visuel').
const VISUELS = [
  { slug: "votre-asso-dans-la-gazette-vendomoise", jour: 1, emoji: "📣", rub: "actu", ph: "/visuel/photo/vis-asso.webp",
    titre: "Amis des associations : votre asso sur Kokoricool Vendôme, publiez en illimité et gratuitement !",
    chapo: "Loto, concert, repas, tournoi, appel à bénévoles, belle réussite… Inscrivez votre association et publiez toutes vos infos sur Kokoricool Vendôme : c'est illimité et totalement gratuit.",
    texte: `Les associations font vivre Vendôme et ses alentours : le sport, la culture, la solidarité, les fêtes de village… Derrière chaque événement, il y a des bénévoles qui donnent de leur temps. Kokoricool Vendôme leur ouvre ses pages, sans limite.\n\n## Publiez tout, quand vous voulez\n\n- Vos événements : loto, concert, repas, vide-greniers, tournoi, exposition, porte ouverte\n- Vos actus : nouvelle activité, belle réussite, résultats, projet\n- Vos appels : recherche de bénévoles, de nouveaux adhérents\n\nChaque sortie datée rejoint aussi l'agenda de Kokoricool Vendôme.\n\n## Comment faire ?\n\n- [Envoyer mon affiche ou mon actu](/vendome/proposer?type=actu) : une photo, la date, le lieu, quelques mots\n- [Ajouter ou mettre à jour la fiche de mon asso](/vendome/proposer?type=asso) : présentation, logo, site\n\nAprès une rapide vérification, c'est en ligne.\n\n## C'est gratuit, et illimité\n\nAucun frais, aucun abonnement, aucune limite : Kokoricool Vendôme est offert par Kokoricool, la boîte de kom atypique de Vendôme.\n\nÀ très vite sur Kokoricool Vendôme !` },
  { slug: "vendome-1500-places-de-parking-gratuites", jour: 3, emoji: "🅿️", rub: "pratique", ph: "/visuel/photo/vis-parking.webp",
    titre: "Le saviez-vous ? Vendôme possède 1 500 places de parking, et elles sont gratuites !",
    chapo: "Pour se garer à deux pas de ses commerces, Vendôme met à disposition 1 500 places de parking, complètement gratuites. Une volonté des élus pour profiter du centre-ville en toute simplicité.",
    texte: `Le saviez-vous ? Vendôme possède 1 500 places de parking pour vous permettre de vous garer à proximité de vos commerces. Et en plus, elles sont complètement gratuites !\n\n## Une volonté des élus\n\nC'est un choix de la ville : permettre à chacun de profiter de nos commerces en toute simplicité. Pas besoin de chercher de la monnaie ni de surveiller l'heure à l'horodateur : on se gare, et on profite du centre-ville, du marché et des balades.\n\n## Où se garer ?\n\nRetrouvez les parkings, avec leurs adresses, dans la rubrique [Vendôme pratique · Se garer](/vendome#garer) de Kokoricool Vendôme.\n\n## En pratique\n\n- Les règles affichées sur place (zone bleue, durée limitée, jours de marché) s'appliquent toujours.\n- Profitez-en pour faire un tour chez nos [commerçants](/vendome#commercants) !\n\nMerci Vendôme !` },
  { slug: "federation-du-commerce-vendomois-cle-vendomoise-cheques-cadeaux", jour: 5, emoji: "🛍️", rub: "commerces", ph: "/visuel/photo/vis-fede.webp",
    titre: "Amis commerçants, rejoignez la Fédération du Commerce Vendômois ! Amis Vendômois, profitez de la Clé vendômoise et des chèques cadeaux",
    chapo: "La Fédération du Commerce Vendômois fait vivre le commerce local. Commerçants, rejoignez-la et profitez de nombreux avantages. Vendômois, profitez de la Clé vendômoise et des chèques cadeaux qu'elle met à votre disposition.",
    texte: `La Fédération du Commerce Vendômois rassemble les commerçants de Vendôme et des alentours. Animations, braderies, actualités des commerçants : elle fait vivre le centre-ville toute l'année.\n\n## Amis commerçants, rejoignez la Fédération !\n\nEn rejoignant la Fédération du Commerce Vendômois, vous profitez de nombreux avantages. Toutes les informations sont sur son site : [achetezvendomois.fr](https://achetezvendomois.fr/)\n\n## Amis Vendômois, profitez de la Clé vendômoise\n\nLa Clé vendômoise est mise à votre disposition par la Fédération du Commerce Vendômois. Pour la découvrir et voir les commerces qui l'acceptent : [achetezvendomois.fr](https://achetezvendomois.fr/)\n\n## Les chèques cadeaux « Le Vendômois en cadeau »\n\nUne idée cadeau qui fait plaisir et qui fait vivre nos commerces : les chèques cadeaux de la Fédération, à dépenser chez les commerçants adhérents. Pour savoir où les acheter et où les utiliser : [achetezvendomois.fr](https://achetezvendomois.fr/)\n\n## Consommez local\n\nChaque achat chez nos commerçants fait vivre Vendôme. Retrouvez-les tous dans la rubrique [Commerçants et artisans](/vendome#commercants) de Kokoricool Vendôme.\n\n[Découvrir la Fédération du Commerce Vendômois](https://achetezvendomois.fr/)` },
];
export async function articlesVisuels(env) {
  const r = {}; const jour = new Date().getUTCDay();
  for (const v of VISUELS) {
    const ex = await env.DB.prepare("SELECT id, publie_le, origine FROM articles WHERE ville='vendome' AND slug = ?").bind(v.slug).first();
    if (!ex) { await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, emoji, statut, origine, publie_le, photo, photo_credit) VALUES ('vendome', ?, ?, ?, ?, ?, 'Kokoricool Vendôme', ?, 'publie', 'robot:visuel', datetime('now'), ?, 'Visuel : Kokoricool Vendôme')").bind(v.slug, v.rub, v.titre, v.chapo, v.texte, v.emoji, v.ph).run(); r[v.slug] = "créé"; continue; }
    await env.DB.prepare("UPDATE articles SET titre = ?, chapo = ?, texte = ?, photo = ?, rubrique = ?, emoji = ?, origine = 'robot:visuel', statut = 'publie', source_nom = 'Kokoricool Vendôme' WHERE id = ?").bind(v.titre, v.chapo, v.texte, v.ph, v.rub, v.emoji, ex.id).run();
    const vieux = Date.now() - Date.parse(String(ex.publie_le).replace(" ", "T") + "Z") > 5 * 864e5;
    if ((jour === v.jour && vieux) || ex.origine !== 'robot:visuel') { await env.DB.prepare("UPDATE articles SET publie_le = datetime('now') WHERE id = ?").bind(ex.id).run(); r[v.slug] = "remonté"; } else r[v.slug] = "à jour";
  }
  return r;
}
export const articleAssos = articlesVisuels;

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
  // Carte de la même taille que les autres, un menu déroulant par catégorie (Karl, 09/12/2026 : « trop de scroll »)
  const tous = d.pros.concat((d.etabs || []).map((e) => ({ ...e, et: 1 })));
  const fam = (x) => { const p = x.p || "";
    if (x.et) return "🏥 Établissements de santé";
    if (/généraliste/i.test(p)) return "👨‍⚕️ Médecins généralistes";
    if (/dentiste/i.test(p)) return "🦷 Dentistes";
    if (/infirmier/i.test(p)) return "💉 Infirmiers";
    if (/kinésithérapeute/i.test(p)) return "💪 Kinésithérapeutes";
    if (/sage-femme/i.test(p)) return "🤰 Sages-femmes";
    if (/podologue|orthophoniste|orthoptiste/i.test(p)) return "🦶 Podologues, orthophonistes, orthoptistes";
    if (/pharmacien/i.test(p)) return "💊 Pharmaciens";
    if (/matériel|ambulance|laboratoire/i.test(p)) return "🚑 Ambulances, labos, matériel médical";
    return "🩻 Médecins spécialistes"; };
  const g = {}; for (const x of tous) (g[fam(x)] ||= []).push(x);
  const cats = Object.entries(g).sort((a, b) => b[1].length - a[1].length);
  for (const [, L] of cats) L.sort((a, b) => (b.c === "Vendôme") - (a.c === "Vendôme") || a.c.localeCompare(b.c, "fr") || a.n.localeCompare(b.n, "fr"));
  const data = cats.map(([k, L]) => L.map(({ n, p, a, c, t, v, h, r }) => [n, a, c, t, h, r, v, /spécialistes|Établissements|Ambulances|Podologues/.test(k) ? p : ""]));
  return `<details class="pq-c pq-f sa" id="sante"><summary><h3><span>🩺</span>Médecins et santé<em>${tous.length} à 20 km</em></h3></summary><div class="pq-in">
${cats.map(([c, L], i) => `<details class="sa-d" data-i="${i}"><summary>${c} <em>${L.length}</em></summary><div class="sa-l"></div></details>`).join("")}
<p class="pq-cr">Sources officielles : Assurance Maladie et FINESS (Licence Ouverte), ${d.maj.split("-").reverse().join("/")}. Appelez avant de vous déplacer.</p>
<script type="application/json" id="sa-j">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script>(function(){var D=JSON.parse(document.getElementById("sa-j").textContent);function e(t){return String(t||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function li(x){return '<details class="pq-l pq-d"><summary><b>'+e(x[0])+'</b><small>'+(x[7]?e(x[7])+' · ':'')+e(x[2])+'</small><i>▾</i></summary><div class="pq-x">'+(x[1]?'<p>📍 '+e(x[1])+', '+e(x[2])+'</p>':'')+(x[3]?'<p><a href="tel:'+e(x[3].replace(/\\s/g,""))+'">📞 '+e(x[3])+'</a></p>':'')+(x[4]?'<p>🕒 '+e(x[4])+'</p>':'')+(x[5]?'<p>ℹ️ Consultations '+e(x[5])+'</p>':'')+(x[6]?'<p>ℹ️ '+e(x[6])+'</p>':'')+'</div></details>'}
document.querySelectorAll("#sante .sa-d").forEach(function(d){d.addEventListener("toggle",function(){var l=d.querySelector(".sa-l");if(d.open&&!l.innerHTML)l.innerHTML=D[d.dataset.i].map(li).join("")})})})();</script></div></details>`;
}
export const SANTE_CSS = `.sa-d{border-top:1px solid #eef0f4}.sa-d>summary{cursor:pointer;list-style:none;padding:9px 0;font:700 14.5px Figtree;color:#0b1a3f;display:flex;justify-content:space-between;gap:8px}.sa-d>summary::-webkit-details-marker{display:none}.sa-d>summary em{font:600 12px Figtree;color:#7a8299;font-style:normal;background:#f2f4f8;border-radius:99px;padding:2px 8px;margin-left:auto}.sa-d>summary::after{content:"▾";color:var(--rouge);font-weight:800}.sa-d[open]>summary::after{transform:rotate(180deg)}.pq-c .sa-d>summary::before,#sante .pq-d summary::before{content:none!important}.sa-l{max-height:340px;overflow-y:auto;padding-left:6px}`;
