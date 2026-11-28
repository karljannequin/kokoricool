// Essai « La France vue d'en haut » (Karl, 28/11/2026, inspiré par l'esprit des sites en 3D) :
// on arrive sur une carte de France en relief, vue du dessus et penchée, qui bouge doucement.
// Des épingles se plantent : à Vendôme, nos vrais projets défilent ; ailleurs, « Et ici, votre projet ? ».
import { CARTE } from "./carte-donnees.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const PROJETS = [
  ["Un site de commande en ligne", "Speedy Pizz & Co"],
  ["Un jeu-concours par QR code", "ZeBooster"],
  ["Un site de réservation", "Hébergements insolites"],
  ["Une appli de pointage", "CONTROLATOR"],
  ["Le site d'un réseau immobilier", "Yellow Immo"],
];
const VOUS = ["Lille", "Strasbourg", "Lyon", "Marseille", "Bordeaux", "Rennes", "Toulouse", "Nice"];

const CSS = `
.ct{position:relative;min-height:calc(100vh - 74px);overflow:hidden;background:radial-gradient(ellipse at 70% 40%,#ffffff 0,#f3f6fd 45%,#e6ecf8 100%);font-family:Figtree,system-ui,sans-serif;color:#0b1a3f}
.ct *{box-sizing:border-box}
.ct-txt{position:relative;z-index:5;max-width:1060px;margin:0 auto;padding:60px 22px 0}
.ct-txt small{display:inline-flex;align-items:center;gap:8px;font:700 14px Figtree,sans-serif;color:#0b2a8a;background:#fff;border-radius:999px;padding:7px 14px;box-shadow:0 4px 14px rgba(11,26,63,.08)}
.ct-txt h1,.ct-txt h2{font:800 clamp(34px,4.4vw,58px)/1.04 Figtree,sans-serif;letter-spacing:-.04em;margin:18px 0 0;max-width:470px}
.ct-txt h1 em,.ct-txt h2 em{font-style:normal;color:#d7141a}
.ct-txt p{font:500 17px/1.6 Figtree,sans-serif;color:#5b6478;margin:18px 0 26px;max-width:400px}
.ct-bts{display:flex;gap:14px;flex-wrap:wrap}
.ct-bt{display:inline-block;background:#d7141a;color:#fff;text-decoration:none;font:800 16px Figtree,sans-serif;padding:15px 28px;border-radius:999px;box-shadow:0 10px 24px rgba(215,20,26,.25)}
.ct-bt.b{background:#fff;color:#0b1a3f;box-shadow:inset 0 0 0 2px #0b1a3f}
.ct-scene{position:absolute;inset:0;z-index:1;perspective:1500px;perspective-origin:62% 30%;pointer-events:none}
.ct-plan{position:absolute;left:67%;top:57%;width:min(740px,100vw);aspect-ratio:${CARTE.W}/${CARTE.H};transform-style:preserve-3d;transform:translate(-50%,-50%) rotateX(var(--rx,56deg)) rotateZ(var(--rz,-20deg));}
.ct-plan{animation:ct-arrive 1.4s cubic-bezier(.2,.9,.3,1)}@keyframes ct-arrive{from{transform:translate(-50%,-38%) rotateX(30deg) rotateZ(-45deg) scale(.7)}}
.ct-plan svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ct-sol{position:absolute;inset:-25%;border-radius:50%;background:radial-gradient(closest-side,rgba(11,42,138,.10),rgba(11,42,138,0));transform:translateZ(-30px)}
.ct-ep{position:absolute;width:0;height:0;transform-style:preserve-3d}
.ct-ep .om{position:absolute;left:-14px;top:-7px;width:28px;height:14px;border-radius:50%;background:rgba(11,26,63,.25);filter:blur(2px)}
.ct-up{position:absolute;left:0;top:0;transform-origin:0 0;transform:rotateZ(calc(-1 * var(--rz,-20deg))) rotateX(calc(-1 * var(--rx,56deg)));transform-style:preserve-3d}
.ct-pin{position:absolute;left:-17px;bottom:0;width:34px;height:46px;transform-origin:50% 100%;opacity:0}
.ct-pin svg{width:100%;height:100%;display:block;filter:drop-shadow(0 6px 6px rgba(11,26,63,.25))}
.ct-ep.vu .ct-pin{animation:ct-plante .7s cubic-bezier(.2,1.6,.4,1) both}
@keyframes ct-plante{from{opacity:0;transform:translateY(-120px) scale(.6)}to{opacity:1;transform:none}}
.ct-ep.vous .ct-pin{width:26px;height:36px;left:-13px}
.ct-ep.vous.vu .ct-pin{animation:ct-plante .7s cubic-bezier(.2,1.6,.4,1) both,ct-saute 2.6s 1s ease-in-out infinite}
@keyframes ct-saute{0%,80%,100%{transform:none}88%{transform:translateY(-10px)}}
.ct-carte{position:absolute;bottom:56px;left:0;transform:translateX(-50%);background:#fff;border-radius:16px;box-shadow:0 18px 40px rgba(11,26,63,.18);padding:12px 16px;white-space:nowrap;text-align:left;opacity:0;transition:opacity .4s,transform .5s cubic-bezier(.2,1.4,.4,1)}
.ct-carte:after{content:"";position:absolute;left:50%;bottom:-7px;width:14px;height:14px;background:#fff;transform:translateX(-50%) rotate(45deg);border-radius:3px}
.ct-carte small{display:block;font:800 11px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d7141a}
.ct-carte b{display:block;font:800 17px Figtree,sans-serif;margin-top:3px}
.ct-carte span{display:block;font:600 13px Figtree,sans-serif;color:#5b6478;margin-top:2px}
.ct-ep.on .ct-carte{opacity:1;transform:translateX(-50%) translateY(-4px)}
.ct-ep.vous .ct-carte{bottom:44px;padding:8px 12px}.ct-ep.vous .ct-carte b{font-size:14px}
.ct-ville{position:absolute;top:8px;left:0;transform:translateX(-50%);font:800 12px Figtree,sans-serif;color:#0b1a3f;background:rgba(255,255,255,.85);padding:2px 8px;border-radius:999px;white-space:nowrap;opacity:0;transition:opacity .4s}
.ct-ep.vu .ct-ville{opacity:1;transition-delay:.5s}
@media (max-width:900px){.ct{min-height:0;padding-bottom:20px}.ct-txt{padding-top:34px}.ct-scene{position:relative;height:78vw;min-height:330px;margin-top:10px;perspective-origin:50% 20%}.ct-plan{left:50%;top:50%;width:96vw}.ct-txt h1,.ct-txt h2{max-width:none}.ct-carte b{font-size:14px}.ct-carte{padding:9px 12px}.ct-ville{display:none}}
@media (prefers-reduced-motion:reduce){.ct *{animation:none!important}.ct-pin{opacity:1}}
`;

export function carteCorps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  const { W, H, out, deps, pos } = CARTE;
  const pct = ([x, y]) => `left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%`;
  const pinSvg = (c1, c2) => `<svg viewBox="0 0 34 46"><path d="M17 45C17 45 2 27 2 16.5A15 15 0 0 1 32 16.5C32 27 17 45 17 45Z" fill="${c1}"/><circle cx="17" cy="16.5" r="6.5" fill="${c2}"/></svg>`;
  // relief : la France est dessinée plusieurs fois, de plus en plus bas et foncée
  const couches = [6, 5, 4, 3, 2, 1].map((i) => `<path d="${out}" fill="${i > 3 ? "#9fb0d6" : "#c3cfe8"}" transform="translate(0 ${i * 3})"/>`).join("");
  const vous = VOUS.map((v, k) => `<div class="ct-ep vous" data-i="${k + 1}" style="${pct(pos[v])}"><span class="om"></span><div class="ct-up"><div class="ct-pin">${pinSvg("#ffffff", "#0b2a8a")}</div><div class="ct-carte"><small>${esc(v)}</small><b>Et ici, votre projet ?</b></div><span class="ct-ville">${esc(v)}</span></div></div>`).join("");
  return `<section class="ct" id="carte"><div class="ct-scene" aria-hidden="true"><div class="ct-plan"><div class="ct-sol"></div>
<svg viewBox="0 0 ${W} ${H}">${couches}<path d="${out}" fill="#fffaf2" stroke="#0b2a8a" stroke-width="2.5" stroke-linejoin="round"/><path d="${deps}" fill="none" stroke="#c9d3ea" stroke-width="1"/></svg>
<div class="ct-ep moi" data-i="0" style="${pct(pos["Vendôme"])}"><span class="om"></span><div class="ct-up"><div class="ct-pin">${pinSvg("#d7141a", "#ffffff")}</div><div class="ct-carte"><small>Vendôme · Ici, un projet Kokoricool</small><b class="pt">${esc(PROJETS[0][0])}</b><span class="pn">${esc(PROJETS[0][1])}</span></div></div></div>
${vous}</div></div>
<div class="ct-txt"><small>🇫🇷 Agence de com 100 % française</small><${T}>De Vendôme à toute la France, <em>on fait décoller votre com.</em></${T}><p>Sites, Google, pub, jeux-concours, automatisation et IA. Pas de vidéo (ça nous gonfle), pas de jargon (ça nous endort).</p><div class="ct-bts"><a class="ct-bt" href="#savoir">Voir ce qu'on sait faire</a><a class="ct-bt b" href="/contact">Parlons-en</a></div></div></section>
<style>${CSS}</style>
<script>(function(){var S=document.getElementById('carte');if(!S)return;var P=S.querySelector('.ct-plan'),eps=[].slice.call(S.querySelectorAll('.ct-ep')),moi=S.querySelector('.ct-ep.moi'),pr=${JSON.stringify(PROJETS)},k=0,v=0;
eps.forEach(function(e){var i=+e.dataset.i;setTimeout(function(){e.classList.add('vu')},900+i*350)});
setTimeout(function(){moi.classList.add('on')},1500);
setInterval(function(){k=(k+1)%pr.length;moi.classList.remove('on');setTimeout(function(){moi.querySelector('.pt').textContent=pr[k][0];moi.querySelector('.pn').textContent=pr[k][1];moi.classList.add('on')},450)},3200);
var vous=S.querySelectorAll('.ct-ep.vous');setInterval(function(){vous.forEach(function(e){e.classList.remove('on')});vous[v%vous.length].classList.add('on');v++},2200);
var t0=performance.now(),mx=0,my=0;S.addEventListener('mousemove',function(e){var r=S.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5});
(function boucle(t){var a=(t-t0)/1000;P.style.setProperty('--rz',(-20+Math.sin(a/4)*4+mx*6).toFixed(2)+'deg');P.style.setProperty('--rx',(56+my*-6).toFixed(2)+'deg');S.style.setProperty('--rz',P.style.getPropertyValue('--rz'));S.style.setProperty('--rx',P.style.getPropertyValue('--rx'));requestAnimationFrame(boucle)})(t0);
})();</script>`;
}
