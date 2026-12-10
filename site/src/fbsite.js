// Visuels Facebook pris sur le site (Karl, 07/12/2026 : « on doit se caler au site, on n'invente pas de visuel »).
// Seuls le réveil, les infos utiles, l'histoire et le week-end gardent le visuel « journal » de Kokoricool Vendôme.
// Les autres posts : la bannière de la rubrique telle qu'elle est sur le site (+ la liste du post),
// la carte du fil telle qu'elle est sur le site (le saviez-vous, conseil, soleil), ou la vraie photo de l'article.
// Une actu sans photo part sans image (juste le texte et le lien).
import { postsFacebook, BAN_CSS, banniere } from "./une.js";

const GAZETTE = new Set(["reveil", "pratique", "dechet", "weekend", "histoire", "recap", "marche"]);
const BAN = { sorties: "agenda", dimanche: "agenda", cine: "agenda", marchejour: "pratique", plein: "pratique", assos: "assos", commerces: "commerces2", ouvre: "commerces2", atable: "commerces2", soiree: "commerces2" };
const BAN_T = { agenda: ["L'agenda", "Les sorties et rendez-vous à ne pas manquer !"], pratique: ["Vendôme pratique", "Les infos utiles au quotidien"], assos: ["Les associations", "Elles dynamisent la ville. Bravo !"], commerces2: ["Les commerçants", "Chez qui il fait bon se rendre !"] };
const CARTE = new Set(["savoir", "conseil", "soleil"]);

// "gazette" | "site" | "photo" | "aucun"
export function genre(p) {
  const c = p.cle;
  if (p.mat) return "matin"; // visuels du matin (fbmatin.js, Karl 10/12/2026)
  if (GAZETTE.has(c) || c.startsWith("h-") || p.fiche) return "gazette";
  if (c.startsWith("a-")) return p.photo ? "photo" : "aucun";
  return "site";
}

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const sE = (t) => String(t || "").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();

export async function pageFbSite(env, cle) {
  const { posts } = await postsFacebook(env);
  const p = cle.endsWith("-") ? posts.find((x) => x.cle.startsWith(cle)) : posts.find((x) => x.cle === cle);
  if (!p) return new Response("pas de post", { status: 404 });
  let corps = "";
  if (p.cle.startsWith("a-") && p.photo) {
    corps = `<div id="shot" class="ph"><img src="${esc(p.photo)}" alt="">${p.credit ? `<small>${esc(p.credit)}</small>` : ""}</div>`;
  } else if (CARTE.has(p.cle)) {
    const bg = { savoir: "#fff1d6", conseil: "#e6f6ea", soleil: "#e3f1ff" }[p.cle];
    corps = `<div id="shot" class="cw"><div class="tc tc-b" style="background:${bg}"><span class="tc-e2">${p.emoji}</span><span class="tc-k">${esc(p.kicker)}</span><b>${esc(p.titre)}</b>${p.lignes.length ? `<p>${esc(p.lignes.join(" · "))}</p>` : ""}<em class="sig">Kokoricool Vendôme · vendome.kokoricool.fr</em></div></div>`;
  } else {
    const k = BAN[p.cle];
    const haut = p.cle === "parking" ? `<img class="pk" src="https://kokoricool.fr/visuel/photo/pk-banniere3.webp?v=1" alt="">` : k ? banniere(k, ...BAN_T[k], "").replace('src="/', 'src="https://kokoricool.fr/') : "";
    corps = `<div id="shot" class="sc">${haut}<h3>${esc(sE(p.titre))}</h3><ul>${p.lignes.filter(Boolean).map((t) => `<li>${esc(sE(t))}</li>`).join("")}</ul><em class="sig">Kokoricool Vendôme · vendome.kokoricool.fr</em></div>`;
  }
  return new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Figtree:wght@500;700;800;900&family=Playfair+Display:wght@800&family=Roboto+Condensed:wght@800&display=swap" rel="stylesheet">
<style>body{margin:0;background:#fff;font-family:Figtree,sans-serif;color:#0b1a3f}${BAN_CSS}
#shot{width:900px;box-sizing:border-box}
.ph{position:relative}.ph img{display:block;width:100%;height:auto}.ph small{position:absolute;right:10px;bottom:8px;font:500 13px Figtree;color:#fff;text-shadow:0 1px 3px #000}
.sc{padding:28px 30px 26px;background:#fff}.sc .ban{margin:0 0 22px}.sc .pk{display:block;width:100%;height:auto;border-radius:14px;margin:0 0 22px}
.sc h3{margin:0 0 10px;font:800 34px/1.15 'Roboto Condensed',sans-serif}.sc ul{list-style:none;margin:0;padding:0}
.sc li{font:800 22px/1.3 'Roboto Condensed',sans-serif;padding:12px 6px 12px 26px;border-bottom:1px solid #e6e8ee;position:relative}.sc li:before{content:"";position:absolute;left:6px;top:22px;width:9px;height:9px;border-radius:50%;background:#d7141a}
.sig{display:block;margin-top:18px;font:800 17px Figtree;color:#d7141a;font-style:normal;text-align:right}
.cw{padding:40px;background:#fff}.cw .tc{border-radius:28px;padding:56px 50px;display:flex;flex-direction:column;justify-content:center;gap:16px;min-height:740px;color:#0b1a3f}
.tc-e2{font-size:96px;line-height:1}.tc-k{font:900 24px Figtree;color:#d7141a;text-transform:uppercase;letter-spacing:.6px}.tc b{font:800 44px/1.2 'Roboto Condensed',sans-serif}.tc p{margin:0;color:#475569;font-size:24px;line-height:1.45}.cw .sig{text-align:left;margin-top:auto}
</style></head><body>${corps}<script>document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})))).then(()=>{document.title="PRET"})</script></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } });
}
