// Essai « couverture + Gazette » (Karl, 03/12/2026) : le chien en plein écran (la boîte de kom),
// et dans un coin la une de « Kokoricool Vendôme », le média positif offert par Kokoricool.
// Les titres de la une sont les vraies sorties du week-end (agenda de l'office de tourisme).
import { LOGO } from "./agence.js";
const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export async function uneGazette(env) {
  const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const auj = new Date(Date.UTC(p.getFullYear(), p.getMonth(), p.getDate()));
  const dj = auj.getUTCDay();
  const sam = new Date(auj.getTime() + ((6 - dj + 7) % 7 - (dj === 0 ? 7 : 0)) * 864e5);
  const iso = (d) => d.toISOString().slice(0, 10);
  const S = iso(sam), D = iso(new Date(sam.getTime() + 864e5));
  let r = [];
  try {
    r = (await env.DB.prepare("SELECT titre, commune, date_debut, date_fin FROM evenements WHERE ville='vendome' AND detail=1 AND date_debut <= ? AND date_fin >= ? AND julianday(date_fin)-julianday(date_debut) <= 6 AND (categorie IS NULL OR categorie != 'annule') ORDER BY (commune LIKE 'Vend%') DESC, date_debut LIMIT 3").bind(D, S).all()).results;
  } catch (e) {}
  const date = p.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return { date, lignes: r.map((e) => ({ t: e.titre.replace(/\s+à\s+[A-ZÉÈ][^à]*$/u, "").trim() || e.titre, c: e.commune || "Vendôme", j: e.date_debut <= S ? "Samedi" : "Dimanche" })) };
}

export function introGazette(html, une, lien = "/vendome") {
  const lignes = une.lignes.length ? une.lignes.map((l) => `<li><b>${esc(l.j)} · ${esc(l.c)}</b>${esc(l.t)}</li>`).join("") : `<li><b>Ce week-end</b>Les sorties, les marchés, les nouveaux commerces…</li>`;
  const carte = `<a class="gzc" href="${lien}" title="Lire Kokoricool Vendôme">
<div class="gzc-top"><span>${esc(une.date)}</span><span>Gratuit</span></div>
<div class="gzc-t"><small>La</small>Gazette<em>de Vendôme</em></div>
<div class="gzc-s">Le média positif, offert par <span class="gzc-lk">${LOGO}</span></div>
<p class="gzc-r">À la une ce week-end</p><ul>${lignes}</ul>
<span class="gzc-tamp">100 % positif ✓</span><span class="gzc-go"><i class="gzc-l">Lire Kokoricool Vendôme</i> →</span></a>`;
  const css = `<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,900;1,700&display=swap" rel="stylesheet"><style>
.gzc{position:absolute;right:3.5vw;bottom:5vh;width:330px;z-index:5;background:#f7f1e3;color:#1b1b1b;text-decoration:none;padding:14px 18px 16px;border:1px solid #d9cfb8;box-shadow:0 18px 40px rgba(11,26,63,.18),0 2px 0 #e9e0cb;transform:rotate(2deg);transition:transform .35s cubic-bezier(.2,.9,.3,1.3);animation:gzin .9s 1.2s both cubic-bezier(.2,.9,.3,1.2)}
.gzc:hover{transform:rotate(0) translateY(-6px) scale(1.03)}
@keyframes gzin{from{opacity:0;transform:translateY(40px) rotate(8deg)}to{opacity:1;transform:rotate(2deg)}}
.gzc-top{display:flex;justify-content:space-between;border-top:3px solid #1b1b1b;border-bottom:1px solid #1b1b1b;padding:3px 0;font:700 10.5px Inter,Figtree,sans-serif;text-transform:uppercase;letter-spacing:.6px}
.gzc-t{text-align:center;font:900 52px/.95 "Playfair Display",Georgia,serif;padding:8px 0 2px;letter-spacing:-.5px}
.gzc-t small{display:block;font:italic 700 16px/1 "Playfair Display",serif;letter-spacing:0}
.gzc-t em{display:block;font:italic 700 22px/1.1 "Playfair Display",serif;color:#e8141c;letter-spacing:0}
.gzc-s{display:flex;align-items:center;justify-content:center;gap:6px;border-top:1px solid #1b1b1b;border-bottom:3px double #1b1b1b;padding:5px 0 6px;margin-top:6px;font:600 12.5px Figtree,sans-serif}
.gzc-lk .lk{font-size:17px;padding-top:5px}
.gzc-r{margin:10px 0 4px;font:800 11px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.8px;color:#e8141c}
.gzc ul{list-style:none;margin:0;padding:0}.gzc li{font:700 15px/1.3 Figtree,sans-serif;padding:6px 0;border-top:1px dashed #b9b0a0}
.gzc li b{display:block;font:800 10.5px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.5px;color:#6b6252;margin-bottom:1px}
.gzc-tamp{position:absolute;right:-14px;top:-14px;font:900 11px Figtree,sans-serif;text-transform:uppercase;color:#e8141c;border:2.5px solid #e8141c;padding:3px 7px;border-radius:3px;transform:rotate(-12deg);letter-spacing:.8px;background:rgba(247,241,227,.85)}
.gzc-go{display:block;margin-top:10px;text-align:center;background:#1b1b1b;color:#f7f1e3;font:800 14px Figtree,sans-serif;padding:10px;border-radius:2px}
#intro.sort .gzc{opacity:0;transition:opacity .3s}
@media (max-width:1100px){.gzc{width:280px}.gzc-t{font-size:44px}.gzc li:nth-child(3){display:none}}
.gzc-l{font-style:normal}@media (max-width:800px){.gzc-l{display:none}#intro .i2{padding-bottom:96px}#intro .i2-chien{width:min(40vh,78vw);margin-top:0}.gzc{left:16px;right:16px;bottom:12px;width:auto;padding:8px 12px;display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 10px;transform:none;animation:gzm .7s 1.4s both}
.gzc:hover{transform:none}@keyframes gzm{from{opacity:0;transform:translateY(30px)}to{opacity:1}}
.gzc-top,.gzc-r,.gzc ul,.gzc-tamp{display:none}.gzc-t{grid-column:1;font-size:24px;text-align:left;padding:0}.gzc-t small{display:inline;font-size:13px;margin-right:3px}.gzc-t em{display:inline;font-size:15px;margin-left:4px}
.gzc-s{grid-column:1;border:0;padding:0;margin:0;justify-content:flex-start;font-size:11px;white-space:nowrap}.gzc-lk .lk{font-size:13px;padding-top:3px}
.gzc-go{grid-column:2;grid-row:1/3;margin:0;padding:9px 12px;font-size:13px;white-space:nowrap}}
</style>`;
  return html
    .replace("<head>", '<head><meta name="robots" content="noindex">')
    .replace('<div id="intro" aria-hidden="true">', `<script>try{sessionStorage.removeItem('kk_intro')}catch(e){}</script>${css}<div id="intro" aria-hidden="true">${carte}`);
}
