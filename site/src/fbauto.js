// Publication automatique sur la Page Facebook de Kokoricool Vendôme (Karl, 05/12/2026 : « fais-le »).
// Make appelle /vendome/fb-a-publier chaque heure (7 h - 19 h) ; on lui donne les posts de l'heure (texte + image PNG).
// Les images sont dessinées par la même page que /admin/facebook, photographiées par le navigateur de Cloudflare
// (Browser Rendering, offre gratuite) puis gardées dans R2 (fb/<date>-<cle>.png).
import puppeteer from "@cloudflare/puppeteer";
import { postsFacebook } from "./une.js";
import { cLire, cEcrire } from "./kv.js";
import { genre } from "./fbsite.js";

const parisNow = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
const isoP = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Quel post à quelle heure (heure de Paris), selon le jour (0 = dimanche)
// Plan de la journée (Karl, 05/12/2026) : le réveil le matin, une actu par heure toute la journée, 2 histoires,
// les sorties du jour, un rappel pratique, et tous les 3 jours (en alternance) les assos ou « consommez local ».
// "actu" et "histoire" = la plus récente pas encore publiée (choisie dans aPublier).
export function planHeure(h, dj, jn = 0) {
  const pr = { 1: "pratique", 5: "pratique" }[dj] || ""; // infos utiles 2 fois par semaine seulement (Karl, 07/12/2026)
  const tous3 = ["assos", "commerces", "parking"][jn % 3];
  const soir = jn % 4 === 3 ? (jn % 8 === 3 ? "atable" : "soiree") : jn % 2 ? "conseil" : "soleil|conseil"; // le soir à Vendôme, un jour sur 4 (Karl, 05/12/2026) // soleil seulement quand il y a une bonne nouvelle, sinon le conseil
  // 5 à 7 posts par jour, les plus forts (Karl, 10/12/2026 : « ok », on publiait trop) ; le site, lui, garde tout
  void pr; void tous3; void soir;
  const p = { 7: ["reveil"], 8: ["plein"], 9: ["marchejour", dj === 0 ? "dimanche" : ""], 10: ["sorties"], 11: ["cdj"], 13: ["actu"],
    17: [{ 1: "fede", 3: "cine", 4: "assovis", 5: "weekend" }[dj]] }[h];
  return (p || []).filter(Boolean);
}

export async function imageFb(env, cle, jour, refaire = false, g = "gazette") {
  const k = `fb/${jour}-${cle}.png`;
  if (!refaire) { const o = await env.IMAGES.get(k); if (o) return o.body; }
  if (!env.BROWSER) throw new Error("navigateur indisponible");
  const b = await puppeteer.launch(env.BROWSER);
  try {
    const pg = await b.newPage();
    if (g === "matin") { // visuels du matin (Karl, 10/12/2026) : plein, sorties, marché, commerçant du jour
      await pg.setViewport({ width: 1080, height: 1350, deviceScaleFactor: 1 });
      await pg.goto(`https://kokoricool.fr/vendome/fb-matin/${cle}?t=${Date.now()}`, { waitUntil: "networkidle0", timeout: 30000 });
      await pg.waitForFunction(() => document.title === "PRET", { timeout: 20000 });
      const el = await pg.$("#shot"); if (!el) throw new Error("pas de visuel pour " + cle);
      const bin = await el.screenshot({ type: "png" });
      await env.IMAGES.put(k, bin, { httpMetadata: { contentType: "image/png" } });
      return bin;
    }
    if (g !== "gazette") { // visuel pris sur le site (bannière, carte du fil ou photo de l'article)
      await pg.setViewport({ width: 900, height: 900, deviceScaleFactor: 1.2 });
      await pg.goto(`https://kokoricool.fr/vendome/fb-site/${cle}?t=${Date.now()}`, { waitUntil: "networkidle0", timeout: 30000 });
      await pg.waitForFunction(() => document.title === "PRET", { timeout: 20000 });
      const el = await pg.$("#shot"); if (!el) throw new Error("pas de visuel pour " + cle);
      const bin = await el.screenshot({ type: "png" });
      await env.IMAGES.put(k, bin, { httpMetadata: { contentType: "image/png" } });
      return bin;
    }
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
  const jn = Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5);
  // Rattrapage (Karl, 05/12/2026 : « fais comme s'il était 8 h ») : ?rattrapage=1 arme la file ; au passage suivant de Make,
  // on publie d'un coup tout le plan de 7 h à l'heure actuelle (le réveil est republié même s'il est déjà marqué)
  const kR = `fb:ratt:${jour}`;
  if (url.searchParams.get("rattrapage") === "1") { await cEcrire(env, kR, { h }, 12); return { posts: [], arme: true }; }
  let ratt = false;
  let cles = url.searchParams.get("cle") ? [url.searchParams.get("cle")] : planHeure(h, n.getDay(), jn);
  if (!test && !url.searchParams.get("cle") && await cLire(env, kR)) {
    ratt = true; await env.DB.prepare("DELETE FROM cache WHERE cle = ?").bind(kR).run().catch(() => {});
    await env.DB.prepare("DELETE FROM cache WHERE cle = ?").bind(`fbpub:${jour}:reveil`).run().catch(() => {});
    cles = []; for (let hh = 7; hh <= Math.max(7, h); hh++) cles.push(...planHeure(hh, n.getDay(), jn));
  }
  const { posts } = await postsFacebook(env);
  if (!cles.length && !posts.some((x) => x.fiche)) return { posts: [] };
  // Une actu / une histoire = la plus récente pas encore publiée sur Facebook (chaque article une seule fois)
  const deja = async (c) => !!(await cLire(env, "fbart:" + c));
  const pris = new Set();
  const prochain = async (pre) => { for (const p of posts.filter((x) => x.cle.startsWith(pre))) if (!pris.has(p.cle) && !(await deja(p.cle))) { pris.add(p.cle); return p.cle; } return ""; };
  const res = [];
  for (const c of cles) res.push(c === "actu" ? await prochain("a-") : c === "histoire" ? await prochain("h-") : c.includes("|") ? (c.split("|").find((k) => posts.some((x) => x.cle === k)) || "") : c);
  // Fiche commerçant publiée : son article part sur Facebook dès le passage suivant, à toute heure de 7 h à 21 h (Karl, 07/12/2026)
  if (!url.searchParams.get("cle") && h >= 7 && h <= 21) for (const p of posts.filter((x) => x.fiche)) if (!pris.has(p.cle) && !(await deja(p.cle))) { pris.add(p.cle); res.push(p.cle); }
  // Articles lancés à la main (Karl, 07/12/2026 : « lance l'article ») : /vendome/fb-forcer?slugs=a,b → partent au passage suivant
  if (!url.searchParams.get("cle") && !test) { const fo = (await cLire(env, "fb:forcer")) || []; for (const c of fo) if (posts.some((x) => x.cle === c) && !(await deja(c))) { pris.add(c); res.push(c); } if (fo.length) await env.DB.prepare("DELETE FROM cache WHERE cle = 'fb:forcer'").run().catch(() => {}); }
  cles = [...new Set(res.filter(Boolean))];
  const out = [];
  for (const cle of cles) {
    const p = posts.find((x) => x.cle === cle); if (!p) continue;
    const marque = `fbpub:${jour}:${cle}`;
    if (!test && await cLire(env, marque)) continue;
    const g = genre(p);
    if (g !== "aucun") try { await imageFb(env, cle, jour, test, g); } catch (e) { if (test) return { err: String(e).slice(0, 300) }; continue; }
    if (!test) { await cEcrire(env, marque, { h }, 48); if (/^[ah]-/.test(cle)) await cEcrire(env, "fbart:" + cle, { jour }, 24 * 60); }
    const mi = p.texte.lastIndexOf("\n\n👉 "), msg = mi > 0 ? p.texte.slice(0, mi) : p.texte; // le lien part en 1er commentaire (Karl, 10/12/2026 : « pour pas déranger Facebook »)
    out.push({ cle, message: msg, commentaire: "👉 Tout est sur Kokoricool Vendôme : " + (p.lien || "https://vendome.kokoricool.fr"), image: g === "aucun" ? "" : `https://kokoricool.fr/vendome/fb-image/${jour}-${cle}.png` });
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
    const f = p.image ? new URLSearchParams({ url: p.image, caption: p.message, access_token: env.FB_PAGE_TOKEN }) : new URLSearchParams({ message: p.message, access_token: env.FB_PAGE_TOKEN });
    const r = await fetch(`https://graph.facebook.com/v21.0/${page}/${p.image ? "photos" : "feed"}`, { method: "POST", body: f });
    const j = await r.json().catch(() => ({}));
    if (r.ok && p.commentaire) try { await fetch(`https://graph.facebook.com/v21.0/${j.post_id || j.id}/comments`, { method: "POST", body: new URLSearchParams({ message: p.commentaire, access_token: env.FB_PAGE_TOKEN }) }); } catch (e) {}
    out.push({ cle: p.cle, ok: r.ok, id: j.post_id || j.id, err: j.error?.message });
    if (!r.ok) { const n = parisNow(); await env.DB.prepare("DELETE FROM cache WHERE cle = ?").bind(`fbpub:${isoP(n)}:${p.cle}`).run().catch(() => {}); }
  }
  return { posts: out };
}
