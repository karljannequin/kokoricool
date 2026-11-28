// Accueil « Que savons-nous faire ? » (Karl, 28/11/2026) : nos offres en grandes cartes visuelles.
// Ordinateur : 3 cartes côte à côte (flèches pour voir la suite). Téléphone : une carte à la fois, en slider avec petites flèches.
import { OFFRES, visuel, BQ_CSS, PANIER_BT, SCRIPT_PANIER } from "./boutique.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ORDRE = ["site", "seo", "pub", "jeu", "auto", "ia"];

const CSS = `
.kc{padding:70px 0 80px;background:#fff}
.kc-tete{max-width:1240px;margin:0 auto 30px;padding:0 20px;display:flex;align-items:flex-end;justify-content:space-between;gap:20px}
.kc-tete .sur{display:flex;align-items:center;gap:12px;font:800 13px Figtree,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#d7141a;margin:0 0 12px}.kc-tete .sur:before{content:"";width:34px;height:2px;background:#d7141a}
.kc-tete h1,.kc-tete h2{font:800 clamp(32px,4vw,54px)/1.04 Figtree,sans-serif;letter-spacing:-.035em;color:#0b1a3f;margin:0}
.kc-fl{display:flex;gap:10px;flex:none}
.kc-fl button{width:46px;height:46px;border-radius:50%;border:1px solid #dfe2e8;background:#fff;color:#0b1a3f;font:800 18px Figtree,sans-serif;cursor:pointer;transition:background .2s,color .2s,opacity .2s}
.kc-fl button:hover{background:#0b1a3f;color:#fff}.kc-fl button:disabled{opacity:.35;cursor:default;background:#fff;color:#0b1a3f}
.kc-piste{max-width:1240px;margin:0 auto;padding:6px 20px 20px;display:flex;gap:24px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none}
.kc-piste::-webkit-scrollbar{display:none}
.kc-c{flex:0 0 calc((100% - 48px) / 3);scroll-snap-align:start;display:flex;flex-direction:column;background:#fff;border:1px solid #eceef3;border-radius:22px;overflow:hidden;transition:box-shadow .3s,transform .3s}
.kc-c:hover{box-shadow:0 20px 44px rgba(11,26,63,.10);transform:translateY(-3px)}
.kc-vis{text-decoration:none;aspect-ratio:1287/928;display:grid;place-items:center;background:#fff;border-bottom:1px solid #f1f3f7}
.kc-vis .bq-img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}.kc-vis .bq-ico{font-size:96px}
.kc-txt{padding:22px 24px 24px;display:flex;flex-direction:column;flex:1}
.kc-eye{font:800 12px Figtree,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#d7141a;margin:0 0 10px}
.kc-c h3{font:800 25px/1.12 Figtree,sans-serif;letter-spacing:-.025em;color:#0b1a3f;margin:0 0 10px}.kc-c h3 .r{color:#d7141a}
.kc-acc{font:500 15.5px/1.55 Figtree,sans-serif;color:#5b6478;margin:0 0 14px}
.kc-pts{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:7px}
.kc-pts li{position:relative;padding-left:27px;font:600 14.5px Figtree,sans-serif;color:#16203a}
.kc-pts li:before{content:"";position:absolute;left:0;top:1px;width:18px;height:18px;border-radius:50%;background:#0b1a3f url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='%23fff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/12px no-repeat}
.kc-prix{margin-top:auto;padding:14px 0;border-top:1px solid #eceef3;display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 10px}
.kc-prix .pa{width:100%;font:700 11px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8a93a8}
.kc-prix .pv{font:800 32px/1 Figtree,sans-serif;letter-spacing:-.03em;color:#0b1a3f}.kc-prix .pm{font:700 15px Figtree,sans-serif;color:#45506b}
.kc-prix .ps{font:700 16px Figtree,sans-serif;color:#0b1a3f}
.kc-bt{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:6px}
.kc-bt .kb1{background:#0b1a3f;color:#fff;border-radius:12px;padding:14px 22px;font:800 15px Figtree,sans-serif;text-decoration:none;transition:background .2s}
.kc-bt .kb1:hover{background:#d7141a}
.kc-bt .kb2{background:none;color:#0b1a3f;font:800 15px Figtree,sans-serif;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:2px;text-decoration-color:#d7141a}
.kc-pied{max-width:1240px;margin:16px auto 0;padding:0 20px;font:600 14px Figtree,sans-serif;color:#8a93a8}
@media (max-width:980px){.kc-c{flex-basis:calc((100% - 24px) / 2)}}
@media (max-width:640px){.kc{padding:50px 0 60px}.kc-tete{align-items:flex-end}.kc-fl button{width:38px;height:38px;font-size:15px}.kc-piste{gap:14px;padding:6px 16px 16px;scroll-padding:0 16px}.kc-c{flex-basis:86%}.kc-c h3{font-size:22px}}
`;

export function cartesCorps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  const liste = ORDRE.map((k) => OFFRES.find((o) => o.cle === k)).filter(Boolean);
  const carte = (o) => {
    const f = o.formules[0];
    const tt = o.titre || o.nom;
    const i1 = tt.indexOf("["), i2 = tt.indexOf("]");
    const titre = i1 >= 0 && i2 > i1 ? `${esc(tt.slice(0, i1))}<span class="r">${esc(tt.slice(i1 + 1, i2))}</span>${esc(tt.slice(i2 + 1))}` : esc(tt);
    const prix = f ? `<div class="kc-prix"><span class="pa">À partir de</span><span class="pv">${f.prix} €</span>${f.mois ? `<span class="pm">puis ${f.mois} € / mois</span>` : ""}</div>` : `<div class="kc-prix"><span class="ps">Prix annoncé avant, sans surprise</span></div>`;
    const bt = f
      ? `<a class="kb1" href="/offre/${o.cle}">Voir les prix</a>${o.voir ? `<a class="kb2" href="${o.voir[1]}">${esc(o.voir[0])} →</a>` : ""}`
      : `<a class="kb1" href="/offre/${o.cle}">Voir l'offre</a><a class="kb2" href="/contact?service=${o.slug}">Demander mon prix →</a>`;
    return `<article class="kc-c"><a class="kc-vis" href="/offre/${o.cle}" aria-label="${esc(o.nom)}">${visuel(o)}</a><div class="kc-txt"><p class="kc-eye">${esc(o.nom)}</p><h3>${titre}</h3><p class="kc-acc">${esc(o.accroche)}</p>${o.points && o.points.length ? `<ul class="kc-pts">${o.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${prix}<div class="kc-bt">${bt}</div></div></article>`;
  };
  return `<section class="kc" id="savoir"><div class="kc-tete"><div><p class="sur">Nos offres</p><${T}>Que savons-nous faire ?</${T}></div><div class="kc-fl"><button type="button" class="g" aria-label="Précédent">←</button><button type="button" class="d" aria-label="Suivant">→</button></div></div>
<div class="kc-piste">${liste.map(carte).join("")}</div><p class="kc-pied">Le prix est annoncé avant, jamais de surprise après. Une équipe française, un seul interlocuteur.</p></section>
${PANIER_BT}<style>${BQ_CSS}${CSS}</style>${SCRIPT_PANIER}
<script>(function(){var S=document.getElementById('savoir');if(!S)return;var P=S.querySelector('.kc-piste'),g=S.querySelector('.kc-fl .g'),d=S.querySelector('.kc-fl .d');
function pas(){var c=P.querySelector('.kc-c');return c?c.getBoundingClientRect().width+parseFloat(getComputedStyle(P).columnGap||24):300}
function maj(){g.disabled=P.scrollLeft<5;d.disabled=P.scrollLeft+P.clientWidth>=P.scrollWidth-5}
g.onclick=function(){P.scrollBy({left:-pas(),behavior:'smooth'})};d.onclick=function(){P.scrollBy({left:pas(),behavior:'smooth'})};
P.addEventListener('scroll',maj,{passive:true});addEventListener('resize',maj);maj()})();</script>`;
}
