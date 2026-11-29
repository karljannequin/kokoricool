// Essai « Votre communication fait la gueule ? » (Karl, 29/11/2026, sa 3e maquette) :
// bandeau bleu nuit, la tête de Karl qui fait la moue à gauche, fusée néon à droite, accroche en pinceaux,
// 3 bénéfices, bouton « Réveiller ma communication », puis « Nos métiers » en 6 cartes photo + prix.
// Images des cartes tirées de la maquette de Karl, sans logos de marques (Google, réseaux sociaux retirés).
import { LOGO } from "./agence.js";
import { karl5Bas } from "./karl5.js";

const CARTES = [
  ["site", "Création de<br>sites internet", "Dès 499 € HT"],
  ["seo", "Référencement<br>Google &amp; IA", "Dès 99 € HT / mois"],
  ["pub", "Campagnes<br>publicitaires", "Dès 149 € HT / mois"],
  ["visuels", "Création<br>graphique &amp; vidéo", "Dès 99 € HT"],
  ["ia", "Automatisations<br>&amp; Intelligence Artificielle", "Dès 99 € HT / mois"],
  ["jeu", "Jeux-concours<br>&amp; animations digitales", "Dès 49 € HT / mois"],
];
const FUS = '<svg class="k7-fus" viewBox="0 0 24 24"><path d="M14 4c3-1 5-1 6 0 1 1 1 3 0 6l-6 6-4-4z"/><path d="M10 12l-4 1-3 3 4 1M12 14l-1 4-3 3-1-4"/><circle cx="16" cy="8" r="1.5"/></svg>';
const BROSSE = (c) => `<svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path fill="${c}" d="M14 34 C90 18 220 22 320 14 C420 8 500 10 584 6 L574 24 L594 34 L576 46 L592 58 L570 66 L588 80 L566 90 L580 100 C480 106 380 102 290 108 C190 114 100 106 22 110 L34 98 L10 90 L28 80 L6 70 L26 60 L4 50 L24 44 Z"/></svg>`;
const NEON = `<svg class="k7-neon" viewBox="0 0 200 220" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">
<g class="k7-n1" stroke="#ff2a3d" stroke-width="7"><path d="M150 20 C120 30 90 60 72 98 L102 128 C140 110 170 80 180 50 Z"/><path d="M72 98 L48 96 L30 118 L62 120"/><path d="M102 128 L104 152 L82 170 L80 138"/></g>
<g stroke="#ff8a98" stroke-width="2.5"><path d="M150 20 C120 30 90 60 72 98 L102 128 C140 110 170 80 180 50 Z"/></g>
<g class="k7-n2" stroke="#2d7bff" stroke-width="7"><circle cx="132" cy="68" r="14"/><path d="M82 108 L92 118"/></g>
<g stroke="#a9c8ff" stroke-width="2.5"><circle cx="132" cy="68" r="14"/></g>
<g class="k7-n3" stroke="#ffb02e" stroke-width="6"><path d="M66 134 C52 150 46 170 40 196 C62 186 78 172 88 154"/><path d="M62 148 C54 160 52 170 50 182"/></g></g></svg>`;
const BOUDE = `<svg class="k7-boude" viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M12 14 L24 22M48 14 L36 22"/><path d="M16 46 C24 36 36 36 44 46"/><path d="M20 26 v2M40 26 v2" stroke-width="5"/></g></svg>`;
const TRAITS = `<svg class="k7-traits" viewBox="0 0 40 40" aria-hidden="true"><g stroke="#ff2a3d" stroke-width="4" stroke-linecap="round"><path d="M6 10 L30 4M4 20 L32 20M6 30 L30 36"/></g></svg>`;

const CSS = `
header.top{display:none}
.k7n{position:relative;z-index:6;background:#fff;border-bottom:1px solid #e9edf4}
.k7n-in{max-width:1280px;margin:0 auto;padding:0 22px;height:80px;display:flex;align-items:center;justify-content:space-between;gap:18px}
.k7n .lk{font-size:40px}
.k7n nav{display:flex;align-items:center;gap:26px}
.k7n nav a{color:#0b1a3f;text-decoration:none;font:italic 800 16px Figtree,sans-serif;padding:6px 0;border-bottom:3px solid transparent;white-space:nowrap}
.k7n nav a.on{border-color:#d7141a}.k7n nav a:hover{color:#d7141a}
.k7n nav a.dv{display:inline-flex;align-items:center;gap:9px;background:#e8141c;color:#fff;border:0;padding:12px 22px;border-radius:999px;box-shadow:0 8px 18px rgba(215,20,26,.3)}
.k7-fus{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@media (max-width:1100px){.k7n nav a:not(.dv){display:none}.k7n-in{height:66px}.k7n .lk{font-size:30px}.k7n nav a.dv{padding:10px 16px;font-size:14px}}

.k7{position:relative;overflow:hidden;color:#fff;font-family:Figtree,system-ui,sans-serif;background:radial-gradient(260px 200px at 4% 12%,rgba(255,170,80,.35),transparent 70%),radial-gradient(420px 300px at 92% 80%,rgba(255,150,60,.18),transparent 70%),radial-gradient(600px 400px at 60% 40%,#14306f,transparent 75%),#0a1838}
.k7:before{content:"";position:absolute;inset:0;background:radial-gradient(6px 6px at 12% 30%,rgba(255,210,140,.7),transparent),radial-gradient(10px 10px at 88% 18%,rgba(255,210,140,.5),transparent),radial-gradient(8px 8px at 95% 62%,rgba(255,210,140,.45),transparent),radial-gradient(14px 14px at 80% 88%,rgba(255,200,120,.35),transparent);filter:blur(2px)}
.k7-in{position:relative;max-width:1280px;margin:0 auto;padding:0 22px;min-height:560px;display:grid;grid-template-columns:.62fr 1.7fr .38fr;align-items:center;position:static}
.k7-karl{position:static}
.k7-karl div{position:absolute;left:0;top:0;bottom:0;width:36vw;max-width:560px;height:100%;background:url('/visuel/photo/karl-moue.webp?v=2') left bottom/contain no-repeat}
.k7-txt{position:relative;z-index:2;text-shadow:0 2px 16px rgba(10,24,56,.5);text-align:center;padding:34px 0 40px}
.k7-sur{display:flex;align-items:center;justify-content:center;gap:16px;font:italic 700 clamp(15px,1.5vw,22px) Figtree,sans-serif;letter-spacing:.06em}
.k7-sur:before,.k7-sur:after{content:"";width:70px;height:2px;background:rgba(255,255,255,.75)}
.k7 h1,.k7 h2{margin:6px 0 0;font:italic 900 clamp(36px,4.3vw,66px)/1 Figtree,sans-serif;letter-spacing:-.02em;color:#fff}
.k7-l2{position:relative;display:inline-flex;align-items:center;gap:10px;margin-top:4px}
.k7-pin{position:relative;display:inline-block;padding:4px 30px 14px;z-index:0;transform:rotate(-3deg)}
.k7-pin svg{position:absolute;inset:-6px -14px -4px;width:calc(100% + 28px);height:calc(100% + 10px);z-index:-1}
.k7-boude{width:clamp(36px,3.6vw,54px);height:auto}
.k7-traits{position:absolute;left:-46px;top:30%;width:38px}
.k7-sous{position:relative;display:inline-block;margin-top:10px;padding:10px 34px 16px;color:#0b1a3f;font:italic 900 clamp(22px,2.7vw,40px)/1.1 Figtree,sans-serif;transform:rotate(-2deg);z-index:0}
.k7-sous svg{position:absolute;inset:-4px -14px -4px;width:calc(100% + 28px);height:calc(100% + 8px);z-index:-1}
.k7-sous u{text-decoration:none;background:linear-gradient(transparent 82%,#e8141c 82% 94%,transparent 94%)}
.k7-ben{display:flex;justify-content:center;flex-wrap:nowrap;gap:6px 0;margin-top:22px;font:italic 800 clamp(15px,1.5vw,20px) Figtree,sans-serif}
.k7-ben span{white-space:nowrap;display:inline-flex;align-items:center;gap:10px;padding:0 20px;border-left:2px solid rgba(255,255,255,.5)}.k7-ben span:first-child{border-left:0}
.k7-ben i{width:30px;height:30px;border-radius:50%;background:#e8141c;box-shadow:0 0 14px rgba(232,20,28,.7);position:relative;flex:none}
.k7-ben i:after{content:"";position:absolute;left:10px;top:6px;width:7px;height:13px;border-right:3px solid #fff;border-bottom:3px solid #fff;transform:rotate(45deg)}
.k7-bt{white-space:nowrap;display:inline-flex;align-items:center;gap:14px;margin-top:26px;background:linear-gradient(180deg,#f0222a,#c90e15);color:#fff;text-decoration:none;font:italic 900 clamp(18px,2vw,26px) Figtree,sans-serif;padding:15px 40px;border-radius:999px;border:3px solid #fff;box-shadow:0 0 0 3px #e8141c,0 0 28px rgba(232,20,28,.65);transition:transform .2s}
.k7-bt:hover{transform:translateY(-2px)}.k7-bt .k7-fus{width:30px;height:30px}
.k7-ciel{position:relative;align-self:stretch}
.k7-neon{position:absolute;right:0;top:40px;width:100%;max-width:220px}
.k7-n1{filter:drop-shadow(0 0 6px #ff2a3d) drop-shadow(0 0 14px #ff2a3d)}.k7-n2{filter:drop-shadow(0 0 6px #2d7bff) drop-shadow(0 0 14px #2d7bff)}.k7-n3{filter:drop-shadow(0 0 6px #ffb02e) drop-shadow(0 0 12px #ff7a00);animation:k7-flam 1.6s ease-in-out infinite}
@keyframes k7-flam{50%{opacity:.6}}

.k7m{background:#fff;padding:34px 0 50px;font-family:Figtree,system-ui,sans-serif}
.k7m-in{max-width:1280px;margin:0 auto;padding:0 22px}
.k7m-t{display:flex;align-items:center;gap:30px;flex-wrap:wrap}
.k7m h2{margin:0;display:flex;align-items:center;gap:16px;font:italic 900 clamp(38px,4.4vw,64px)/1 Figtree,sans-serif;letter-spacing:-.02em;color:#0b1a3f}
.k7m h2 svg{width:clamp(30px,3vw,44px)}.k7m h2 svg:last-child{transform:scaleX(-1)}
.k7m-t p{margin:0;font:italic 800 clamp(16px,1.6vw,22px) Figtree,sans-serif;color:#0b1a3f;padding-bottom:8px;background:linear-gradient(90deg,transparent 18%,#e8141c 18% 48%,transparent 48%) bottom/100% 3px no-repeat}
.k7m-g{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-top:26px}
.k7c{display:flex;flex-direction:column;background:#fff;border-radius:20px;overflow:hidden;text-decoration:none;color:#0b1a3f;box-shadow:0 10px 26px rgba(11,26,63,.12);transition:transform .2s,box-shadow .2s}
.k7c:hover{transform:translateY(-5px);box-shadow:0 18px 36px rgba(11,26,63,.18)}
.k7c img{width:100%;aspect-ratio:243/160;object-fit:cover;display:block}
.k7c b{flex:1;display:flex;align-items:center;justify-content:center;text-align:center;padding:12px 8px 6px;font:italic 800 clamp(15px,1.45vw,21px)/1.12 Figtree,sans-serif;letter-spacing:-.01em}
.k7c span{position:relative;align-self:center;margin:6px 0 18px;padding:8px 22px 10px;color:#fff;font:italic 800 clamp(13px,1.2vw,17px) Figtree,sans-serif;white-space:nowrap;z-index:0;transform:rotate(-3deg)}
.k7c span svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.k7c i{display:block;text-align:center;font:700 12.5px Figtree,sans-serif;font-style:normal;color:#d7141a;margin:-8px 0 14px}

@media (max-width:1000px){.k7-in{grid-template-columns:1fr;padding:0;min-height:0}.k7-txt{order:-1;padding:26px 14px 10px}.k7-karl{position:relative;height:96vw;max-height:440px}.k7-karl div{width:100%;max-width:none;background-position:center bottom;background-size:auto 100%;-webkit-mask:linear-gradient(to right,transparent 0,#000 14%,#000 86%,transparent 100%),linear-gradient(to top,transparent 0,#000 12%);-webkit-mask-composite:source-in;mask:linear-gradient(to right,transparent 0,#000 14%,#000 86%,transparent 100%),linear-gradient(to top,transparent 0,#000 12%);mask-composite:intersect}.k7-ciel{position:absolute;right:6px;top:6px;width:70px;height:80px}.k7-neon{top:0}.k7-traits{display:none}
.k7-sur:before,.k7-sur:after{width:26px}.k7-ben{flex-wrap:wrap}.k7-ben span{padding:0 10px;font-size:14px}.k7-bt{font-size:17px;padding:13px 22px;gap:10px}.k7-bt .k7-fus{width:22px;height:22px}.k7 h1,.k7 h2{font-size:34px}.k7-ben i{width:24px;height:24px}.k7-ben i:after{left:8px;top:4px}
.k7m-g{grid-template-columns:repeat(2,1fr)}.k7m-t{gap:10px}}
@media (min-width:1001px) and (max-width:1200px){.k7m-g{grid-template-columns:repeat(3,1fr)}}
`;

export function karl6Corps(accueil = false, version = "moue") {
  const T = accueil ? "h1" : "h2";
  const V = version === "sourire" ? `<style>.k7-karl div{background-image:url('/visuel/photo/karl-blanc.webp?v=2');filter:drop-shadow(0 18px 36px rgba(0,0,0,.45));top:auto;height:100%;max-height:640px}.k7-karl:before{content:"";position:absolute;left:2vw;bottom:-8%;width:34vw;max-width:540px;aspect-ratio:1;border-radius:50%;background:radial-gradient(closest-side,rgba(45,123,255,.35),rgba(45,123,255,0))}@media (max-width:1000px){.k7-karl:before{left:50%;transform:translateX(-50%);width:90vw}}</style>` : "";
  return `<div class="k7n"><div class="k7n-in"><a href="/" aria-label="Kokoricool, accueil" style="text-decoration:none">${LOGO}</a><nav><a class="on" href="/">Accueil</a><a href="#qui">Qui sommes-nous</a><a href="#nos-services">Nos services ▾</a><a href="#nos-metiers">Nos métiers</a><a href="/#realisations">Réalisations</a><a href="/contact">Contact</a><a class="dv" href="/contact">${FUS}Demander un devis</a></nav></div></div>
<section class="k7"><div class="k7-in">
<div class="k7-karl"><div role="img" aria-label="Karl, fondateur de Kokoricool"></div></div>
<div class="k7-txt"><div class="k7-sur">AGENCE DE COM' &amp; MARKETING</div>
<${T}>Votre communication<br><span class="k7-l2">${TRAITS}<span class="k7-pin">${BROSSE("#e8141c")}fait la gueule&nbsp;?</span>${BOUDE}</span></${T}>
<div class="k7-sous">${BROSSE("#ffffff")}On va lui <u>redonner le sourire</u>&nbsp;!</div>
<div class="k7-ben"><span><i></i>Plus de visibilité</span><span><i></i>Plus de clients</span><span><i></i>Plus de chiffre d'affaires</span></div>
<a class="k7-bt" href="#nos-metiers">${FUS}Réveiller ma communication →</a></div>
<div class="k7-ciel">${NEON}</div></div></section>
<section class="k7m" id="nos-metiers"><div class="k7m-in"><div class="k7m-t"><h2>${TRAITS}Nos métiers${TRAITS}</h2><p>Des solutions concrètes et efficaces pour booster votre activité&nbsp;!</p></div>
<div class="k7m-g">${CARTES.map(([k, t, prix]) => `<a class="k7c" href="#s-${k === "ia" ? "auto" : k}"><img src="/visuel/photo/carte-${k}.webp?v=1" alt="" loading="lazy"><b>${t}</b><span>${BROSSE("#e8141c")}${prix}</span></a>`).join("")}</div></div></section>
${karl5Bas("Pour quels secteurs&nbsp;?")}<style>${CSS}</style>${V}`;
}
