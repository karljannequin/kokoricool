// Essai « Karl en vedette » (Karl, 28/11/2026 : « ça c'est vraiment moi, propose quelque chose ») :
// bandeau sombre, la vraie photo de Karl (fond noir) à droite, un grand mot manuscrit et le texte à gauche.
import { OFFRES } from "./boutique.js";

const fs = OFFRES.find((o) => o.cle === "site").formules[0];

const CSS = `
.kv{position:relative;background:#000;color:#fff;overflow:hidden;font-family:Figtree,system-ui,sans-serif}
.kv-in{position:relative;max-width:1060px;margin:0 auto;padding:0 22px;min-height:min(760px,calc(100vh - 74px));display:flex;align-items:center}
.kv-photo{position:absolute;right:-40px;bottom:0;height:100%;max-height:820px;aspect-ratio:1086/1448;background:url('/visuel/photo/karl.webp?v=1') center bottom/cover no-repeat;z-index:1;animation:kv-entre 1.4s cubic-bezier(.2,.9,.3,1) both}
.kv-photo:before,.kv-photo:after{content:"";position:absolute;pointer-events:none}.kv-photo:before{left:0;top:0;bottom:0;width:35%;background:linear-gradient(90deg,#000,rgba(0,0,0,0))}.kv-photo:after{left:0;right:0;bottom:0;height:22%;background:linear-gradient(0deg,#000,rgba(0,0,0,0))}
@keyframes kv-entre{from{opacity:0;transform:translateX(40px) scale(1.04)}}
.kv-lueur{position:absolute;right:8%;top:20%;width:520px;height:520px;border-radius:50%;background:radial-gradient(closest-side,rgba(11,42,138,.55),rgba(11,42,138,0));filter:blur(10px)}
.kv-lueur.r{right:30%;top:55%;width:360px;height:360px;background:radial-gradient(closest-side,rgba(215,20,26,.28),rgba(215,20,26,0))}
.kv-txt{position:relative;z-index:2;max-width:500px;padding:60px 0}
.kv-mot{font:700 clamp(64px,9vw,118px)/.9 Caveat,cursive;color:#fff;margin:0 0 6px;transform:rotate(-4deg);transform-origin:left;display:inline-block;animation:kv-ecrit 1.2s .3s cubic-bezier(.2,.9,.3,1) both}
.kv-mot em{font-style:normal;color:#ff3b43}
@keyframes kv-ecrit{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.kv-txt h1,.kv-txt h2{color:#fff;font:800 clamp(26px,3vw,38px)/1.15 Figtree,sans-serif;letter-spacing:-.025em;margin:14px 0 0}
.kv-txt p{font:500 17px/1.65 Figtree,sans-serif;color:rgba(255,255,255,.75);margin:16px 0 0;max-width:440px}
.kv-txt p b{color:#fff}
.kv-bts{display:flex;align-items:center;gap:22px;flex-wrap:wrap;margin-top:30px}
.kv-bt{display:inline-flex;gap:10px;align-items:center;background:#fff;color:#0b1a3f;text-decoration:none;font:800 16px Figtree,sans-serif;padding:16px 28px;border-radius:999px;transition:transform .2s,background .2s,color .2s}
.kv-bt span{font-weight:600;color:#7a8296}.kv-bt:hover{transform:translateY(-2px);background:#d7141a;color:#fff}.kv-bt:hover span{color:#ffd0d1}
.kv-lien{color:rgba(255,255,255,.7);text-decoration:none;font:700 15px Figtree,sans-serif}.kv-lien:hover{color:#fff}
.kv-sign{display:flex;align-items:center;gap:12px;margin-top:34px;font:600 14px Figtree,sans-serif;color:rgba(255,255,255,.6)}
.kv-sign i{font-style:normal;display:inline-block;width:34px;height:2px;background:#d7141a}
@media (max-width:860px){.kv-in{flex-direction:column;align-items:stretch;min-height:0;padding:0}.kv-photo{position:relative;right:auto;width:100%;height:auto;max-height:none;}.kv-photo:before{display:none}.kv-photo:after{height:40%}.kv-txt{padding:0 22px 50px;margin-top:-30px;max-width:none}.kv-lueur{display:none}}
`;

export function karlCorps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  return `<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" rel="stylesheet"><section class="kv"><div class="kv-in"><div class="kv-photo" role="img" aria-label="Karl, fondateur de Kokoricool, en sweat Kokoricool"></div>
<div class="kv-txt"><div class="kv-mot">Salut, moi c'est <em>Karl.</em></div><${T}>Et je vais faire décoller votre com.</${T}>
<p>Sites, Google, pub, jeux-concours, automatisation, IA. <b>Un seul interlocuteur : moi.</b> Une équipe française, le prix annoncé avant, et pas de vidéo (ça me gonfle).</p>
<div class="kv-bts"><a class="kv-bt" href="/offre/site">Commander mon site <span>dès ${fs.prix} €</span></a><a class="kv-lien" href="#savoir">Voir ce qu'on sait faire ↓</a></div>
<div class="kv-sign"><i></i>Karl, fondateur de Kokoricool</div></div></div></section><style>${CSS}</style>`;
}
