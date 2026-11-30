// Essai « Le chien vous fait la visite » (Karl, 29/11/2026) : le chien qui pointe + un grand téléphone avec la vraie capture,
// bulle BD blanche, flèches / swipe, petit saut du chien à chaque changement.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const R = [
  ["speedy", "Speedy Pizz & Co", "Ça, c'est Speedy Pizz : la pizza commandée en 3 clics !", "https://www.speedypizz.fr/"],
  ["hebergements", "Hébergements insolites", "Hébergements insolites : on réserve son jacuzzi en direct !", "https://hebergements-insolites-vendome.fr/"],
  ["zebooster", "ZeBooster", "ZeBooster : les clients jouent, les avis Google décollent !", "https://zebooster.fr/"],
  ["controlator", "Controlator", "Controlator : le pointage des équipes par QR code !", "https://controlator.fr/"],
  ["maison", "La Maison des Marques", "La Maison des Marques : les franchiseurs recrutent gratis !", "https://lamaisondesmarques.fr/"],
  ["yellowtravaux", "Yellow Travaux", "Yellow Travaux : des artisans au prix clair !", "https://yellowtravaux.fr/"],
  ["acquisitor", "Acquisitor", "Acquisitor : on trouve vos clients et on leur écrit !", "https://www.acquisitor.fr/"],
  ["adopte", "Adopte une Franchise", "Adopte une Franchise : notre site d'acquisition de franchisés !", "https://adopteunefranchise.fr/"],
];
const CSS = `
.vi{background:#fff;padding:40px 0 60px;font-family:Figtree,system-ui,sans-serif;color:#0b1a3f;overflow:hidden}
.vi-in{max-width:1100px;margin:0 auto;padding:0 22px}
.vi h2,.vi h1{position:relative;margin:0 0 56px;font:italic 900 clamp(28px,3vw,44px)/1 Figtree,sans-serif;width:fit-content}
.vi h2 svg,.vi h1 svg{position:absolute;left:28%;bottom:-.2em;width:70%;height:.2em}
.vi-sc{position:relative;display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:10px;min-height:520px;touch-action:pan-y}
.vi-chien{position:relative;justify-self:end;width:min(380px,32vw);align-self:end}
.vi-chien img{width:100%;display:block;mix-blend-mode:multiply;border-radius:24px;-webkit-mask:radial-gradient(farthest-side,#000 80%,transparent 100%);mask:radial-gradient(farthest-side,#000 80%,transparent 100%)}
.vi-chien.saut img{animation:vi-saut .5s cubic-bezier(.2,1.6,.4,1)}@keyframes vi-saut{40%{transform:translateY(-22px) rotate(-3deg)}}
.vi-bul{position:absolute;left:4%;bottom:96%;width:max-content;max-width:min(300px,34vw);background:#fff;color:#0b1a3f;font:italic 900 clamp(14px,1.4vw,19px)/1.15 Figtree,sans-serif;text-transform:uppercase;padding:14px 18px;border:3.5px solid #0b1a3f;border-radius:26px 30px 24px 28px/30px 24px 30px 26px;box-shadow:6px 6px 0 #0b1a3f;transform:rotate(-3deg);text-align:center}
.vi-bul:before{content:"";position:absolute;left:46%;bottom:-27px;border-style:solid;border-width:26px 12px 0 12px;border-color:#0b1a3f transparent transparent}
.vi-bul:after{content:"";position:absolute;left:calc(46% + 4px);bottom:-18px;border-style:solid;border-width:19px 8px 0 8px;border-color:#fff transparent transparent}
.vi-bul.on{animation:vi-bul .4s cubic-bezier(.2,1.8,.4,1)}@keyframes vi-bul{from{transform:scale(0) rotate(-12deg)}}
.vi-tel{border:0;cursor:pointer;font:inherit;display:block;position:relative;width:min(260px,62vw);aspect-ratio:9/18.5;border-radius:40px;background:#0b1a3f;padding:10px;box-shadow:0 30px 60px rgba(11,26,63,.25);transform:rotate(3deg)}
.vi-tel:before{content:"";position:absolute;top:18px;left:50%;transform:translateX(-50%);width:32%;height:18px;border-radius:999px;background:#0b1a3f;z-index:2}
.vi-ec{width:100%;height:100%;border-radius:31px;overflow:hidden;background:#fff;container-type:size}
.vi-ec img{width:100%;display:block;animation:vi-def 12s ease-in-out infinite alternate}
@keyframes vi-def{0%,8%{transform:translateY(0)}92%,100%{transform:translateY(calc(-100% + 100cqh))}}
.vi-ec.chg img{animation:vi-chg .45s ease,vi-def 12s .45s ease-in-out infinite alternate}@keyframes vi-chg{from{opacity:0;transform:translateX(30px)}}
.vi-d{align-self:center;display:flex;flex-direction:column;gap:14px;align-items:flex-start;padding-left:20px}
.vi-nom{font:900 clamp(22px,2.4vw,34px)/1.05 Figtree,sans-serif;letter-spacing:-.02em}
.vi-n{font:800 14px Figtree,sans-serif;color:#e8141c;letter-spacing:.1em}
.vi-fl{display:flex;gap:10px}.vi-fl button{width:52px;height:52px;border-radius:50%;border:2.5px solid #0b1a3f;background:#fff;color:#0b1a3f;font:800 22px Figtree,sans-serif;cursor:pointer;transition:background .2s,color .2s}.vi-fl button:hover{background:#0b1a3f;color:#fff}
.vi-voir{font:800 15px Figtree,sans-serif;color:#0b2a8a;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#e8141c}
.vi-tout{display:inline-block;margin-top:6px;font:800 15px Figtree,sans-serif;color:#e8141c;text-decoration:none}
@media (max-width:760px){.vi-sc{grid-template-columns:1fr;justify-items:center;min-height:0;gap:18px}
.vi-chien{position:absolute;left:-4px;top:0;width:118px;z-index:3}.vi-bul{left:100%;bottom:auto;top:-4px;max-width:52vw;font-size:13px;padding:10px 12px}.vi-bul:before{left:-24px;bottom:18px;border-width:10px 24px 10px 0;border-color:transparent #0b1a3f transparent transparent}.vi-bul:after{left:-15px;bottom:22px;border-width:6px 17px 6px 0;border-color:transparent #fff transparent transparent}
.vi-tel{margin-top:130px}.vi-d{align-items:center;padding:0;text-align:center}}
`;
export function visiteCorps(extrait = false) {
  const L = extrait ? R.filter((r) => ["speedy", "hebergements", "zebooster", "controlator", "maison", "yellowtravaux", "acquisitor", "adopte"].includes(r[0])) : R;
  return `<section class="vi" id="realisations"><div class="vi-in">${extrait ? "<h2>" : "<h1 class=\"vi-h1\">"}${extrait ? "Un extrait de nos réalisations" : "Nos réalisations"}<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 C80 4 200 2 296 8" fill="none" stroke="#e8141c" stroke-width="7" stroke-linecap="round"/></svg>${extrait ? "</h2>" : "</h1>"}
<div class="vi-sc"><div class="vi-chien"><span class="vi-bul on">${esc(R[0][2])}</span><img src="/visuel/photo/chien-f1.webp?v=1" alt="La mascotte Kokoricool qui montre nos réalisations"></div>
<button type="button" class="vi-tel" aria-label="Réalisation suivante"><div class="vi-ec"><img src="/visuel/photo/real-${R[0][0]}.webp?v=3" alt="Le site ${esc(R[0][1])} sur téléphone"></div></button>
<div class="vi-d"><span class="vi-n">01 / ${String(L.length).padStart(2, "0")}</span><span class="vi-nom">${esc(R[0][1])}</span><a class="vi-voir" href="${R[0][3]}" target="_blank" rel="noopener">Voir le site →</a><div class="vi-fl"><button type="button" class="p" aria-label="Précédente">←</button><button type="button" class="s" aria-label="Suivante">→</button></div>${extrait ? `<a class="vi-tout" href="/realisations">Voir toutes nos réalisations →</a>` : ""}</div></div>
</div></section><style>${CSS}</style>
<script>(function(){var S=document.querySelector('.vi');if(!S)return;var R=${JSON.stringify(L)},P=['chien-f1','chien-f2','chien-f6','chien-f4','chien-f7','chien-f9','chien-f8','chien-f5','chien-f3'],k=0,CI=null,C=S.querySelector('.vi-chien'),B=S.querySelector('.vi-bul'),E=S.querySelector('.vi-ec'),I=E.querySelector('img'),T=S.querySelector('.vi-tel');
R.forEach(function(r){var x=new Image();x.src='/visuel/photo/real-'+r[0]+'.webp?v=3'});P.forEach(function(q){var x=new Image();x.src='/visuel/photo/'+q+'.webp?v=1'});
function va(d){k=(k+d+R.length)%R.length;var r=R[k];I.src='/visuel/photo/real-'+r[0]+'.webp?v=3';I.alt='Le site '+r[1]+' sur téléphone';S.querySelector('.vi-voir').href=r[3];S.querySelector('.vi-nom').textContent=r[1];S.querySelector('.vi-n').textContent=String(k+1).padStart(2,'0')+' / '+String(R.length).padStart(2,'0');B.textContent=r[2];CI=CI||C.querySelector('img');CI.src='/visuel/photo/'+P[k%P.length]+'.webp?v=1';
[C,B,E].forEach(function(x){var c=x===C?'saut':x===B?'on':'chg';x.classList.remove(c);void x.offsetWidth;x.classList.add(c)})}
S.querySelector('.vi-fl .p').onclick=function(){va(-1)};S.querySelector('.vi-fl .s').onclick=function(){va(1)};C.onclick=function(){va(1)};T.onclick=function(){va(1)};
var x0=null;S.querySelector('.vi-sc').addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});S.querySelector('.vi-sc').addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)va(dx<0?1:-1);x0=null});})();</script>`;
}
