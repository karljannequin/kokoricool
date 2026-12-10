// Les visuels du matin (Karl, 10/12/2026 : « réveil, météo, le plein, les sorties, le marché, le commerçant du jour »).
// Même style que le réveil : logo + étiquette Vendôme, un fond de couleur par visuel, bandeau rouge en bas.
// Une seule image par jour et par visuel : sur Facebook ET en carte dans le fil « À la une ».
import { postsFacebook } from "./une.js";

export const MATIN = ["plein", "sorties", "marchejour", "cdj"];
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const HP = `<svg viewBox="0 0 34 30"><g transform="rotate(-22 17 15)"><rect x="3" y="11" width="6" height="9" rx="1.5" fill="#e30613"/><path d="M9 11l13-7v23l-13-7z" fill="#e30613"/><path d="M25.5 11c1.6 1.4 1.6 7.6 0 9M28.5 8c3.4 3 3.4 12 0 15" stroke="#e30613" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></svg>`;
const CSS = `*{box-sizing:border-box;margin:0;padding:0}
#shot{width:1080px;height:1350px;font-family:Figtree,sans-serif;color:#0b1a3f;position:relative;overflow:hidden}
.hd{position:absolute;left:70px;top:72px}
.lg{font:900 66px Figtree;letter-spacing:-.01em;display:inline-flex;align-items:baseline;position:relative}.lg .b{color:#0b2a8a}.lg .r{color:#d7141a}
.lg svg{position:absolute;width:46px;height:40px;top:-22px;left:178px}
.tag{display:inline-block;transform:rotate(-3.4deg);background:#d7141a;color:#fff;font:900 40px Figtree;padding:6px 18px 10px;border-radius:10px;box-shadow:6px 6px 0 #0b2a8a;margin-left:20px;vertical-align:14px}
.bl{font:800 25px Figtree;margin-top:10px}
.kick{position:absolute;left:70px;top:258px;display:inline-block;background:#fff;border-radius:99px;padding:10px 22px;font:900 24px Figtree;color:#d7141a;letter-spacing:.06em;box-shadow:0 6px 18px rgba(11,26,63,.1)}
h1{position:absolute;left:68px;top:322px;font:900 92px/1 Figtree;letter-spacing:-.015em}
.card{background:#fff;border-radius:34px;box-shadow:0 10px 30px rgba(11,26,63,.13)}
.ft{position:absolute;left:0;right:0;bottom:0;height:120px;background:#d7141a;color:#fff;text-align:center;padding-top:22px}
.ft b{display:block;font:900 40px Figtree}.ft i{font:700 24px Figtree;font-style:normal;opacity:.95}`;
const LOGO = `<div class="hd"><span class="lg"><span class="b">Kokor</span><span class="r">ıcool</span>${HP}</span><span class="tag">Vendôme</span><div class="bl">LE GUIDE POSITIF DE VOTRE VILLE</div></div>`;
const ft = (a, b) => `<div class="ft"><b>${a}</b><i>${b}</i></div>`;
const emo = (t) => /glace|ice|patin/i.test(t) ? "⛸️" : /no[eë]l|sapin/i.test(t) ? "🎄" : /conte|lecture|livre|biblio|m[ée]diath/i.test(t) ? "📖" : /expo|photo|peinture|art/i.test(t) ? "🖼️" : /concert|musique|chorale|chant|fanfare/i.test(t) ? "🎵" : /th[ée][âa]tre|spectacle|cirque/i.test(t) ? "🎭" : /cin[ée]/i.test(t) ? "🎬" : /loto|jeu|quiz/i.test(t) ? "🎲" : /march[ée]|brocante|vide|bourse/i.test(t) ? "🛍️" : /balade|rando|marche|nature/i.test(t) ? "🥾" : /atelier|couture|poterie|cuisine/i.test(t) ? "✂️" : /sport|match|course|foot|rugby|basket/i.test(t) ? "⚽" : "✨";

function corps(m) {
  if (m.t === "img") return `<img src="${esc(m.src)}" alt="" style="display:block;width:1080px;height:1350px;object-fit:cover">`;
  if (m.t === "plein") {
    const K = { gazole: "#f5b301", e10: "#1f9d55", sp98: "#0b2a8a" };
    return `<style>#shot{background:linear-gradient(#dcecff,#f3f8ff 45%,#fff)}.pump{position:absolute;right:70px;top:250px;width:210px}
.cols{position:absolute;left:60px;right:60px;top:545px;display:grid;gap:18px}.c{display:grid;grid-template-columns:190px 1fr;column-gap:28px;align-items:center;padding:22px 36px}
.c .k{font:900 30px Figtree;border-radius:16px;padding:14px 0;text-align:center;color:#fff}.c .p{font:900 64px Figtree;color:#d7141a;line-height:1}
.c .n{font:800 30px Figtree;margin-top:6px}.c .a{font:600 24px Figtree;color:#4a556e;margin-top:2px}.src{position:absolute;left:72px;right:72px;bottom:136px;font:600 22px Figtree;color:#4a556e}</style>
${LOGO}<span class="kick">⛽ LE BON PLAN DU MATIN</span><h1>Le plein<br>le moins cher</h1>
<svg class="pump" viewBox="0 0 120 150"><rect x="14" y="20" width="62" height="118" rx="10" fill="#d7141a"/><rect x="24" y="32" width="42" height="30" rx="5" fill="#fff"/><rect x="8" y="132" width="74" height="12" rx="4" fill="#0b1a3f"/><path d="M76 50h14l10 14v50a8 8 0 0 1-16 0V84h-8" stroke="#0b1a3f" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="45" cy="92" r="12" fill="#fff" opacity=".35"/></svg>
<div class="cols">${m.carb.map((c) => `<div class="card c"><div class="k" style="background:${K[c.k]}">${esc(c.n.toUpperCase())}</div><div><div class="p">${esc(c.prix)}</div><div class="n">${esc(c.station)}</div><div class="a">${esc(c.adresse)}, ${esc(c.ville)}</div></div></div>`).join("")}</div>
<div class="src">Prix officiels relevés par l'État · ${esc(m.date)} · 25 km autour de Vendôme</div>${ft("Bonne route à tous !", "Tous les prix sur vendome.kokoricool.fr")}`;
  }
  if (m.t === "sorties") {
    return `<style>#shot{background:linear-gradient(#ffe0e6,#fff3f5 45%,#fff)}.big{position:absolute;right:80px;top:300px;width:230px;height:230px;border-radius:50%;background:#d7141a;color:#fff;text-align:center;padding-top:42px;transform:rotate(6deg);box-shadow:8px 8px 0 #0b2a8a}
.big b{display:block;font:900 100px/1 Figtree}.big i{font:800 30px Figtree;font-style:normal}.lst{position:absolute;left:60px;right:60px;top:560px;padding:20px 40px}
.it{display:flex;align-items:center;gap:20px;padding:20px 0;border-bottom:2px solid #f1e3e6}.it:last-child{border:0}.it .e{font-size:44px;width:60px;text-align:center}
.it b{font:800 33px Figtree;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:780px}.it span{font:700 23px Figtree;color:#d7141a;letter-spacing:.04em}.plus{position:absolute;left:72px;bottom:150px;font:800 28px Figtree}</style>
${LOGO}<span class="kick">🎉 AUJOURD'HUI PRÈS DE CHEZ VOUS</span><h1>On sort<br>aujourd'hui ?</h1>
<div class="big"${m.n > 99 ? ' style="padding-top:56px"' : ""}><b${m.n > 99 ? ' style="font-size:80px"' : ""}>${m.n}</b><i>sortie${m.n > 1 ? "s" : ""}<br>ce ${esc(m.jour)}</i></div>
<div class="card lst">${m.l.map((e) => `<div class="it"><span class="e">${emo(e.t)}</span><div><b>${esc(e.t)}</b><span>${esc(e.c.toUpperCase())}</span></div></div>`).join("")}</div>
${m.n > m.l.length ? `<div class="plus">+ ${m.n - m.l.length} autre${m.n - m.l.length > 1 ? "s" : ""} sortie${m.n - m.l.length > 1 ? "s" : ""} dans l'agenda</div>` : ""}${ft("Belle sortie à tous !", "Tout l'agenda sur vendome.kokoricool.fr")}`;
  }
  if (m.t === "marche") {
    const l = m.l.slice(0, m.l.length > 3 ? 4 : 3), pe = l.length > 3;
    return `<style>#shot{background:linear-gradient(#dcf3e2,#f2fbf4 45%,#fff)}.pan{position:absolute;right:60px;top:250px;width:230px}
.ms{position:absolute;left:60px;right:60px;top:${pe ? 590 : 600}px;display:grid;gap:${pe ? 18 : 26}px}.m{padding:${pe ? 24 : 34}px 40px;display:grid;grid-template-columns:1fr auto;gap:20px;align-items:center}
.m b{font:900 ${pe ? 40 : 46}px Figtree;display:block}.m .a{font:600 26px Figtree;color:#4a556e;margin-top:6px}
.m .h{background:#1f9d55;color:#fff;border-radius:20px;padding:16px 22px;font:900 34px Figtree;text-align:center;line-height:1.15;white-space:nowrap}.m .h small{display:block;font:700 20px Figtree;opacity:.9}
.dt{position:absolute;left:72px;top:540px;font:800 30px Figtree;color:#1f9d55}</style>
${LOGO}<span class="kick">🧺 C'EST JOUR DE MARCHÉ</span><h1>Aujourd'hui,<br>c'est marché !</h1>
<svg class="pan" viewBox="0 0 140 120"><path d="M20 50h100l-12 58a8 8 0 0 1-8 6H40a8 8 0 0 1-8-6z" fill="#c98a3c"/><path d="M28 64h84M31 80h78M34 96h72" stroke="#a86b26" stroke-width="4"/><path d="M45 50 62 14M95 50 78 14" stroke="#0b1a3f" stroke-width="7" stroke-linecap="round"/><circle cx="52" cy="44" r="14" fill="#d7141a"/><circle cx="74" cy="40" r="15" fill="#f5b301"/><circle cx="96" cy="45" r="13" fill="#1f9d55"/><path d="M96 32c3-8 10-10 14-8" stroke="#1f9d55" stroke-width="5" fill="none" stroke-linecap="round"/></svg>
<div class="dt">${esc(m.date.charAt(0).toUpperCase() + m.date.slice(1))}</div>
<div class="ms">${l.map((o) => `<div class="card m"><div><b>${esc(o.nom)}</b>${o.rue ? `<div class="a">${esc(o.rue)}</div>` : ""}</div>${o.h1 ? `<div class="h">${esc(o.h1)}${o.h2 ? `<small>à ${esc(o.h2)}</small>` : ""}</div>` : ""}</div>`).join("")}</div>
${ft("Bon marché à tous !", "Tous les marchés sur vendome.kokoricool.fr")}`;
  }
  if (m.t === "cdj") {
    return `<style>#shot{background:linear-gradient(#fdf0e3,#fff8f0 45%,#fff)}.ph{position:absolute;left:60px;right:60px;top:430px;height:430px;border-radius:30px;overflow:hidden;box-shadow:0 10px 30px rgba(11,26,63,.18)}
.ph img{width:100%;height:100%;object-fit:cover}.store{position:absolute;left:60px;right:60px;top:410px;height:56px;border-radius:24px 24px 0 0;background:repeating-linear-gradient(90deg,#d7141a 0 60px,#fff 60px 120px);-webkit-mask:radial-gradient(30px 22px at 30px 34px,#000 98%,transparent) 0 0/60px 100% repeat-x,linear-gradient(#000,#000) 0 0/100% 34px no-repeat;z-index:2}
h1{top:300px;font-size:84px}.kick{top:230px}.nm{position:absolute;left:60px;right:60px;top:890px;font:900 58px/1.05 Figtree;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q{position:absolute;left:60px;right:60px;top:970px;font:600 italic 29px/1.35 Figtree;color:#4a556e;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.inf{position:absolute;left:60px;right:60px;bottom:140px;display:flex;gap:14px;flex-wrap:wrap}.inf span{background:#fff;border-radius:99px;padding:10px 20px;font:800 23px Figtree;box-shadow:0 4px 12px rgba(11,26,63,.08);max-width:960px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style>
${LOGO}<span class="kick">🏪 LE COMMERÇANT DU JOUR</span><h1>On passe le bonjour à…</h1>
<div class="store"></div><div class="ph"><img src="${esc(m.photo)}" alt=""></div>
<div class="nm">${esc(m.nom)}</div>${m.mot ? `<div class="q">« ${esc(m.mot)} »</div>` : ""}
<div class="inf"><span>📍 ${esc(m.adr)}</span>${m.hor ? `<span>🕐 ${esc(m.hor)}</span>` : ""}</div>${ft("Allez lui faire coucou !", "Sa page sur vendome.kokoricool.fr")}`;
  }
  return "";
}

export async function pageFbMatin(env, cle) {
  const { posts } = await postsFacebook(env);
  const p = posts.find((x) => x.cle === cle);
  if (!p || !p.mat) return new Response("pas de visuel", { status: 404, headers: { "x-robots-tag": "noindex" } });
  return new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@500;600;700;800;900&display=swap" rel="stylesheet"><style>body{margin:0}${CSS}</style></head>
<body><div id="shot">${corps(p.mat)}</div><script>document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})))).then(()=>{document.title="PRET"})</script></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" } });
}

// Fabrique d'avance les visuels du matin du jour (tâche planifiée, dès 6 h) : le fil du site les affiche dès qu'ils existent
export async function visuelsMatin(env, jour) {
  const { imageFb } = await import("./fbauto.js");
  const { posts } = await postsFacebook(env);
  const { cLire, cEcrire } = await import("./kv.js");
  const out = {}, liens = (await cLire(env, "matin:" + jour).catch(() => null)) || {};
  for (const c of MATIN) {
    const p = posts.find((x) => x.cle === c && x.mat); if (!p) continue;
    if (await env.IMAGES.head(`fb/${jour}-${c}.png`)) out[c] = "deja";
    else try { await imageFb(env, c, jour, false, "matin"); out[c] = "ok"; } catch (e) { out[c] = String(e).slice(0, 80); continue; }
    liens[c] = { lien: p.lien.replace("https://vendome.kokoricool.fr", "/vendome"), alt: p.kicker + " : " + p.titre };
  }
  await cEcrire(env, "matin:" + jour, liens, 30);
  return out;
}
