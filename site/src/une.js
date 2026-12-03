// « La gazette vendômoise » (Karl, 03/12/2026) : une vraie lecture de journal, surtout du texte (pas d'images générées),
// des vitrines de commerçants à vendre, la mairie mise en avant, un jeu gratuit chaque jour, et un site parfait sur téléphone.
import { LOGO } from "./agence.js";
import { meteo, METEO, CLINS, cLire } from "./kv.js";
import { corpsArticle } from "./media.js";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const iso = (d) => d.toISOString().slice(0, 10);
const jr = (s) => { const d = new Date(s + "T12:00:00Z"); return `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; };
const net = (t) => String(t || "").replace(/\s+/g, " ").trim();
const coupe = (t, n) => { t = net(t); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t; };
const dateFr = (s) => { if (!s) return ""; const d = new Date(String(s).replace(" ", "T") + (String(s).length <= 10 ? "T12:00:00Z" : "Z")); return `${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; };
const RUB = { actu: "L'actu", commerces: "Commerçants", sorties: "Sorties", sport: "Sport", vie: "Vie quotidienne", bonsplans: "Bons plans", histoire: "Vous ne le saviez pas", assos: "Assos", parle: "Ça fait parler" };
const rub = (r) => RUB[r] || "L'actu";
const BASE = "/essai-une";
// La gazette ne garde que le positif : pas de grève, d'accident, de rappel de produits… ni de ventes à distance
const positif = (a) => !/gr[èe]ve|col[èe]re|accident|bless|d[ée]c[èe]s|mort|rappel|incendie|vol |cambriol|agress|tribunal|condamn|liquidation|fermeture|licenci|plainte|enqu[êe]te|drame|danger|risque|alerte|pol[ée]mique/i.test(a.titre + " " + (a.chapo || "")) && !/distance|en ligne|non r[èe]glement/i.test((a.chapo || "") + (a.texte || "").slice(0, 300));

// Mots du jeu (5 lettres, sans accent), un par jour, le même pour tout le monde
const MOTS = ["LOIRE", "PLACE", "FLEUR", "VIGNE", "POMME", "POIRE", "CREPE", "TARTE", "PECHE", "ROCHE", "VELOS", "PARCS", "RIVES", "FETES", "MUSEE", "ECOLE", "MAIRE", "PONTS", "BALLE", "CLAIR", "DANSE", "FARCE", "GALET", "HERBE", "LIVRE", "NOCES", "PIANO", "QUAIS", "RADIS", "SABLE", "USINE", "VALSE", "BOULE", "CIDRE", "PAINS", "BARGE", "CANNE", "PRUNE", "TERRE", "VERRE"];

const CSS = `:root{--bleu:#0b2a8a;--rouge:#d7141a;--noir:#141414;--gris:#6b6b6b;--filet:#d9d9d4}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:56px}body{margin:0;background:#ecebe6;font-family:Figtree,system-ui,sans-serif;color:var(--noir);-webkit-text-size-adjust:100%}
a{color:inherit;text-decoration:none}
.pg{max-width:1160px;margin:20px auto;background:#fff;padding:22px 34px 30px;box-shadow:0 6px 30px rgba(0,0,0,.1)}
.lk{font:900 34px/1 Figtree;letter-spacing:-1px;display:inline-flex;align-items:baseline;padding-top:10px}.lk-b{color:var(--bleu)}.lk-i,.lk-r{color:var(--rouge)}.lk-i{position:relative}.lk-d{position:absolute;left:50%;bottom:.66em;transform:translateX(-42%);width:.6em;display:block}
.tb{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font:700 12.5px "Roboto Condensed";text-transform:uppercase;letter-spacing:.4px;color:var(--gris);border-bottom:1px solid var(--filet);padding-bottom:6px}
.tb b{color:var(--rouge)}
.ms{display:grid;grid-template-columns:210px 1fr 210px;align-items:center;gap:16px;padding:14px 0 6px}
.ms-g{text-align:center}.nv{display:inline-block;font:italic 900 24px/1 "Roboto Condensed";color:var(--rouge);transform:rotate(-8deg);border:3px solid var(--rouge);padding:4px 10px 3px}
.ms-g p{margin:10px 0 0;font:700 13.5px/1.25 Figtree}
.ms-t{text-align:center;line-height:.86}.ms-t>a>b{display:block;font:900 clamp(56px,10vw,118px) Figtree;letter-spacing:-.04em}.ms-t>a>span{display:block;font:900 clamp(30px,4.8vw,56px) Figtree;letter-spacing:-.03em;margin-top:4px}
.ms-o{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:12px;font:700 13px Figtree;color:var(--gris)}.ms-o .lk{font-size:22px;padding-top:6px}
.ms-d{font:700 14px/1.3 Figtree;text-align:center}.mt{display:flex;gap:10px;align-items:center;justify-content:center;text-align:left}.mt-e{font-size:38px}.mt b{display:block;font:900 16px Figtree}.mt span{font-size:13px;font-weight:600;color:#444}
.nav{position:sticky;top:0;z-index:20;background:#fff;border-top:5px solid var(--noir);border-bottom:1px solid var(--noir);margin:8px -34px 0;padding:0 34px;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}
.nav::-webkit-scrollbar{display:none}.nav a{flex:none;font:800 14px "Roboto Condensed";text-transform:uppercase;letter-spacing:.3px;padding:11px 10px 10px;border-bottom:3px solid transparent}.nav a:hover{border-color:var(--rouge);color:var(--rouge)}.nav a.j{color:var(--rouge)}
.sec{padding-top:26px}.sec>h2{display:flex;align-items:center;gap:12px;margin:0 0 14px;font:900 23px "Roboto Condensed";text-transform:uppercase;letter-spacing:.2px}
.sec>h2::after{content:"";flex:1;height:2px;background:var(--noir)}.sec>h2 small{font:700 13px Figtree;text-transform:none;color:var(--gris);letter-spacing:0;order:2}
.ki{display:inline-block;font:800 12.5px "Roboto Condensed";text-transform:uppercase;letter-spacing:.5px;color:var(--rouge);margin-bottom:6px}
.une{display:grid;grid-template-columns:1fr 300px;gap:30px;padding-top:22px}
.une h1{margin:0 0 12px;font:900 clamp(32px,5vw,62px)/1 "Roboto Condensed";letter-spacing:-.01em}.une h1 a:hover{color:var(--rouge)}
.une .ch{font:600 19px/1.5 Figtree;margin:0 0 14px;color:#2a2a2a}.lire{font:800 14px Figtree;color:var(--rouge);border-bottom:2px solid var(--rouge)}
.une .ch::first-letter{float:left;font:900 64px/.82 "Roboto Condensed";margin:6px 8px 0 0;color:var(--rouge)}
.cote{border-left:1px solid var(--filet);padding-left:24px;display:flex;flex-direction:column;gap:18px}
.bx{border:2px solid var(--noir);padding:14px 16px}.bx h3{margin:0 0 8px;font:900 17px "Roboto Condensed";text-transform:uppercase}
.bx.r{border-color:var(--rouge)}.bx.r h3{color:var(--rouge)}
.bx p{margin:0 0 8px;font-size:14.5px;line-height:1.45}
.bt{display:inline-block;background:var(--noir);color:#fff;font:800 14px Figtree;padding:10px 14px;border-radius:999px}.bt.r{background:var(--rouge)}.bt.l{background:#fff;color:var(--noir);border:2px solid var(--noir)}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:0 28px}
.ar{display:block;padding:14px 0 16px;border-bottom:1px solid var(--filet)}.ar h3{margin:0 0 6px;font:800 22px/1.12 "Roboto Condensed"}.ar:hover h3{color:var(--rouge)}
.ar p{margin:0;font-size:15px;line-height:1.45;color:#333;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.ar small{display:block;margin-top:6px;font:600 12.5px Figtree;color:var(--gris)}
.vide{color:var(--gris);font-style:italic;margin:6px 0 0}
.ag{display:grid;grid-template-columns:1fr 1fr;gap:0 28px}.ag-j{font:900 15px "Roboto Condensed";text-transform:uppercase;background:var(--noir);color:#fff;display:inline-block;padding:3px 8px;margin:14px 0 4px}
.ev{display:grid;grid-template-columns:96px 1fr;gap:12px;padding:10px 0;border-bottom:1px dotted #bbb}.ev i{font:700 13px Figtree;font-style:normal;color:var(--gris)}.ev b{font:800 18px/1.15 "Roboto Condensed"}.ev:hover b{color:var(--rouge)}
.jeu{margin-top:28px;background:var(--bleu);color:#fff;padding:22px 26px;display:grid;grid-template-columns:1fr 290px;gap:26px;align-items:center}
.jeu h2{margin:0 0 6px;font:900 30px/1 "Roboto Condensed";text-transform:uppercase}.jeu h2 em{font-style:normal;color:#ffd7d8}.jeu p{margin:0 0 6px;font-size:15px;line-height:1.45;opacity:.95}
.gr{display:grid;gap:6px}.gl{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.gc{aspect-ratio:1;max-height:46px;border:2px solid rgba(255,255,255,.35);display:grid;place-items:center;font:900 24px Figtree;text-transform:uppercase}
.gc.v{background:#1a9a4b;border-color:#1a9a4b}.gc.o{background:#e3a008;border-color:#e3a008}.gc.n{background:rgba(255,255,255,.18);border-color:transparent}
.jf{display:flex;gap:8px;margin-top:10px}.jf input{flex:1;min-width:0;font:800 20px Figtree;text-transform:uppercase;letter-spacing:4px;padding:10px 12px;border:0;border-radius:8px}.jf button{font:800 15px Figtree;border:0;border-radius:8px;background:var(--rouge);color:#fff;padding:0 16px;cursor:pointer}
.jm{min-height:22px;margin-top:8px;font:700 14px Figtree}.jm button{margin-left:6px;font:800 13px Figtree;background:#fff;color:var(--bleu);border:0;border-radius:999px;padding:5px 10px;cursor:pointer}
.vit{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:6px}
.vt{border:2px dashed #c9c9c2;padding:16px 14px;text-align:center;display:flex;flex-direction:column;justify-content:center;gap:6px;min-height:150px}.vt b{font:900 18px "Roboto Condensed";text-transform:uppercase}.vt span{font-size:13.5px;color:var(--gris);line-height:1.35}.vt:hover{border-color:var(--rouge)}.vt:hover b{color:var(--rouge)}
.vt small{font:800 11px Figtree;text-transform:uppercase;letter-spacing:.6px;color:var(--rouge)}
.c2{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:start}
.ls{list-style:none;margin:0;padding:0}.ls li{padding:9px 0;border-bottom:1px dotted #bbb;font-size:15px;line-height:1.38}.ls li b{font:800 17px "Roboto Condensed"}.ls li span{color:#444}.ls li i{display:block;font-size:13px;color:var(--gris);font-style:normal}
.src{font-size:12px;color:var(--gris);margin:8px 0 0}
.pr{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.pr a,.pr div{border:1px solid var(--filet);padding:12px 14px}.pr b{display:block;font:900 26px "Roboto Condensed";color:var(--rouge)}.pr span{font-size:13.5px;line-height:1.3}
.pd{margin-top:30px;border-top:5px solid var(--noir);padding-top:10px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font:700 13px "Roboto Condensed"}.pd a{text-decoration:underline}
.art{max-width:720px;margin:0 auto;padding-top:24px}.art h1{font:900 clamp(32px,5vw,52px)/1.02 "Roboto Condensed";margin:0 0 14px}.art .ch{font:700 19px/1.5 Figtree;margin:0 0 18px}
.art p,.art li{font:500 18px/1.65 Figtree;color:#222}.art .inter{font:900 23px "Roboto Condensed";text-transform:uppercase;margin:26px 0 6px}.art .pratique-l{padding-left:20px}
.meta{font:600 13.5px Figtree;color:var(--gris);border-top:1px solid var(--filet);border-bottom:1px solid var(--filet);padding:8px 0;margin-bottom:18px}
.orig{margin-top:22px;background:#f5f5f2;padding:12px 14px;font-size:14px}.orig a{color:var(--rouge);text-decoration:underline}
@media (max-width:980px){.g3{grid-template-columns:1fr 1fr}.vit{grid-template-columns:1fr 1fr}.pr{grid-template-columns:1fr 1fr}}
@media (max-width:820px){.pg{margin:0;padding:14px 16px 24px;box-shadow:none}.nav{margin:8px -16px 0;padding:0 12px}
.ms{grid-template-columns:1fr;gap:10px;padding-top:10px}.ms-g{order:2;display:flex;align-items:center;justify-content:center;gap:12px}.ms-g p{margin:0;text-align:left}.ms-d{order:3}
.une,.jeu,.c2,.ag{grid-template-columns:1fr}.cote{border-left:0;padding-left:0}.g3{grid-template-columns:1fr}
.jeu{margin:24px -16px 0;padding:20px 16px}.une .ch{font-size:17px}.ar h3{font-size:20px}.ev{grid-template-columns:82px 1fr}.tb span:nth-child(2){display:none}}
@media (max-width:420px){.vit{grid-template-columns:1fr 1fr;gap:10px}.vt{min-height:130px;padding:12px 8px}.pr{grid-template-columns:1fr 1fr}}`;

const tete = (titre, desc) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(titre)}</title>${desc ? `<meta name="description" content="${esc(desc)}">` : ""}
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@500;600;700;800;900&family=Roboto+Condensed:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet"><style>${CSS}</style></head><body><div class="pg">`;

function bandeau(date, meteoH) {
  return `<div class="tb"><span>${esc(date)}</span><span>Vendôme et alentours</span><span><b>Gratuit</b> · offert par Kokoricool</span></div>
<div class="ms"><div class="ms-g"><span class="nv">NOUVEAU</span><p>Le journal qui ne dit que du bien de Vendôme</p></div>
<div class="ms-t"><a href="${BASE}"><b>La gazette</b><span>vendômoise</span></a><div class="ms-o">le média 100 % positif, offert par <a href="/">${LOGO}</a></div></div>
<div class="ms-d">${meteoH || "Vendôme et alentours"}</div></div>`;
}
const NAV = `<nav class="nav"><a href="${BASE}#actus">Actus positives</a><a href="${BASE}#agenda">L'agenda des sorties</a><a href="${BASE}#jeu" class="j">🎯 Le jeu du jour</a><a href="${BASE}#commercants">Commerçants</a><a href="${BASE}#assos">Assos</a><a href="${BASE}#mairie">La mairie vous informe</a><a href="${BASE}#pratique">Vendôme pratique</a></nav>`;
const PIED = (date) => `<div class="pd"><span>La gazette vendômoise · ${esc(date)}</span><span>Un média offert par <a href="/">Kokoricool, la boîte de kom atypique</a> · <a href="/contact">Votre vitrine dans la gazette</a></span></div></div>`;

function jeuH() {
  return `<section class="jeu" id="jeu"><div><h2>Le jeu du jour : <em>le mot vendômois</em></h2><p>Un mot de 5 lettres à trouver en 6 essais. Le même pour tout Vendôme, un nouveau chaque jour à minuit. <b>Vert</b> = bonne lettre bien placée, <b>orange</b> = bonne lettre mal placée.</p><p style="opacity:.75;font-size:13.5px">Bientôt : un cadeau à gagner chez les commerçants de la ville.</p></div>
<div><div class="gr" id="gr"></div><form class="jf" id="jf" autocomplete="off"><input id="ji" maxlength="5" placeholder="•••••" aria-label="Votre mot de 5 lettres" inputmode="text"><button>OK</button></form><div class="jm" id="jm"></div></div></section>
<script>(function(){var M=${JSON.stringify(MOTS)};var d=new Date(),k=d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();var n=Math.floor(new Date(d.getFullYear(),d.getMonth(),d.getDate())/864e5);var mot=M[n%M.length];
var S={e:[]};try{S=JSON.parse(localStorage.getItem("gz-mot-"+k))||S}catch(e){}
var gr=document.getElementById("gr"),f=document.getElementById("jf"),ip=document.getElementById("ji"),jm=document.getElementById("jm");
function sans(s){return s.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"")}
function note(g){var r=["n","n","n","n","n"],reste={};for(var i=0;i<5;i++){if(g[i]===mot[i])r[i]="v";else reste[mot[i]]=(reste[mot[i]]||0)+1}for(i=0;i<5;i++){if(r[i]!=="v"&&reste[g[i]]){r[i]="o";reste[g[i]]--}}return r}
function fini(){return S.e.indexOf(mot)>=0||S.e.length>=6}
function dessine(){var h="";for(var l=0;l<6;l++){var g=S.e[l]||"",r=g?note(g):[];h+='<div class="gl">';for(var i=0;i<5;i++)h+='<div class="gc '+(r[i]||"")+'">'+(g[i]||"")+"</div>";h+="</div>"}gr.innerHTML=h;
if(S.e.indexOf(mot)>=0){jm.innerHTML="Bravo, trouvé en "+S.e.length+" essai"+(S.e.length>1?"s":"")+" ! <button id='jp'>Partager</button>";f.style.display="none"}else if(S.e.length>=6){jm.innerHTML="Raté ! C’était <b>"+mot+"</b>. Revenez demain ! <button id='jp'>Partager</button>";f.style.display="none"}
var b=document.getElementById("jp");if(b)b.onclick=function(){var t="Le mot vendômois du jour : "+(S.e.indexOf(mot)>=0?S.e.length:"X")+"/6\\n"+S.e.map(function(g){return note(g).map(function(c){return c==="v"?"🟩":c==="o"?"🟧":"⬜"}).join("")}).join("\\n")+"\\nÀ vous : "+location.origin+"${BASE}#jeu";if(navigator.share)navigator.share({text:t}).catch(function(){});else{try{navigator.clipboard.writeText(t);b.textContent="Copié !"}catch(e){}}}}
f.onsubmit=function(e){e.preventDefault();if(fini())return;var g=sans(ip.value);if(g.length!==5){jm.textContent="Il faut un mot de 5 lettres.";return}S.e.push(g);ip.value="";jm.textContent="";try{localStorage.setItem("gz-mot-"+k,JSON.stringify(S))}catch(e){}dessine()};
dessine()})()</script>`;
}

export async function pageUne(env) {
  const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first();
  const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const auj = new Date(Date.UTC(p.getFullYear(), p.getMonth(), p.getDate()));
  const dj = auj.getUTCDay();
  const sam = new Date(auj.getTime() + ((6 - dj + 7) % 7 - (dj === 0 ? 7 : 0)) * 864e5);
  const S = iso(sam), D = iso(new Date(sam.getTime() + 864e5)), A = iso(auj), dans14 = iso(new Date(auj.getTime() + 14 * 864e5));
  let evs = [], ouv = [], arts = [], assos = [];
  try { evs = (await env.DB.prepare("SELECT * FROM evenements WHERE ville='vendome' AND detail=1 AND date_debut IS NOT NULL AND date_fin >= ? AND date_debut <= ? AND (categorie IS NULL OR categorie != 'annule') ORDER BY date_debut, titre").bind(A, dans14).all()).results; } catch (e) {}
  try { ouv = (await env.DB.prepare("SELECT * FROM entreprises WHERE ville='vendome' AND type IN ('ouverture','reprise') ORDER BY date_annonce DESC LIMIT 30").all()).results.filter((e) => !/distance|internet|en ligne|e-commerce/i.test(e.activite || "")).slice(0, 6); } catch (e) {}
  try { arts = (await env.DB.prepare("SELECT id, slug, rubrique, titre, chapo, texte, publie_le FROM articles WHERE ville='vendome' AND statut='publie' ORDER BY publie_le DESC LIMIT 40").all()).results.filter(positif).slice(0, 13); } catch (e) {}
  try { assos = (await cLire(env, "assos:vendome")) || []; } catch (e) {}
  const court = evs.filter((e) => (new Date(e.date_fin) - new Date(e.date_debut)) / 864e5 <= 6);
  const titre = (e) => net(e.titre).replace(/\s+à\s+Vend[ôo]me$/i, "");
  const quand = (e) => (e.date_debut <= S && e.date_fin >= S ? "Samedi" : e.date_debut <= D && e.date_fin >= D ? "Dimanche" : jr(e.date_debut));
  const m = v ? await meteo(env, v) : null;
  const ms = m && m[S];
  const meteoH = ms ? `<div class="mt"><span class="mt-e">${(METEO[ms.code] || ["🌡️"])[0]}</span><div><b>Samedi ${ms.min}° / ${ms.max}°</b><span>${esc(CLINS[ms.code] || (METEO[ms.code] || ["", ""])[1])}</span></div></div>` : "";
  const date = `${JOURS[p.getDay()]} ${p.getDate()} ${MOIS[p.getMonth()]} ${p.getFullYear()}`;

  // À la une : le dernier article ; s'il n'y en a pas encore, la sortie phare du week-end
  const une = arts[0];
  const we = court.filter((e) => e.date_debut <= D && e.date_fin >= S);
  const phare = we.find((e) => /^vend/i.test(e.commune || "")) || we[0] || court[0];
  const uneH = une
    ? `<span class="ki">${esc(rub(une.rubrique))} · À la une</span><h1><a href="${BASE}/${esc(une.slug)}">${esc(une.titre)}</a></h1><p class="ch">${esc(coupe(une.chapo || une.texte, 320))}</p><a class="lire" href="${BASE}/${esc(une.slug)}">Lire l'article →</a>`
    : phare ? `<span class="ki">${esc(quand(phare))} à ${esc(phare.commune || "Vendôme")}, on sort !</span><h1><a href="${esc(phare.url)}" target="_blank" rel="noopener">${esc(titre(phare))}</a></h1><p class="ch">Le rendez-vous à ne pas manquer ce week-end. Tout l'agenda des sorties de Vendôme et des alentours est juste en dessous, mis à jour chaque jour.</p><a class="lire" href="#agenda">Voir l'agenda des sorties →</a>`
    : `<h1>Bienvenue dans la gazette vendômoise</h1>`;

  const artsH = arts.slice(une ? 1 : 0, 13).map((a) => `<a class="ar" href="${BASE}/${esc(a.slug)}"><span class="ki">${esc(rub(a.rubrique))}</span><h3>${esc(a.titre)}</h3><p>${esc(coupe(a.chapo || a.texte, 260))}</p><small>${esc(dateFr(a.publie_le))}</small></a>`).join("");

  const parJour = {}; court.forEach((e) => { const j = e.date_debut < A ? A : e.date_debut; (parJour[j] = parJour[j] || []).push(e); });
  const jours = Object.keys(parJour).sort().slice(0, 6);
  const lignes = jours.map((j) => `<div><span class="ag-j">${esc(j === A ? "Aujourd'hui" : jr(j))}</span>${parJour[j].slice(0, 5).map((e) => `<a class="ev" href="${esc(e.url)}" target="_blank" rel="noopener"><i>${esc(e.commune || "Vendôme")}</i><b>${esc(titre(e))}</b></a>`).join("")}</div>`).join("");

  const ouvH = ouv.length ? ouv.map((e) => `<li><b>${esc(net(e.nom))}</b>${e.activite ? ` <span>${esc(coupe(e.activite, 90))}</span>` : ""}${e.rue ? `<i>${esc(net(e.rue))}</i>` : ""}</li>`).join("") : `<li>Rien de nouveau cette semaine au registre officiel.</li>`;
  const assosH = assos.length ? assos.slice(0, 6).map((a) => `<li><b>${esc(coupe(a.titre, 80))}</b>${a.objet ? `<i>${esc(coupe(a.objet, 150))}</i>` : ""}</li>`).join("") : `<li>Aucune nouvelle association publiée ces dernières semaines.</li>`;

  return tete("La gazette vendômoise · le média 100 % positif de Vendôme (essai)") + bandeau(date, meteoH) + NAV + `
<div class="une"><div>${uneH}</div>
<aside class="cote"><div class="bx r" id="mairie"><h3>🏛️ La mairie vous informe</h3><p>Cette colonne est réservée aux mairies de Vendôme et des alentours : travaux, fêtes, nouveaux services, fermetures. Elles y publient elles-mêmes, gratuitement et sans limite.</p><a class="bt r" href="/contact">Demander le lien de ma mairie</a></div>
<a class="bx" href="#jeu" style="display:block"><h3>🎯 Le jeu du jour</h3><p>Le mot vendômois du jour vous attend. 6 essais, un nouveau mot chaque jour.</p><span class="lire">Jouer →</span></a></aside></div>

<section class="sec" id="actus"><h2>Les dernières actus positives <small>mises à jour chaque heure</small></h2>${artsH ? `<div class="g3">${artsH}</div>` : `<p class="vide">Les premiers articles arrivent : notre rédaction automatique épluche l'actu de Vendôme toutes les heures.</p>`}</section>

<section class="sec" id="agenda"><h2>L'agenda des sorties <small>Vendôme et alentours</small></h2>${lignes ? `<div class="ag">${lignes}</div><p class="src">D'après l'agenda de l'office de tourisme. Une affiche à nous envoyer ? <a href="https://wa.me/33610174626?text=${encodeURIComponent("Bonjour, voici une sortie pour la gazette vendômoise :")}" style="text-decoration:underline">Par WhatsApp</a></p>` : `<p class="vide">L'agenda se remplit, revenez vite !</p>`}</section>
${jeuH()}
<section class="sec" id="commercants"><h2>Les commerçants de Vendôme <small>ils font vivre la ville</small></h2>
<div class="vit">${[1, 2, 3, 4].map(() => `<a class="vt" href="/contact"><small>Vitrine disponible</small><b>Votre commerce ici</b><span>Votre vitrine dans la gazette, vue par les Vendômois chaque jour.</span></a>`).join("")}</div>
<div class="c2"><div><h3 class="ki" style="font-size:15px">Ça ouvre à Vendôme</h3><ul class="ls">${ouvH}</ul><p class="src">D'après les annonces légales officielles (BODACC).</p></div>
<div class="bx"><h3>🏪 La fédération du commerce vous informe</h3><p>Animations, braderies, quinzaines commerciales, nouveaux adhérents : l'union commerciale de Vendôme publie ici directement, gratuitement.</p><a class="bt" href="/contact">Demander le lien de la fédération</a></div></div></section>

<section class="sec" id="assos"><h2>Les assos de Vendôme</h2><div class="c2"><div><h3 class="ki" style="font-size:15px">Nouvelles associations</h3><ul class="ls">${assosH}</ul><p class="src">D'après le Journal officiel des associations.</p></div>
<div class="bx"><h3>🤝 Votre asso dans la gazette</h3><p>Un événement, une recherche de bénévoles, une belle réussite ? Envoyez-nous votre affiche, on en parle gratuitement.</p><a class="bt l" href="https://wa.me/33610174626?text=${encodeURIComponent("Bonjour, je suis d'une association de Vendôme :")}">Envoyer par WhatsApp</a></div></div></section>

<section class="sec" id="pratique"><h2>Vendôme pratique</h2><div class="pr">
<a href="tel:15"><b>15</b><span>Samu, urgence médicale</span></a><a href="tel:112"><b>112</b><span>Urgences, depuis tout téléphone</span></a><a href="tel:3237"><b>32 37</b><span>Pharmacie de garde</span></a><a href="tel:116117"><b>116 117</b><span>Médecin de garde, soir et week-end</span></a>
<a href="tel:18"><b>18</b><span>Pompiers</span></a><a href="tel:17"><b>17</b><span>Police, gendarmerie</span></a><div><b>Bientôt</b><span>Parkings, toilettes, déchetterie, marchés…</span></div><a href="/vendome"><b>⛽</b><span>Le plein le moins cher</span></a></div></section>
` + PIED(date) + `</body></html>`;
}

export async function articleUne(env, slug) {
  const a = await env.DB.prepare("SELECT * FROM articles WHERE ville='vendome' AND statut='publie' AND slug = ?").bind(slug).first();
  if (!a) return null;
  const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const date = `${JOURS[p.getDay()]} ${p.getDate()} ${MOIS[p.getMonth()]} ${p.getFullYear()}`;
  const autres = (await env.DB.prepare("SELECT slug, titre, rubrique FROM articles WHERE ville='vendome' AND statut='publie' AND id != ? ORDER BY publie_le DESC LIMIT 4").bind(a.id).all()).results;
  const src = a.source_url ? `<div class="orig">Info d'origine : ${esc(a.source_nom || "source")} · <a href="${esc(a.source_url)}" target="_blank" rel="noopener">Lire leur article</a></div>` : "";
  return tete(a.titre + " · La gazette vendômoise", coupe(a.chapo || a.texte, 155)) + bandeau(date, "") + NAV + `
<article class="art"><span class="ki">${esc(rub(a.rubrique))}</span><h1>${esc(a.titre)}</h1><div class="meta">Publié le ${esc(dateFr(a.publie_le))} · La gazette vendômoise</div>${a.chapo ? `<p class="ch">${esc(a.chapo)}</p>` : ""}${corpsArticle(a.texte)}${src}
${autres.length ? `<section class="sec"><h2>À lire aussi</h2>${autres.map((x) => `<a class="ar" href="${BASE}/${esc(x.slug)}"><span class="ki">${esc(rub(x.rubrique))}</span><h3>${esc(x.titre)}</h3></a>`).join("")}</section>` : ""}</article>
` + PIED(date) + `</body></html>`;
}
