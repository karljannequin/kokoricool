// Essai « Six » (Karl, 28/11/2026 : « simple, épuré, classe ; on sait faire six trucs, on doit pouvoir les mettre en avant facilement »).
// Une grande grille typographique de 6 cases sur fond blanc ; au survol (ou au toucher), la case passe en rouge et révèle sa phrase et son prix.
import { OFFRES } from "./boutique.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fs = OFFRES.find((o) => o.cle === "site").formules[0];

const SIX = [
  ["site", "Sites", "internet", "Beau, rapide, et il bosse même quand vous dormez.", `dès ${fs.prix} €`],
  ["seo", "Google", "référencement", "La page 1. La page 12, on la laisse aux autres.", "sur devis"],
  ["pub", "Pub", "& réseaux sociaux", "On fait parler de vous. En bien, évidemment.", "sur devis"],
  ["jeu", "Jeux", "-concours", "Ils jouent, ils gagnent, ils reviennent.", "sur devis"],
  ["auto", "Automatisation", "relances, rappels, e-mails", "Ça part tout seul. Vous, vous partez en week-end.", "sur devis"],
  ["ia", "IA", "intelligence artificielle", "Répond à vos clients à 23 h. Sans faire la tête.", "sur devis"],
];

const CSS = `
.sx{background:#fff;color:#0b1a3f;font-family:Figtree,system-ui,sans-serif;padding:56px 22px 70px}
.sx *{box-sizing:border-box}
.sx-in{max-width:1180px;margin:0 auto}
.sx-tete{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:30px}
.sx-tete h1,.sx-tete h2{font:800 clamp(30px,3.6vw,48px)/1.05 Figtree,sans-serif;letter-spacing:-.035em;margin:0}
.sx-tete h1 em,.sx-tete h2 em{font-style:normal;color:#d7141a}
.sx-tete p{font:500 16px/1.5 Figtree,sans-serif;color:#7a8296;margin:0;max-width:340px;text-align:right}
.sx-g{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #e6e8ee;border-left:1px solid #e6e8ee}
.sx-c{position:relative;display:flex;flex-direction:column;justify-content:space-between;min-height:clamp(200px,26vh,270px);padding:24px 26px;border-right:1px solid #e6e8ee;border-bottom:1px solid #e6e8ee;text-decoration:none;color:#0b1a3f;overflow:hidden;isolation:isolate}
.sx-c:before{content:"";position:absolute;inset:0;background:#d7141a;transform:translateY(101%);transition:transform .45s cubic-bezier(.7,0,.2,1);z-index:-1}
.sx-n{font:700 13px Figtree,sans-serif;letter-spacing:.14em;color:#b3b9c6;transition:color .3s}
.sx-mot{font:800 clamp(38px,4.6vw,66px)/.95 Figtree,sans-serif;letter-spacing:-.045em;transition:color .3s,transform .45s cubic-bezier(.7,0,.2,1)}
.sx-mot small{display:block;margin-top:8px;font:600 14px Figtree,sans-serif;letter-spacing:0;color:#9aa3b5;transition:color .3s}
.sx-c.long .sx-mot{font-size:clamp(28px,3.3vw,48px)}
.sx-c:hover .sx-mot small,.sx-c.on .sx-mot small{opacity:0}
.sx-plus{position:absolute;left:26px;right:26px;bottom:22px;display:flex;justify-content:space-between;align-items:flex-end;gap:14px;opacity:0;transform:translateY(14px);transition:opacity .3s,transform .45s cubic-bezier(.7,0,.2,1)}
.sx-plus span{font:600 15px/1.4 Figtree,sans-serif;color:#fff;max-width:75%}
.sx-plus b{font:800 14px Figtree,sans-serif;color:#fff;white-space:nowrap;border:1.5px solid rgba(255,255,255,.7);border-radius:999px;padding:6px 12px}
.sx-c:hover:before,.sx-c:focus-visible:before,.sx-c.on:before{transform:none}
.sx-c:hover .sx-n,.sx-c:hover .sx-mot,.sx-c:hover .sx-mot small,.sx-c.on .sx-n,.sx-c.on .sx-mot,.sx-c.on .sx-mot small{color:#fff}
.sx-c:hover .sx-mot,.sx-c.on .sx-mot{transform:translateY(-46px)}
.sx-c:hover .sx-plus,.sx-c.on .sx-plus,.sx-c:focus-visible .sx-plus{opacity:1;transform:none}
.sx-et{display:flex;flex-wrap:wrap;align-items:center;gap:10px 22px;margin-top:26px;font:600 14.5px Figtree,sans-serif;color:#0b1a3f}.sx-et b{font-weight:800}.sx-et i{font-style:normal;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;border:1.5px solid #d7141a;color:#d7141a;font:800 12px Figtree,sans-serif;margin-right:8px}
.sx-pied{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;margin-top:26px;font:600 14.5px Figtree,sans-serif;color:#7a8296}
.sx-pied a{color:#0b1a3f;font-weight:800;text-decoration:underline;text-underline-offset:5px;text-decoration-color:#d7141a;text-decoration-thickness:2px}
@media (max-width:860px){.sx{padding:40px 16px 56px}.sx-tete{display:block}.sx-tete p{text-align:left;margin-top:10px}.sx-g{grid-template-columns:1fr 1fr}.sx-c{min-height:170px;padding:16px}.sx-mot{font-size:clamp(26px,8vw,40px)}.sx-plus{left:16px;right:16px;bottom:14px;flex-direction:column;align-items:flex-start;gap:8px}.sx-plus span{font-size:13px;max-width:none}.sx-plus b{font-size:12px;padding:4px 10px}.sx-c:hover .sx-mot,.sx-c.on .sx-mot{transform:translateY(-62px)}.sx-c.long .sx-mot{font-size:clamp(20px,6vw,30px)}.sx-et{flex-direction:column;align-items:flex-start}}
`;

export function sixCorps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  return `<section class="sx" id="savoir"><div class="sx-in"><div class="sx-tete"><${T}>Bienvenue chez Kokoricool.<br><em>Nous allons faire décoller votre com.</em></${T}><p>Et pour y arriver, voici ce que nous savons faire. Pas de vidéo (ça nous gonfle), pas de jargon (ça nous endort) : juste ça, très bien fait.</p></div>
<div class="sx-g">${SIX.map(([k, mot, sous, phrase, prix], n) => `<a class="sx-c${mot.length > 8 ? " long" : ""}" href="/offre/${k}"><span class="sx-n">0${n + 1}</span><span class="sx-mot">${esc(mot)}<small>${esc(sous)}</small></span><span class="sx-plus"><span>${esc(phrase)}</span><b>${esc(prix)} →</b></span></a>`).join("")}</div>
<div class="sx-et"><b>Comment ça marche :</b><span><i>1</i>Vous repérez</span><span><i>2</i>Vous expliquez votre projet</span><span><i>3</i>Nous validons la faisabilité</span><span><i>4</i>Vous choisissez et payez en ligne</span><span><i>5</i>Nous lançons la production</span></div><div class="sx-pied"><span>Agence de com 100 % française · un seul interlocuteur · prix annoncé avant</span><a href="/contact">Parlons de votre projet →</a></div></div></section>
<style>${CSS}</style>
<script>(function(){if(!matchMedia('(hover:none)').matches)return;var cs=document.querySelectorAll('.sx-c');cs.forEach(function(c){c.addEventListener('click',function(e){if(!c.classList.contains('on')){e.preventDefault();cs.forEach(function(x){x.classList.toggle('on',x==c)})}})})})();</script>`;
}
