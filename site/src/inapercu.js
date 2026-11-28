// Essai « La page qui passe inaperçue » (Karl, 28/11/2026).
// On arrive sur une page presque invisible ; à chaque défilement, Kokoricool « fait du bruit »
// et un savoir-faire apparaît en grand et en couleur. À la fin, la page éclate : vous ne passerez plus inaperçu.

const SCENES = [
  // [clé, titre court, grande phrase, petite phrase, prix (null = pas encore fixé), slug]
  ["logo", "Logo & charte", "D'abord, on vous donne un visage.", "Un logo, des couleurs, une écriture : une image qu'on reconnaît de loin.", null, "creation-logo-identite-visuelle"],
  ["site", "Site internet", "Puis une vitrine qui bosse même la nuit.", "Beau sur téléphone, rapide, et vous modifiez tout vous-même.", 500, "creation-site-internet"],
  ["cmd", "Commande en ligne", "Vos clients commandent. Vous encaissez.", "Click & collect, livraison, paiement sécurisé : ça tourne pendant que vous travaillez.", null, "creation-site-internet"],
  ["seo", "Référencement", "Et hop, en haut de Google.", "Pages par ville, fiche Google soignée : on vous trouve là où vos clients cherchent.", null, "referencement-seo"],
  ["rs", "Réseaux sociaux", "Ça commence à parler de vous.", "Des publications à votre image, régulières, qui donnent envie de passer.", null, "community-manager-reseaux-sociaux"],
  ["jeu", "Jeu-concours", "Ils jouent, ils gagnent, ils reviennent.", "Une roue des cadeaux par QR code : des clients fidèles et des avis Google en plus.", null, "marketing-automation"],
  ["aff", "Flyers & affichage", "Même dans la rue, on ne voit que vous.", "Flyers, affiches, vitrines : impossible de vous rater en passant.", null, "creation-logo-identite-visuelle"],
  ["pub", "Pub, e-mails & IA", "Et ça continue tout seul.", "Pub ciblée, e-mails et SMS qui font revenir, tâches automatisées par l'IA.", null, "publicite-facebook-google-ads"],
];

const MOCKS = {
  logo: `<div class="mk mk-logo"><div class="lg"><span>V</span>otre boîte</div><div class="pal"><i style="background:#0b2a8a"></i><i style="background:#d7141a"></i><i style="background:#ffd23a"></i><i style="background:#0b1a3f"></i></div><div class="typo">Aa · Bb · Cc</div></div>`,
  site: `<div class="mk mk-tel"><div class="ecran"><div class="haut"><i>⭐</i><b>Votre boîte</b><span>Bienvenue chez nous !</span></div><span class="bt">Réserver</span><div class="bl"></div><div class="bl"></div><div class="bl c"></div></div></div>`,
  cmd: `<div class="mk mk-cmd"><div class="pr"><i>🍕</i><b></b><span>+</span></div><div class="pr"><i>🥗</i><b></b><span>+</span></div><div class="pr"><i>🍰</i><b></b><span>+</span></div><div class="panier">🛒 <em data-cmd>0</em></div><div class="ok">✔ Commande validée</div></div>`,
  seo: `<div class="mk mk-seo"><div class="barre">🔍 près de chez moi</div><div class="liste"><div class="r"><i></i><i class="c"></i></div><div class="r"><i></i><i class="c"></i></div><div class="r"><i></i><i class="c"></i></div><div class="r"><i></i><i class="c"></i></div><div class="r nous"><b>Votre boîte</b><span>★★★★★</span></div></div></div>`,
  rs: `<div class="mk mk-rs"><div class="post"><div class="img"><b>C'est nouveau !</b></div><div class="act">❤️ <b data-like>0</b> j'aime</div></div><div class="coeurs"><i>❤️</i><i>❤️</i><i>❤️</i><i>❤️</i></div></div>`,
  jeu: `<div class="mk mk-jeu"><div class="roue"></div><div class="fl">▼</div><div class="gagne">GAGNÉ !</div></div>`,
  aff: `<div class="mk mk-aff"><div class="affiche"><small>Ce samedi</small><b>VOTRE<br>BOÎTE</b><span>-20 % en boutique</span></div></div>`,
  pub: `<div class="mk mk-tel nuit"><div class="ecran"><div class="heure">18:30</div><div class="notif">💬 <b>Votre boîte</b> : -20 % ce soir, sur présentation de ce SMS 😉</div><div class="notif n2">✉️ <b>Votre boîte</b> : « Vous nous avez manqué ! »</div><div class="notif n3">🤖 Rendez-vous confirmé automatiquement</div></div></div>`,
};

const CSS = `
.ina{--gris:#e6e8ed;background:var(--gris);transition:background 1s}
.ina.fin{background:#fff}
.ina-vu{position:fixed;left:14px;top:50%;transform:translateY(-50%);z-index:20;display:flex;flex-direction:column-reverse;gap:4px;align-items:center;pointer-events:none}
.ina-vu i{width:10px;height:14px;border-radius:3px;background:#d5d8e0;transition:background .3s}
.ina-vu i.on{background:#3ad16f}.ina-vu i.on.j{background:#ffd23a}.ina-vu i.on.r{background:#ff3b43}
.ina-vu small{font:900 10px Figtree,sans-serif;color:#9aa3b5;margin-top:4px;writing-mode:vertical-rl;transform:rotate(180deg);letter-spacing:.1em}
.ina-0{min-height:100vh;display:grid;place-items:center;text-align:center;padding:30px 20px}
.ina-0 h1{font:700 15px Figtree,sans-serif;color:#d3d6dd;margin:0;letter-spacing:.02em}
.ina-0 p{font:600 12px Figtree,sans-serif;color:#d9dbe1;margin:14px 0 0}
.ina-0 .fant{display:inline-block;margin-bottom:22px;font:800 20px Figtree,sans-serif;color:#dcdee4;border:2px dashed #dcdee4;border-radius:14px;padding:16px 26px}
.ina-0 .fl{display:block;margin-top:40px;color:#cfd2da;font-size:22px;animation:ina-fl 1.6s infinite}
@keyframes ina-fl{50%{transform:translateY(8px)}}
.ina-sc{transition:background 1s;min-height:92vh;display:grid;place-items:center;padding:60px 20px 60px 46px}
.ina-in{width:min(1080px,100%);display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center}
.ina-sc:nth-child(odd) .ina-txt{order:2}
.ina-txt .num{font:900 13px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#cfd2da;transition:color .6s}
.ina-txt h2{font:900 clamp(30px,4.4vw,56px)/1.05 Figtree,sans-serif;letter-spacing:-.03em;color:#d3d6dd;margin:10px 0 14px;transition:color .7s,transform .7s;transform:scale(.92);transform-origin:left center}
.ina-txt p{font:600 18px/1.55 Figtree,sans-serif;color:#d6d9df;margin:0 0 16px;transition:color .7s}
.ina-txt .prix{display:inline-block;font:900 15px Figtree,sans-serif;padding:8px 14px;border-radius:999px;background:#dfe2e8;color:#cdd0d8;transition:background .6s,color .6s}
.ina-txt a{display:inline-block;margin-left:10px;font:800 15px Figtree,sans-serif;color:#d0d3da;text-decoration:none;transition:color .6s}
.ina-vis{position:relative;display:grid;place-items:center;min-height:380px}
.ina-vis .mk{filter:grayscale(1) opacity(.18) blur(1px);transform:scale(.88);transition:filter .9s,transform .9s cubic-bezier(.2,1.4,.4,1)}
.ina-vis:before,.ina-vis:after{content:"";position:absolute;width:120px;height:120px;border-radius:50%;border:4px solid #d7141a;opacity:0;pointer-events:none}
.ina-sc.vu .ina-vis:before{animation:ina-onde 1s ease-out}.ina-sc.vu .ina-vis:after{animation:ina-onde 1s .25s ease-out}
@keyframes ina-onde{0%{transform:scale(.3);opacity:.8}100%{transform:scale(3.4);opacity:0}}
.ina-sc.vu{background:#fff}.ina-sc.vu .num{color:#d7141a}.ina-sc.vu h2{color:#0b1a3f;transform:none}.ina-sc.vu p{color:#45506b}
.ina-sc.vu .prix{background:#d7141a;color:#fff}.ina-sc.vu .ina-txt a{color:#0b2a8a;text-decoration:underline}
.ina-sc.vu .mk{filter:none;transform:none}
.ina-sc.vu .ina-in{animation:ina-sec .5s .2s}
@keyframes ina-sec{25%{transform:translateX(-7px) rotate(-.4deg)}50%{transform:translateX(6px) rotate(.4deg)}75%{transform:translateX(-3px)}}
/* maquettes */
.mk-logo{background:#fff;border-radius:24px;padding:34px;box-shadow:0 20px 50px rgba(11,26,63,.15);text-align:center;width:min(380px,100%)}
.mk-logo .lg{font:900 46px/1 Figtree,sans-serif;color:#0b2a8a;letter-spacing:-.03em}.mk-logo .lg span{color:#d7141a}
.mk-logo .pal{display:flex;gap:10px;justify-content:center;margin:22px 0 14px}.mk-logo .pal i{width:44px;height:44px;border-radius:12px}
.ina-sc.vu .mk-logo .pal i{animation:ina-pop .5s both}.ina-sc.vu .mk-logo .pal i:nth-child(2){animation-delay:.15s}.ina-sc.vu .mk-logo .pal i:nth-child(3){animation-delay:.3s}.ina-sc.vu .mk-logo .pal i:nth-child(4){animation-delay:.45s}
@keyframes ina-pop{from{transform:scale(0)}60%{transform:scale(1.2)}}
.mk-logo .typo{font:800 18px Figtree,sans-serif;color:#45506b}
.mk-tel{width:250px;height:480px;border-radius:40px;background:#0b1a3f;padding:11px;box-shadow:0 26px 60px rgba(11,26,63,.3)}
.mk-tel .ecran{width:100%;height:100%;border-radius:30px;background:#fff;overflow:hidden;position:relative}
.mk-tel .haut{background:#d7141a;color:#fff;padding:30px 16px 22px}.mk-tel .haut i{font-style:normal;font-size:34px}.mk-tel .haut b{display:block;font:900 24px Figtree,sans-serif;margin:6px 0 2px}.mk-tel .haut span{font:600 13px Figtree,sans-serif}
.mk-tel .bt{display:block;margin:16px;padding:12px;border-radius:999px;background:#0b2a8a;color:#fff;text-align:center;font:900 14px Figtree,sans-serif}
.mk-tel .bl{height:54px;margin:0 16px 10px;border-radius:12px;background:#f1f3f9}.mk-tel .bl.c{height:30px;width:60%}
.mk-tel.nuit .ecran{background:linear-gradient(160deg,#1d3a8a,#0b1a3f);color:#fff;text-align:center}
.mk-tel .heure{font:300 54px/1 Inter,sans-serif;margin:46px 0 18px}
.mk-tel .notif{margin:10px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.93);color:#111;text-align:left;font:600 12.5px/1.35 Inter,sans-serif;opacity:0;transform:translateY(-30px);transition:opacity .4s,transform .5s cubic-bezier(.2,1.4,.4,1)}
.ina-sc.vu .mk-tel .notif{opacity:1;transform:none;transition-delay:.5s}.ina-sc.vu .mk-tel .notif.n2{transition-delay:1.3s}.ina-sc.vu .mk-tel .notif.n3{transition-delay:2.1s}
.mk-cmd{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:min(420px,100%);position:relative;padding-top:56px}
.mk-cmd .pr{background:#fff;border-radius:16px;padding:16px 10px;text-align:center;box-shadow:0 10px 24px rgba(11,26,63,.12);position:relative}.mk-cmd .pr i{font-style:normal;font-size:40px;display:block}.mk-cmd .pr b{display:block;height:8px;border-radius:4px;background:#e4e8f0;margin:10px 12%}
.mk-cmd .pr span{position:absolute;right:8px;bottom:8px;width:26px;height:26px;border-radius:50%;background:#d7141a;color:#fff;font:900 18px/26px Figtree,sans-serif}
.mk-cmd .panier{position:absolute;top:0;right:0;font-size:30px}.mk-cmd .panier em{font:900 13px Figtree,sans-serif;font-style:normal;background:#d7141a;color:#fff;border-radius:999px;padding:3px 8px;vertical-align:top}
.mk-cmd .ok{grid-column:1/-1;background:#2f9e5a;color:#fff;text-align:center;font:900 16px Figtree,sans-serif;padding:12px;border-radius:14px;opacity:0}.ina-sc.vu .mk-cmd .ok{animation:ina-app .5s 1.8s both}
@keyframes ina-app{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.mk-seo{background:#fff;border-radius:22px;padding:20px;box-shadow:0 20px 50px rgba(11,26,63,.15);width:min(420px,100%);font-family:Arial,sans-serif}
.mk-seo .barre{border:1px solid #dfe1e5;border-radius:999px;padding:10px 16px;font-size:15px;color:#202124;margin-bottom:14px}
.mk-seo .liste{display:flex;flex-direction:column;gap:8px;position:relative}
.mk-seo .r{padding:10px 12px;border-radius:12px;background:#fafbfc;height:58px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center}.mk-seo .nous{flex-direction:row;align-items:center;justify-content:flex-start}.mk-seo .r i{display:block;height:8px;border-radius:4px;background:#e4e8f0;margin:4px 0;width:80%}.mk-seo .r i.c{width:55%}
.mk-seo .nous{border:2px solid #d7141a;background:#fff;transition:transform 1.2s cubic-bezier(.3,1.2,.4,1) .4s;position:relative}
.mk-seo .nous b{font-size:17px;color:#1a0dab;font-weight:400}.mk-seo .nous span{color:#f4b400;margin-left:8px}
.mk-seo .nous:after{content:"N°1";position:absolute;right:10px;top:-11px;background:#d7141a;color:#fff;font:900 11px Figtree,sans-serif;padding:3px 8px;border-radius:999px;opacity:0;transition:opacity .3s 1.6s}
.ina-sc.vu .mk-seo .nous{transform:translateY(calc(-4 * (100% + 8px)))}.ina-sc.vu .mk-seo .nous:after{opacity:1}
.ina-sc.vu .mk-seo .r:not(.nous){animation:ina-desc 1.2s .4s both}
@keyframes ina-desc{to{transform:translateY(calc(100% + 8px))}}
.mk-rs{position:relative}.mk-rs .post{width:min(320px,80vw);background:#fff;border-radius:20px;box-shadow:0 20px 50px rgba(11,26,63,.15);overflow:hidden}
.mk-rs .img{aspect-ratio:1;background:radial-gradient(circle at 30% 20%,rgba(255,255,255,.35),transparent 40%),linear-gradient(135deg,#d7141a,#0b2a8a);display:grid;place-items:center}.mk-rs .img b{font:900 30px Figtree,sans-serif;color:#fff}
.mk-rs .act{padding:12px 14px;font:700 15px Inter,sans-serif}
.mk-rs .coeurs i{position:absolute;right:16%;bottom:16%;font-style:normal;font-size:26px;opacity:0}.ina-sc.vu .mk-rs .coeurs i{animation:ina-coeur 2.2s infinite}
.mk-rs .coeurs i:nth-child(2){right:22%;animation-delay:.5s!important}.mk-rs .coeurs i:nth-child(3){right:10%;animation-delay:1s!important}.mk-rs .coeurs i:nth-child(4){right:18%;animation-delay:1.5s!important}
@keyframes ina-coeur{0%{opacity:0;transform:translateY(0) scale(.5)}20%{opacity:1}100%{opacity:0;transform:translateY(-200px) scale(1.2)}}
.mk-jeu{position:relative;display:grid;place-items:center;width:min(340px,80vw);aspect-ratio:1}
.mk-jeu .roue{width:100%;height:100%;border-radius:50%;border:10px solid #0b1a3f;background:conic-gradient(#d7141a 0 45deg,#fff 0 90deg,#0b2a8a 0 135deg,#ffd23a 0 180deg,#d7141a 0 225deg,#fff 0 270deg,#0b2a8a 0 315deg,#ffd23a 0);box-shadow:0 20px 50px rgba(11,26,63,.25)}
.ina-sc.vu .mk-jeu .roue{animation:ina-roue 2.4s cubic-bezier(.2,.8,.3,1) both}@keyframes ina-roue{to{transform:rotate(1150deg)}}
.mk-jeu .fl{position:absolute;top:-16px;font-size:34px;color:#0b1a3f}
.mk-jeu .gagne{position:absolute;font:900 40px Figtree,sans-serif;color:#fff;background:#d7141a;padding:8px 24px;border-radius:999px;transform:rotate(-8deg);opacity:0}.ina-sc.vu .mk-jeu .gagne{animation:ina-app .4s 2.4s both}
.mk-aff{width:min(420px,100%);aspect-ratio:4/3;border-radius:22px;background:#b8664a;background-image:linear-gradient(#a5573d 2px,transparent 2px),linear-gradient(90deg,#a5573d 2px,transparent 2px);background-size:60px 30px;display:grid;place-items:center}
.mk-aff .affiche{width:52%;aspect-ratio:3/4;background:#0b2a8a;color:#fff;border-radius:6px;box-shadow:0 18px 30px rgba(0,0,0,.35);padding:16px;display:flex;flex-direction:column;justify-content:space-between;transform:rotate(-3deg)}
.ina-sc.vu .mk-aff .affiche{animation:ina-colle .7s .3s both}@keyframes ina-colle{from{transform:rotate(-14deg) scale(1.5);opacity:0}to{transform:rotate(-3deg)}}
.mk-aff small{font:800 11px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.14em;opacity:.8}.mk-aff b{font:900 30px/.95 Figtree,sans-serif}.mk-aff span{font:800 13px Figtree,sans-serif;background:#d7141a;padding:6px 8px;border-radius:6px;align-self:flex-start}
.ina-fin{min-height:100vh;display:grid;place-items:center;text-align:center;padding:60px 20px;background:#d7141a;color:#fff;position:relative;overflow:hidden}
.ina-fin h2{color:#fff;font:900 clamp(38px,7vw,96px)/1 Figtree,sans-serif;letter-spacing:-.04em;margin:0 0 18px}
.ina-fin p{font:700 19px/1.5 Figtree,sans-serif;max-width:680px;margin:0 auto 26px;opacity:.95}
.ina-fin a{display:inline-block;margin:6px;padding:16px 26px;border-radius:999px;font:900 18px Figtree,sans-serif;text-decoration:none}
.ina-fin a.a1{background:#fff;color:#d7141a}.ina-fin a.a2{border:2px solid #fff;color:#fff}
.ina-fin small{display:block;margin-top:26px;font:600 15px Figtree,sans-serif;opacity:.85}
.ina-fin .in{transform:scale(.6);opacity:0;transition:transform .8s cubic-bezier(.2,1.5,.4,1),opacity .5s}.ina-fin.vu .in{transform:none;opacity:1}
@media (max-width:820px){.ina-in{grid-template-columns:1fr;gap:26px}.ina-sc:nth-child(odd) .ina-txt{order:0}.ina-sc{min-height:auto;padding:70px 18px 70px 36px}.ina-vis{min-height:0}.mk-tel{width:220px;height:420px}.ina-vu{left:8px}}
`;

export function inapercuCorps(accueil = false) {
  const T = accueil ? "h1" : "h1";
  const sc = SCENES.map(([k, court, grand, petit, prix, slug], n) => `<section class="ina-sc" data-n="${n}"><div class="ina-in"><div class="ina-txt"><span class="num">${String(n + 1).padStart(2, "0")} · ${court}</span><h2>${grand}</h2><p>${petit}</p><span class="prix">${prix ? "dès " + prix + " €" : "prix annoncé avant"}</span><a href="/contact?service=${slug}">Je veux ça →</a></div><div class="ina-vis">${MOCKS[k]}</div></div></section>`).join("");
  return `<div class="ina" id="ina"><div class="ina-vu" aria-hidden="true">${"<i></i>".repeat(16)}<small>NIVEAU DE BRUIT</small></div>
<section class="ina-0"><div><span class="fant">votre boîte</span><${T}>Ici, une entreprise que personne ne remarque…</${T}><p>(faites défiler… si vous nous trouvez)</p><span class="fl">↓</span></div></section>
${sc}
<section class="ina-fin"><div class="in"><h2>Voilà.<br>Vous ne passerez plus inaperçu.</h2><p>Logo, site, commande en ligne, Google, réseaux, jeu-concours, affichage, pub, e-mails et IA : on fait tout le bruit, vous vous occupez de vos clients.</p><a class="a1" href="/contact">📢 On en parle ?</a><a class="a2" href="/#savoir">Voir nos prix</a><small>Une équipe française, un seul interlocuteur, le prix annoncé avant. (Pas de vidéo : ça nous gonfle. Pas de reportage en hauteur : on a le vertige.)</small></div></section></div>
<style>${CSS}</style>
<script>(function(){var R=document.getElementById('ina');if(!R)return;var vu=R.querySelectorAll('.ina-vu i'),N=vu.length;
vu.forEach(function(b,k){if(k>=9)b.classList.add('j');if(k>=13)b.classList.add('r')});
function niveau(){var r=R.getBoundingClientRect(),t=Math.min(1,Math.max(0,(-r.top)/(r.height-innerHeight))),on=Math.round(t*N);vu.forEach(function(b,k){b.classList.toggle('on',k<on)})}
addEventListener('scroll',niveau,{passive:true});niveau();
function compte(el,fin,pas){var n=0;(function u(){n=Math.min(fin,n+Math.ceil((fin-n)/pas)+1);el.textContent=n.toLocaleString('fr-FR');if(n<fin)setTimeout(u,70)})()}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var s=e.target;if(s.classList.contains('vu'))return;s.classList.add('vu');
  var c=s.querySelector('[data-cmd]');if(c){var k=0;(function a(){if(k<3){c.textContent=++k;setTimeout(a,450)}})()}
  var l=s.querySelector('[data-like]');if(l)compte(l,1000+Math.floor(Math.random()*800),12);
  if(s.classList.contains('ina-fin'))R.classList.add('fin')})},{threshold:.45});
R.querySelectorAll('.ina-sc,.ina-fin').forEach(function(s){io.observe(s)});})();</script>`;
}
