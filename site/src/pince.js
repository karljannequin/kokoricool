// Essai « machine à pince » (Karl, 28/11/2026) : on attrape son site internet comme à la fête foraine.
// Version rapide, avec les sites seulement. La pince attrape toujours la boîte visée (pas de hasard frustrant).

const LOTS = [
  // [clé, icône, nom, prix « dès » (null = pas encore fixé), inclus, couleur]
  ["vitrine", "💻", "Site vitrine", 500, ["Jusqu'à 5 pages, beau sur téléphone", "Formulaire de contact", "Vous modifiez tout vous-même"], "#0b2a8a"],
  ["commande", "🛒", "Site de commande", null, ["Votre carte ou vos produits en ligne", "Paiement sécurisé", "Commandes reçues en direct"], "#d7141a"],
  ["resa", "📅", "Site de réservation", null, ["Agenda en ligne", "Rappels automatiques", "Moins de rendez-vous oubliés"], "#0b1a3f"],
  ["seo", "🔎", "Site + Google", null, ["Le site vitrine", "Pages par ville pour Google", "Fiche Google soignée"], "#e0a800"],
];

const CSS = `
.pz{padding:70px 16px;background:radial-gradient(circle at 50% 30%,#fff,#eef1f8 70%);text-align:center}
.pz .sur{display:inline-block;font:800 13px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d7141a;margin:0 0 10px}
.pz h2{font:900 clamp(30px,4.6vw,56px)/1.05 Figtree,sans-serif;letter-spacing:-.03em;color:#0b1a3f;margin:0 0 8px}.pz h2 span{color:#d7141a}
.pz .dit{font:700 17px Figtree,sans-serif;color:#45506b;margin:0 0 30px}
.mach{position:relative;width:min(540px,100%);margin:0 auto;background:#d7141a;border-radius:34px 34px 20px 20px;padding:16px 16px 18px;box-shadow:0 30px 60px rgba(11,26,63,.25),inset 0 -8px 0 rgba(0,0,0,.15)}
.mach-fronton{background:#0b1a3f;border-radius:22px 22px 10px 10px;padding:12px 10px 14px;margin-bottom:12px;position:relative}
.mach-fronton b{font:900 clamp(22px,4.6vw,34px)/1 Figtree,sans-serif;letter-spacing:.04em;color:#fff}.mach-fronton b span{color:#ff3b43}
.ampoules{display:flex;justify-content:space-between;margin-top:8px;padding:0 6px}.ampoules i{width:9px;height:9px;border-radius:50%;background:#ffd23a;box-shadow:0 0 8px #ffd23a;animation:amp 1s infinite}
.ampoules i:nth-child(even){animation-delay:.5s}@keyframes amp{50%{opacity:.25;box-shadow:none}}
.vitre{position:relative;height:330px;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,#dfeaff,#f6f9ff 60%,#e8eefb);box-shadow:inset 0 0 0 6px #0b1a3f}
.vitre:after{content:"";position:absolute;top:0;left:12%;width:16%;height:100%;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.55),rgba(255,255,255,0));transform:skewX(-12deg);pointer-events:none}
.rail{position:absolute;top:14px;left:14px;right:14px;height:8px;background:#9aa3b5;border-radius:4px}
.pince{position:absolute;top:10px;left:50%;width:0;z-index:3;transition:left .45s cubic-bezier(.4,1.3,.5,1)}
.chariot{position:absolute;left:-18px;top:0;width:36px;height:16px;background:#0b1a3f;border-radius:6px}
.corde{position:absolute;left:-1.5px;top:14px;width:3px;height:var(--l,40px);background:#5b6478;transition:height .7s ease-in-out}
.tete{position:absolute;left:-22px;top:calc(14px + var(--l,40px));width:44px;height:16px;background:#0b1a3f;border-radius:8px 8px 4px 4px;transition:top .7s ease-in-out}
.bras{position:absolute;top:12px;width:8px;height:38px;background:#5b6478;border-radius:4px;transform-origin:50% 0;transition:transform .25s}
.bras.g{left:2px;transform:rotate(28deg)}.bras.d{right:2px;transform:rotate(-28deg)}
.pince.ferme .bras.g{transform:rotate(8deg)}.pince.ferme .bras.d{transform:rotate(-8deg)}
.porte{position:absolute;left:50%;top:30px;transform:translateX(-50%)}
.lot{position:absolute;bottom:12px;width:21%;aspect-ratio:1;transform:translateX(-50%);border:0;cursor:pointer;border-radius:14px;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:0 8px 14px rgba(11,26,63,.25);font-family:Figtree,sans-serif;padding:6px;transition:transform .2s}
.lot:before{content:"";position:absolute;left:50%;top:0;bottom:0;width:12%;transform:translateX(-50%);background:rgba(255,255,255,.35)}
.lot i{font-style:normal;font-size:clamp(22px,4.4vw,32px);position:relative}
.lot b{font:900 clamp(10px,1.9vw,13px)/1.05 Figtree,sans-serif;position:relative;text-transform:uppercase}
.lot small{font:800 clamp(9px,1.7vw,11px) Figtree,sans-serif;position:relative;background:rgba(0,0,0,.25);padding:2px 6px;border-radius:999px}
.lot.vise{transform:translateX(-50%) translateY(-6px);box-shadow:0 0 0 4px #ffd23a,0 12px 18px rgba(11,26,63,.3)}
.porte .lot{position:relative;bottom:auto;left:0!important;width:min(112px,24vw);transform:none!important;box-shadow:0 6px 10px rgba(0,0,0,.25)}
.porte .lot.tombe{animation:pz-tombe .55s ease-in forwards!important;transform:none}
@keyframes pz-tombe{to{transform:translate(0,260px) rotate(20deg);opacity:0}}
.mach-bas{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;margin-top:14px}
.bac{width:86px;height:64px;background:#0b1a3f;border-radius:12px;display:grid;place-items:center;color:#fff;font:800 11px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.06em;box-shadow:inset 0 6px 0 rgba(0,0,0,.4)}
.fleches{display:flex;gap:10px;justify-content:center}
.fleches button,.go{border:0;cursor:pointer;font:900 22px Figtree,sans-serif;color:#0b1a3f;background:#fff;width:58px;height:58px;border-radius:50%;box-shadow:0 6px 0 #a20e13}
.fleches button:active,.go:active{transform:translateY(4px);box-shadow:0 2px 0 #a20e13}
.go{width:96px;height:96px;border-radius:50%;background:#ffd23a;font-size:15px;box-shadow:0 7px 0 #b68f00;line-height:1.05}
.go:disabled,.fleches button:disabled{opacity:.6;cursor:default}
.pz-lien{display:inline-block;margin-top:22px;font:800 15px Figtree,sans-serif;color:#0b2a8a}
.gagne{position:fixed;inset:0;z-index:150;background:rgba(11,26,63,.55);display:none;place-items:center;padding:16px}
.gagne.on{display:grid;animation:pz-fond .3s}@keyframes pz-fond{from{opacity:0}}
.ticket{width:min(440px,100%);background:#fff;border-radius:26px;padding:26px 24px 22px;text-align:left;position:relative;animation:pz-ouvre .55s cubic-bezier(.2,1.5,.4,1)}
@keyframes pz-ouvre{from{transform:scale(.4) rotate(-8deg);opacity:0}}
.ticket .t-eti{font:900 13px Figtree,sans-serif;color:#d7141a;letter-spacing:.1em;text-transform:uppercase}
.ticket h3{font:900 30px/1.05 Figtree,sans-serif;color:#0b1a3f;margin:6px 0 4px}.ticket .t-prix{font:900 20px Figtree,sans-serif;color:#d7141a;margin:0 0 12px}
.ticket ul{margin:0 0 12px;padding:0;list-style:none}.ticket li{padding:5px 0 5px 26px;position:relative;font:700 15px Figtree,sans-serif;color:#16203a}.ticket li:before{content:"✔";position:absolute;left:0;color:#d7141a;font-weight:900}
.ticket .t-et{font:700 13px Figtree,sans-serif;color:#45506b;background:#f1f3f9;border-radius:12px;padding:10px 12px;margin-bottom:16px}
.ticket .t-bt{display:flex;flex-wrap:wrap;gap:10px}
.ticket a.cmd{background:#d7141a;color:#fff;text-decoration:none;font:900 15px Figtree,sans-serif;padding:13px 18px;border-radius:999px}
.ticket button{border:2px solid #0b2a8a;background:#fff;color:#0b2a8a;font:900 15px Figtree,sans-serif;padding:11px 16px;border-radius:999px;cursor:pointer}
.ticket .t-x{position:absolute;top:12px;right:14px;border:0;font-size:22px;padding:4px 8px}
@media (max-width:480px){.vitre{height:280px}.bac{width:64px;height:54px;font-size:9px}.fleches button{width:48px;height:48px;font-size:18px}.go{width:80px;height:80px;font-size:13px}}
`;

export function pinceCorps() {
  const X = [16, 39, 62, 85];
  const lots = LOTS.map(([k, ico, nom, prix, , col], n) => `<button type="button" class="lot" data-n="${n}" style="left:${X[n]}%;background:${col}"><i>${ico}</i><b>${nom}</b><small>${prix ? "dès " + prix + " €" : "prix annoncé"}</small></button>`).join("");
  const amp = "<i></i>".repeat(14);
  return `<section class="pz" id="pince"><p class="sur">Que savons-nous faire ?</p><h2>Attrapez votre site. <span>Gagnant à tous les coups.</span></h2><p class="dit">Visez avec les flèches (ou touchez une boîte), puis « Attraper ».</p>
<div class="mach"><div class="mach-fronton"><b>KOKORI<span>COOL</span></b><div class="ampoules">${amp}</div></div>
<div class="vitre"><div class="rail"></div><div class="pince" style="left:${X[0]}%"><div class="chariot"></div><div class="corde"></div><div class="tete"><div class="bras g"></div><div class="bras d"></div><div class="porte"></div></div></div>${lots}</div>
<div class="mach-bas"><div class="bac">Sortie</div><div class="fleches"><button type="button" class="ga" aria-label="À gauche">◀</button><button type="button" class="dr" aria-label="À droite">▶</button></div><button type="button" class="go">AT&shy;TRA&shy;PER !</button></div></div>
<a class="pz-lien" href="/#savoir">Pressé ? Voir toutes nos offres et nos prix →</a>
<div class="gagne" role="dialog" aria-modal="true"><div class="ticket"><button type="button" class="t-x" aria-label="Fermer">✕</button><div class="t-eti">🎉 Gagné ! Vous avez attrapé…</div><h3></h3><p class="t-prix"></p><ul></ul><div class="t-et">① On échange 20 minutes → ② On crée, vous validez → ③ En ligne, vous gérez tout</div><div class="t-bt"><a class="cmd" href="/contact">🛒 Je commande en ligne</a><button type="button" class="t-re">↺ Rejouer</button></div></div></div></section>
<style>${CSS}</style>
<script>(function(){var S=document.getElementById('pince');if(!S)return;var L=${JSON.stringify(LOTS)},X=${JSON.stringify(X)},V=S.querySelector('.vitre'),P=S.querySelector('.pince'),C=S.querySelector('.corde'),H=S.querySelector('.tete'),Po=S.querySelector('.porte'),lots=[].slice.call(S.querySelectorAll('.lot')),G=S.querySelector('.gagne'),bts=[].slice.call(S.querySelectorAll('.fleches button,.go')),n=0,occupe=false,pris=null;
function viser(k){if(occupe)return;n=(k+X.length)%X.length;P.style.left=X[n]+'%';lots.forEach(function(l,j){l.classList.toggle('vise',j==n&&l.parentNode==V)})}
function corde(px){C.style.height=px+'px';H.style.top=(14+px)+'px'}
function bloque(b){occupe=b;bts.forEach(function(x){x.disabled=b})}
function attraper(){if(occupe)return;var lot=lots[n];if(lot.parentNode!=V)return;bloque(true);lot.classList.remove('vise');
  var bas=V.clientHeight-10-14-lot.offsetHeight-12-16-6;corde(bas);
  setTimeout(function(){P.classList.add('ferme');setTimeout(function(){Po.appendChild(lot);corde(40);
    setTimeout(function(){P.style.left='14%';setTimeout(function(){P.classList.remove('ferme');lot.classList.add('tombe');setTimeout(function(){gagne(+lot.dataset.n)},500)},550)},750)},300)},750)}
function gagne(k){var o=L[k];pris=k;G.querySelector('h3').textContent=o[1]+' '+o[2];G.querySelector('.t-prix').textContent=o[3]?'À partir de '+o[3]+' €':'Prix annoncé avant, sans surprise';
  G.querySelector('ul').innerHTML=o[4].map(function(x){return '<li>'+x+'</li>'}).join('');G.querySelector('.cmd').href='/contact?service=creation-site-internet&commande=1';G.classList.add('on')}
function rejouer(){G.classList.remove('on');if(pris!=null){var lot=lots[pris];lot.classList.remove('tombe');V.appendChild(lot);pris=null}bloque(false);viser(n)}
S.querySelector('.ga').onclick=function(){viser(n-1)};S.querySelector('.dr').onclick=function(){viser(n+1)};S.querySelector('.go').onclick=attraper;
lots.forEach(function(l,j){l.onclick=function(){if(l.parentNode==V){viser(j)}}});
S.querySelector('.t-re').onclick=rejouer;S.querySelector('.t-x').onclick=rejouer;G.onclick=function(e){if(e.target==G)rejouer()};
document.addEventListener('keydown',function(e){var r=S.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0||G.classList.contains('on')||/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(e.target.tagName))return;if(e.key=='ArrowLeft'){viser(n-1);e.preventDefault()}if(e.key=='ArrowRight'){viser(n+1);e.preventDefault()}if(e.key==' '){attraper();e.preventDefault()}});
viser(0)})();</script>`;
}
