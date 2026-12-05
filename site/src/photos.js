// Une vraie photo par article (Karl, 05/12/2026 : « une photo par article »).
// On n'a pas le droit de reprendre les photos des journaux : on montre une vraie photo LIBRE de la commune concernée
// (image Wikidata de la commune + monuments de Vendôme, Wikimedia Commons, auteur et licence affichés).
import { cLire, cEcrire } from "./kv.js";
import { communes20 } from "./rattrapage.js";

const UA = { "user-agent": "KokoricoolBot/1.0 (https://kokoricool.fr ; media local)" };
const CLE = "photoscom3:vendome";
const sA = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const fp = (f) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=1200`;

async function credits(fichiers) {
  const out = {};
  for (let i = 0; i < fichiers.length; i += 45) {
    const lot = fichiers.slice(i, i + 45);
    try {
      const r = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=extmetadata|url&iiurlwidth=960&format=json&titles=${encodeURIComponent(lot.map((f) => "File:" + f).join("|"))}`, { headers: UA, signal: AbortSignal.timeout(20000) });
      const j = await r.json(); const norm = Object.fromEntries((j.query.normalized || []).map((n) => [n.to, n.from]));
      for (const p of Object.values(j.query.pages || {})) {
        const m = p.imageinfo && p.imageinfo[0].extmetadata; if (!m) continue;
        const lic = (m.LicenseShortName?.value || "").trim(); if (!/CC|domaine public|public domain|PD|GFDL/i.test(lic)) continue;
        const auteur = String(m.Artist?.value || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 70) || "Wikimedia Commons";
        const f = (norm[p.title] || p.title).replace(/^File:/, "");
        const u = p.imageinfo[0].thumburl; if (!u) continue;
        out[f] = { u, c: `Photo : ${auteur} · ${lic} · Wikimedia Commons` };
      }
    } catch (e) {}
  }
  return out;
}

// Une fois par semaine : la photo de chaque commune à 15 km + une dizaine de vues de Vendôme (monuments)
export async function robotPhotosCommunes(env, force = false) {
  if (!force && await cLire(env, CLE)) return 0;
  const cs = await communes20();
  const pool = {}; const fich = [];
  const q = `SELECT ?insee ?img WHERE { VALUES ?insee { ${cs.map((c) => `"${c.insee}"`).join(" ")} } ?c wdt:P374 ?insee; wdt:P18 ?img. }`;
  try {
    const r = await fetch("https://query.wikidata.org/sparql", { method: "POST", headers: { accept: "application/sparql-results+json", "content-type": "application/x-www-form-urlencoded", ...UA }, body: "query=" + encodeURIComponent(q), signal: AbortSignal.timeout(25000) });
    for (const b of (await r.json()).results.bindings) {
      const c = cs.find((x) => x.insee === b.insee.value); if (!c) continue;
      const f = decodeURIComponent(b.img.value.split("/").pop()); (pool[c.nom] ||= []).push(f); fich.push(f);
    }
  } catch (e) {}
  // Vendôme : les monuments de la ville (château, Trinité, porte Saint-Georges…) pour varier
  const qv = `SELECT DISTINCT ?img WHERE { ?c wdt:P374 "41269". ?item wdt:P131 ?c; wdt:P18 ?img. } LIMIT 40`;
  try {
    const r = await fetch("https://query.wikidata.org/sparql", { method: "POST", headers: { accept: "application/sparql-results+json", "content-type": "application/x-www-form-urlencoded", ...UA }, body: "query=" + encodeURIComponent(qv), signal: AbortSignal.timeout(25000) });
    for (const b of (await r.json()).results.bindings) { const f = decodeURIComponent(b.img.value.split("/").pop()); if (/\.(jpe?g|png)$/i.test(f) && !/plan|carte|map|blason|logo|portrait/i.test(f)) { (pool["Vendôme"] ||= []).push(f); fich.push(f); } }
  } catch (e) {}
  const cr = await credits([...new Set(fich)]);
  const out = {};
  for (const [nom, l] of Object.entries(pool)) { const ok = [...new Set(l)].filter((f) => cr[f]).map((f) => ({ src: cr[f].u, credit: cr[f].c })); if (ok.length) out[nom] = ok; }
  await cEcrire(env, CLE, out, Object.keys(out).length ? 24 * 7 : 2);
  return Object.keys(out).length;
}

export async function photosCommunes(env) { return (await cLire(env, CLE)) || {}; }

// La photo d'un article : la sienne s'il en a une, sinon celle de la commune citée (la plus précise d'abord), sinon Vendôme
// Les images passent par notre serveur et sont gardées dans R2 (Wikimedia limite les appels directs)
export const wm = (u0) => { const u = String(u0 || "").replace(/^https:\/\/thumb\.wikimedia\.org\/(wikipedia\/commons\/[^?#]+).*$/, "https://upload.wikimedia.org/$1"); return /^https:\/\/upload\.wikimedia\.org\//.test(u) ? "/vendome/wm?u=" + encodeURIComponent(u) : u0; };
export async function servirWm(env, url) {
  const u = url.searchParams.get("u") || ""; if (!/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//.test(u)) return new Response("non", { status: 400 });
  const k = "wm/" + [...new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(u)))].map((b) => b.toString(16).padStart(2, "0")).join("") + ".jpg";
  let o = await env.IMAGES.get(k);
  if (!o) {
    const r = await fetch(u, { headers: UA }); if (!r.ok) return new Response("indisponible", { status: 502, headers: { "cache-control": "no-store" } });
    const b = await r.arrayBuffer(); if (b.byteLength > 6e6) return Response.redirect(u, 302);
    await env.IMAGES.put(k, b, { httpMetadata: { contentType: r.headers.get("content-type") || "image/jpeg" } }); o = await env.IMAGES.get(k);
  }
  return new Response(o.body, { headers: { "content-type": o.httpMetadata?.contentType || "image/jpeg", "cache-control": "public, max-age=2592000" } });
}

export function photoPour(a, pool) {
  const r = photoPour0(a, pool); return r ? { ...r, src: wm(r.src) } : null;
}
function photoPour0(a, pool) {
  if (!a.photo) return null; // Karl, 05/12/2026 : photos seulement pour les lieux à visiter (découverte, patrimoine), jamais sur les actus
  if (a.photo) return { src: a.photo.replace("https://thumb.wikimedia.org/", "https://upload.wikimedia.org/").replace(/\?.*$/, ""), credit: a.photo_credit || "" };
  const t = `${a.titre || ""} ${a.chapo || ""} ${String(a.texte || "").slice(0, 600)}`;
  const noms = Object.keys(pool).filter((n) => n !== "Vendôme").sort((x, y) => y.length - x.length);
  let nom = noms.find((n) => new RegExp("(?<![\\p{L}-])" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s'’-]+/g, ".?") + "(?![\\p{L}-])", "u").test(t));
  if (!nom) nom = pool["Vendôme"] ? "Vendôme" : null;
  if (!nom) return null;
  const l = pool[nom]; const i = Math.abs([...String(a.slug || a.titre)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % l.length;
  return { ...l[i], commune: nom };
}
