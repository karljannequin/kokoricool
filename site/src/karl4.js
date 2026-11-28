// Essai « Karl, maquette de Karl » (Karl, 28/11/2026 : image faite par IA, « un truc comme ça mais qui fasse moins IA ») :
// fond : vraie photo de bureau (loft) floutée, libre de droits CC0 (rawpixel n° 3282681), assombrie, Karl détouré à gauche, à droite le titre avec un vrai coup de pinceau rouge, 5 métiers en icônes au trait, bouton rouge.
// Tout est en vrai texte (pas d'image avec du texte), sans effets brillants.
import { OFFRES } from "./boutique.js";
import { LOGO } from "./agence.js";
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
.k4:before{content:"";position:absolute;inset:0;background:radial-gradient(260px 120px at 88% 18%,rgba(255,196,120,.45),rgba(255,196,120,0)),radial-gradient(200px 110px at 6% 30%,rgba(255,190,110,.3),rgba(255,190,110,0)),linear-gradient(90deg,rgba(10,16,30,.55),rgba(10,16,30,.8) 45%,rgba(10,16,30,.72))}
header.top{display:none}
.k4-nav{position:relative;z-index:5;background:#fff;box-shadow:0 2px 14px rgba(0,0,0,.12)}
.k4-nav-in{max-width:1240px;margin:0 auto;padding:0 22px;height:84px;display:flex;align-items:center;justify-content:space-between;gap:20px}
.k4-nav .lk{font-size:40px}
.k4-nav nav{display:flex;align-items:center;gap:30px}
.k4-nav nav a{color:#0b1a3f;text-decoration:none;font:700 16.5px Figtree,sans-serif;padding:6px 0;border-bottom:3px solid transparent}
.k4-nav nav a.on{border-color:#d7141a}.k4-nav nav a:hover{color:#d7141a}
.k4-nav nav a.k4-devis{display:inline-flex;align-items:center;gap:10px;background:#d7141a;color:#fff;border:0;padding:13px 24px;border-radius:999px;box-shadow:0 8px 18px rgba(215,20,26,.3)}
.k4-nav nav a.k4-devis:hover{background:#b80f14;color:#fff}
.k4-fus{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@media (max-width:1000px){.k4-nav nav a:not(.k4-devis){display:none}.k4-nav-in{height:68px}.k4-nav .lk{font-size:30px}.k4-nav nav a.k4-devis{padding:10px 16px;font-size:14px;white-space:nowrap}.k4 h1,.k4 h2{font-size:31px}.k4-pin{padding:4px 14px 8px}}
.k4-in{position:relative;max-width:1240px;margin:0 auto;padding:0 22px;min-height:min(660px,calc(100vh - 74px));display:grid;grid-template-columns:.85fr 1.15fr;align-items:center}
.k4-vis{position:relative;align-self:end;height:100%;min-height:560px}
.k4-photo{position:absolute;left:-90px;right:-70px;bottom:0;top:0;background:url('/visuel/photo/karl-blanc.webp?v=2') left bottom/contain no-repeat;-webkit-mask:linear-gradient(to top,transparent 0,#000 6%);mask:linear-gradient(to top,transparent 0,#000 6%);filter:drop-shadow(0 20px 40px rgba(0,0,0,.45))}
.k4-txt{position:relative;z-index:2;text-align:center;padding:50px 0}
.k4 h1,.k4 h2{margin:0;font:italic 900 clamp(36px,4.8vw,66px)/1.08 Figtree,sans-serif;letter-spacing:-.02em;color:#fff;text-shadow:0 4px 20px rgba(0,0,0,.35);transform:rotate(-2deg)}
.k4-pin{position:relative;display:inline-block;padding:4px 22px 10px;margin-top:6px;z-index:0}
.k4-pin svg{position:absolute;inset:-4px -10px -2px;width:calc(100% + 20px);height:calc(100% + 6px);z-index:-1}
.k4-trait{display:block;margin:4px auto 0;width:min(340px,60%);height:14px}
.k4-met{display:flex;justify-content:center;margin:30px auto 0;max-width:620px}
.k4-met a{flex:1;color:#fff;text-decoration:none;padding:6px 8px;border-left:1px solid rgba(255,255,255,.25);font:700 14.5px/1.25 Figtree,sans-serif;transition:color .2s}
.k4-met a:first-child{border-left:0}.k4-met a:hover{color:#ff8c90}
.k4-met svg{display:block;width:40px;height:40px;margin:0 auto 8px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.k4-bt{display:inline-flex;white-space:nowrap;gap:14px;align-items:center;margin-top:34px;background:linear-gradient(180deg,#e8222a,#c40f15);color:#fff;text-decoration:none;font:800 21px Figtree,sans-serif;padding:18px 40px;box-shadow:0 14px 30px rgba(215,20,26,.4);border-radius:999px;transition:background .2s,transform .2s}
.k4-bt span{font-weight:600;opacity:.8;font-size:15px}.k4-bt:hover{background:#b80f14;transform:translateY(-2px)}
.k4-fus-g{width:26px;height:26px}
.k4-note{margin:16px 0 0;font:italic 500 15px/1.5 Figtree,sans-serif;color:rgba(255,255,255,.85)}
@media (max-width:900px){.k4-in{grid-template-columns:1fr;padding:0}.k4-txt{padding:40px 18px 10px;order:-1}.k4-vis{min-height:0;height:96vw;max-height:460px}.k4-photo{left:50%;right:auto;top:0;width:96vw;max-width:460px;transform:translateX(-50%);background-position:center bottom}
.k4-met{flex-wrap:wrap;gap:14px 0}.k4-met a{flex:0 0 33.3%;border-left:0;font-size:13px}.k4-met svg{width:34px;height:34px}.k4-bt{font-size:16px;padding:15px 22px;gap:8px}.k4-bt span{font-size:13px}}
`;

export function karl4Corps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  const pinceau = `<svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path fill="#c40f15" opacity=".55" d="M2 40 L40 26 L120 20 L250 14 L400 8 L560 4 L598 12 L586 26 L600 40 L580 50 L596 66 L572 74 L590 90 L560 104 L420 110 L260 116 L110 114 L18 118 L32 104 L4 96 L26 86 L0 72 L22 62 L6 52 Z"/><path fill="#e01219" d="M14 34 C90 18 220 22 320 14 C420 8 500 10 584 6 L574 24 L594 34 L576 46 L592 58 L570 66 L588 80 L566 90 L580 100 C480 106 380 102 290 108 C190 114 100 106 22 110 L34 98 L10 90 L28 80 L6 70 L26 60 L4 50 L24 44 Z"/><path d="M60 30 L300 22 M120 100 L420 96 M380 16 L560 12" stroke="#ff4a50" stroke-width="2" opacity=".5"/></svg>`;
  return `<div class="k4-nav"><div class="k4-nav-in"><a href="/" aria-label="Kokoricool, accueil" style="text-decoration:none">${LOGO}</a><nav><a class="on" href="/">Accueil</a><a href="#savoir">Nos services</a><a href="/offre/site">Nos offres</a><a href="/#realisations">Réalisations</a><a href="/contact">Contact</a><a class="k4-devis" href="/contact"><svg class="k4-fus" viewBox="0 0 24 24"><path d="M14 4c3-1 5-1 6 0 1 1 1 3 0 6l-6 6-4-4z"/><path d="M10 12l-4 1-3 3 4 1M12 14l-1 4-3 3-1-4"/><circle cx="16" cy="8" r="1.5"/></svg>Demander un devis</a></nav></div></div><section class="k4"><div class="k4-in">
<div class="k4-vis"><div class="k4-photo" role="img" aria-label="Karl, fondateur de Kokoricool, bras croisés en sweat Kokoricool"></div></div>
<div class="k4-txt"><${T}>Nous allons faire<br><span class="k4-pin">${pinceau}décoller votre com&nbsp;!</span></${T}>
<svg class="k4-trait" viewBox="0 0 340 14" aria-hidden="true"><path d="M4 10 C80 2 220 0 336 6" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>
<nav class="k4-met">${METIERS.map(([k, t, h]) => `<a href="${h}"><svg viewBox="0 0 32 32">${ICO[k]}</svg>${t}</a>`).join("")}</nav>
<a class="k4-bt" href="/contact"><svg class="k4-fus k4-fus-g" viewBox="0 0 24 24"><path d="M14 4c3-1 5-1 6 0 1 1 1 3 0 6l-6 6-4-4z"/><path d="M10 12l-4 1-3 3 4 1M12 14l-1 4-3 3-1-4"/><circle cx="16" cy="8" r="1.5"/></svg>Lancer mon projet →</a>
<p class="k4-note">(et dire que je ne touche rien pour cette pub, c'est frustrant ! 😉)</p></div>
</div></section><style>${CSS}</style>`;
}

// Suite de la page (Karl, 28/11/2026 : « ce que nous savons faire, qui sommes-nous, d'où venons-nous, nos objectifs, notre différence »).
// Uniquement des faits vrais : Karl est commerçant (pizzeria, hébergements insolites, immobilier), nos outils tournent d'abord chez nous.
const ICO2 = { ...ICO, pub: ICO.res, auto: '<path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M7.5 24.5l2.8-2.8M21.7 10.3l2.8-2.8"/><circle cx="16" cy="16" r="5"/>' };
const SAVOIR = [
  ["site", "Sites internet", "Beau, rapide, et il bosse même quand vous dormez.", `dès ${fs.prix} €`, "/offre/site"],
  ["seo", "Référencement Google", "La page 1. La page 12, on la laisse aux autres.", "sur devis", "/offre/seo"],
  ["pub", "Pub & réseaux sociaux", "On fait parler de vous. En bien, évidemment.", "sur devis", "/offre/pub"],
  ["jeu", "Jeux-concours", "Ils jouent, ils gagnent, ils reviennent.", "sur devis", "/offre/jeu"],
  ["auto", "Automatisation", "Ça part tout seul. Vous, vous partez en week-end.", "sur devis", "/offre/auto"],
  ["ia", "Intelligence artificielle", "Répond à vos clients à 23 h. Sans faire la tête.", "sur devis", "/offre/ia"],
];
const DIFF = [
  ["On est commerçants, comme vous", "On sait ce que c'est, un samedi de rush. On ne vous vend que ce qu'on utilise chez nous."],
  ["L'IA fait le boulot, un humain garantit le résultat", "L'IA nous rend rapides et abordables. Karl vérifie tout et reste votre seul interlocuteur."],
  ["Le prix annoncé avant", "Pas de devis à rallonge, pas de surprise après. Vous savez ce que vous payez."],
  ["100 % français, 0 % jargon", "Une équipe française, des mots simples. Et pas de vidéo (ça nous gonfle)."],
];

const CSS2 = `
.k5{background:#fff;color:#0b1a3f;font-family:Figtree,system-ui,sans-serif}
.k5-w{max-width:1060px;margin:0 auto;padding:70px 22px 0}
.k5-sur{font:700 26px/1 Caveat,cursive;color:#d7141a;transform:rotate(-2deg);display:inline-block}
.k5 h2{font:900 clamp(28px,3.4vw,42px)/1.1 Figtree,sans-serif;letter-spacing:-.03em;margin:4px 0 0}
.k5-intro{font:500 17px/1.6 Figtree,sans-serif;color:#5b6478;margin:12px 0 0;max-width:620px}
.k5-g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:28px}
.k5-c{display:block;text-decoration:none;color:inherit;background:#f6f8fc;border-radius:20px;padding:22px;transition:transform .2s,box-shadow .2s,background .2s}
.k5-c:hover{transform:translateY(-3px);background:#fff;box-shadow:0 16px 36px rgba(11,26,63,.1)}
.k5-c svg{width:34px;height:34px;fill:none;stroke:#0b2a8a;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.k5-c svg text{fill:#0b2a8a}
.k5-c b{display:block;font:800 18px Figtree,sans-serif;margin-top:12px}
.k5-c p{font:500 15px/1.5 Figtree,sans-serif;color:#5b6478;margin:6px 0 0}
.k5-c i{display:inline-block;font:800 13px Figtree,sans-serif;font-style:normal;color:#d7141a;margin-top:12px}
.k5-qui{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:28px}
.k5-bloc{border-radius:22px;padding:26px}
.k5-bloc h3{font:800 13px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;margin:0;color:#d7141a}
.k5-bloc p{font:500 16.5px/1.65 Figtree,sans-serif;margin:10px 0 0;color:#2a3550}
.k5-bloc.a{background:#f6f8fc}.k5-bloc.b{background:#0b1a3f;color:#fff}.k5-bloc.b p{color:rgba(255,255,255,.85)}.k5-bloc.b h3{color:#ff8c90}
.k5-tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.k5-tags span{font:700 13px Figtree,sans-serif;background:#fff;border:1px solid #e3e8f3;border-radius:999px;padding:5px 12px}
.k5-d{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:28px}
.k5-d div{border-top:3px solid #d7141a;padding-top:14px}
.k5-d div:nth-child(2){border-color:#0b2a8a}
.k5-d b{display:block;font:800 17px/1.25 Figtree,sans-serif}
.k5-d p{font:500 14.5px/1.55 Figtree,sans-serif;color:#5b6478;margin:8px 0 0}
.k5-fin{text-align:center;padding:60px 22px 70px}
.k5-fin a{display:inline-flex;gap:10px;background:#d7141a;color:#fff;text-decoration:none;font:800 17px Figtree,sans-serif;padding:16px 30px;border-radius:999px}
@media (max-width:860px){.k5-g{grid-template-columns:1fr 1fr;gap:10px}.k5-c{padding:16px}.k5-c p{font-size:13.5px}.k5-qui{grid-template-columns:1fr}.k5-d{grid-template-columns:1fr 1fr}.k5-w{padding-top:50px}}
`;

export function karl4Suite() {
  return `<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" rel="stylesheet"><div class="k5">
<section class="k5-w" id="savoir"><span class="k5-sur">ce que nous savons faire</span><h2>Six métiers. Un seul interlocuteur.</h2>
<div class="k5-g">${SAVOIR.map(([k, t, p, prix, h]) => `<a class="k5-c" href="${h}"><svg viewBox="0 0 32 32">${ICO2[k]}</svg><b>${t}</b><p>${p}</p><i>${prix} →</i></a>`).join("")}</div></section>
<section class="k5-w"><span class="k5-sur">qui sommes-nous ?</span><h2>Des commerçants qui font de la com. Pas l'inverse.</h2>
<div class="k5-qui"><div class="k5-bloc a"><h3>D'où on vient</h3><p>Je m'appelle Karl. Avant d'être une agence, on est des entrepreneurs : une pizzeria, des hébergements insolites, de l'immobilier. Pour faire tourner nos propres affaires, on a construit nos outils : sites, jeux-concours, pointage, avis Google. Ça marche chez nous, alors on le propose à vous.</p>
<div class="k5-tags"><span>Speedy Pizz</span><span>Hébergements insolites</span><span>ZeBooster</span><span>CONTROLATOR</span></div></div>
<div class="k5-bloc b"><h3>Où on va</h3><p>Donner à chaque commerçant, artisan et indépendant de France une com de grande marque, au prix d'un petit commerce. L'IA change tout : elle va remplacer beaucoup d'agences. Nous, on s'en sert pour aller plus vite et coûter moins cher, en gardant ce qu'aucune machine ne remplace : la confiance, le terrain et le résultat.</p></div></div></section>
<section class="k5-w"><span class="k5-sur">notre différence</span><h2>Pourquoi nous, et pas une autre agence ?</h2>
<div class="k5-d">${DIFF.map(([t, p]) => `<div><b>${t}</b><p>${p}</p></div>`).join("")}</div></section>
<div class="k5-fin"><a href="/offre/site">Commander mon site · dès ${fs.prix} € →</a></div>
</div><style>${CSS2}</style>`;
}
