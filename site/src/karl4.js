// Essai « Karl, maquette de Karl » (Karl, 28/11/2026 : image faite par IA, « un truc comme ça mais qui fasse moins IA ») :
// fond : vraie photo de bureau (loft) floutée, libre de droits CC0 (rawpixel n° 3282681), assombrie, Karl détouré à gauche, à droite le titre avec un vrai coup de pinceau rouge, 5 métiers en icônes au trait, bouton rouge.
// Tout est en vrai texte (pas d'image avec du texte), sans effets brillants.
import { OFFRES } from "./boutique.js";
const fs = OFFRES.find((o) => o.cle === "site").formules[0];

const ICO = {
  site: '<rect x="5" y="7" width="22" height="14" rx="2"/><path d="M2 25h28"/>',
  seo: '<circle cx="14" cy="14" r="8"/><path d="M20 20l7 7"/>',
  res: '<path d="M10 14v13H5V14zM10 26h12a3 3 0 0 0 3-2.5l1.6-7A3 3 0 0 0 23.7 13H18V8a3 3 0 0 0-3-3l-5 9"/>',
  ia: '<rect x="8" y="8" width="16" height="16" rx="3"/><path d="M12 4v4M20 4v4M12 24v4M20 24v4M4 12h4M4 20h4M24 12h4M24 20h4"/><text x="16" y="19.5" font-size="8" font-weight="800" text-anchor="middle" fill="currentColor" stroke="none" font-family="Figtree,sans-serif">IA</text>',
  jeu: '<path d="M9 10h14a6 6 0 0 1 5.8 7.5l-1.2 4.6a3 3 0 0 1-5.1 1.3L19 20h-6l-3.5 3.4a3 3 0 0 1-5.1-1.3l-1.2-4.6A6 6 0 0 1 9 10z"/><path d="M10 14v4M8 16h4"/><circle cx="21" cy="15" r=".6"/><circle cx="23.5" cy="17.5" r=".6"/>',
};
const METIERS = [["site", "Sites internet", "/offre/site"], ["seo", "Référencement Google", "/offre/seo"], ["res", "Pub & réseaux sociaux", "/offre/pub"], ["ia", "IA & automatisations", "/offre/ia"], ["jeu", "Jeux & animations", "/offre/jeu"]];

const CSS = `
.k4{position:relative;overflow:hidden;background:#1a2235 url('/visuel/photo/fond-bureau.webp?v=1') center 40%/cover no-repeat;font-family:Figtree,system-ui,sans-serif;color:#fff}
.k4:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,16,36,.35),rgba(8,16,36,.72) 50%,rgba(8,16,36,.6))}
.k4-in{position:relative;max-width:1180px;margin:0 auto;padding:0 22px;min-height:min(640px,calc(100vh - 74px));display:grid;grid-template-columns:.8fr 1.2fr;align-items:center}
.k4-vis{position:relative;align-self:end;height:100%;min-height:560px}
.k4-photo{position:absolute;left:-60px;right:-40px;bottom:0;top:30px;background:url('/visuel/photo/karl-blanc.webp?v=2') left bottom/contain no-repeat;-webkit-mask:linear-gradient(to top,transparent 0,#000 10%),linear-gradient(to right,transparent 0,#000 8%);-webkit-mask-composite:source-in;mask:linear-gradient(to top,transparent 0,#000 10%),linear-gradient(to right,transparent 0,#000 8%);mask-composite:intersect}
.k4-txt{position:relative;z-index:2;text-align:center;padding:50px 0}
.k4 h1,.k4 h2{margin:0;font:900 clamp(34px,4.4vw,60px)/1.08 Figtree,sans-serif;letter-spacing:-.03em;color:#fff}
.k4-pin{position:relative;display:inline-block;padding:4px 22px 10px;margin-top:6px;z-index:0}
.k4-pin svg{position:absolute;inset:-4px -10px -2px;width:calc(100% + 20px);height:calc(100% + 6px);z-index:-1}
.k4-trait{display:block;margin:4px auto 0;width:min(340px,60%);height:14px}
.k4-met{display:flex;justify-content:center;margin:30px auto 0;max-width:620px}
.k4-met a{flex:1;color:#fff;text-decoration:none;padding:6px 8px;border-left:1px solid rgba(255,255,255,.25);font:700 14.5px/1.25 Figtree,sans-serif;transition:color .2s}
.k4-met a:first-child{border-left:0}.k4-met a:hover{color:#ff8c90}
.k4-met svg{display:block;width:40px;height:40px;margin:0 auto 8px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.k4-bt{display:inline-flex;white-space:nowrap;gap:12px;align-items:center;margin-top:34px;background:#d7141a;color:#fff;text-decoration:none;font:800 18px Figtree,sans-serif;padding:17px 34px;border-radius:999px;transition:background .2s,transform .2s}
.k4-bt span{font-weight:600;opacity:.8;font-size:15px}.k4-bt:hover{background:#b80f14;transform:translateY(-2px)}
.k4-note{margin:14px 0 0;font:500 14px/1.5 Figtree,sans-serif;color:rgba(255,255,255,.7)}
@media (max-width:900px){.k4-in{grid-template-columns:1fr;padding:0}.k4-txt{padding:40px 18px 10px;order:-1}.k4-vis{min-height:0;height:96vw;max-height:460px}.k4-photo{left:50%;right:auto;top:0;width:96vw;max-width:460px;transform:translateX(-50%);background-position:center bottom}
.k4-met{flex-wrap:wrap;gap:14px 0}.k4-met a{flex:0 0 33.3%;border-left:0;font-size:13px}.k4-met svg{width:34px;height:34px}.k4-bt{font-size:16px;padding:15px 22px;gap:8px}.k4-bt span{font-size:13px}}
`;

export function karl4Corps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  const pinceau = `<svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path fill="#d7141a" d="M14 30 C90 14 210 22 300 16 C400 10 500 12 588 8 L580 30 L596 44 L584 62 L592 84 L574 100 C470 108 380 104 290 110 C190 116 100 108 20 112 L28 92 L8 78 L22 60 L6 46 Z"/></svg>`;
  return `<section class="k4"><div class="k4-in">
<div class="k4-vis"><div class="k4-photo" role="img" aria-label="Karl, fondateur de Kokoricool, bras croisés en sweat Kokoricool"></div></div>
<div class="k4-txt"><${T}>Nous allons faire<br><span class="k4-pin">${pinceau}décoller votre com !</span></${T}>
<svg class="k4-trait" viewBox="0 0 340 14" aria-hidden="true"><path d="M4 10 C80 2 220 0 336 6" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>
<nav class="k4-met">${METIERS.map(([k, t, h]) => `<a href="${h}"><svg viewBox="0 0 32 32">${ICO[k]}</svg>${t}</a>`).join("")}</nav>
<a class="k4-bt" href="/offre/site">Commander mon site <span>dès ${fs.prix} €</span> →</a>
<p class="k4-note">Prix annoncé avant · Une équipe 100 % française · Pas de vidéo (ça nous gonfle)</p></div>
</div></section><style>${CSS}</style>`;
}
