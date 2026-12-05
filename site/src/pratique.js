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

export async function pratData(env) {
  const c = await cLire(env, "prat9:vendome");
  if (c) return c;
  const v = "47.765,1.02,47.82,1.11", l = "47.66,0.86,47.93,1.27";
  const q = `[out:json][timeout:25];(nwr["amenity"="parking"](${v});nwr["amenity"="toilets"](${v});nwr["amenity"="recycling"]["recycling_type"="centre"](${l});nwr["amenity"="marketplace"](${l});nwr["emergency"="defibrillator"](${v});nwr["amenity"="charging_station"](${v});nwr["amenity"="pharmacy"](${v});nwr["amenity"="bank"](${v});nwr["amenity"="library"](${l}););out center tags;`;
  const d = { parking: [], wc: [], dechet: [], marche: [], defib: [], borne: [], pharma: [], banque: [], biblio: [] };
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
    // Déchetteries et marchés sans nom : on dit dans quelle commune ils sont (Karl, 04/12/2026 : « il faut les citer »)
    for (const o of [...d.dechet, ...d.marche]) {
      if (/^(Déchetterie|Marché)$/.test(o.nom) && o.commune) o.nom = `${o.nom} de ${o.commune}`;
      o.nom = o.nom.replace(/(\s(?:de|d’|d')\s?)(.+)$/i, (m, a, b) => a + majC(b));
    }
    for (const k in d) d[k] = d[k].filter((o, i, L) => !L.slice(0, i).some((x) => x.nom === o.nom && Math.abs(x.m - o.m) < 200 && !/^(Toilettes publiques|Défibrillateur|Borne de recharge|Parking|Marché)$/.test(o.nom)));
    for (const k in d) d[k].sort((a, b) => k === "parking" ? (!!b.nom.length - !!a.nom.length) || a.m - b.m : a.m - b.m);
    await cEcrire(env, "prat9:vendome", d, 24 * 7);
  } catch (e) { await cEcrire(env, "prat9:vendome", d, 1); }
  return d;
}

const CATS = [
  ["parking", "🅿️", "Se garer", "parkings"], ["wc", "🚻", "Toilettes publiques", "toilettes"], ["pharma", "💊", "Pharmacies", "pharmacies"],
  ["marche", "🧺", "Les marchés", "marchés"], ["dechet", "♻️", "Déchetteries", "déchetteries"], ["defib", "❤️", "Défibrillateurs", "défibrillateurs"], ["borne", "🔌", "Recharger sa voiture", "bornes"], ["biblio", "📚", "Médiathèques", "médiathèques"],
];
const telFr = (t) => { const n = t.replace(/[^+\d]/g, "").replace(/^\+33/, "0"); return n.length === 10 ? n.replace(/(\d\d)(?=\d)/g, "$1 ") : t; };
const ligne = (o) => `<a class="pq-l" href="${esc(o.lien)}" target="_blank" rel="noopener"><b>${esc(o.nom)}</b><small>${esc([o.rue, ...o.d].filter(Boolean).join(" · "))}</small><i>›</i></a>${o.tel ? `<a class="pq-t" href="tel:${esc(o.tel.replace(/[^+\d]/g, ""))}">📞 ${esc(telFr(o.tel))}</a>` : ""}`;

export function pratHtml(d, carb) {
  const cartes = CATS.filter(([k]) => d[k]?.length).map(([k, e, t, n]) => {
    const L = d[k];
    return `<div class="pq-c"><h3><span>${e}</span>${t}<em>${L.length} ${n}</em></h3>${L.slice(0, 4).map(ligne).join("")}${L.length > 4 ? `<details><summary>Voir les ${L.length - 4} autres</summary>${L.slice(4, 40).map(ligne).join("")}</details>` : ""}</div>`;
  }).join("");
  return `<div class="pq-u"><a href="tel:15"><b>15</b>Samu</a><a href="tel:112"><b>112</b>Urgences</a><a href="tel:18"><b>18</b>Pompiers</a><a href="tel:17"><b>17</b>Police</a><a href="tel:3237"><b>32 37</b>Pharmacie de garde</a><a href="tel:116117"><b>116 117</b>Médecin de garde</a></div>
<div class="pq">${cartes}${carb ? `<div class="pq-c"><h3><span>⛽</span>Le plein le moins cher<em>prix du jour</em></h3>${carb}</div>` : ""}</div>
<p class="coin-src">Lieux : © les contributeurs OpenStreetMap. Une info manque ou a changé ? <a href="/vendome/proposer?type=actu">Dites-le-nous</a>.</p>`;
}

export const PRAT_CSS = `.pq-u{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:0 0 16px}.pq-u a{background:#fff3f3;border-radius:14px;padding:10px 6px;text-align:center;font:600 12.5px/1.25 Figtree;color:#0b1a3f}.pq-u b{display:block;font:900 22px Figtree;color:var(--rouge)}
.pq{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.pq-c{border:1.5px solid #dde1ea;border-radius:16px;padding:14px 16px;background:#fff}
.pq-c h3{display:flex;align-items:center;gap:8px;margin:0 0 8px;font:800 18px Figtree;color:#0b1a3f}.pq-c h3 span{font-size:22px}.pq-c h3 em{margin-left:auto;font:600 12px Figtree;color:#7a8299;font-style:normal;background:#f2f4f8;border-radius:99px;padding:3px 9px;white-space:nowrap}
.pq-l{display:grid;grid-template-columns:1fr auto;gap:0 8px;padding:8px 0;border-top:1px solid #eef0f4;color:#0b1a3f}.pq-l b{font:700 15px/1.25 Figtree}.pq-l small{grid-column:1;font:500 12.5px/1.35 Figtree;color:#5f6b88}.pq-l i{grid-row:1/3;grid-column:2;align-self:center;color:var(--rouge);font-style:normal;font-weight:800}.pq-l:hover b{color:var(--rouge)}
.pq-t{display:inline-block;margin:-2px 0 6px;font:700 13px Figtree;color:var(--rouge)}.pq-c details summary{cursor:pointer;margin-top:6px;font:700 13.5px Figtree;color:#0b1a3f;list-style:none}.pq-c details summary::before{content:"＋ "}.pq-c details[open] summary::before{content:"− "}
@media(max-width:980px){.pq{grid-template-columns:repeat(2,1fr)}.pq-u{grid-template-columns:repeat(3,1fr)}}@media(max-width:620px){.pq{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin-right:-14px;padding:0 14px 8px 0;gap:12px}.pq::-webkit-scrollbar{display:none}.pq-c{flex:0 0 86%;scroll-snap-align:start;box-sizing:border-box}}`;
