// Essai « Une communication DIFFÉRENTE ! » (Karl, 29/11/2026, sa 4e maquette) :
// Karl souriant au bureau à droite (image de Karl nettoyée de ses textes, cheveux qui dépassent sur le menu),
// à gauche « Une communication » manuscrit rouge + « DIFFÉRENTE ! », services, bouton, 5 icônes.
// Menu : baseline sous le logo, bouton « Commander en ligne » avec le panier à droite.
import { LOGO } from "./agence.js";
import { SCRIPT_PANIER } from "./boutique.js";
import { karl6Corps } from "./karl6.js";
import { metiersCorps } from "./metiers.js";

const SV = (d) => `<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONES = [
  ["Site internet<br>sur-mesure", "#s-site", SV('<rect x="5" y="7" width="22" height="14" rx="2"/><path d="M2 25h28"/>')],
  ["SEO / Visibilité<br>Google", "#s-seo", SV('<path d="M5 27h22M8 23v-5M13 23v-8M18 23v-11M23 23v-14M7 14l6-5 4 3 9-7M22 5h4v4"/>')],
  ["Vidéos<br>&amp; Réseaux", "#s-visuels", SV('<rect x="5" y="11" width="22" height="16" rx="2"/><path d="M5 11l2-6 20 0-2 6M10 5l3 6M16 5l3 6M14 15v8l6-4z"/>')],
  ["Automatisations<br>IA", "#s-auto", SV('<circle cx="16" cy="16" r="4.5"/><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8"/>')],
  ["Jeux &amp;<br>Animations", "#s-jeu", SV('<rect x="5" y="13" width="22" height="6" rx="1"/><path d="M7 19v9h18v-9M16 13v15M16 13c-2-5-8-6-8-2 0 2 4 2 8 2zM16 13c2-5 8-6 8-2 0 2-4 2-8 2z"/>')],
];
const FUS = '<svg class="k8-fus" viewBox="0 0 24 24"><path d="M14 4c3-1 5-1 6 0 1 1 1 3 0 6l-6 6-4-4z"/><path d="M10 12l-4 1-3 3 4 1M12 14l-1 4-3 3-1-4"/><circle cx="16" cy="8" r="1.5"/></svg>';
const CADDIE = '<svg class="k8-fus" viewBox="0 0 24 24"><path d="M2 3h3l2.5 12h11l2.5-8H7"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/></svg>';

const CSS = `
header.top{display:none}
.k8n{position:relative;z-index:6;background:#fff}
.k8n-in{max-width:1320px;margin:0 auto;padding:0 22px;height:92px;display:flex;align-items:center;justify-content:space-between;gap:18px}
.k8-logo{text-decoration:none;display:flex;flex-direction:column;align-items:flex-start;line-height:1}
.k8-logo .lk{font-size:44px}
.k8-base{display:block;margin-top:4px;font:italic 700 13.5px Figtree,sans-serif;color:#0b1a3f;letter-spacing:.01em;white-space:nowrap}
.k8-marque{display:flex;align-items:center;gap:18px}
.k8-ag{padding-left:18px;border-left:2px solid #c9d0de;font:700 17px Figtree,sans-serif;color:#0b1a3f;white-space:nowrap;padding-bottom:6px;background:linear-gradient(#e8141c,#e8141c) 18px 100%/70% 3px no-repeat}
@media (max-width:1500px){.k8-ag{display:none}}
.k8n nav{display:flex;align-items:center;gap:28px}
.k8n nav a{color:#0b1a3f;text-decoration:none;font:700 17px Figtree,sans-serif;padding:6px 0;border-bottom:3px solid transparent;white-space:nowrap}
.k8n nav a.on{border-color:#d7141a}.k8n nav a:hover{color:#d7141a}
.k8n nav a.bq-panier{position:relative;display:inline-flex;align-items:center;gap:10px;background:#e8141c;color:#fff;border:0;padding:13px 24px;border-radius:999px;box-shadow:0 8px 18px rgba(215,20,26,.3);font-weight:800}
.k8n nav a.bq-panier:hover{background:#c40f15;color:#fff}
.k8n nav a.bq-panier em{position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;border-radius:11px;background:#0b2a8a;color:#fff;font:800 12px/22px Figtree,sans-serif;text-align:center;font-style:normal;display:none;border:2px solid #fff}
.k8n nav a.bq-panier.on em{display:block}
.k8n nav a.bq-panier.bat{animation:k8-bat .5s}@keyframes k8-bat{40%{transform:scale(1.08)}}
.k8-cl2{margin-left:-5px}.k8-fus{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@media (max-width:1150px){.k8n nav a:not(.bq-panier){display:none}.k8n-in{height:74px}.k8-logo .lk{font-size:32px}.k8-base{font-size:11px}.k8n nav a.bq-panier{padding:10px 16px;font-size:14px}}
@media (max-width:520px){.k8-cl2{display:none}.k8n-in{padding:0 14px}.k8-logo .lk{font-size:28px}.k8-base{font-size:10px}}

:root{--h:calc(100vw * 533 / 1671)}
.k8{position:relative;height:var(--h);background:#121a2a url('/visuel/photo/hero9.webp?v=1') center bottom/100% 100% no-repeat;font-family:Figtree,system-ui,sans-serif;color:#fff}
.k8-haut{position:absolute;right:0;bottom:0;width:100%;height:calc(100vw * 45 / 1671);background:url('/visuel/photo/hero9-haut.webp?v=1') right bottom/100% 100% no-repeat;z-index:0;pointer-events:none}
.k8n-in{position:relative;z-index:1}
.k8-in{position:absolute;inset:0;z-index:2}
.k8-txt{position:absolute;left:7vw;top:1.2vw;width:47vw;text-align:center}
@media (min-width:861px){.k8-une{font-size:5.4vw!important}.k8-dif{font-size:6vw!important}.k8-serv{font-size:1.55vw!important;margin-top:1.6vw!important}.k8-bt{font-size:1.9vw!important;margin-top:1.8vw!important}}
.k8-une{display:block;font:700 clamp(46px,5.8vw,96px)/.9 Caveat,cursive;color:#fff;transform:rotate(-5deg);position:relative;width:fit-content;margin:0 auto;text-shadow:0 2px 12px rgba(0,0,0,.35)}
.k8-une svg{position:absolute;left:22%;bottom:-.12em;width:42%;height:.16em}
.k8 h1,.k8 h2{margin:0}
.k8-dif{display:block;position:relative;font:italic 900 clamp(52px,6.6vw,108px)/1 Figtree,sans-serif;letter-spacing:-.02em;text-transform:uppercase;color:#fff;text-shadow:0 6px 24px rgba(0,0,0,.35);margin-top:.05em}
.k8-dif{width:fit-content;margin:.12em auto 0;padding:.1em .45em .16em;z-index:0;transform:rotate(-3deg)}
.k8-pin{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.k8-serv{white-space:nowrap;margin:4% 0 0;text-shadow:0 2px 10px rgba(0,0,0,.4);font:600 clamp(16px,1.55vw,26px)/1.45 Figtree,sans-serif;color:#fff}
.k8-bt{display:inline-flex;align-items:center;gap:16px;margin-top:5%;background:linear-gradient(180deg,#f0222a,#c90e15);color:#fff;text-decoration:none;font:800 clamp(18px,1.9vw,30px) Figtree,sans-serif;padding:.55em 1.6em;border-radius:999px;box-shadow:0 14px 30px rgba(0,0,0,.35);white-space:nowrap;transition:transform .2s}
.k8-bt:hover{transform:translateY(-2px)}.k8-bt .k8-fus{width:1.3em;height:1.3em}
.k8-arc{position:absolute;left:0;right:0;bottom:-1px;width:100%;height:3.2vw;z-index:3}
.k8-ico{display:flex;margin-top:5%}
.k8-ico a{flex:1;color:#fff;text-decoration:none;text-align:center;padding:2px 10px;border-left:1px solid rgba(255,255,255,.4);font:600 clamp(12px,1.05vw,17px)/1.25 Figtree,sans-serif;transition:color .2s,transform .2s}
.k8-ico a:first-child{border-left:0;padding-left:0}.k8-ico a:hover{color:#ffd5d6;transform:translateY(-3px)}
.k8-ico svg{display:block;width:clamp(30px,2.8vw,46px);height:auto;margin:0 auto 6px}
@media (max-width:860px){.k8-haut{display:none}.k8{height:auto;min-height:0;background:#121a2a}.k8:before,.k8:after{display:none}.k8-txt{transform:none}.k8-haut{position:absolute;right:0;bottom:0;width:100%;height:calc(100vw * 45 / 1671);background:url('/visuel/photo/hero9-haut.webp?v=1') right bottom/100% 100% no-repeat;z-index:0;pointer-events:none}
.k8n-in{position:relative;z-index:1}.k8-in{position:relative;padding:28px 18px 0}.k8-txt{position:static;width:auto;transform:none}
.k8-une{font-size:50px}.k8-dif{font-size:46px}.k8-txt{text-align:center}.k8-serv{font-size:16px;margin-top:20px;white-space:normal}.k8-bt{margin-top:22px;font-size:19px}.k8-ico{flex-wrap:wrap;gap:16px 0;margin-top:26px}.k8-ico a{flex:0 0 33.3%;border-left:0;padding:0 4px}
.k8-photo{height:96vw;max-height:480px;margin-top:20px;background:url('/visuel/photo/hero9.webp?v=1') 80% 100%/auto 100% no-repeat}}
@media (min-width:861px){.k8-photo{display:none}}
`;
const CSS_BAS = `.k8q{background:#fff;padding:56px 0 30px;font-family:Figtree,sans-serif}.k8q-in{max-width:1280px;margin:0 auto;padding:0 22px;display:grid;grid-template-columns:repeat(4,1fr)}.k8q a{display:grid;grid-template-columns:52px 1fr;gap:2px 12px;padding:0 26px;border-left:2px solid #e8141c;text-decoration:none;color:#0b1a3f}.k8q a:first-child{border-left:0;padding-left:0}.k8q svg{grid-row:span 2;width:50px;height:50px;fill:none;stroke:#e8141c;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.k8q b{font:800 21px Figtree,sans-serif;color:#0b2a8a;align-self:end}.k8q span{align-self:start}.k8q span{font:500 15.5px/1.45 Figtree,sans-serif}.k8q strong{font-weight:800}@media (max-width:1150px){.k8q-in{grid-template-columns:1fr 1fr;gap:26px 0}.k8q a:nth-child(3){border-left:0;padding-left:0}}@media (max-width:560px){.k8q-in{grid-template-columns:1fr}.k8q a{border-left:0;padding:0}}.k7m{padding-top:50px}.k7m-t{justify-content:center}.k7m h2{font:italic 900 clamp(28px,3vw,46px)/1.1 Figtree,sans-serif;letter-spacing:-.02em}.k7m h2 u{text-decoration:none;background:linear-gradient(transparent 86%,#e8141c 86% 96%,transparent 96%)}.k7m-g{gap:26px;margin-top:34px}.k7c span{display:none}.k7c b{flex-direction:column;font-style:normal;font-weight:800;padding:16px 10px 4px}.k7c b:after{content:"";display:block;width:70px;height:4px;border-radius:4px;background:#e8141c;margin:10px auto 18px;transform:rotate(-2deg)}@media (max-width:1000px){.k7m-g{gap:14px}.k7m h2{text-align:center;justify-content:center}}`;

export function karl8Corps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  const bas = karl6Corps(false, "sourire");
  let suite = bas.slice(bas.indexOf('<section class="k7m"'));
  suite = suite.replace(/<h2>(.*?)Nos métiers(.*?)<\/h2><p>.*?<\/p>/, '<h2>$1Nos services pour <u>développer</u> votre activité$2</h2>');
  suite = suite.replace(/<section class="k7m" id="nos-metiers">[\s\S]*?<\/div><\/div><\/section>/, metiersCorps());
  suite = suite.replace(/<section class="k6s" id="nos-services">[\s\S]*?<\/div><\/section>/, "");
  suite = suite.replace(/<section class="k6b" id="qui">[\s\S]*?<\/div><\/section>/, "");
  suite = suite.replace(/<section class="k6m" id="metiers">[\s\S]*?<\/section>/, "");
  return `<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" rel="stylesheet">
<div class="k8n"><div class="k8-haut" aria-hidden="true"></div><div class="k8n-in"><div class="k8-marque"><a class="k8-logo" href="/" aria-label="Kokoricool, accueil">${LOGO}<span class="k8-base">Agence de com' &amp; Marketing</span></a></div>
<nav><a class="on" href="/">Accueil</a><a href="#nos-metiers">Nos services ▾</a><a href="#nos-metiers">Nos offres</a><a href="/#realisations">Réalisations</a><a href="/contact">Contact</a><a class="bq-panier" href="/panier">${CADDIE}<span class="k8-cl">Commander</span><span class="k8-cl2">en ligne</span><em>0</em></a></nav></div></div>
<section class="k8"><div class="k8-in"><div class="k8-txt">
<${T}><span class="k8-une">Une communication<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M6 14 C80 4 200 4 294 9" fill="none" stroke="#e8141c" stroke-width="8" stroke-linecap="round"/></svg></span><span class="k8-dif"><svg class="k8-pin" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path fill="#e8141c" d="M14 34 C90 18 220 22 320 14 C420 8 500 10 584 6 L574 24 L594 34 L576 46 L592 58 L570 66 L588 80 L566 90 L580 100 C480 106 380 102 290 108 C190 114 100 106 22 110 L34 98 L10 90 L28 80 L6 70 L26 60 L4 50 L24 44 Z"/></svg>Différente&nbsp;!</span></${T}>
<p class="k8-serv">Sites internet • Référencement (SEO) • Réseaux sociaux<br>Automatisations IA • Jeux &amp; animations</p>
<a class="k8-bt" href="#nos-metiers">${FUS}Boostez votre visibilité !<span>→</span></a></div></div>
<svg class="k8-arc" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90 L0 60 Q720 -10 1440 60 L1440 90 Z" fill="#fff"/><path d="M60 52 Q720 -6 1380 52" fill="none" stroke="#e8141c" stroke-width="5" stroke-linecap="round"/></svg><div class="k8-photo" role="img" aria-label="Karl, fondateur de Kokoricool, souriant à son bureau"></div></section>

<section class="k8q"><div class="k8q-in">
<a href="#nos-metiers"><svg viewBox="0 0 32 32"><circle cx="10" cy="10" r="4"/><circle cx="22" cy="10" r="4"/><circle cx="16" cy="13" r="3.5"/><path d="M3 25c0-5 3-8 7-8M29 25c0-5-3-8-7-8M9 27c0-5 3-8 7-8s7 3 7 8"/></svg><b>Qui sommes-nous ?</b><span>Des entrepreneurs au service <strong>des entrepreneurs.</strong></span></a>
<a href="#nos-metiers"><svg viewBox="0 0 32 32"><path d="M14 3l5 3 5-1 1 6 4 4-3 5 1 6-6 1-4 3-5-3-6-1 1-6-3-4 3-4-1-6 6 1z"/></svg><b>D'où venons-nous ?</b><span><strong>Du terrain, du commerce</strong> et de la vraie vie d'entreprise.</span></a>
<a href="#nos-metiers"><svg viewBox="0 0 32 32"><circle cx="15" cy="17" r="11"/><circle cx="15" cy="17" r="6"/><circle cx="15" cy="17" r="1.5"/><path d="M15 17L27 5M23 5h4v4"/></svg><b>Notre objectif</b><span>Développer votre visibilité, attirer plus de clients et simplifier votre communication.</span></a>
<a href="#nos-metiers"><svg viewBox="0 0 32 32"><path d="M9 5h14l6 7-13 16L3 12z"/><path d="M3 12h26M12 5l-3 7 7 16 7-16-3-7"/></svg><b>Notre différence</b><span>Une approche <strong>100 % humaine</strong>, des solutions pro et accessibles, avec l'esprit <strong>Kokoricool</strong> !</span></a>
</div></section>
${suite}<style>${CSS}${CSS_BAS}</style>${SCRIPT_PANIER}`;
}
