// Essai « gros carrés qui se déforment » (Karl, 29/11/2026, inspiré par l'esprit d'un site d'agence à grands blocs élastiques) :
// fond blanc, nos métiers en gros carrés de couleur, décalés, qui s'étirent, se penchent et rebondissent selon la vitesse du défilement
// et se bombent sous la souris. Clic = page de l'offre. Création maison (aucun code ni contenu repris).
import { LOGO } from "./agence.js";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const B = [
  ["Sites internet", "Beaux, rapides, et ils bossent même quand vous dormez.", "#e8141c", "#fff", "/offre/site", "site"],
  ["Référencement Google & IA", "La page 1. La page 12, on la laisse aux autres.", "#0b2a8a", "#fff", "/offre/seo", "seo"],
  ["Publicité & réseaux", "On fait parler de vous. En bien, évidemment.", "#ffd23a", "#0b1a3f", "/offre/pub", "pub"],
  ["Campagnes atypiques", "Les idées qui font tourner les têtes dans la rue.", "#0b1a3f", "#fff", "/contact", "atypique"],
  ["Automatisations & IA", "Ça part tout seul. Vous, vous partez en week-end.", "#f4f1ea", "#0b1a3f", "/offre/auto", "ia"],
  ["Jeux & fidélisation", "Ils jouent, ils gagnent, ils reviennent.", "#ff6b4a", "#fff", "/offre/jeu", "atypique"],
  ["Blog & articles", "Des articles qui tombent tout seuls, Google adore.", "#7fa2ff", "#0b1a3f", "/offre/seo", "articles"],
  ["E-réputation", "Plus d'étoiles, plus de clients. Simple.", "#e8141c", "#fff", "/contact", "avis"],
];
const CSS = `
header.top{display:none}
.ge{background:#fff;color:#0b1a3f;font-family:Figtree,system-ui,sans-serif;overflow:hidden}
.ge-n{display:flex;justify-content:space-between;align-items:center;max-width:1320px;margin:0 auto;padding:22px}
.ge-n .lk{font-size:38px}.ge-n a.c{color:#0b1a3f;font:800 15px Figtree,sans-serif;text-decoration:none;border-bottom:3px solid #e8141c}
.ge-h{max-width:1320px;margin:0 auto;padding:60px 22px 40px}
.ge-h small{font:700 15px Figtree,sans-serif;color:#5b6478}
.ge-h h1{margin:10px 0 0;font:900 clamp(56px,9vw,150px)/.9 Figtree,sans-serif;letter-spacing:-.05em}
.ge-h h1 em{font-style:normal;color:#e8141c}
.ge-g{position:relative;max-width:1320px;margin:0 auto;padding:40px 22px 140px;display:grid;grid-template-columns:repeat(12,1fr);row-gap:130px}
.ge-b{--w:5;grid-column:span var(--w);position:relative;display:block;text-decoration:none;color:var(--t);will-change:transform}
.ge-b:nth-child(4n+1){grid-column:1/span 6}.ge-b:nth-child(4n+2){grid-column:8/span 5;margin-top:160px}.ge-b:nth-child(4n+3){grid-column:2/span 5}.ge-b:nth-child(4n){grid-column:7/span 6;margin-top:120px}
.ge-f{position:relative;aspect-ratio:1;background:var(--c);border-radius:var(--rad,6px);overflow:hidden;transform-origin:50% var(--o,50%);transition:border-radius .5s cubic-bezier(.2,1.6,.4,1)}
.ge-b:hover .ge-f{--rad:40% 40% 38% 42% / 42% 38% 44% 40%}
.ge-f img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.18;mix-blend-mode:luminosity;transform:scale(1.15);transition:opacity .4s}
.ge-b:hover .ge-f img{opacity:.45}
.ge-t{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:9%}
.ge-t b{font:900 clamp(30px,3.6vw,58px)/.95 Figtree,sans-serif;letter-spacing:-.035em}
.ge-t span{font:600 clamp(15px,1.3vw,19px)/1.4 Figtree,sans-serif;margin-top:14px;max-width:85%;opacity:.9}
.ge-t i{position:absolute;top:8%;right:8%;width:58px;height:58px;border-radius:50%;border:2.5px solid currentColor;display:grid;place-items:center;font:400 26px/1 Figtree,sans-serif;font-style:normal;transition:transform .4s cubic-bezier(.2,1.6,.4,1)}
.ge-b:hover .ge-t i{transform:rotate(-45deg) scale(1.15)}
.ge-num{position:absolute;top:-34px;left:0;font:800 14px Figtree,sans-serif;color:#9aa3b5;letter-spacing:.1em}
.ge-fin{text-align:center;padding:40px 22px 120px}.ge-fin h2{font:900 clamp(40px,6vw,96px)/.95 Figtree,sans-serif;letter-spacing:-.04em;margin:0}
.ge-fin a{display:inline-block;margin-top:30px;background:#e8141c;color:#fff;text-decoration:none;font:800 20px Figtree,sans-serif;padding:18px 40px;border-radius:999px}
@media (max-width:760px){.ge-g{grid-template-columns:1fr;row-gap:50px}.ge-b,.ge-b:nth-child(n){grid-column:1!important;margin-top:0!important}.ge-b:nth-child(even){margin-left:14%!important}.ge-b:nth-child(odd){margin-right:14%}}
`;
export function geleeCorps() {
  return `<div class="ge"><div class="ge-n"><a href="/" style="text-decoration:none">${LOGO}</a><a class="c" href="/contact">Parlons-en</a></div>
<section class="ge-h"><small>Agence de com' &amp; marketing · 100 % française</small><h1>On fait<br>bouger <em>votre</em><br>com.</h1></section>
<section class="ge-g">${B.map(([t, d, c, tx, h, img], n) => `<a class="ge-b" href="${h}" style="--c:${c};--t:${tx}"><span class="ge-num">0${n + 1}</span><div class="ge-f"><img src="/visuel/photo/met-${img}.webp?v=1" alt="" loading="lazy"><div class="ge-t"><i>→</i><b>${esc(t)}</b><span>${esc(d)}</span></div></div></a>`).join("")}</section>
<section class="ge-fin"><h2>Et si on faisait<br>du bruit ensemble&nbsp;?</h2><a href="/contact">Parlons de votre projet</a></section></div>
<style>${CSS}</style>
<script>(function(){var bs=[].slice.call(document.querySelectorAll('.ge-b')),fs=bs.map(function(b){return b.querySelector('.ge-f')}),st=bs.map(function(){return{v:0,x:0,mx:0,my:0,hx:0,hy:0}});
var ly=scrollY,vel=0,red=matchMedia('(prefers-reduced-motion: reduce)').matches;if(red)return;
bs.forEach(function(b,i){b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();st[i].mx=(e.clientX-r.left)/r.width-.5;st[i].my=(e.clientY-r.top)/r.height-.5});b.addEventListener('pointerleave',function(){st[i].mx=0;st[i].my=0})});
(function f(){var y=scrollY,d=y-ly;ly=y;vel+=(d-vel)*.25;
bs.forEach(function(b,i){var s=st[i],r=b.getBoundingClientRect(),c=(r.top+r.height/2)/innerHeight-.5,k=(i%2?1.25:.8);
var cible=Math.max(-60,Math.min(60,vel*k));s.v+=(cible-s.x)*.14;s.v*=.72;s.x+=s.v;s.hx+=(s.mx-s.hx)*.12;s.hy+=(s.my-s.hy)*.12;
var e=s.x/60,par=c*-22*k;
fs[i].style.setProperty('--o',(e>0?'100%':'0%'));
fs[i].style.transform='translate3d('+(s.hx*18)+'px,'+(par)+'px,0) skewY('+(e*7*(i%2?-1:1)+s.hx*4)+'deg) scale('+(1-Math.abs(e)*.08+Math.abs(s.hx)*.04)+','+(1+Math.abs(e)*.22)+') rotate('+(s.hx*3)+'deg)';});
requestAnimationFrame(f)})();})();</script>`;
}
