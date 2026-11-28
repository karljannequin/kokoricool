// Accueil (Karl, 28/11/2026) : 1) un petit descriptif humoristique de Kokoricool ; 2) « Bon, concrètement, on sait faire quoi ? » ;
// 3) les étapes : vous repérez, vous expliquez, nous validons, vous choisissez et payez en ligne, nous lançons la production.
import { OFFRES, VISUELS_V } from "./boutique.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fs = OFFRES.find((o) => o.cle === "site").formules[0];

const SAVOIR = [
  ["site", "Sites internet", "Beau, rapide, et il bosse même quand vous dormez.", `dès ${fs.prix} €`],
  ["seo", "Référencement Google", "La page 1 de Google. La page 12, on la laisse aux autres.", "sur devis"],
  ["pub", "Pub & réseaux sociaux", "On fait parler de vous. En bien, évidemment.", "sur devis"],
  ["jeu", "Jeux-concours", "Ils jouent, ils gagnent, ils reviennent.", "sur devis"],
  ["auto", "Automatisation", "Les relances partent toutes seules. Vous, vous partez en week-end.", "sur devis"],
  ["ia", "Intelligence artificielle", "Un assistant qui répond à vos clients à 23 h. Sans faire la tête.", "sur devis"],
];

const ETAPES = [
  ["Vous repérez", "ce dont vous avez besoin, tranquillement, dans nos offres."],
  ["Vous expliquez", "votre projet en quelques mots : votre métier, vos envies."],
  ["Nous validons", "la faisabilité, et on vous dit honnêtement si c'est une bonne idée."],
  ["Vous choisissez", "vos options et vous payez en ligne. Prix annoncé avant, sans surprise."],
  ["Nous lançons", "la production. Vous suivez, vous validez, c'est en ligne."],
];

const CSS = `
.pr{background:#fff;color:#0b1a3f;font-family:Figtree,system-ui,sans-serif}
.pr *{box-sizing:border-box}
.pr-w{max-width:1140px;margin:0 auto;padding:0 22px}
.pr .pr-eye{color:#d7141a}.pr-eye{display:flex;align-items:center;gap:12px;font:800 13px Figtree,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#d7141a;margin:0 0 18px}.pr-eye:before{content:"";width:30px;height:2px;background:#d7141a}
.pr h1,.pr h2{font-weight:800;letter-spacing:-.035em;line-height:1.05;margin:0}
.pr h1 em,.pr h2 em{font-style:normal;color:#d7141a}
/* 1. qui sommes-nous, avec humour */
.pr-qui>*{min-width:0}.pr-qui{display:grid;grid-template-columns:1.1fr .9fr;gap:60px;align-items:center;padding:46px 0 24px}
.pr-qui h1{font-size:clamp(32px,3.9vw,50px)}
.pr-qui p{font:500 16.5px/1.6 Figtree,sans-serif;color:#5b6478;margin:22px 0 0;max-width:560px}
.pr-qui p b{color:#0b1a3f;font-weight:700}
.pr-qui ul{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px 20px}
.pr-qui li{font:600 14.5px/1.4 Figtree,sans-serif;color:#0b1a3f}
.pr-qui li span{color:#d7141a;font-weight:800}
.pr-qui .pr-vis img{width:100%;max-width:440px;margin-left:auto;display:block;mix-blend-mode:multiply}
/* 2. concrètement */
.pr-sf{padding:30px 0}
.pr-sf h2{font-size:clamp(30px,3.4vw,46px);margin-bottom:22px}
.pr-grille{display:grid;grid-template-columns:repeat(3,1fr);gap:0 40px}
.pr-it{display:block;text-decoration:none;color:#0b1a3f;padding:18px 0;border-top:1px solid #eceef3}
.pr-it b{display:block;font:800 19px Figtree,sans-serif;letter-spacing:-.01em;transition:color .2s}
.pr-it span{display:block;margin-top:6px;font:600 15px/1.45 Figtree,sans-serif;color:#5b6478}
.pr-it em{display:flex;justify-content:space-between;margin-top:10px;font:800 14px Figtree,sans-serif;font-style:normal;color:#d7141a}
.pr-it em i{font-style:normal;color:#0b1a3f;transition:transform .2s}
.pr-it:hover b{color:#d7141a}.pr-it:hover em i{transform:translateX(4px)}
/* 3. étapes */
.pr-et{padding:30px 0 60px}
.pr-et h2{font-size:clamp(30px,3.4vw,46px);margin-bottom:26px}
.pr-etapes{display:grid;grid-template-columns:repeat(5,1fr);gap:26px;counter-reset:et;position:relative}
.pr-etapes:before{content:"";position:absolute;left:0;right:0;top:21px;height:2px;background:repeating-linear-gradient(90deg,#e4e7ee 0 8px,transparent 8px 16px)}
.pr-e{position:relative;counter-increment:et}
.pr-e:before{content:counter(et);display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#fff;border:2px solid #d7141a;color:#d7141a;font:800 18px Figtree,sans-serif;margin-bottom:12px;position:relative}
.pr-e:last-child:before{background:#d7141a;color:#fff}
.pr-e b{display:block;font:800 17px Figtree,sans-serif}
.pr-e span{display:block;margin-top:4px;font:500 14px/1.5 Figtree,sans-serif;color:#5b6478}
.pr-go{display:flex;align-items:center;gap:22px;flex-wrap:wrap;margin-top:30px}
.pr-bt{display:inline-block;background:#d7141a;color:#fff;text-decoration:none;font:800 16px Figtree,sans-serif;padding:15px 34px;border-radius:999px;box-shadow:0 10px 24px rgba(215,20,26,.22);transition:transform .2s}.pr-bt:hover{transform:translateY(-2px)}
.pr-lien{font:800 16px Figtree,sans-serif;color:#0b1a3f;text-decoration:underline;text-underline-offset:5px;text-decoration-color:#d7141a;text-decoration-thickness:2px}
.pr .rev{opacity:0;transform:translateY(22px);transition:opacity .7s,transform .8s cubic-bezier(.2,1,.3,1)}.pr .rev.vu{opacity:1;transform:none}
@media (max-width:900px){.pr-qui{grid-template-columns:1fr;gap:20px;padding:56px 0 40px}.pr-qui .pr-vis{order:-1;max-width:420px}.pr-qui ul{grid-template-columns:1fr}.pr-qui>*{min-width:0}.pr-grille{grid-template-columns:1fr}.pr-etapes{grid-template-columns:1fr;gap:22px}.pr-etapes:before{left:21px;right:auto;top:0;bottom:0;width:2px;height:auto;background:repeating-linear-gradient(180deg,#e4e7ee 0 8px,transparent 8px 16px)}.pr-e{display:grid;grid-template-columns:44px 1fr;column-gap:16px}.pr-e:before{grid-row:span 2;margin:0}.pr-sf,.pr-et{padding:50px 0}}
`;

export function presentationCorps() {
  return `<div class="pr" id="savoir"><div class="pr-w">
<section class="pr-qui"><div class="rev"><p class="pr-eye">Kokoricool, c'est qui ?</p><h1>Une boîte de com qui fait du bruit… <em>pour vous.</em></h1>
<p>Kokoricool, c'est une agence de com <b>100 % française</b>, fondée par Karl, entrepreneur avant d'être communicant. On fabrique des sites, on vous hisse en haut de Google et on fait revenir vos clients. Bref : on s'occupe du bruit, vous vous occupez de vos clients.</p>
<ul><li><span>Pas de vidéo :</span> ça nous gonfle.</li><li><span>Pas de reportage en hauteur :</span> on a le vertige.</li><li><span>Pas de jargon :</span> ça nous endort.</li><li><span>Pour tout le reste :</span> on est là, prix annoncé avant.</li></ul></div>
<div class="pr-vis rev"><img src="/visuel/photo/offre-site.webp?v=${VISUELS_V}" alt="Un boulanger sort de l'écran d'un ordinateur, le pouce levé"></div></section>
<section class="pr-sf"><p class="pr-eye rev">Bon, concrètement…</p><h2 class="rev">Que savons-nous <em>faire ?</em></h2><div class="pr-grille">${SAVOIR.map(([k, n, t, p]) => `<a class="pr-it rev" href="/offre/${k}"><b>${esc(n)}</b><span>${esc(t)}</span><em>${esc(p)}<i>→</i></em></a>`).join("")}</div></section>
<section class="pr-et"><p class="pr-eye rev">Comment ça marche</p><h2 class="rev">Simple comme <em>bonjour.</em></h2><div class="pr-etapes">${ETAPES.map(([b, s]) => `<div class="pr-e rev"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}</div>
<div class="pr-go rev"><a class="pr-bt" href="/offre/site">Je commence par mon site</a><a class="pr-lien" href="/contact">Ou expliquez-nous votre projet →</a></div></section>
</div></div><style>${CSS}</style>
<script>(function(){var R=document.querySelector('.pr');if(!R)return;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vu');io.unobserve(e.target)}})},{threshold:.12});R.querySelectorAll('.rev').forEach(function(e){io.observe(e)})})();</script>`;
}
