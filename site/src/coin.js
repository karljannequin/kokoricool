// « Les trucs du coin » de la Gazette (Karl, 03/12/2026) : On va au ciné ? · On va marcher ? · On s'fait un barbec ?
// Données libres OpenStreetMap (ODbL, crédit affiché), relues une fois par semaine, gratuites.
import { cLire, cEcrire } from "./kv.js";
const LAT = 47.7929, LON = 1.0656, R = 15000;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const km = (la, lo) => { const r = Math.PI / 180, x = (lo - LON) * r * Math.cos(((la + LAT) / 2) * r), y = (la - LAT) * r; return Math.round(Math.sqrt(x * x + y * y) * 6371); };
const carte = (la, lo) => `https://www.openstreetmap.org/?mlat=${la}&mlon=${lo}#map=16/${la}/${lo}`;

export async function coinData(env) {
  const c = await cLire(env, "coin6:vendome");
  if (c) return c;
  const bb = "47.66,0.86,47.93,1.27";
  const q = `[out:json][timeout:25];(nwr["amenity"="cinema"](${bb});nwr["tourism"="picnic_site"](${bb});nwr["leisure"="picnic_site"](${bb});nwr["amenity"="bbq"](${bb});relation["route"="hiking"](${bb}););out center tags;`;
  let d = { cine: [], marche: [], barbec: [] };
  const err = [];
  try {
    let j = null;
    for (const u of ["https://overpass.openstreetmap.fr/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"]) {
      try {
        const r = await fetch(u, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "Kokoricool-Gazette/1.0 (kokoricool.fr)", accept: "application/json" }, signal: AbortSignal.timeout(14000) });
        if (!r.ok) { err.push(u + " " + r.status); continue; }
        const tx = await r.text(); try { j = JSON.parse(tx); break; } catch (e) { err.push(u + " " + tx.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").slice(0, 300)); }
      } catch (e) { err.push(u + " " + String(e).slice(0, 60)); }
    }
    if (!j) throw new Error(err.join(" | "));
    const vus = new Set();
    for (const e of j.elements || []) {
      const t = e.tags || {}, la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
      if (la == null) continue;
      const o = { nom: t.name || "", km: km(la, lo), lien: carte(la, lo) };
      if (t.amenity === "cinema") { o.site = t.website || t["contact:website"] || ""; if (o.nom) d.cine.push(o); }
      else if (t.route === "hiking") {
        if (!o.nom || vus.has(o.nom)) continue; vus.add(o.nom);
        o.lien = `https://www.openstreetmap.org/relation/${e.id}`; o.dist = t.distance || ""; o.gr = /^GR/i.test(t.ref || o.nom);
        d.marche.push(o);
      } else { o.bbq = t.amenity === "bbq" || t.bbq === "yes" || t.fireplace === "yes"; d.barbec.push(o); }
    }
    d.cine.sort((a, b) => a.km - b.km);
    d.marche.sort((a, b) => a.gr - b.gr || a.km - b.km);
    d.barbec.sort((a, b) => b.bbq - a.bbq || !!b.nom - !!a.nom || a.km - b.km);
    await cEcrire(env, "coin6:vendome", d, 24 * 7);
  } catch (e) { await cEcrire(env, "coin6:vendome", d, 1);  }
  return d;
}

const ligne = (o, sous) => `<a href="${esc(o.lien)}" target="_blank" rel="noopener"><b>${esc(o.nom)}</b><span>${esc(sous)}</span></a>`;
const aKm = (o) => (o.km < 1 ? "à Vendôme" : `à ${o.km} km`);

export function coinHtml(d) {
  const cin = d.cine[0];
  const cartes = [];
  cartes.push(`<div class="cn cn-c"><span class="cn-e">🎬</span><h3>On va au ciné ?</h3>${cin
    ? `<p>Le cinéma le plus proche :</p><div class="cn-l">${ligne({ ...cin, lien: cin.site || cin.lien }, aKm(cin))}</div><a class="cn-go" href="${esc(cin.site || cin.lien)}" target="_blank" rel="noopener">Voir les films à l'affiche ›</a>`
    : `<p>Le programme du cinéma arrive dans la gazette.</p>`}</div>`);
  const m = d.marche.slice(0, 4);
  cartes.push(`<div class="cn cn-m"><span class="cn-e">🚶</span><h3>On va marcher ?</h3>${m.length
    ? `<p>${d.marche.length} balades et randos balisées autour de Vendôme :</p><div class="cn-l">${m.map((o) => ligne(o, o.dist ? `${o.dist} km · voir le tracé` : "voir le tracé")).join("")}</div>`
    : `<p>Les balades du coin arrivent.</p>`}</div>`);
  const b = d.barbec.slice(0, 4);
  const nb = d.barbec.filter((o) => o.bbq).length;
  cartes.push(`<div class="cn cn-b"><span class="cn-e">🍖</span><h3>On s'fait un barbec ?</h3>${b.length
    ? `<p>${d.barbec.length} aires de pique-nique${nb ? `, dont ${nb} avec barbecue` : ""}, à 15 km à la ronde :</p><div class="cn-l">${b.map((o) => ligne({ ...o, nom: o.nom || (o.bbq ? "Aire avec barbecue" : "Aire de pique-nique") }, `${aKm(o)}${o.bbq ? " · barbecue" : ""} · voir le plan`)).join("")}</div>`
    : `<p>Les aires de pique-nique du coin arrivent.</p>`}</div>`);
  return `<section class="coin" id="coin"><h2 class="coin-t">Et si on sortait&nbsp;?</h2><div class="coin-r">${cartes.join("")}</div><p class="coin-src">Lieux et balades : © les contributeurs OpenStreetMap</p></section>`;
}

export const COIN_CSS = `.coin{max-width:1180px;margin:26px auto 8px;padding:0 16px}
.coin-t{font:900 clamp(24px,3vw,34px)/1.1 "Playfair Display",Georgia,serif;color:#0b1a3f;margin:0 0 14px;text-align:center}
.coin-r{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.cn{position:relative;background:#fff;border:2px solid #0b1a3f;border-radius:16px;padding:18px 18px 16px;box-shadow:5px 5px 0 #0b1a3f;display:flex;flex-direction:column;transition:transform .2s,box-shadow .2s}
.cn:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 #d7141a}
.cn-e{position:absolute;top:-18px;right:16px;font-size:34px;transform:rotate(8deg);filter:drop-shadow(2px 2px 0 rgba(11,26,63,.15))}
.cn h3{font:900 23px/1.1 "Playfair Display",Georgia,serif;color:#0b1a3f;margin:0 0 6px}
.cn-c h3{color:#d7141a}.cn-b h3{color:#d7141a}
.cn p{font:600 14px/1.35 Figtree,sans-serif;color:#5a6378;margin:0 0 10px}
.cn-l{display:flex;flex-direction:column;gap:2px;flex:1}
.cn-l a{display:flex;flex-direction:column;text-decoration:none;padding:8px 0;border-top:1px dashed #d4d8e2}
.cn-l a b{font:800 15px/1.2 Figtree,sans-serif;color:#0b1a3f}.cn-l a span{font:600 12.5px Figtree,sans-serif;color:#d7141a}
.cn-l a:hover b{text-decoration:underline;text-decoration-color:#d7141a}
.cn-go{margin-top:10px;align-self:flex-start;background:#0b1a3f;color:#fff;font:800 14px Figtree,sans-serif;padding:9px 16px;border-radius:999px;text-decoration:none}
.coin-src{font:600 11px Figtree,sans-serif;color:#8a92a6;text-align:right;margin:10px 0 0}
@media(max-width:860px){.coin-r{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding:20px 4px 10px;margin:0 -16px;padding-left:16px;padding-right:16px}.cn{flex:0 0 82%;scroll-snap-align:center}.coin-t{margin-bottom:0}}`;
