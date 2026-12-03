// Essai « La gazette vendômoise » façon une de journal (Karl, 03/12/2026, d'après une vraie une de journal) :
// papier BLANC pour faire ressortir Kokoricool, grand titre noir, accents rouges. Contenu = vraies données (agenda, BODACC, météo).
import { LOGO } from "./agence.js";
import { meteo, METEO, CLINS } from "./kv.js";
const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const iso = (d) => d.toISOString().slice(0, 10);
const jr = (s) => { const d = new Date(s + "T12:00:00Z"); return `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; };
const net = (t) => String(t || "").replace(/\s+/g, " ").trim();

export async function pageUne(env) {
  const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first();
  const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const auj = new Date(Date.UTC(p.getFullYear(), p.getMonth(), p.getDate()));
  const dj = auj.getUTCDay();
  const sam = new Date(auj.getTime() + ((6 - dj + 7) % 7 - (dj === 0 ? 7 : 0)) * 864e5);
  const S = iso(sam), D = iso(new Date(sam.getTime() + 864e5)), A = iso(auj), dans14 = iso(new Date(auj.getTime() + 14 * 864e5));
  let evs = [], ouv = [];
  try { evs = (await env.DB.prepare("SELECT * FROM evenements WHERE ville='vendome' AND detail=1 AND date_debut IS NOT NULL AND date_fin >= ? AND date_debut <= ? AND (categorie IS NULL OR categorie != 'annule') ORDER BY date_debut, titre").bind(A, dans14).all()).results; } catch (e) {}
  try { ouv = (await env.DB.prepare("SELECT * FROM entreprises WHERE ville='vendome' AND type IN ('ouverture','reprise') ORDER BY date_annonce DESC LIMIT 30").all()).results.filter((e) => !/distance|internet|en ligne|e-commerce/i.test(e.activite || "")).slice(0, 5); } catch (e) {}
  const court = evs.filter((e) => (new Date(e.date_fin) - new Date(e.date_debut)) / 864e5 <= 6);
  const we = court.filter((e) => e.date_debut <= D && e.date_fin >= S);
  const vend = we.filter((e) => /^vend/i.test(e.commune || ""));
  const une = vend[0] || we[0] || court[0];
  const autres = [...we, ...court].filter((e, i, a) => e !== une && a.indexOf(e) === i).slice(0, 6);
  const m = v ? await meteo(env, v) : null;
  const ms = m && m[S];
  const titre = (e) => net(e.titre).replace(/\s+à\s+Vend[ôo]me$/i, "");
  const quand = (e) => (e.date_debut <= S && e.date_fin >= S ? "Samedi" : e.date_debut <= D && e.date_fin >= D ? "Dimanche" : jr(e.date_debut));

  const gauche = autres.map((e) => `<a class="g-it" href="${esc(e.url)}" target="_blank" rel="noopener"><span class="g-k">${esc(quand(e))} · ${esc(e.commune || "Vendôme")}</span><b>${esc(titre(e))}</b></a>`).join("") || `<p class="g-vide">L'agenda se remplit, revenez vite !</p>`;
  const ouvH = ouv.length ? ouv.map((e) => `<li><b>${esc(net(e.nom))}</b>${e.activite ? ` <span>${esc(net(e.activite).slice(0, 90))}</span>` : ""}${e.rue ? ` <i>${esc(net(e.rue))}</i>` : ""}</li>`).join("") : `<li>Rien de nouveau cette semaine au registre officiel.</li>`;
  const meteoH = ms ? `<div class="mt"><span class="mt-e">${(METEO[ms.code] || ["🌡️"])[0]}</span><div><b>Samedi ${ms.min}° / ${ms.max}°</b><span>${esc(CLINS[ms.code] || (METEO[ms.code] || ["", ""])[1])}</span></div></div>` : "";
  const date = `${JOURS[p.getDay()]} ${p.getDate()} ${MOIS[p.getMonth()]} ${p.getFullYear()}`;

  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>La gazette vendômoise · offerte par Kokoricool (essai)</title>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@500;600;700;800;900&family=Roboto+Condensed:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet"><style>
:root{--bleu:#0b2a8a;--rouge:#d7141a;--noir:#141414}
*{box-sizing:border-box}body{margin:0;background:#e9e9e6;font-family:Figtree,system-ui,sans-serif;color:var(--noir)}
a{color:inherit;text-decoration:none}
.pg{max-width:1120px;margin:22px auto;background:#fff;padding:26px 34px 30px;box-shadow:0 6px 30px rgba(0,0,0,.12)}
.lk{font:900 34px/1 Figtree;letter-spacing:-1px;display:inline-flex;align-items:baseline;padding-top:10px}.lk-b{color:var(--bleu)}.lk-i,.lk-r{color:var(--rouge)}.lk-i{position:relative}.lk-d{position:absolute;left:50%;bottom:.66em;transform:translateX(-42%);width:.6em;display:block}
.ev{border:2px solid var(--noir);padding:10px 18px 12px;display:flex;align-items:center;gap:22px}
.ev-t{flex:1}.ev small{display:block;font:800 17px Figtree}.ev p{margin:2px 0 0;font:italic 900 clamp(19px,2.6vw,28px)/1.15 "Roboto Condensed",sans-serif;color:var(--rouge)}
.ev .lk{font-size:clamp(34px,4.6vw,52px)}
.ms{display:grid;grid-template-columns:200px 1fr 200px;align-items:center;gap:16px;padding:18px 0 8px}
.ms-g{text-align:center}.nv{display:inline-block;font:italic 900 26px/1 "Roboto Condensed";color:var(--rouge);transform:rotate(-8deg);border:3px solid var(--rouge);padding:4px 10px 3px}
.ms-g p{margin:10px 0 0;font:700 14px/1.25 Figtree}
.ms-t{text-align:center;line-height:.86}.ms-t b{display:block;font:900 clamp(64px,10.5vw,124px) Figtree;letter-spacing:-.04em}.ms-t span{display:block;font:900 clamp(32px,5vw,58px) Figtree;letter-spacing:-.03em;margin-top:4px}
.ms-t em{display:block;font:700 13px Figtree;font-style:normal;margin-top:10px;letter-spacing:.2px}
.ms-d{font:700 15px/1.3 Figtree;text-align:center}.mt{display:flex;gap:10px;align-items:center;justify-content:center;text-align:left}.mt-e{font-size:40px}.mt b{display:block;font:900 17px Figtree}.mt span{font-size:13.5px;font-weight:600}
.rg{border-top:5px solid var(--noir);border-bottom:1px solid var(--noir);margin-top:8px;padding:4px 0;display:flex;justify-content:space-between;font:italic 700 12.5px "Roboto Condensed";gap:10px;flex-wrap:wrap}
.ki{text-align:center;margin:18px 0 0;font:italic 800 clamp(16px,2vw,22px) "Roboto Condensed"}
.h1{text-align:center;margin:4px 0 20px;font:900 clamp(38px,6.6vw,84px)/.98 "Roboto Condensed",sans-serif;text-transform:uppercase;letter-spacing:-.01em}
.h1 a:hover{color:var(--rouge)}
.cols{display:grid;grid-template-columns:250px 1fr 270px;gap:26px;align-items:start}
.g-it{display:block;padding:9px 0 11px;border-bottom:1px solid #ddd}.g-k{display:inline-block;font:600 15px Figtree;border-bottom:2px solid var(--rouge);margin-bottom:4px}.g-it b{display:block;font:800 21px/1.12 "Roboto Condensed"}.g-it:hover b{color:var(--rouge)}
.ct h2,.lt h2{margin:0 0 10px;text-align:center;font:900 19px "Roboto Condensed";text-transform:uppercase;letter-spacing:.3px}
.ct{border-top:1px solid #ccc;padding-top:12px}.ct ul{list-style:none;margin:0;padding:0;columns:1}.ct li{padding:8px 0;border-bottom:1px dotted #bbb;font-size:15px;line-height:1.35}.ct li b{font:800 17px "Roboto Condensed"}.ct li span{color:#444}.ct li i{display:block;font-size:13px;color:#777}
.ct .src{font-size:12px;color:#888;margin:8px 0 0}
.enc{margin-top:18px;border:2px dashed #bbb;padding:14px;text-align:center;font:700 15px Figtree}.enc a{color:var(--rouge);text-decoration:underline}
.lt{border:2px solid var(--rouge);padding:14px 16px}.lt p{margin:0 0 10px;font-size:15px;line-height:1.45;text-align:justify}.lt p:first-of-type::first-letter{float:left;font:900 46px/.8 "Roboto Condensed";margin:4px 6px 0 0;color:var(--rouge)}
.lt .bt{display:block;text-align:center;background:var(--noir);color:#fff;font:800 14px Figtree;padding:10px;margin-top:6px}
.pd{margin-top:26px;border-top:1px solid var(--noir);padding-top:6px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font:700 12.5px "Roboto Condensed"}.pd a{text-decoration:underline}
@media (max-width:900px){.pg{margin:0;padding:16px}.ms{grid-template-columns:1fr}.ms-g{order:2;display:flex;align-items:center;justify-content:center;gap:12px}.ms-g p{margin:0;text-align:left}.ms-d{order:3}.cols{grid-template-columns:1fr}.ev{flex-direction:column;gap:6px;text-align:center}.lt p{text-align:left}}
</style></head><body><div class="pg">
<div class="ev"><div class="ev-t"><small>Un nouveau média à Vendôme</small><p>La gazette vendômoise : le média 100 % positif, 100 % offert par</p></div><a href="/">${LOGO}</a></div>
<div class="ms"><div class="ms-g"><span class="nv">NOUVEAU</span><p>Le journal qui ne dit que du bien de Vendôme</p></div>
<div class="ms-t"><b>La gazette</b><span>vendômoise</span><em>Actus positives · L’agenda des sorties · Commerçants · Assos · La mairie vous informe</em></div>
<div class="ms-d">${meteoH || "Vendôme et alentours"}</div></div>
<div class="rg"><span>${esc(date)}</span><span>Gratuit · offerte par Kokoricool, la boîte de kom atypique</span></div>
${une ? `<p class="ki">${esc(quand(une))} à ${esc(une.commune || "Vendôme")}, on sort !</p><h1 class="h1"><a href="${esc(une.url)}" target="_blank" rel="noopener">${esc(titre(une))}</a></h1>` : `<h1 class="h1">Ce week-end à Vendôme</h1>`}
<div class="cols"><div>${gauche}</div>
<div class="ct"><h2>Ça ouvre à Vendôme</h2><ul>${ouvH}</ul><p class="src">D'après les annonces légales officielles (BODACC).</p><div class="enc">Votre commerce dans la gazette ? <a href="/contact">Parlons-en</a></div></div>
<aside class="lt"><h2>La mairie vous informe</h2><p>Cette colonne est réservée aux mairies de Vendôme et des alentours. Travaux, fêtes, nouveaux services, bonnes nouvelles : elles écrivent ici autant qu'elles le veulent, gratuitement.</p><p>Vous êtes élu ou agent d'une mairie du secteur ? Demandez votre lien personnel.</p><a class="bt" href="/contact">Demander le lien de ma mairie</a></aside></div>
<div class="pd"><span>La gazette vendômoise · ${esc(date)}</span><span>Agenda d'après l'office de tourisme de Vendôme · <a href="/">Kokoricool, la boîte de kom atypique</a></span></div>
</div></body></html>`;
}
