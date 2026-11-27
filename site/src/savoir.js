// « Ce qu'on sait faire » façon illustration : un ordinateur portable qui flotte devant une grande étoile rouge,
// nos savoir-faire en pastilles qui apparaissent sur les côtés ; l'écran montre chaque savoir-faire à son tour.

const SAVOIRS = [
  // [clé, titre, sous-titre, icône, slug service pour le contact]
  ["site", "Site internet", "beau, rapide, sur téléphone", "💻", "creation-site-internet"],
  ["commande", "Commande en ligne", "vos clients commandent, vous encaissez", "🛒", "creation-site-internet"],
  ["seo", "Référencement SEO", "en haut de Google, près de chez vous", "🔎", "referencement-seo"],
  ["reseaux", "Réseaux sociaux", "des publications qui font parler", "📱", "community-manager-reseaux-sociaux"],
  ["jeu", "Jeu-concours", "des clients qui reviennent jouer", "🎁", "marketing-automation"],
  ["charte", "Charte graphique", "logo, couleurs, polices", "🎨", "creation-logo-identite-visuelle"],
  ["flyer", "Flyers", "à distribuer, à garder, à montrer", "📄", "creation-logo-identite-visuelle"],
  ["affichage", "Campagne d'affichage", "impossible de vous rater", "🪧", "creation-logo-identite-visuelle"],
  ["acquisition", "Acquisition client", "pub ciblée, nouveaux clients", "🎯", "publicite-facebook-google-ads"],
  ["notoriete", "Notoriété", "avis, bouche-à-oreille, image", "⭐", "referencement-seo"],
  ["ia", "Optimisation IA", "ce qui peut tourner tout seul", "🤖", "marketing-automation"],
];

const ECRANS = {
  site: `<div class="e-site"><div class="e-nav"><i class="e-logo"></i><i></i><i></i><i></i></div><div class="e-hero"><b></b><b class="c"></b><span>Réserver</span></div><div class="e-3"><i></i><i></i><i></i></div></div>`,
  commande: `<div class="e-cmd"><div class="e-prod"><i>🍕</i><b></b><span>+</span></div><div class="e-prod"><i>🥗</i><b></b><span>+</span></div><div class="e-prod"><i>🍰</i><b></b><span>+</span></div><div class="e-panier">🛒 <em>3</em></div><div class="e-ok">✔ Commande validée</div></div>`,
  seo: `<div class="e-seo"><div class="e-barre">🔍 agence de com près de chez moi</div><div class="e-res un"><b>Votre entreprise</b><span>★★★★★</span><i></i></div><div class="e-res"><i></i><i class="c"></i></div><div class="e-res"><i></i><i class="c"></i></div></div>`,
  reseaux: `<div class="e-rs"><div class="e-post"><div class="e-img"></div><div class="e-act">❤️ 💬 📤</div></div><div class="e-coeurs"><i>❤️</i><i>❤️</i><i>❤️</i><i>❤️</i><i>❤️</i></div></div>`,
  jeu: `<div class="e-jeu"><div class="e-roue"></div><div class="e-fl">▼</div><div class="e-gagne">GAGNÉ !</div></div>`,
  charte: `<div class="e-ch"><div class="e-lg">Aa</div><div class="e-pal"><i style="background:#0b2a8a"></i><i style="background:#d7141a"></i><i style="background:#ffd23a"></i><i style="background:#0b1a3f"></i></div><div class="e-lignes"><i></i><i class="c"></i></div></div>`,
  flyer: `<div class="e-fly"><div class="f1"><b>-20 %</b><span>ce week-end</span></div><div class="f2"></div></div>`,
  affichage: `<div class="e-aff"><div class="e-pan"><b>ON NE VOIT QUE VOUS</b></div><div class="e-pied"></div><div class="e-sol"></div></div>`,
  acquisition: `<div class="e-acq"><div class="e-bars"><i style="--h:25%"></i><i style="--h:38%"></i><i style="--h:52%"></i><i style="--h:70%"></i><i style="--h:92%"></i></div><div class="e-plus">+ de clients</div></div>`,
  notoriete: `<div class="e-not"><b>4,9</b><div class="e-et"><i>★</i><i>★</i><i>★</i><i>★</i><i>★</i></div><div class="e-avis">« Super accueil, je recommande ! »</div></div>`,
  ia: `<div class="e-ia"><div class="b cl">Vous êtes ouverts dimanche ?</div><div class="b bot">Oui, de 10 h à 14 h ! Je vous réserve une table ? 😊</div><div class="b cl c2">Oui, 4 personnes !</div></div>`,
};

const CSS = `
.sv{position:relative;background:radial-gradient(circle at 50% 45%,#fff 0,#f4f6fb 60%);padding:80px 20px 70px;overflow:hidden}
.sv-tete{text-align:center;max-width:820px;margin:0 auto 10px}
.sv-tete .sur{display:inline-block;font:800 13px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d7141a;margin:0 0 10px}
.sv-tete h1,.sv-tete h2{font:900 clamp(30px,4.6vw,58px)/1.05 Figtree,sans-serif;letter-spacing:-.03em;color:#0b1a3f;margin:0}
.sv-tete h1 span,.sv-tete h2 span{color:#d7141a}
.sv-scene{position:relative;max-width:1240px;margin:0 auto;display:grid;grid-template-columns:1fr minmax(320px,560px) 1fr;align-items:center;gap:10px;min-height:600px}
.sv-col{display:flex;flex-direction:column;gap:14px;position:relative;z-index:3}
.sv-col.g{align-items:flex-end}.sv-col.d{align-items:flex-start}
.pil{display:flex;align-items:center;gap:12px;background:#fff;border-radius:999px;padding:11px 22px 11px 12px;box-shadow:0 10px 30px rgba(11,26,63,.12);cursor:pointer;border:0;text-align:left;opacity:0;transition:background .3s,transform .3s,box-shadow .3s;max-width:300px}
.sv-col.g .pil{transform:translateX(-60px) rotate(-4deg)}.sv-col.d .pil{transform:translateX(60px) rotate(4deg)}
.sv.vu .pil{opacity:1;animation:pil-in .7s cubic-bezier(.2,1.5,.4,1) both;animation-delay:calc(var(--k) * .12s)}
.sv.vu .sv-col.g .pil:nth-child(odd){--r:-3deg}.sv.vu .sv-col.g .pil:nth-child(even){--r:2deg}.sv.vu .sv-col.d .pil:nth-child(odd){--r:3deg}.sv.vu .sv-col.d .pil:nth-child(even){--r:-2deg}
@keyframes pil-in{from{opacity:0;transform:translateX(var(--dx,0)) scale(.6) rotate(0)}to{opacity:1;transform:rotate(var(--r,0))}}
.sv-col.g .pil{--dx:-80px}.sv-col.d .pil{--dx:80px}
.sv.vu .pil{transform:rotate(var(--r,0))}
.pil i{font-style:normal;font-size:22px;width:42px;height:42px;border-radius:50%;background:#f1f3f9;display:grid;place-items:center;flex:none;transition:background .3s}
.pil b{display:block;font:900 15px/1.1 Figtree,sans-serif;text-transform:uppercase;color:#0b1a3f;letter-spacing:.01em}
.pil small{display:block;font:700 13px/1.25 Figtree,sans-serif;color:#d7141a;margin-top:3px}
.pil:hover{box-shadow:0 14px 36px rgba(11,26,63,.2)}
.pil.on{background:#d7141a;box-shadow:0 14px 34px rgba(215,20,26,.35)}.pil.on b,.pil.on small{color:#fff}.pil.on i{background:rgba(255,255,255,.2)}
.sv-centre{position:relative;height:540px;display:grid;place-items:center}
.sv-etoile{position:absolute;width:118%;left:-9%;top:-4%;z-index:0;animation:et-tourne 40s linear infinite;opacity:.95}
@keyframes et-tourne{to{transform:rotate(360deg)}}
.sv-pt{position:absolute;color:#d7141a;font-size:18px;z-index:1;animation:scint 2.4s ease-in-out infinite}.sv-pt.b{color:#0b2a8a}
@keyframes scint{50%{transform:scale(.5) rotate(40deg);opacity:.4}}
.pc{position:relative;z-index:2;width:100%;animation:flotte 5s ease-in-out infinite}
@keyframes flotte{50%{transform:translateY(-14px) rotate(-1deg)}}
.pc-ecr{background:#16203a;border-radius:18px 18px 6px 6px;padding:14px 14px 18px;box-shadow:0 30px 60px rgba(11,26,63,.25);transform:perspective(1200px) rotateX(4deg) rotateY(-8deg)}
.pc-in{background:#fff;border-radius:6px;aspect-ratio:16/10;position:relative;overflow:hidden}
.pc-bar{height:22px;background:#f1f3f9;display:flex;align-items:center;gap:5px;padding:0 10px}.pc-bar i{width:8px;height:8px;border-radius:50%;background:#d7141a}.pc-bar i:nth-child(2){background:#ffd23a}.pc-bar i:nth-child(3){background:#9aa3b5}
.pc-bas{height:20px;margin:0 -4%;background:linear-gradient(#e9ecf2,#c5cad6);border-radius:0 0 22px 22px;position:relative;transform:perspective(1200px) rotateY(-8deg)}
.pc-bas:after{content:"";position:absolute;left:42%;width:16%;top:0;height:6px;background:#b4bac8;border-radius:0 0 8px 8px}
.pc-ombre{width:80%;height:26px;margin:24px auto 0;border-radius:50%;background:radial-gradient(rgba(11,26,63,.25),transparent 70%);animation:ombre 5s ease-in-out infinite}
@keyframes ombre{50%{transform:scale(.88);opacity:.7}}
.ecr{position:absolute;inset:22px 0 0;padding:4%;opacity:0;transform:scale(.94);transition:opacity .4s,transform .5s;font-family:Figtree,sans-serif;color:#0b1a3f}
.ecr.on{opacity:1;transform:none}
/* mini écrans */
.e-nav{display:flex;gap:8px;align-items:center;margin-bottom:8%}.e-nav i{height:7px;width:12%;background:#e4e8f0;border-radius:4px}.e-nav .e-logo{width:22px;height:22px;border-radius:50%;background:#d7141a;margin-right:auto}
.e-hero b{display:block;height:16px;width:70%;background:#0b2a8a;border-radius:6px;margin-bottom:8px}.e-hero b.c{width:45%;background:#cfd6e6}
.e-hero span{display:inline-block;margin-top:10px;background:#d7141a;color:#fff;font:900 12px Figtree;padding:7px 16px;border-radius:999px}
.e-3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:9%}.e-3 i{height:46px;background:#f1f3f9;border-radius:8px}
.e-cmd{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;position:relative;padding-top:12%}
.e-prod{background:#f1f3f9;border-radius:10px;padding:10px;text-align:center;position:relative}.e-prod i{font-style:normal;font-size:30px;display:block}.e-prod b{display:block;height:7px;background:#cfd6e6;border-radius:4px;margin:8px 10%}.e-prod span{position:absolute;right:6px;bottom:6px;width:20px;height:20px;border-radius:50%;background:#d7141a;color:#fff;font:900 14px/20px Figtree}
.e-panier{position:absolute;top:0;right:0;font-size:22px}.e-panier em{font:900 11px Figtree;font-style:normal;background:#d7141a;color:#fff;border-radius:999px;padding:2px 6px;vertical-align:top}
.ecr.on .e-panier{animation:bat .5s 1.2s}
.e-ok{grid-column:1/-1;margin-top:10px;background:#2f9e5a;color:#fff;font:900 14px Figtree;text-align:center;padding:9px;border-radius:10px;opacity:0}.ecr.on .e-ok{animation:e-apparait .5s 1.6s both}
@keyframes e-apparait{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes bat{50%{transform:scale(1.4)}}
.e-barre{border:1px solid #dfe1e5;border-radius:999px;padding:8px 14px;font:600 13px Arial,sans-serif;color:#202124;margin-bottom:12px}
.e-res{padding:8px 10px;border-radius:10px;margin-bottom:8px}.e-res i{display:block;height:7px;background:#e4e8f0;border-radius:4px;margin:5px 0;width:80%}.e-res i.c{width:55%}
.e-res.un{border:2px solid #d7141a;position:relative}.e-res.un b{font:600 15px Arial,sans-serif;color:#1a0dab}.e-res.un span{color:#f4b400;margin-left:8px;font-size:13px}
.e-res.un:after{content:"N°1";position:absolute;right:8px;top:-10px;background:#d7141a;color:#fff;font:900 10px Figtree;padding:3px 7px;border-radius:999px}
.ecr.on .e-res.un{animation:e-monte .7s .3s both}@keyframes e-monte{from{transform:translateY(80px);opacity:0}to{transform:none;opacity:1}}
.e-rs{display:grid;place-items:center;height:100%;position:relative}
.e-post{width:52%;background:#fff;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,.12);overflow:hidden}.e-img{aspect-ratio:1;background:linear-gradient(135deg,#d7141a,#0b2a8a)}.e-act{padding:6px 8px;font-size:13px}
.e-coeurs i{position:absolute;bottom:10%;font-style:normal;font-size:20px;opacity:0}.ecr.on .e-coeurs i{animation:coeur 2s infinite}
.e-coeurs i:nth-child(1){left:60%}.e-coeurs i:nth-child(2){left:68%;animation-delay:.4s!important}.e-coeurs i:nth-child(3){left:75%;animation-delay:.8s!important}.e-coeurs i:nth-child(4){left:64%;animation-delay:1.2s!important}.e-coeurs i:nth-child(5){left:71%;animation-delay:1.6s!important}
@keyframes coeur{0%{opacity:0;transform:translateY(0) scale(.5)}20%{opacity:1}100%{opacity:0;transform:translateY(-140px) scale(1.2)}}
.e-jeu{display:grid;place-items:center;height:100%;position:relative}
.e-roue{width:56%;aspect-ratio:1;border-radius:50%;background:conic-gradient(#d7141a 0 45deg,#fff 0 90deg,#0b2a8a 0 135deg,#ffd23a 0 180deg,#d7141a 0 225deg,#fff 0 270deg,#0b2a8a 0 315deg,#ffd23a 0);border:6px solid #0b1a3f}
.ecr.on .e-roue{animation:roue 2.2s cubic-bezier(.2,.8,.3,1) both}@keyframes roue{from{transform:rotate(0)}to{transform:rotate(1100deg)}}
.e-fl{position:absolute;top:2%;font-size:22px;color:#0b1a3f}
.e-gagne{position:absolute;font:900 30px Figtree;color:#fff;background:#d7141a;padding:6px 18px;border-radius:999px;transform:rotate(-8deg);opacity:0}.ecr.on .e-gagne{animation:e-apparait .4s 2.2s both}
.e-ch{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:center;height:100%}
.e-lg{font:900 64px/1 Figtree;color:#0b2a8a;text-align:center}.e-lg:first-letter{color:#d7141a}
.e-pal{display:grid;grid-template-columns:1fr 1fr;gap:8px}.e-pal i{aspect-ratio:1;border-radius:12px}.ecr.on .e-pal i{animation:e-apparait .4s both}.ecr.on .e-pal i:nth-child(2){animation-delay:.15s}.ecr.on .e-pal i:nth-child(3){animation-delay:.3s}.ecr.on .e-pal i:nth-child(4){animation-delay:.45s}
.e-lignes{grid-column:1/-1}.e-lignes i{display:block;height:8px;background:#e4e8f0;border-radius:4px;margin:6px 0}.e-lignes i.c{width:60%}
.e-fly{position:relative;height:100%}.e-fly div{position:absolute;width:40%;aspect-ratio:3/4;border-radius:6px;box-shadow:0 8px 20px rgba(0,0,0,.18)}
.f1{left:22%;top:6%;background:#d7141a;color:#fff;display:grid;place-content:center;text-align:center;transform:rotate(-8deg);z-index:2}.f1 b{font:900 30px Figtree}.f1 span{font:800 12px Figtree}
.f2{left:42%;top:12%;background:#0b2a8a;transform:rotate(9deg)}
.ecr.on .f1{animation:tombe .7s both}.ecr.on .f2{animation:tombe .7s .2s both}@keyframes tombe{from{transform:translateY(-120%) rotate(30deg);opacity:0}}
.e-aff{position:relative;height:100%;background:linear-gradient(#cfe3ff,#eef5ff 70%)}
.e-pan{position:absolute;left:12%;right:12%;top:10%;height:48%;background:#0b2a8a;border:5px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,.2);display:grid;place-items:center;text-align:center}
.e-pan b{font:900 clamp(14px,2vw,22px)/1 Figtree;color:#fff}.ecr.on .e-pan{animation:colle .6s both}@keyframes colle{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.e-pied{position:absolute;left:48%;width:4%;top:58%;bottom:14%;background:#5b6478}.e-sol{position:absolute;left:0;right:0;bottom:0;height:14%;background:#8bc38b}
.e-acq{height:100%;display:flex;flex-direction:column}
.e-bars{flex:1;display:flex;align-items:flex-end;gap:10px;padding:0 8%;border-bottom:2px solid #e4e8f0}.e-bars i{flex:1;height:var(--h);background:#cfd6e6;border-radius:6px 6px 0 0}.e-bars i:last-child{background:#d7141a}
.ecr.on .e-bars i{animation:barre .8s both}.ecr.on .e-bars i:nth-child(2){animation-delay:.1s}.ecr.on .e-bars i:nth-child(3){animation-delay:.2s}.ecr.on .e-bars i:nth-child(4){animation-delay:.3s}.ecr.on .e-bars i:nth-child(5){animation-delay:.4s}
@keyframes barre{from{height:0}}
.e-plus{text-align:center;font:900 20px Figtree;color:#d7141a;margin-top:8px}
.e-not{display:grid;place-content:center;text-align:center;height:100%}.e-not b{font:900 60px/1 Figtree;color:#0b1a3f}
.e-et{font-size:28px;color:#e4e8f0;letter-spacing:4px}.ecr.on .e-et i{font-style:normal;animation:etoile .3s both;color:#f4b400}.e-et i{font-style:normal}
.ecr.on .e-et i:nth-child(2){animation-delay:.2s}.ecr.on .e-et i:nth-child(3){animation-delay:.4s}.ecr.on .e-et i:nth-child(4){animation-delay:.6s}.ecr.on .e-et i:nth-child(5){animation-delay:.8s}
@keyframes etoile{from{color:#e4e8f0;transform:scale(.4)}to{transform:none}}
.e-avis{margin-top:10px;background:#f1f3f9;border-radius:12px;padding:8px 12px;font:700 13px Figtree}
.e-ia{display:flex;flex-direction:column;gap:8px;padding-top:4%}
.e-ia .b{max-width:72%;padding:9px 13px;border-radius:16px;font:700 13px/1.3 Figtree;opacity:0}
.e-ia .cl{align-self:flex-end;background:#0b2a8a;color:#fff;border-bottom-right-radius:4px}.e-ia .bot{align-self:flex-start;background:#f1f3f9;border-bottom-left-radius:4px}
.ecr.on .e-ia .b{animation:e-apparait .4s both}.ecr.on .e-ia .bot{animation-delay:.9s}.ecr.on .e-ia .c2{animation-delay:1.8s}
.sv-pied{text-align:center;margin-top:10px;position:relative;z-index:3}
.sv-pied a{display:inline-block;background:#d7141a;color:#fff;font:900 17px Figtree,sans-serif;padding:15px 26px;border-radius:999px;text-decoration:none;box-shadow:0 8px 20px rgba(215,20,26,.3)}
.sv-pied p{font:700 15px Figtree,sans-serif;color:#45506b;margin:0 0 12px}
@media (max-width:980px){.sv-scene{grid-template-columns:1fr;min-height:0}.sv-centre{order:-1;height:auto;padding:30px 0;max-width:520px;margin:0 auto;width:100%}
 .sv-col{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:8px}.sv-col.g,.sv-col.d{align-items:center}
 .pil{padding:7px 14px 7px 7px;max-width:none}.pil i{width:30px;height:30px;font-size:16px}.pil b{font-size:12px}.pil small{display:none}}
@media (max-width:560px){.sv{padding:56px 14px}.e-lg{font-size:44px}.e-not b{font-size:42px}}
`;

export function savoirCorps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  const pil = (s, k) => `<button type="button" class="pil" data-k="${s[0]}" style="--k:${k}"><i>${s[3]}</i><span><b>${s[1]}</b><small>${s[2]}</small></span></button>`;
  const g = SAVOIRS.slice(0, 6).map((s, k) => pil(s, k)).join("");
  const d = SAVOIRS.slice(6).map((s, k) => pil(s, k + 6)).join("");
  const ecrans = SAVOIRS.map((s) => `<div class="ecr" data-k="${s[0]}">${ECRANS[s[0]]}</div>`).join("");
  const pts = [[8, 10, ""], [92, 18, "b"], [4, 70, "b"], [96, 76, ""], [50, 2, ""], [20, 92, ""], [80, 94, "b"]]
    .map(([x, y, c], k) => `<span class="sv-pt ${c}" style="left:${x}%;top:${y}%;animation-delay:${k * .35}s">★</span>`).join("");
  return `<section class="sv" id="savoir"><div class="sv-tete"><p class="sur">Ce qu'on sait faire (pour de vrai)</p><${T}>Tout pour faire du bruit, <span>sur tous les écrans.</span></${T}></div>
<div class="sv-scene"><div class="sv-col g">${g}</div>
<div class="sv-centre">${pts}<svg class="sv-etoile" viewBox="-100 -100 200 200" aria-hidden="true"><path fill="#d7141a" d="M0,-96 L22,-30 L92,-30 L36,10 L58,80 L0,38 L-58,80 L-36,10 L-92,-30 L-22,-30 Z"/></svg>
<div class="pc"><div class="pc-ecr"><div class="pc-in"><div class="pc-bar"><i></i><i></i><i></i></div>${ecrans}</div></div><div class="pc-bas"></div><div class="pc-ombre"></div></div></div>
<div class="sv-col d">${d}</div></div>
<div class="sv-pied"><p id="sv-txt">Cliquez sur un savoir-faire pour le voir à l'écran.</p><a id="sv-go" href="/contact">📢 Je veux ça !</a>${accueil ? '<p style="margin:22px auto 0;max-width:640px;font-weight:600">On ne fait pas de <b>vidéo</b> ni de <b>reportage en hauteur</b>. La vidéo, ça nous gonfle. Et la hauteur… on a le vertige. Pour tout le reste, on est dispo !</p>' : ""}</div></section>
<style>${CSS}</style>
<script>(function(){var S=document.getElementById('savoir');if(!S)return;var P=S.querySelectorAll('.pil'),E=S.querySelectorAll('.ecr'),go=document.getElementById('sv-go'),txt=document.getElementById('sv-txt'),D=${JSON.stringify(Object.fromEntries(SAVOIRS.map((s) => [s[0], [s[1], s[2], s[4]]])))},ks=[].map.call(P,function(p){return p.getAttribute('data-k')}),n=0,auto=null,att=null;
function voir(k){P.forEach(function(p){p.classList.toggle('on',p.getAttribute('data-k')==k)});E.forEach(function(e){e.classList.remove('on');if(e.getAttribute('data-k')==k){void e.offsetWidth;e.classList.add('on')}});
  txt.textContent=D[k][0]+' : '+D[k][1]+'.';go.href='/contact?service='+D[k][2];n=ks.indexOf(k)}
function tourne(){clearInterval(auto);auto=setInterval(function(){voir(ks[(n+1)%ks.length])},2800)}
P.forEach(function(p){p.onclick=function(){clearInterval(auto);clearTimeout(att);voir(p.getAttribute('data-k'));att=setTimeout(tourne,6000)}});
var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){S.classList.add('vu');io.disconnect();setTimeout(function(){voir(ks[0]);tourne()},900)}},{threshold:.25});io.observe(S);
})();</script>`;
}
