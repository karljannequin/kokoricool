// Essai « La phrase qui dit tout » (Karl, 28/11/2026) : fond blanc, une seule grande phrase qui contient tout notre
// savoir-faire ; chaque morceau souligné montre une vignette au survol et mène à sa section ; en déroulant, la phrase
// reste en petit en haut et le morceau en cours se surligne.
import { OFFRES, VISUELS_V } from "./boutique.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fs = OFFRES.find((o) => o.cle === "site").formules[0];

const mock = (lignes) => `<div class="pz-ui">${lignes.map(([ico, t, s, tag, v]) => `<div class="l"><span class="av">${ico}</span><span class="tx"><b>${t}</b><small>${s}</small></span>${tag ? `<span class="tag${v ? " v" : ""}">${tag}</span>` : ""}</div>`).join("")}</div>`;

const PARTS = [
  { k: "site", txt: "crée votre site", offre: "site", eye: "Sites internet", h: "Un site qui sort du cadre.", p: "Une page d'accueil à vos couleurs, un formulaire de contact, deux pages à votre charte. Et vous modifiez tout vous-même.", prix: `${fs.prix} € puis ${fs.mois} € / mois`, img: true, ui: mock([["💻", "chez-mario.fr", "Votre site, à vos couleurs", "En ligne", 1], ["✉️", "Nouveau message", "« Vous êtes ouverts samedi ? »"]]) },
  { k: "seo", txt: "met en haut de Google", offre: "seo", eye: "Référencement", h: "En haut de Google. Pas en page 12.", p: "Des pages par ville et par service, une fiche Google soignée, vos avis mis en valeur : quand on cherche votre métier près de chez vous, on tombe sur vous.", ui: mock([["🔎", "boulangerie près de moi", "Recherche Google"], ["🥖", "Votre boulangerie", "★★★★★ · Ouvert · 800 m", "N°1"], ["🥖", "Un concurrent", "★★★ · 2,4 km"]]) },
  { k: "pub", txt: "fait parler de vous", offre: "pub", eye: "Réseaux & publicité", h: "On fait parler de vous (en bien).", p: "Des publications à votre image et des publicités ciblées autour de chez vous : vos futurs clients vous voient passer, et s'arrêtent.", ui: mock([["📣", "Campagne locale", "Autour de chez vous, 15 km", "Active"], ["❤️", "Votre publication", "Partagée dans le quartier"]]) },
  { k: "jeu", txt: "fait revenir vos clients", offre: "jeu", eye: "Jeux-concours & fidélité", h: "Ils jouent, ils gagnent, ils reviennent.", p: "Une roue des cadeaux par QR code, des e-mails et des SMS au bon moment : vos clients repensent à vous, reviennent et laissent un avis.", ui: mock([["🎡", "Roue des cadeaux", "Par QR code, en boutique", "Gagné !"], ["⭐", "Nouvel avis Google", "★★★★★ « Super accueil ! »"]]) },
  { k: "auto", txt: "automatise le reste", offre: "auto", eye: "Automatisation & IA", h: "Ce qui peut tourner tout seul tourne tout seul.", p: "Relances, rappels de rendez-vous, réponses aux questions de vos clients par un assistant intelligent : vous gagnez des heures chaque semaine.", ui: mock([["⚙️", "Relance envoyée", "Automatiquement, à 18 h", "Fait", 1], ["🧠", "Votre assistant", "« Oui, on livre le dimanche ! »"]]) },
];

const CSS = `
.pz{background:#fff;color:#0b1a3f;font-family:Figtree,system-ui,sans-serif}
.pz *{box-sizing:border-box}
.pz-hero{min-height:calc(100vh - 74px);display:grid;place-items:center;padding:40px 22px;position:relative}
.pz-phrase{max-width:1040px;margin:0;font:700 clamp(30px,4.3vw,60px)/1.32 Figtree,sans-serif;letter-spacing:-.03em;text-align:center}
.pz-m{cursor:pointer;white-space:nowrap;background:linear-gradient(#d7141a,#d7141a) left 92%/100% 4px no-repeat;padding:0 2px;transition:color .2s,background-size .3s}
.pz-m:hover,.pz-m.on{color:#d7141a}
.pz-hint{position:absolute;bottom:30px;left:50%;transform:translateX(-50%);font:600 13px Figtree,sans-serif;color:#9aa3b5;text-align:center}
.pz-hint i{display:block;font-style:normal;font-size:20px;margin-top:6px;animation:pz-fl 1.6s infinite}@keyframes pz-fl{50%{transform:translateY(6px)}}
.pz-vig{position:fixed;z-index:80;width:250px;background:#fff;border-radius:18px;box-shadow:0 24px 50px rgba(11,26,63,.18);border:1px solid #eef0f4;padding:12px;opacity:0;transform:translateY(8px) scale(.96);pointer-events:none;transition:opacity .2s,transform .25s}
.pz-vig.on{opacity:1;transform:none;pointer-events:auto}
.pz-vig .vi{aspect-ratio:4/3;border-radius:12px;background:#f6f7fa;display:grid;place-items:center;overflow:hidden}
.pz-vig .vi img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}.pz-vig .vi .pz-ui{transform:scale(.78);width:125%}
.pz-vig .vt{display:block;margin:10px 4px 2px;font:800 15px Figtree,sans-serif}.pz-vig .vp{display:block;margin:0 4px 4px;font:600 13px Figtree,sans-serif;font-style:normal;color:#d7141a}
.pz-vig .va{display:block;margin:8px 4px 2px;font:800 13px Figtree,sans-serif;color:#0b1a3f}
.pz-fil{position:sticky;top:var(--haut,74px);z-index:40;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border-bottom:1px solid #f0f1f5;padding:12px 20px;font:600 15px/1.4 Figtree,sans-serif;color:#9aa3b5;text-align:center;white-space:nowrap;overflow-x:auto;scrollbar-width:none;opacity:0;transform:translateY(-8px);transition:opacity .3s,transform .3s;pointer-events:none}
.pz-fil::-webkit-scrollbar{display:none}.pz-fil.vu{opacity:1;transform:none;pointer-events:auto}
.pz-fil a{color:#0b1a3f;text-decoration:none;font-weight:700;transition:color .2s}.pz-fil a.on{color:#d7141a;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:2px}
.pz-sec{max-width:1140px;margin:0 auto;padding:110px 22px;display:grid;grid-template-columns:1fr 1fr;gap:70px;align-items:center;scroll-margin-top:130px}
.pz-sec:nth-of-type(even) .pz-vis{order:2}
.pz-vis{aspect-ratio:5/4;border-radius:26px;background:#f6f7fa;display:grid;place-items:center;overflow:hidden}
.pz-vis img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}
.pz-sec .pz-eye{color:#d7141a;}.pz-eye{display:flex;align-items:center;gap:12px;font:800 13px Figtree,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#d7141a;margin:0 0 16px}.pz-eye:before{content:"";width:30px;height:2px;background:#d7141a}
.pz-sec h2{font:800 clamp(32px,3.8vw,52px)/1.06 Figtree,sans-serif;letter-spacing:-.035em;margin:0 0 18px}
.pz-sec p{font:500 17.5px/1.65 Figtree,sans-serif;color:#5b6478;margin:0 0 24px;max-width:470px}
.pz-prix{font:800 20px Figtree,sans-serif;margin:0 0 22px}.pz-prix small{display:block;font:700 12px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#9aa3b5;margin-bottom:4px}
.pz-bt{display:inline-block;background:#d7141a;color:#fff;text-decoration:none;font:800 16px Figtree,sans-serif;padding:15px 34px;border-radius:999px;box-shadow:0 10px 24px rgba(215,20,26,.22);transition:transform .2s}.pz-bt:hover{transform:translateY(-2px)}
.pz-ui{background:#fff;border-radius:16px;box-shadow:0 18px 40px rgba(11,26,63,.14);padding:12px 16px;width:min(80%,380px)}
.pz-ui .l{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #f0f1f5}.pz-ui .l:first-child{border-top:0}
.pz-ui .av{width:36px;height:36px;border-radius:11px;background:#f1f3f9;display:grid;place-items:center;font-size:18px;flex:none}
.pz-ui .tx{flex:1;min-width:0}.pz-ui b{display:block;font:700 14px Figtree,sans-serif;color:#0b1a3f}.pz-ui small{display:block;font:600 12px Figtree,sans-serif;color:#5b6478}
.pz-ui .tag{font:800 11px Figtree,sans-serif;background:#d7141a;color:#fff;border-radius:999px;padding:4px 9px;white-space:nowrap}.pz-ui .tag.v{background:#2f9e5a}
.pz-fin{text-align:center;padding:120px 22px 130px}
.pz-fin h2{font:800 clamp(34px,4.4vw,58px)/1.05 Figtree,sans-serif;letter-spacing:-.035em;margin:0 0 30px}.pz-fin h2 em{font-style:normal;color:#d7141a}
.pz-fin .bts{display:flex;gap:18px;justify-content:center;flex-wrap:wrap;align-items:center}
.pz-fin .lien{font:800 16px Figtree,sans-serif;color:#0b1a3f;text-decoration:underline;text-underline-offset:5px;text-decoration-color:#d7141a;text-decoration-thickness:2px}
.pz .rev{opacity:0;transform:translateY(24px);transition:opacity .7s,transform .8s cubic-bezier(.2,1,.3,1)}.pz .rev.vu{opacity:1;transform:none}
@media (max-width:860px){.pz-sec{grid-template-columns:1fr;gap:28px;padding:70px 22px}.pz-sec:nth-of-type(even) .pz-vis{order:0}.pz-m{white-space:normal}.pz-fil{text-align:left;font-size:14px}}
`;

export function phraseCorps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  const m = (k) => { const x = PARTS.find((p) => p.k === k); return `<span class="pz-m" data-k="${k}" tabindex="0">${esc(x.txt)}</span>`; };
  const phrase = `On ${m("site")}, on vous ${m("seo")}, on ${m("pub")}, on ${m("jeu")}… et on ${m("auto")}.`;
  const fil = `On <a href="#pz-site" data-k="site">crée votre site</a>, on vous <a href="#pz-seo" data-k="seo">met en haut de Google</a>, on <a href="#pz-pub" data-k="pub">fait parler de vous</a>, on <a href="#pz-jeu" data-k="jeu">fait revenir vos clients</a>… et on <a href="#pz-auto" data-k="auto">automatise le reste</a>.`;
  const vis = (x) => x.img ? `<img src="/visuel/photo/offre-${x.offre}.webp?v=${VISUELS_V}" alt="${esc(x.eye)}" loading="lazy">` : x.ui;
  const secs = PARTS.map((x) => `<section class="pz-sec" id="pz-${x.k}" data-k="${x.k}"><div class="pz-vis rev">${vis(x)}</div><div class="rev"><p class="pz-eye">${esc(x.eye)}</p><h2>${esc(x.h)}</h2><p>${esc(x.p)}</p><div class="pz-prix"><small>Prix</small>${x.prix ? esc("À partir de " + x.prix) : "Annoncé avant, sans surprise"}</div><a class="pz-bt" href="/offre/${x.offre}">${x.prix ? "Commander" : "Voir l'offre"}</a></div></section>`).join("");
  const data = Object.fromEntries(PARTS.map((x) => [x.k, { t: x.eye, prix: x.prix ? "dès " + x.prix : "prix annoncé avant", v: vis(x) }]));
  return `<div class="pz" id="pz"><section class="pz-hero"><${T} class="pz-phrase">${phrase}</${T}><div class="pz-hint">Passez sur un mot, ou faites défiler<i>↓</i></div></section>
<nav class="pz-fil" aria-label="Notre savoir-faire">${fil}</nav>${secs}
<section class="pz-fin rev"><h2>Et vous, on commence <em>par quoi ?</em></h2><div class="bts"><a class="pz-bt" href="/contact">Parlons de votre projet</a><a class="lien" href="/offre/site">Voir le site à ${fs.prix} €</a></div></section>
<div class="pz-vig" role="tooltip"><div class="vi"></div><b class="vt"></b><em class="vp"></em><a class="va" href="#">Voir →</a></div></div>
<style>${CSS}</style>
<script>(function(){var R=document.getElementById('pz');if(!R)return;var D=${JSON.stringify(data).replace(/</g, "\\u003c")},V=R.querySelector('.pz-vig'),fil=R.querySelector('.pz-fil'),hero=R.querySelector('.pz-hero'),cache=null,tactile=matchMedia('(hover:none)').matches;
var hd=document.querySelector('header');if(hd&&getComputedStyle(hd).position.match(/sticky|fixed/))R.style.setProperty('--haut',hd.offsetHeight+'px');else R.style.setProperty('--haut','0px');
function montre(s){var d=D[s.dataset.k];clearTimeout(cache);V.querySelector('.vi').innerHTML=d.v;V.querySelector('.vt').textContent=d.t;V.querySelector('.vp').textContent=d.prix;V.querySelector('.va').href='#pz-'+s.dataset.k;
  var r=s.getBoundingClientRect(),w=250,x=Math.min(innerWidth-w-12,Math.max(12,r.left+r.width/2-w/2)),y=r.bottom+12;if(y+260>innerHeight)y=r.top-272;V.style.left=x+'px';V.style.top=y+'px';V.classList.add('on');R.querySelectorAll('.pz-m').forEach(function(m){m.classList.toggle('on',m==s)})}
function cacher(){cache=setTimeout(function(){V.classList.remove('on');R.querySelectorAll('.pz-m').forEach(function(m){m.classList.remove('on')})},180)}
function aller(k){var el=document.getElementById('pz-'+k);if(el)el.scrollIntoView({behavior:'smooth'});V.classList.remove('on')}
R.querySelectorAll('.pz-m').forEach(function(s){
  s.addEventListener('mouseenter',function(){if(!tactile)montre(s)});s.addEventListener('mouseleave',function(){if(!tactile)cacher()});
  s.addEventListener('click',function(e){if(tactile&&!s.classList.contains('on')){montre(s);e.stopPropagation()}else aller(s.dataset.k)});
  s.addEventListener('keydown',function(e){if(e.key=='Enter')aller(s.dataset.k)})});
V.addEventListener('mouseenter',function(){clearTimeout(cache)});V.addEventListener('mouseleave',cacher);V.querySelector('.va').onclick=function(e){e.preventDefault();aller(this.getAttribute('href').slice(4))};
document.addEventListener('click',function(e){if(!V.contains(e.target)&&!e.target.closest('.pz-m'))V.classList.remove('on')});
addEventListener('scroll',function(){V.classList.remove('on')},{passive:true});
new IntersectionObserver(function(es){fil.classList.toggle('vu',!es[0].isIntersecting)},{threshold:.15}).observe(hero);
var secs=R.querySelectorAll('.pz-sec'),liens=fil.querySelectorAll('a');
var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var k=e.target.dataset.k;liens.forEach(function(a){a.classList.toggle('on',a.dataset.k==k);if(a.dataset.k==k&&fil.scrollWidth>fil.clientWidth)fil.scrollTo({left:a.offsetLeft-20,behavior:'smooth'})})}})},{rootMargin:'-45% 0px -45% 0px'});secs.forEach(function(s){io2.observe(s)});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vu');io.unobserve(e.target)}})},{threshold:.12});R.querySelectorAll('.rev').forEach(function(e){io.observe(e)})})();</script>`;
}
