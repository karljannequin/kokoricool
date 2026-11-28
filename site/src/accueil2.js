// Accueil (Karl, 28/11/2026 : la grille de mots est « trop vide, trop froide, pas assez fun, pas assez pro »).
// Bandeau d'accueil avec le visuel du boulanger, puis 6 cartes colorées, chacune avec une petite animation vivante
// du savoir-faire (site qui se construit, montée sur Google, roue qui tourne, assistant qui répond…).
import { OFFRES, VISUELS_V } from "./boutique.js";
import { LOGO } from "./agence.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fs = OFFRES.find((o) => o.cle === "site").formules[0];
const f500 = () => fs.prix;

const ANIM = {
  site: `<div class="an an-site"><div class="nav"><i></i><i></i><i></i></div><div class="b1"></div><div class="b2"></div><div class="b3"><i></i><i></i><i></i></div><div class="bt">Réserver</div></div>`,
  seo: `<div class="an an-seo"><div class="q">🔍 boulangerie près de moi</div><div class="ls"><div class="r"></div><div class="r"></div><div class="r nous"><b>Votre boutique</b><span>★★★★★</span></div></div></div>`,
  pub: `<div class="an an-pub"><div class="mega">📣</div><div class="t t1">👋 Nouveau contact</div><div class="t t2">❤️ Publication partagée</div><div class="t t3">📍 Vu près de chez vous</div></div>`,
  jeu: `<div class="an an-jeu"><div class="roue"></div><div class="fl">▼</div><div class="g">Gagné !</div></div>`,
  auto: `<div class="an an-auto"><div class="n n1">✉️ Relance envoyée <b>✓</b></div><div class="n n2">📅 Rappel de rendez-vous <b>✓</b></div><div class="n n3">⭐ Demande d'avis <b>✓</b></div></div>`,
  ia: `<div class="an an-ia"><div class="m c">Vous livrez dimanche ?</div><div class="m b"><span class="dots"><i></i><i></i><i></i></span><span class="rep">Oui, de 11 h à 14 h ! 😊</span></div></div>`,
};

const SIX = [
  ["site", "Sites internet", "Beau, rapide, et il bosse même quand vous dormez.", `dès ${fs.prix} €`, "ack1"],
  ["seo", "Référencement Google", "La page 1. La page 12, on la laisse aux autres.", "sur devis", "ack2"],
  ["pub", "Pub & réseaux sociaux", "On fait parler de vous. En bien, évidemment.", "sur devis", "ack3"],
  ["jeu", "Jeux-concours", "Ils jouent, ils gagnent, ils reviennent.", "sur devis", "ack4"],
  ["auto", "Automatisation", "Ça part tout seul. Vous, vous partez en week-end.", "sur devis", "ack5"],
  ["ia", "Intelligence artificielle", "Répond à vos clients à 23 h. Sans faire la tête.", "sur devis", "ack6"],
];

const CSS = `
.ac{background:#fff;color:#0b1a3f;font-family:Figtree,system-ui,sans-serif}
.ac *{box-sizing:border-box}
.ac-w{max-width:1060px;margin:0 auto;padding:0 22px}
/* bandeau */
.ac-hero{display:grid;grid-template-columns:1.05fr .95fr;gap:30px;align-items:center;padding:40px 0 20px}
.ac-hero small{display:inline-flex;align-items:center;gap:8px;font:700 14px Figtree,sans-serif;color:#0b2a8a;background:#eef2ff;border-radius:999px;padding:7px 14px}
.ac-hero h1{font:800 clamp(36px,4.6vw,60px)/1.03 Figtree,sans-serif;letter-spacing:-.04em;margin:18px 0 0}
.ac-hero h1 em{font-style:normal;color:#d7141a;position:relative;white-space:nowrap}
.ac-hero h1 em:after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:10px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 10' preserveAspectRatio='none'%3E%3Cpath d='M2 7 Q 50 1 100 6 T 198 4' fill='none' stroke='%23d7141a' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E") center/100% 100% no-repeat}
.ac-hero p{font:500 18px/1.6 Figtree,sans-serif;color:#5b6478;margin:24px 0 28px;max-width:520px}
.ac-bts{display:flex;gap:16px;flex-wrap:wrap;align-items:center}
.ac-bt{display:inline-block;background:#d7141a;color:#fff;text-decoration:none;font:800 16px Figtree,sans-serif;padding:16px 30px;border-radius:999px;box-shadow:0 10px 24px rgba(215,20,26,.25);transition:transform .2s}.ac-bt:hover{transform:translateY(-2px)}
.ac-bt.b{background:#fff;color:#0b1a3f;box-shadow:inset 0 0 0 2px #0b1a3f}
.ac-vis{position:relative}
.ac-lap{width:100%;display:block;mix-blend-mode:multiply}
.ac-clip{position:absolute;inset:0;clip-path:polygon(0% 0%,100% 0%,100% 100%,0% 100%);animation:ac-clip 7s ease-in-out infinite}
.ac-man{width:100%;display:block;transform-origin:50% 80%;animation:ac-sort 7s infinite}
@keyframes ac-clip{0%,64%{clip-path:polygon(0% 0%,100% 0%,100% 100%,0% 100%)}68%,84%{clip-path:polygon(5.5% 19.8%,65.7% 22.6%,74.7% 77.2%,10.1% 80%)}87%,100%{clip-path:polygon(0% 0%,100% 0%,100% 100%,0% 100%)}}
@keyframes ac-sort{0%,68%{transform:none;animation-timing-function:ease-in}75%,78%{transform:translateY(72%) scale(.9);animation-timing-function:cubic-bezier(.2,1.4,.4,1)}85%{transform:translateY(-3%) scale(1.03)}89%,100%{transform:none}}
.ac-sep{display:flex;align-items:center;gap:14px;margin:36px 0 6px}.ac-sep span{flex:1;height:1px;background:linear-gradient(90deg,transparent,#dfe2e8 20%,#dfe2e8 80%,transparent)}.ac-sep i{font-style:normal;font-size:13px;color:#d7141a}.ac-sep i:nth-child(3){color:#0b2a8a;font-size:16px}

/* bandeau d'accueil épuré, façon startup (Karl, 28/11/2026) */
header.top{display:none}
.hx{position:relative;text-align:center;padding:70px 0 40px;min-height:min(760px,92vh);display:flex;flex-direction:column;align-items:center;justify-content:center}
.hx-logo{display:inline-block;text-decoration:none;margin-bottom:34px}.hx-logo .lk{font-size:40px}
.hx h1{font:800 clamp(34px,4.6vw,60px)/1.1 Figtree,sans-serif;letter-spacing:-.035em;color:#0b1a3f;margin:0;max-width:880px}
.hx h1 s{white-space:nowrap;color:#b3b9c6;text-decoration-color:#d7141a;text-decoration-thickness:3px;font-weight:700}
.hx p{font:500 18px/1.6 Figtree,sans-serif;color:#5b6478;margin:22px auto 22px;max-width:520px}
.hx-badge{display:inline-flex;align-items:center;gap:8px;font:700 13.5px Figtree,sans-serif;color:#0b2a8a;background:#f1f4fb;border:1px solid #e3e8f3;border-radius:999px;padding:7px 14px}
.hx-bt{display:inline-flex;align-items:center;gap:12px;margin-top:34px;background:#0b1a3f;color:#fff;text-decoration:none;font:800 16px Figtree,sans-serif;padding:17px 30px;border-radius:999px;box-shadow:0 14px 30px rgba(11,26,63,.25);transition:transform .2s,background .2s}
.hx-bt span{font-weight:600;opacity:.6}.hx-bt:hover{transform:translateY(-2px);background:#d7141a}.hx-bt:hover span{opacity:.85}
.hx-note{display:block;margin-top:16px;font:600 13px Figtree,sans-serif;color:#9aa3b5}
.hx-t{position:absolute;width:92px;height:92px;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-decoration:none;color:#fff;box-shadow:0 18px 34px rgba(11,26,63,.18),inset 0 -4px 0 rgba(0,0,0,.12),inset 0 2px 0 rgba(255,255,255,.25);transform:rotate(var(--r));animation:hx-flot 6s ease-in-out infinite;transition:box-shadow .2s}
.hx-t i{font-style:normal;font-size:34px;line-height:1;filter:drop-shadow(0 2px 2px rgba(0,0,0,.15))}
.hx-t span{font:800 11px Figtree,sans-serif;letter-spacing:.06em;text-transform:uppercase;opacity:.9}
.hx-t:hover{box-shadow:0 24px 40px rgba(11,26,63,.28)}
@keyframes hx-flot{0%,100%{transform:rotate(var(--r)) translateY(0)}50%{transform:rotate(var(--r)) translateY(-12px)}}
.t1{left:4%;top:16%;background:linear-gradient(145deg,#ff4a4f,#d7141a)}.t2{right:5%;top:14%;background:linear-gradient(145deg,#3d63d8,#0b2a8a);animation-delay:-1.5s}
.t3{left:0;top:46%;background:linear-gradient(145deg,#ffcf4d,#f2a900);animation-delay:-3s}.t4{right:1%;top:47%;background:linear-gradient(145deg,#1d3a8a,#0b1a3f);animation-delay:-4.5s}
.t5{left:9%;top:74%;background:linear-gradient(145deg,#4cc987,#22985a);animation-delay:-2s}.t6{right:9%;top:76%;background:linear-gradient(145deg,#a07bff,#6a3fd8);animation-delay:-3.8s}
@media (max-width:900px){.hx{padding:46px 0 30px;min-height:0}.hx-t{width:62px;height:62px;border-radius:17px}.hx-t i{font-size:24px}.hx-t span{display:none}.t1{left:0;top:3%}.t2{right:0;top:2%}.t3,.t4,.t5,.t6{display:none}.hx-logo{margin-bottom:24px}.hx h1 br{display:none}.hx-logo .lk{font-size:32px}}
/* six cartes */
.ac-six{padding:40px 0 30px}
.ac-six h2{font:800 clamp(28px,3.2vw,42px)/1.08 Figtree,sans-serif;letter-spacing:-.03em;margin:0 auto 30px;text-align:center;max-width:760px}.ac-six h2 em{font-style:normal;color:#d7141a}
.ac-g{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.ac-c{display:flex;flex-direction:column;text-decoration:none;color:#0b1a3f;border-radius:24px;overflow:hidden;background:#fff;border:1px solid #eceef3;transition:transform .3s cubic-bezier(.2,1.4,.4,1),box-shadow .3s}
.ac-c:hover{transform:translateY(-6px);box-shadow:0 22px 44px rgba(11,26,63,.12)}
.ac-s{height:190px;display:grid;place-items:center;position:relative;overflow:hidden}
.ack1 .ac-s{background:linear-gradient(135deg,#e8eeff,#d3defc)}.ack2 .ac-s{background:linear-gradient(135deg,#fff0ec,#ffdcd3)}.ack3 .ac-s{background:linear-gradient(135deg,#fff6dc,#ffe7a8)}.ack4 .ac-s{background:linear-gradient(135deg,#0b2a8a,#0b1a3f)}.ack5 .ac-s{background:linear-gradient(135deg,#e9f7ef,#cdeedb)}.ack6 .ac-s{background:linear-gradient(135deg,#f4ecff,#e2d3ff)}
.ac-t{padding:20px 22px 22px;display:flex;flex-direction:column;flex:1}
.ac-t b{font:800 20px Figtree,sans-serif;letter-spacing:-.01em}
.ac-t span{margin-top:6px;font:500 15px/1.5 Figtree,sans-serif;color:#5b6478}
.ac-t em{margin-top:auto;padding-top:14px;display:flex;justify-content:space-between;font:800 14px Figtree,sans-serif;font-style:normal;color:#d7141a}.ac-t em i{font-style:normal;color:#0b1a3f;transition:transform .2s}.ac-c:hover .ac-t em i{transform:translateX(5px)}
/* petites animations */
.an{position:relative;width:78%;max-width:280px}
.an-site{background:#fff;border-radius:12px;box-shadow:0 12px 26px rgba(11,26,63,.14);padding:12px;height:142px}
.an-site .nav{display:flex;gap:5px;margin-bottom:10px}.an-site .nav i{width:8px;height:8px;border-radius:50%;background:#d7141a}.an-site .nav i:nth-child(2){background:#ffd23a}.an-site .nav i:nth-child(3){background:#c3c9d6}
.an-site .b1,.an-site .b2{height:10px;border-radius:5px;background:#0b2a8a;width:70%;margin-bottom:6px;transform-origin:left;animation:an-pousse 4s infinite}.an-site .b2{width:45%;background:#cfd6e6;animation-delay:.25s}
.an-site .b3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}.an-site .b3 i{height:30px;border-radius:7px;background:#f1f3f9;animation:an-pop 4s infinite}.an-site .b3 i:nth-child(2){animation-delay:.15s}.an-site .b3 i:nth-child(3){animation-delay:.3s}
.an-site .bt{position:absolute;left:12px;bottom:12px;background:#d7141a;color:#fff;font:800 10px Figtree,sans-serif;padding:5px 10px;border-radius:999px;animation:an-pop 4s .5s infinite}
@keyframes an-pousse{0%,8%{transform:scaleX(0)}25%,100%{transform:scaleX(1)}}
@keyframes an-pop{0%,10%{transform:scale(0);opacity:0}25%,100%{transform:none;opacity:1}}
.an-seo{background:#fff;border-radius:12px;box-shadow:0 12px 26px rgba(11,26,63,.14);padding:10px 12px;font-family:Arial,sans-serif}
.an-seo .q{font-size:11.5px;color:#202124;border:1px solid #e3e5e8;border-radius:999px;padding:5px 10px;margin-bottom:8px}
.an-seo .ls{display:flex;flex-direction:column;gap:6px}
.an-seo .r{height:24px;border-radius:7px;background:#f3f4f7;animation:an-desc 4.5s infinite}
.an-seo .nous{height:28px;display:flex;align-items:center;gap:8px;padding:0 8px;border:2px solid #d7141a;background:#fff;border-radius:8px;animation:an-monte 4.5s infinite;position:relative}
.an-seo .nous b{font:400 12px Arial,sans-serif;color:#1a0dab}.an-seo .nous span{font-size:10px;color:#f4b400}
.an-seo .nous:after{content:"N°1";position:absolute;right:6px;top:-9px;background:#d7141a;color:#fff;font:800 9px Figtree,sans-serif;padding:2px 6px;border-radius:999px;animation:an-pop 4.5s 1.4s infinite}
@keyframes an-monte{0%,15%{transform:translateY(0)}45%,100%{transform:translateY(calc(-2 * (24px + 6px)))}}
@keyframes an-desc{0%,15%{transform:translateY(0)}45%,100%{transform:translateY(34px)}}
.an-pub{height:150px}
.an-pub .mega{position:absolute;left:0;top:50%;transform:translateY(-50%);font-size:54px;animation:an-crie 1.6s infinite}
@keyframes an-crie{0%,100%{transform:translateY(-50%) rotate(-8deg)}50%{transform:translateY(-50%) rotate(6deg) scale(1.08)}}
.an-pub .t{position:absolute;right:0;background:#fff;border-radius:999px;box-shadow:0 8px 18px rgba(11,26,63,.14);font:700 11.5px Figtree,sans-serif;padding:6px 11px;white-space:nowrap;opacity:0;animation:an-toast 4.5s infinite}
.an-pub .t1{top:10px}.an-pub .t2{top:58px;animation-delay:.9s}.an-pub .t3{top:106px;animation-delay:1.8s}
@keyframes an-toast{0%{opacity:0;transform:translateX(20px)}12%,70%{opacity:1;transform:none}85%,100%{opacity:0}}
.an-jeu{width:auto;display:grid;place-items:center}
.an-jeu .roue{width:132px;height:132px;border-radius:50%;border:6px solid #fff;background:conic-gradient(#d7141a 0 45deg,#fff 0 90deg,#ffd23a 0 135deg,#3b6cff 0 180deg,#d7141a 0 225deg,#fff 0 270deg,#ffd23a 0 315deg,#3b6cff 0);box-shadow:0 10px 26px rgba(0,0,0,.3);animation:an-roue 4.5s cubic-bezier(.2,.8,.3,1) infinite}
@keyframes an-roue{0%{transform:rotate(0)}60%,100%{transform:rotate(900deg)}}
.an-jeu .fl{position:absolute;top:-6px;color:#fff;font-size:18px}
.an-jeu .g{position:absolute;background:#d7141a;color:#fff;font:900 18px Figtree,sans-serif;padding:5px 14px;border-radius:999px;transform:rotate(-8deg);opacity:0;animation:an-gagne 4.5s infinite}
@keyframes an-gagne{0%,58%{opacity:0;transform:rotate(-8deg) scale(.5)}66%,92%{opacity:1;transform:rotate(-8deg) scale(1)}100%{opacity:0}}
.an-auto{display:flex;flex-direction:column;gap:8px}
.an-auto .n{background:#fff;border-radius:12px;box-shadow:0 8px 18px rgba(11,26,63,.12);padding:9px 12px;font:700 12px Figtree,sans-serif;display:flex;justify-content:space-between;opacity:0;animation:an-toast2 5s infinite}
.an-auto .n b{color:#2f9e5a}.an-auto .n2{animation-delay:.7s}.an-auto .n3{animation-delay:1.4s}
@keyframes an-toast2{0%{opacity:0;transform:translateY(-10px)}10%,80%{opacity:1;transform:none}92%,100%{opacity:0}}
.an-ia{display:flex;flex-direction:column;gap:8px}
.an-ia .m{max-width:85%;padding:9px 12px;border-radius:14px;font:700 12px/1.35 Figtree,sans-serif}
.an-ia .c{align-self:flex-end;background:#0b2a8a;color:#fff;border-bottom-right-radius:4px}
.an-ia .b{align-self:flex-start;background:#fff;color:#0b1a3f;border-bottom-left-radius:4px;box-shadow:0 8px 18px rgba(11,26,63,.1);min-width:52px}
.an-ia .dots{display:inline-flex;gap:3px;animation:an-cache 5s infinite}.an-ia .dots i{width:6px;height:6px;border-radius:50%;background:#9aa3b5;animation:an-saut 1s infinite}.an-ia .dots i:nth-child(2){animation-delay:.15s}.an-ia .dots i:nth-child(3){animation-delay:.3s}
.an-ia .rep{display:none;animation:an-montre 5s infinite}
@keyframes an-saut{50%{transform:translateY(-4px)}}
@keyframes an-cache{0%,35%{display:inline-flex}36%,100%{display:none}}
@keyframes an-montre{0%,35%{display:none}36%,100%{display:inline}}
/* étapes */
.ac-et{padding:34px 0 50px}
.ac-et h2{text-align:center;font:800 clamp(26px,2.8vw,36px) Figtree,sans-serif;letter-spacing:-.03em;margin:0 0 20px}
.ac-ets{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}
.ac-e{background:#f7f8fb;border-radius:18px;padding:18px}
.ac-e i{font-style:normal;display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#d7141a;color:#fff;font:800 14px Figtree,sans-serif}
.ac-e b{display:block;margin-top:10px;font:800 15.5px Figtree,sans-serif}.ac-e span{display:block;margin-top:4px;font:500 13.5px/1.45 Figtree,sans-serif;color:#5b6478}
@media (max-width:900px){.ac-hero{grid-template-columns:1fr;padding:24px 0 10px}.ac-vis{max-width:460px}.ac-g{grid-template-columns:1fr 1fr;gap:12px}.ac-s{height:150px}.an{width:88%}.ac-t{padding:14px}.ac-t b{font-size:16px}.ac-t span{font-size:13.5px}.ac-ets{grid-template-columns:1fr 1fr}}
@media (max-width:520px){.ac-g{grid-template-columns:1fr}.ac-s{height:170px}.ac-ets{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.ac *{animation:none!important}}
`;

export function accueil2Corps() {
  const etapes = [["Vous repérez", "ce dont vous avez besoin."], ["Vous expliquez", "votre projet en deux mots."], ["Nous validons", "la faisabilité, honnêtement."], ["Vous choisissez", "et payez en ligne, prix annoncé avant."], ["Nous lançons", "la production. Vous validez, c'est en ligne."]];
  return `<div class="ac" id="savoir"><div class="ac-w">
<section class="hx"><a class="hx-logo" href="/" aria-label="Kokoricool">${LOGO}</a>
<a class="hx-t t1" href="/offre/site" style="--r:-12deg"><i>💻</i><span>Sites</span></a><a class="hx-t t2" href="/offre/seo" style="--r:10deg"><i>🔎</i><span>Google</span></a><a class="hx-t t3" href="/offre/pub" style="--r:8deg"><i>📣</i><span>Pub</span></a><a class="hx-t t4" href="/offre/jeu" style="--r:-9deg"><i>🎡</i><span>Jeux</span></a><a class="hx-t t5" href="/offre/auto" style="--r:-6deg"><i>⚙️</i><span>Auto</span></a><a class="hx-t t6" href="/offre/ia" style="--r:11deg"><i>🧠</i><span>IA</span></a>
<h1>Votre com qui fait du bruit,<br>prête en quelques jours. <s>Pas des mois.</s></h1>
<p>Sites, Google, pub, jeux-concours, automatisation et IA : faits main par une équipe 100 % française, au ton taquin et au travail sérieux.</p>
<span class="hx-badge">🇫🇷 Agence de com 100 % française</span>
<a class="hx-bt" href="/offre/site">Commander mon site <span>dès ${f500()} €</span></a>
<small class="hx-note">Prix annoncé avant, jamais de surprise après · Pas de vidéo (ça nous gonfle)</small></section>
<div class="ac-sep" aria-hidden="true"><span></span><i>★</i><i>★</i><i>★</i><span></span></div><section class="ac-six" id="six"><h2>Et pour y arriver, voici <em>ce que nous savons faire.</em></h2><div class="ac-g">${SIX.map(([k, n, t, p, c]) => `<a class="ac-c ${c}" href="/offre/${k}"><div class="ac-s">${ANIM[k]}</div><div class="ac-t"><b>${esc(n)}</b><span>${esc(t)}</span><em>${esc(p)}<i>→</i></em></div></a>`).join("")}</div></section>
<section class="ac-et"><h2>Comment ça marche ?</h2><div class="ac-ets">${etapes.map(([b, s], k) => `<div class="ac-e"><i>${k + 1}</i><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}</div></section>
</div></div><style>${CSS}</style>`;
}
