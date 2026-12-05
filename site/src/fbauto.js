// Publication automatique sur la Page Facebook de la Gazette (Karl, 05/12/2026 : « fais-le »).
// Make appelle /vendome/fb-a-publier chaque heure (7 h - 19 h) ; on lui donne les posts de l'heure (texte + image PNG).
// Les images sont dessinées par la même page que /admin/facebook, photographiées par le navigateur de Cloudflare
// (Browser Rendering, offre gratuite) puis gardées dans R2 (fb/<date>-<cle>.png).
import puppeteer from "@cloudflare/puppeteer";
import { postsFacebook } from "./une.js";
import { cLire, cEcrire } from "./kv.js";

const parisNow = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
const isoP = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Quel post à quelle heure (heure de Paris), selon le jour (0 = dimanche)
export function planHeure(h, dj) {
  const p = { 7: ["reveil"], 9: ["marchejour"], 12: [{ 1: "pratique", 2: "ouvre", 3: "parking", 5: "dechet", 6: "marche" }[dj]], 17: [{ 3: "cine", 5: "weekend" }[dj]], 19: [{ 4: "histoire", 0: "plein" }[dj]] }[h];
  return (p || []).filter(Boolean);
}

export async function imageFb(env, cle, jour, refaire = false) {
  const k = `fb/${jour}-${cle}.png`;
  if (!refaire) { const o = await env.IMAGES.get(k); if (o) return o.body; }
  if (!env.BROWSER) throw new Error("navigateur indisponible");
  const b = await puppeteer.launch(env.BROWSER);
  try {
    const pg = await b.newPage();
    await pg.setViewport({ width: 1200, height: 1500 });
    await pg.goto(`https://kokoricool.fr/vendome/fb-visuel/${cle}?t=${Date.now()}`, { waitUntil: "networkidle0", timeout: 30000 });
    await pg.waitForFunction(() => document.title === "PRET", { timeout: 20000 });
    const data = await pg.evaluate(() => { const c = document.querySelector("canvas"); return c ? c.toDataURL("image/png") : ""; });
    if (!data) throw new Error("pas de visuel pour " + cle);
    const bin = Uint8Array.from(atob(data.split(",")[1]), (c) => c.charCodeAt(0));
    await env.IMAGES.put(k, bin, { httpMetadata: { contentType: "image/png" } });
    return bin;
  } finally { await b.close(); }
}

export async function aPublier(env, url) {
  const test = url.searchParams.get("test") === "1", n = parisNow(), jour = isoP(n);
  const h = url.searchParams.has("h") ? +url.searchParams.get("h") : n.getHours();
  const cles = url.searchParams.get("cle") ? [url.searchParams.get("cle")] : planHeure(h, n.getDay());
  if (!cles.length) return { posts: [] };
  const { posts } = await postsFacebook(env);
  const out = [];
  for (const cle of cles) {
    const p = posts.find((x) => x.cle === cle); if (!p) continue;
    const marque = `fbpub:${jour}:${cle}`;
    if (!test && await cLire(env, marque)) continue;
    try { await imageFb(env, cle, jour, test); } catch (e) { if (test) return { err: String(e).slice(0, 300) }; continue; }
    if (!test) await cEcrire(env, marque, { h }, 48);
    out.push({ cle, message: p.texte, image: `https://kokoricool.fr/vendome/fb-image/${jour}-${cle}.png` });
  }
  return { posts: out };
}

// Publication directe par notre propre appli Meta (Karl, 05/12/2026 : sans toucher à la connexion Make de Speedy).
// Secret Cloudflare FB_PAGE_TOKEN = jeton de la Page (ne expire pas s'il vient d'un jeton longue durée) ; FB_PAGE_ID facultatif.
export async function publierDirect(env, url = new URL("https://kokoricool.fr/vendome/fb-a-publier")) {
  if (!env.FB_PAGE_TOKEN) return { off: true };
  const page = env.FB_PAGE_ID || "1446148831921495";
  const { posts, err } = await aPublier(env, url);
  if (err) return { err };
  const out = [];
  for (const p of posts) {
    const f = new URLSearchParams({ url: p.image, caption: p.message, access_token: env.FB_PAGE_TOKEN });
    const r = await fetch(`https://graph.facebook.com/v21.0/${page}/photos`, { method: "POST", body: f });
    const j = await r.json().catch(() => ({}));
    out.push({ cle: p.cle, ok: r.ok, id: j.post_id || j.id, err: j.error?.message });
    if (!r.ok) { const n = parisNow(); await env.DB.prepare("DELETE FROM cache WHERE cle = ?").bind(`fbpub:${isoP(n)}:${p.cle}`).run().catch(() => {}); }
  }
  return { posts: out };
}
