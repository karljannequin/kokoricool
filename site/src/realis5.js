// « Nos réalisations » façon télé rétro + télécommande (essai, Karl 01/12/2026). Responsive.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SITES = [
  ["zebooster", "ZeBooster", "Jeux-concours par QR code", "https://zebooster.fr/"],
  ["speedy", "Speedy Pizz & Co", "Site + commande en ligne", "https://www.speedypizz.fr/"],
  ["hebergements", "Hébergements insolites", "Site de réservation", "https://hebergements-insolites-vendome.fr/"],
  ["controlator", "Controlator", "Application métier", "https://controlator.fr/"],
  ["acquisitor", "Acquisitor", "Prospection par e-mail", "https://www.acquisitor.fr/"],
  ["adopte", "Adopte une Franchise", "Site d'acquisition", "https://adopteunefranchise.fr/"],
  ["maison", "La Maison des Marques", "Plateforme de recrutement", "https://lamaisondesmarques.fr/"],
  ["yellowtravaux", "Yellow Travaux", "Site + réseau d'artisans", "https://yellowtravaux.fr/"],
];
const IMG = (k) => `/visuel/photo/real-${k}.webp?v=3`;
const CSS = `
.r5{max-width:1180px;margin:0 auto;padding:60px 16px 80px}
.r5 h1{font:900 clamp(32px,4.4vw,54px)/1.05 Figtree,sans-serif;color:#0b1a3f;margin:0 0 8px;text-align:center;letter-spacing:-.02em}.r5 h1 em{font-style:normal;color:#e8141c}
.r5-s{font:600 16.5px/1.5 Figtree,sans-serif;color:#5b6478;margin:0 0 40px;text-align:center}
.r5-g{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:44px;align-items:center}
.r5-tv{position:relative;background:linear-gradient(160deg,#ef2a2a,#c80d14 60%,#a90a10);border-radius:44px;padding:5.5% 18% 5.5% 5.5%;box-shadow:0 30px 60px rgba(160,10,16,.28),inset 0 4px 0 rgba(255,255,255,.25),inset 0 -6px 0 rgba(0,0,0,.18)}
.r5-ec{position:relative;aspect-ratio:4/3;border-radius:34px/30px;overflow:hidden;background:#0b1a3f;box-shadow:inset 0 0 0 10px #1a1a1a,inset 0 0 40px rgba(0,0,0,.6)}
.r5-bg{position:absolute;inset:-20px;background-size:cover;background-position:top;filter:blur(18px) brightness(.55);transition:background-image .2s}
.r5-ph{position:absolute;left:50%;top:6%;bottom:6%;aspect-ratio:9/19;transform:translateX(-50%);border-radius:18px;overflow:hidden;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.45)}
.r5-ph img{position:absolute;left:0;top:0;width:100%;height:auto;animation:r5d 14s linear infinite alternate}
@keyframes r5d{0%,8%{transform:translateY(0)}100%{transform:translateY(calc(-100% + var(--h,300px)))}}
.r5-vitre{position:absolute;inset:0;background:radial-gradient(120% 90% at 30% 15%,rgba(255,255,255,.16),transparent 45%),repeating-linear-gradient(0deg,rgba(0,0,0,.08) 0 2px,transparent 2px 4px);pointer-events:none}
.r5-neige{position:absolute;inset:0;opacity:0;pointer-events:none;background:repeating-radial-gradient(circle at 17% 32%,#fff 0 1px,#777 1px 2px,#222 2px 3px);background-size:7px 9px;mix-blend-mode:screen}
.r5-ec.zap .r5-neige{animation:r5z .38s steps(6)}
@keyframes r5z{0%{opacity:1;background-position:0 0}50%{opacity:1;background-position:13px 7px}100%{opacity:0;background-position:3px 11px}}
.r5-ch{position:absolute;right:5%;top:5%;font:900 22px/1 'Courier New',monospace;color:#7dff9a;text-shadow:0 0 8px rgba(125,255,154,.8);z-index:2}
.r5-bt{position:absolute;right:4.5%;top:12%;bottom:12%;width:10%;display:flex;flex-direction:column;align-items:center;gap:9%}
.r5-bt i{display:block;width:100%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f4f4f4,#bdbdbd 60%,#8d8d8d);box-shadow:0 4px 0 #6c0a0e,inset 0 -3px 0 rgba(0,0,0,.18)}
.r5-bt i:first-child{transform:rotate(var(--rot,0deg));background:radial-gradient(circle at 35% 30%,#f4f4f4,#bdbdbd 60%,#8d8d8d);transition:transform .35s}
.r5-bt i:first-child::after{content:'';display:block;width:8%;height:42%;margin:6% auto 0;background:#c80d14;border-radius:3px}
.r5-bt b{display:block;width:80%;flex:1;border-radius:8px;background:repeating-linear-gradient(0deg,#8f0a10 0 3px,#c80d14 3px 7px);opacity:.8}
.r5-pied{display:flex;justify-content:space-between;padding:0 16%;margin-top:-4px}.r5-pied span{width:46px;height:22px;background:#a90a10;border-radius:0 0 10px 10px}
.r5-info{text-align:center;margin-top:22px}
.r5-info b{display:block;font:900 26px/1.1 Figtree,sans-serif;color:#0b1a3f}
.r5-info small{display:block;font:700 15px/1.4 Figtree,sans-serif;color:#e8141c;margin:4px 0 10px}
.r5-info a{display:inline-flex;align-items:center;gap:8px;background:#0b1a3f;color:#fff;text-decoration:none;font:800 15px/1 Figtree,sans-serif;padding:12px 20px;border-radius:999px}
.r5-info a:hover{background:#e8141c}
.r5-tc{background:linear-gradient(180deg,#22304f,#0b1a3f);border-radius:46px 46px 38px 38px;padding:26px 20px 24px;box-shadow:0 24px 46px rgba(11,26,63,.3),inset 0 2px 0 rgba(255,255,255,.12)}
.r5-led{width:10px;height:10px;border-radius:50%;background:#e8141c;margin:0 auto 18px;box-shadow:0 0 8px #e8141c}
.r5-led.flash{animation:r5l .3s}@keyframes r5l{50%{background:#fff;box-shadow:0 0 14px #fff}}
.r5-k{display:grid;grid-template-columns:1fr;gap:10px}
.r5-k button{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:#2c3b5e;color:#e9edf7;border:0;border-radius:16px;padding:10px 12px;font:700 14.5px/1.15 Figtree,sans-serif;cursor:pointer;box-shadow:0 3px 0 #061028;transition:transform .1s,background .2s}
.r5-k button span{flex:0 0 32px;height:32px;border-radius:10px;background:#0b1a3f;display:grid;place-items:center;font:900 15px/1 'Courier New',monospace;color:#7dff9a}
.r5-k button:hover{background:#3a4a70}.r5-k button:active{transform:translateY(2px);box-shadow:0 1px 0 #061028}
.r5-k button.on{background:#e8141c;color:#fff}.r5-k button.on span{background:#fff;color:#e8141c}
.r5-tc p{font:600 12px/1.3 Figtree,sans-serif;color:#8d9abb;text-align:center;margin:16px 0 0}
@media (max-width:900px){
 .r5{padding:40px 14px 60px}.r5-s{margin-bottom:24px}
 .r5-g{grid-template-columns:1fr;gap:22px}
 .r5-tv{border-radius:30px;padding:5% 15% 5% 5%}.r5-ec{border-radius:22px/20px}
 .r5-ch{font-size:16px}
 .r5-tc{border-radius:26px;padding:16px 14px}.r5-led{margin-bottom:12px}
 .r5-k{grid-template-columns:1fr 1fr;gap:8px}
 .r5-k button{font-size:13px;padding:8px 9px;gap:8px;border-radius:12px}.r5-k button span{flex-basis:26px;height:26px;font-size:13px;border-radius:8px}
 .r5-info b{font-size:21px}
}`;
export function realis5Corps() {
  const [k0, n0, q0, u0] = SITES[0];
  const touches = SITES.map(([k, nom], i) => `<button type="button" data-i="${i}"${i ? "" : ' class="on"'}><span>${i + 1}</span>${esc(nom)}</button>`).join("");
  const data = JSON.stringify(SITES.map(([k, nom, quoi, url]) => ({ i: IMG(k), n: nom, q: quoi, u: url })));
  return `<style>${CSS}</style><section class="r5"><h1>Nos <em>réalisations</em></h1><p class="r5-s">Prenez la télécommande et zappez : chaque chaîne, c'est un de nos sites.</p>
<div class="r5-g"><div><div class="r5-tv"><div class="r5-ec"><div class="r5-bg" style="background-image:url('${IMG(k0)}')"></div><div class="r5-ph"><img src="${IMG(k0)}" alt="Le site ${esc(n0)} sur téléphone"></div><div class="r5-neige"></div><div class="r5-vitre"></div><div class="r5-ch">CH 1</div></div><div class="r5-bt"><i></i><i></i><b></b></div></div><div class="r5-pied"><span></span><span></span></div>
<div class="r5-info"><b>${esc(n0)}</b><small>${esc(q0)}</small><a href="${u0}" target="_blank" rel="noopener">Voir le site en vrai →</a></div></div>
<div class="r5-tc"><div class="r5-led"></div><div class="r5-k">${touches}</div><p>Kokoricool · télécommande officielle</p></div></div></section>
<script>(function(){var D=${data},r=document.querySelector(".r5");if(!r)return;var ec=r.querySelector(".r5-ec"),bg=r.querySelector(".r5-bg"),im=r.querySelector(".r5-ph img"),ph=r.querySelector(".r5-ph"),ch=r.querySelector(".r5-ch"),nb=r.querySelector(".r5-info b"),nq=r.querySelector(".r5-info small"),na=r.querySelector(".r5-info a"),led=r.querySelector(".r5-led"),bt=r.querySelector(".r5-bt i"),B=r.querySelectorAll(".r5-k button"),cur=0,auto=1,t;
function h(){ph.style.setProperty("--h",ph.clientHeight+"px")}h();addEventListener("resize",h);
D.forEach(function(d){var x=new Image();x.src=d.i});
function go(i){cur=(i+D.length)%D.length;var d=D[cur];ec.classList.remove("zap");void ec.offsetWidth;ec.classList.add("zap");led.classList.remove("flash");void led.offsetWidth;led.classList.add("flash");bt.style.setProperty("--rot",(cur*45)+"deg");
setTimeout(function(){bg.style.backgroundImage="url('"+d.i+"')";im.src=d.i;im.alt="Le site "+d.n+" sur téléphone";im.style.animation="none";void im.offsetWidth;im.style.animation="";ch.textContent="CH "+(cur+1);nb.textContent=d.n;nq.textContent=d.q;na.href=d.u},140);
B.forEach(function(b,j){b.classList.toggle("on",j===cur)})}
B.forEach(function(b){b.addEventListener("click",function(){auto=0;clearInterval(t);go(+b.dataset.i)})});
ec.addEventListener("click",function(){auto=0;clearInterval(t);go(cur+1)});ec.style.cursor="pointer";
t=setInterval(function(){if(auto&&document.visibilityState==="visible")go(cur+1)},7000);})();</script>`;
}
