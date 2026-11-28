// Essai « Karl, version claire » (Karl, 28/11/2026 : « essaie autre chose ») :
// fond blanc, la photo de Karl dans un grand cadre arrondi bleu nuit, une bulle qui parle, le titre à gauche.
import { OFFRES } from "./boutique.js";
const fs = OFFRES.find((o) => o.cle === "site").formules[0];

const CSS = `
.k2{background:#fff;font-family:Figtree,system-ui,sans-serif;color:#0b1a3f}
.k2-in{max-width:1060px;margin:0 auto;padding:56px 22px 60px;display:grid;grid-template-columns:1.1fr .9fr;gap:50px;align-items:center}
.k2-sur{display:inline-flex;align-items:center;gap:8px;font:700 13.5px Figtree,sans-serif;color:#0b2a8a;background:#f1f4fb;border:1px solid #e3e8f3;border-radius:999px;padding:7px 14px}
.k2 h1,.k2 h2{font:800 clamp(36px,4.6vw,60px)/1.05 Figtree,sans-serif;letter-spacing:-.035em;margin:20px 0 0;color:#0b1a3f}
.k2 h1 em,.k2 h2 em{font-style:normal;color:#d7141a}
.k2 p{font:500 18px/1.6 Figtree,sans-serif;color:#5b6478;margin:20px 0 0;max-width:480px}
.k2-liste{list-style:none;margin:22px 0 0;padding:0;display:grid;gap:9px}
.k2-liste li{position:relative;padding-left:30px;font:600 16px Figtree,sans-serif}
.k2-liste li:before{content:"";position:absolute;left:0;top:2px;width:20px;height:20px;border-radius:50%;background:#d7141a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='%23fff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/13px no-repeat}
.k2-bts{display:flex;align-items:center;gap:22px;flex-wrap:wrap;margin-top:30px}
.k2-bt{display:inline-flex;gap:10px;align-items:center;background:#0b1a3f;color:#fff;text-decoration:none;font:800 16px Figtree,sans-serif;padding:16px 28px;border-radius:999px;box-shadow:0 12px 26px rgba(11,26,63,.22);transition:background .2s,transform .2s}
.k2-bt span{font-weight:600;opacity:.6}.k2-bt:hover{background:#d7141a;transform:translateY(-2px)}
.k2-lien{color:#0b1a3f;text-decoration:underline;text-underline-offset:5px;text-decoration-color:#d7141a;text-decoration-thickness:2px;font:800 15px Figtree,sans-serif}
.k2-vis{position:relative;padding:20px 10px 30px}
.k2-cadre{position:relative;border-radius:34px;overflow:hidden;background:#000;aspect-ratio:4/5;box-shadow:0 30px 60px rgba(11,26,63,.25);transform:rotate(2deg)}
.k2-cadre img{width:100%;height:100%;object-fit:cover;object-position:50% 30%;display:block}
.k2-cadre:after{content:"";position:absolute;left:0;right:0;bottom:0;height:8px;background:linear-gradient(90deg,#0b2a8a 33.3%,#fff 33.3% 66.6%,#d7141a 66.6%)}
.k2-bulle{position:absolute;left:-26px;top:34px;background:#fff;border-radius:20px 20px 20px 6px;box-shadow:0 18px 38px rgba(11,26,63,.18);padding:14px 18px;font:800 17px Figtree,sans-serif;color:#0b1a3f;transform:rotate(-4deg);animation:k2-bulle 4s ease-in-out infinite}
.k2-bulle small{display:block;font:600 13px Figtree,sans-serif;color:#5b6478;margin-top:2px}
@keyframes k2-bulle{50%{transform:rotate(-4deg) translateY(-8px)}}
.k2-tampon{position:absolute;right:-6px;bottom:6px;background:#d7141a;color:#fff;border-radius:16px;padding:12px 16px;font:800 14px/1.25 Figtree,sans-serif;text-align:center;transform:rotate(-6deg);box-shadow:0 14px 28px rgba(215,20,26,.3)}
.k2-tampon b{display:block;font-size:20px}
@media (max-width:860px){.k2-in{grid-template-columns:1fr;gap:20px;padding-top:30px}.k2-vis{max-width:360px;margin:0 auto;order:-1}.k2-bulle{left:-6px;font-size:15px}}
`;

export function karl2Corps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  return `<section class="k2"><div class="k2-in"><div>
<span class="k2-sur">🇫🇷 Agence de com 100 % française</span>
<${T}>Votre com, <em>je m'en occupe.</em></${T}>
<p>Je m'appelle Karl. J'ai créé Kokoricool pour que les commerçants, artisans et indépendants aient enfin une com qui fait du bruit, sans prise de tête.</p>
<ul class="k2-liste"><li>Un seul interlocuteur : moi</li><li>Le prix annoncé avant, sans surprise</li><li>Sites, Google, pub, jeux-concours, automatisation, IA</li></ul>
<div class="k2-bts"><a class="k2-bt" href="/offre/site">Commander mon site <span>dès ${fs.prix} €</span></a><a class="k2-lien" href="#savoir">Voir ce qu'on sait faire →</a></div></div>
<div class="k2-vis"><div class="k2-cadre"><img src="/visuel/photo/karl.webp?v=1" alt="Karl, fondateur de Kokoricool"></div>
<div class="k2-bulle">Salut, moi c'est Karl ! 👋<small>Fondateur de Kokoricool</small></div>
<div class="k2-tampon">Pas de vidéo<b>promis.</b></div></div></div></section><style>${CSS}</style>`;
}
