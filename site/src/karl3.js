// Essai « Karl sur fond flou » (Karl, 28/11/2026 : « le fond flou derrière est top », exemple d'un site américain) :
// grand bandeau, fond de bureau flou (fabriqué, à remplacer par une vraie photo floutée de Karl), Karl détouré à droite, texte blanc à gauche.
import { OFFRES } from "./boutique.js";
const fs = OFFRES.find((o) => o.cle === "site").formules[0];

const CSS = `
.k3{position:relative;overflow:hidden;background:#3a4660 url('/visuel/photo/fond-flou.webp?v=1') center/cover no-repeat;font-family:Figtree,system-ui,sans-serif;color:#fff}
.k3:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(11,26,63,.88) 0,rgba(11,26,63,.62) 42%,rgba(11,26,63,.12) 75%)}
.k3-in{position:relative;max-width:1060px;margin:0 auto;padding:0 22px;min-height:min(680px,calc(100vh - 74px));display:flex;align-items:center}
.k3-txt{position:relative;z-index:3;max-width:500px;padding:60px 0}
.k3-mot{font:700 clamp(40px,5vw,62px)/1 Caveat,cursive;color:#fff;transform:rotate(-3deg);transform-origin:left;display:inline-block}
.k3 h1,.k3 h2{font:900 clamp(40px,5.6vw,72px)/.95 Figtree,sans-serif;letter-spacing:-.02em;text-transform:uppercase;margin:6px 0 0;color:#fff}
.k3 h1 em,.k3 h2 em{font-style:normal;color:#ff3b43}
.k3 p{font:500 17px/1.65 Figtree,sans-serif;color:rgba(255,255,255,.85);margin:20px 0 0;max-width:450px}
.k3-bts{display:flex;align-items:center;gap:22px;flex-wrap:wrap;margin-top:28px}
.k3-bt{display:inline-flex;gap:10px;align-items:center;background:#d7141a;color:#fff;text-decoration:none;font:800 16px Figtree,sans-serif;padding:16px 28px;border-radius:999px;box-shadow:0 12px 26px rgba(215,20,26,.35);transition:transform .2s}
.k3-bt span{font-weight:600;opacity:.75}.k3-bt:hover{transform:translateY(-2px)}
.k3-lien{color:#fff;font:700 15px Figtree,sans-serif;text-decoration:underline;text-underline-offset:5px;text-decoration-color:rgba(255,255,255,.5)}
.k3-sign{display:flex;align-items:center;gap:12px;margin-top:30px;font:600 14px Figtree,sans-serif;color:rgba(255,255,255,.7)}.k3-sign i{width:34px;height:2px;background:#d7141a;display:inline-block}
.k3-photo{position:absolute;right:-30px;bottom:0;height:96%;aspect-ratio:1;z-index:2;background:url('/visuel/photo/karl-blanc.webp?v=2') right bottom/contain no-repeat;-webkit-mask:linear-gradient(to top,transparent 0,#000 12%),linear-gradient(to right,transparent 0,#000 10%);-webkit-mask-composite:source-in;mask:linear-gradient(to top,transparent 0,#000 12%),linear-gradient(to right,transparent 0,#000 10%);mask-composite:intersect;filter:drop-shadow(0 20px 40px rgba(0,0,0,.35));animation:k3-entre 1.2s cubic-bezier(.2,.9,.3,1) both}
@keyframes k3-entre{from{opacity:0;transform:translateX(40px)}}
.k3-bulle{position:absolute;z-index:4;right:0;top:16%;background:#fff;color:#0b1a3f;border-radius:18px 18px 6px 18px;box-shadow:0 18px 38px rgba(0,0,0,.25);padding:12px 16px;font:800 16px Figtree,sans-serif;animation:k3-flotte 4s ease-in-out infinite}
.k3-bulle small{display:block;font:600 12.5px Figtree,sans-serif;color:#5b6478;margin-top:2px}
.k3-tampon{position:absolute;z-index:4;right:30%;bottom:12%;background:#fff;color:#d7141a;border-radius:14px;padding:10px 14px;font:800 14px/1.2 Figtree,sans-serif;text-align:center;transform:rotate(-6deg);box-shadow:0 14px 28px rgba(0,0,0,.25)}
.k3-tampon b{display:block;font-size:19px}
@keyframes k3-flotte{50%{transform:translateY(-8px)}}
@media (max-width:860px){.k3:before{background:linear-gradient(0deg,rgba(11,26,63,.95) 0,rgba(11,26,63,.85) 45%,rgba(11,26,63,.15) 80%)}.k3-in{flex-direction:column;align-items:stretch;min-height:0;padding:0}
.k3-vis{position:relative;height:118vw;max-height:520px}.k3-photo{right:auto;left:50%;transform:translateX(-50%);height:100%;animation:none}.k3-bulle{right:12px;top:10%;font-size:14px}.k3-tampon{right:auto;left:14px;bottom:18%}
.k3-txt{padding:0 22px 50px;margin-top:-10px;max-width:none}}
`;

export function karl3Corps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  return `<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" rel="stylesheet"><section class="k3"><div class="k3-in">
<div class="k3-vis"><div class="k3-photo" role="img" aria-label="Karl, fondateur de Kokoricool, en sweat Kokoricool"></div>
<div class="k3-bulle">Salut, moi c'est Karl ! 👋<small>Fondateur de Kokoricool</small></div>
<div class="k3-tampon">Pas de vidéo<b>promis.</b></div></div>
<div class="k3-txt"><div class="k3-mot">on fait décoller</div><${T}>Votre <em>com.</em></${T}>
<p>Sites, Google, pub, jeux-concours, automatisation, IA. <b>Un seul interlocuteur : moi.</b> Une équipe française et le prix annoncé avant.</p>
<div class="k3-bts"><a class="k3-bt" href="/offre/site">Commander mon site <span>dès ${fs.prix} €</span></a><a class="k3-lien" href="#savoir">Voir ce qu'on sait faire</a></div>
<div class="k3-sign"><i></i>Karl, fondateur de Kokoricool</div></div></div></section><style>${CSS}</style>`;
}
