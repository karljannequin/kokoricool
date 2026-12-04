// « Les trucs du coin » de la Gazette (Karl, 03/12/2026) : On va au ciné ? · On va marcher ? · On s'fait un barbec ?
// Données libres OpenStreetMap (ODbL, crédit affiché), relues une fois par semaine, gratuites.
import { cLire, cEcrire } from "./kv.js";
const LAT = 47.7929, LON = 1.0656, R = 15000;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const km = (la, lo) => { const r = Math.PI / 180, x = (lo - LON) * r * Math.cos(((la + LAT) / 2) * r), y = (la - LAT) * r; return Math.round(Math.sqrt(x * x + y * y) * 6371); };
const carte = (la, lo) => `https://www.openstreetmap.org/?mlat=${la}&mlon=${lo}#map=16/${la}/${lo}`;

export async function coinData(env) {
  const c = await cLire(env, "coin7:vendome");
  if (c) return c;
  const bb = "47.66,0.86,47.93,1.27";
  const q = `[out:json][timeout:25];(nwr["amenity"="cinema"](${bb});nwr["tourism"="picnic_site"](${bb});nwr["leisure"="picnic_site"](${bb});nwr["amenity"="bbq"](${bb});relation["route"~"^(hiking|foot|walking|bicycle|mtb)$"](${bb}););out center tags;`;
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
      else if (t.route) {
        o.nom = o.nom || t.ref || ""; o.mode = t.route === "bicycle" ? "velo" : t.route === "mtb" ? "vtt" : "pied";
        if (!o.nom || vus.has(o.mode + o.nom)) continue; vus.add(o.mode + o.nom);
        o.lien = `https://${o.mode === "velo" ? "cycling" : o.mode === "vtt" ? "mtb" : "hiking"}.waymarkedtrails.org/#route?id=${e.id}`; o.dist = String(t.distance || "").replace(/[^\d.,]/g, "").replace(".", ","); o.gr = /^GR/i.test(t.ref || o.nom);
        d.marche.push(o);
      } else { o.bbq = t.amenity === "bbq" || t.bbq === "yes" || t.fireplace === "yes"; d.barbec.push(o); }
    }
    d.cine.sort((a, b) => a.km - b.km);
    d.marche.sort((a, b) => a.gr - b.gr || a.km - b.km);
    d.barbec.sort((a, b) => b.bbq - a.bbq || !!b.nom - !!a.nom || a.km - b.km);
    await cEcrire(env, "coin7:vendome", d, 24 * 7);
  } catch (e) { await cEcrire(env, "coin7:vendome", d, 1);  }
  return d;
}

// Films à l'affiche au cinéma de Vendôme (Karl, 04/12/2026) : lus sur le site public du cinéma (robots.txt l'autorise),
// affiches affichées depuis leur serveur (pas de copie), lien vers la fiche du film pour les séances et la réservation.
const CINE_URL = "https://cinevendome.fr/FR/43/horaires.html";
export async function cineData(env) {
  const c = await cLire(env, "cine2:vendome");
  if (c) return c;
  const films = [];
  try {
    const r = await fetch(CINE_URL, { headers: { "user-agent": "Mozilla/5.0 (compatible; GazetteVendomoise/1.0; +https://kokoricool.fr/vendome)" }, signal: AbortSignal.timeout(15000) });
    const s = await r.text();
    const vus = new Set();
    for (const b of s.split('class="mini-aff"').slice(1)) {
      const h = b.match(/href="(https:\/\/cinevendome\.fr\/FR\/fiche-film-cinema\/[^"]+)"/);
      const p = b.match(/data-original="(https:\/\/images\.monnaie-services\.com\/[^"]+)"\s+alt="([^"]*)"/);
      if (!h || !p || vus.has(h[1])) continue;
      vus.add(h[1]);
      const g = b.match(/genre-film"><i>([^<]+)/);
      const t = p[2].replace(/&#0?39;/g, "'").replace(/&amp;/g, "&").trim();
      films.push({ titre: t, affiche: p[1], lien: h[1], genre: g ? g[1].trim().replace(/\|\s*0?(\d+)h(\d+)/, "· $1 h $2") : "", avp: /avant-mini/.test(b) });
    }
    await cEcrire(env, "cine2:vendome", films, films.length ? 6 : 1);
  } catch (e) { await cEcrire(env, "cine2:vendome", films, 1); }
  return films;
}

export function cineHtml(films) {
  if (!films || !films.length) return "";
  return `<div class="cin"><div class="cin-h"><span>🎬</span><div><h3>À l'affiche au cinéma de Vendôme</h3><p>${films.length} films cette semaine au Majestic Ciné Vendôme · touchez une affiche pour les séances</p></div><a class="cin-all" href="${CINE_URL}" target="_blank" rel="noopener">Toutes les séances ›</a></div>
<div class="cin-r">${films.map((f) => `<a class="cin-f" href="${esc(f.lien)}" target="_blank" rel="noopener"><div class="cin-i"><img src="${esc(f.affiche)}" alt="Affiche du film ${esc(f.titre)}" loading="lazy">${f.avp ? `<em>Avant-première</em>` : ""}</div><b>${esc(f.titre)}</b><small>${esc(f.genre)}</small></a>`).join("")}</div>
<p class="cin-src">Programme et affiches : Majestic Ciné Vendôme (cinevendome.fr)</p></div>`;
}

const ligne = (o, sous) => `<a href="${esc(o.lien)}" target="_blank" rel="noopener"><b>${esc(o.nom)}</b><span>${esc(sous)}</span></a>`;
const aKm = (o) => (o.km < 1 ? "à Vendôme" : `à ${o.km} km`);

export function coinHtml(d, films) {
  const cin = d.cine[0];
  const cartes = [];
  // Karl, 04/12/2026 : « On va au ciné ? » et « On s'fait un barbec ? » retirés (le programme du ciné est au-dessus)
  // À pied, à vélo, en VTT (Karl, 04/12/2026 : « proposer ces parcours ») : tracés balisés OpenStreetMap, carte et GPX sur Waymarked Trails
  const M = [["pied", "🚶 À pied"], ["velo", "🚲 À vélo"], ["vtt", "🚵 En VTT"]].map(([k, l]) => [k, l, d.marche.filter((o) => o.mode === k || (!o.mode && k === "pied"))]).filter((x) => x[2].length);
  const lg = (o) => ligne(o, `${o.dist ? o.dist + " km · " : ""}${aKm(o)} · carte et tracé GPX`);
  cartes.push(`<div class="cn cn-m"><span class="cn-e">🚶</span><h3>On va marcher ou pédaler ?</h3>${M.length
    ? `<p>${d.marche.length} parcours balisés autour de Vendôme, avec la carte et le tracé à télécharger :</p><div class="cn-t">${M.map(([k, l, L], i) => `<button type="button" data-m="${k}"${i ? "" : ' class="on"'}>${l} <em>${L.length}</em></button>`).join("")}</div>${M.map(([k, , L], i) => `<div class="cn-l" data-m="${k}"${i ? ' hidden' : ""}>${L.slice(0, 9).map(lg).join("")}${L.length > 9 ? `<details><summary>Voir les ${L.length - 9} autres</summary><div class="cn-l2">${L.slice(9).map(lg).join("")}</div></details>` : ""}</div>`).join("")}<script>document.querySelectorAll(".cn-t").forEach(function(t){t.onclick=function(e){var b=e.target.closest("button");if(!b)return;[].forEach.call(t.children,function(x){x.classList.toggle("on",x===b)});t.parentNode.querySelectorAll(".cn-l[data-m]").forEach(function(l){l.hidden=l.dataset.m!==b.dataset.m})}})</script>`
    : `<p>Les balades du coin arrivent.</p>`}</div>`);
  return `<section class="coin" id="coin"><h2 class="coin-t">Et si on sortait&nbsp;?</h2>${cineHtml(films)}<div class="coin-r">${cartes.join("")}</div><p class="coin-src">Parcours : © les contributeurs OpenStreetMap, cartes Waymarked Trails · © les contributeurs OpenStreetMap</p></section>`;
}

export const COIN_CSS = `.cin{background:#0b1a3f;border-radius:18px;padding:18px 18px 12px;margin:0 0 22px;color:#fff;box-shadow:5px 5px 0 #d7141a}
.cin-h{display:flex;align-items:center;gap:12px;margin-bottom:12px}.cin-h>span{font-size:34px}
.cin-h h3{font:900 clamp(20px,2.4vw,26px)/1.1 "Playfair Display",Georgia,serif;margin:0;color:#fff}
.cin-h p{font:600 13px/1.3 Figtree,sans-serif;color:#b9c3dc;margin:3px 0 0}
.cin-all{margin-left:auto;white-space:nowrap;background:#d7141a;color:#fff;font:800 13.5px Figtree,sans-serif;padding:9px 15px;border-radius:999px;text-decoration:none}
.cin-r{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 10px;scrollbar-width:thin}
.cin-f{flex:0 0 138px;scroll-snap-align:start;text-decoration:none;color:#fff;display:flex;flex-direction:column}
.cin-i{position:relative;aspect-ratio:2/3;border-radius:10px;overflow:hidden;background:#1d2c55;transition:transform .2s}
.cin-i img{width:100%;height:100%;object-fit:cover;display:block}
.cin-i em{position:absolute;left:6px;top:6px;background:#d7141a;font:800 10.5px Figtree,sans-serif;font-style:normal;padding:3px 7px;border-radius:999px}
.cin-f:hover .cin-i{transform:translateY(-4px) rotate(-1deg)}
.cin-f b{font:800 12.5px/1.2 Figtree,sans-serif;margin-top:7px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cin-f small{font:600 11.5px Figtree,sans-serif;color:#b9c3dc;margin-top:2px}
.cin-src{font:600 11px Figtree,sans-serif;color:#8d98b8;margin:2px 0 0}
@media(max-width:640px){.cin-all{display:none}.cin-f{flex-basis:112px}}
.coin{max-width:1180px;margin:26px auto 8px;padding:0 16px}
.coin-t{font:900 clamp(24px,3vw,34px)/1.1 "Playfair Display",Georgia,serif;color:#0b1a3f;margin:0 0 14px;text-align:center}
.coin-r{display:grid;grid-template-columns:1fr;gap:16px}.cn-m .cn-l,.cn-l2{display:grid;grid-template-columns:repeat(3,1fr);gap:0 22px}.cn-l[hidden]{display:none!important}.cn-m details{grid-column:1/-1}.cn-m summary{cursor:pointer;font:700 14px Figtree;color:#0b1a3f;margin:8px 0}.cn-t{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 10px}.cn-t button{border:1.5px solid #dde1ea;background:#fff;border-radius:99px;padding:7px 14px;font:700 14px Figtree;color:#0b1a3f;cursor:pointer}.cn-t button em{font-style:normal;color:#8a93a8}.cn-t button.on{background:#0b1a3f;color:#fff;border-color:#0b1a3f}@media(max-width:860px){.cn-m .cn-l,.cn-l2{grid-template-columns:1fr}}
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
@media(max-width:860px){.coin-r{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding:20px 4px 10px;margin:0 -16px;padding-left:16px;padding-right:16px}.cn{flex:0 0 100%;box-sizing:border-box;scroll-snap-align:center}.coin-t{margin-bottom:0}}`;
