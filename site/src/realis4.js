// « Nos réalisations » en éventail de téléphones (Karl, 01/12/2026) : chaque site une seule fois.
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
const CSS = `
.r4{max-width:1240px;margin:0 auto;padding:70px 16px 90px;text-align:center;overflow:hidden}
.r4 h1{font:900 clamp(34px,4.6vw,56px)/1.05 Figtree,sans-serif;color:#0b1a3f;margin:0 0 10px;letter-spacing:-.02em}
.r4 h1 em{font-style:normal;color:#e8141c}
.r4-s{font:600 17px/1.5 Figtree,sans-serif;color:#5b6478;margin:0 0 80px}.r4-s .mo{display:none}
.r4-f{position:relative;height:500px;display:flex;justify-content:center;align-items:flex-end}
.r4-t{position:absolute;bottom:0;left:50%;width:210px;margin-left:-105px;transform-origin:50% 160%;transform:rotate(var(--r)) translateY(0);transition:transform .45s cubic-bezier(.3,1.4,.5,1),z-index 0s;text-decoration:none;color:inherit;z-index:var(--z)}
.r4-p{display:block;background:#0b1a3f;border-radius:34px;padding:9px;box-shadow:0 22px 40px rgba(11,26,63,.22)}
.r4-e{display:block;aspect-ratio:9/19;border-radius:26px;overflow:hidden;background:#fff;position:relative}
.r4-e img{position:absolute;left:0;top:0;width:100%;height:auto;transition:transform 0s}
.r4-n{position:absolute;left:50%;top:-58px;transform:translate(-50%,10px) rotate(-3deg);background:#fff;border:2px solid #0b1a3f;border-radius:999px;padding:7px 16px;white-space:nowrap;font:800 15px/1.1 Figtree,sans-serif;color:#0b1a3f;box-shadow:3px 3px 0 #e8141c;opacity:0;transition:.3s;pointer-events:none}
.r4-n small{display:block;font:600 12px/1.3 Figtree,sans-serif;color:#e8141c;margin-top:2px}
.r4-z{position:absolute;left:50%;bottom:0;width:800px;margin-left:-400px;height:470px;display:flex;z-index:30}.r4-z a{flex:1;display:block}.r4-z a:focus-visible{outline:2px dashed #e8141c}
.r4-f .r4-t{pointer-events:none}
.r4-t.on{transform:rotate(0) translateY(-36px) scale(1.04);z-index:20}
.r4-t.on .r4-n{opacity:1;transform:translate(-50%,0) rotate(-3deg)}
.r4-t.on .r4-e img{transition:transform 9s linear;transform:translateY(calc(-100% + 390px))}
.r4-a{font:600 14px/1.4 Figtree,sans-serif;color:#8a91a3;margin:80px 0 0}
@media (max-width:900px){
 .r4{padding:44px 0 60px}.r4 h1,.r4-s,.r4-a{padding:0 16px}.r4-s{margin-bottom:22px}
 .r4-f{height:auto;display:flex;justify-content:flex-start;align-items:flex-start;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;padding:76px 16px 20px;-webkit-overflow-scrolling:touch}
 .r4-z{display:none}.r4-f .r4-t{pointer-events:auto}
 .r4-t{position:relative;left:auto;bottom:auto;margin:0;flex:0 0 200px;transform:none!important;scroll-snap-align:center}
 .r4-s .pc{display:none}.r4-s .mo{display:inline}
 .r4-n{opacity:1;transform:translate(-50%,0) rotate(-3deg)}
 .r4-t.on .r4-e img{transform:translateY(calc(-100% + 380px))}
}`;
export function realis4Corps() {
  const n = SITES.length, mid = (n - 1) / 2;
  const tels = SITES.map(([k, nom, quoi, url], i) => {
    const r = ((i - mid) * 7.5).toFixed(1), z = 10 - Math.round(Math.abs(i - mid));
    return `<a class="r4-t" href="${url}" target="_blank" rel="noopener" style="--r:${r}deg;--z:${z}" aria-label="${esc(nom)} : ${esc(quoi)}"><span class="r4-n">${esc(nom)}<small>${esc(quoi)}</small></span><span class="r4-p"><span class="r4-e"><img src="/visuel/photo/real-${k}.webp?v=3" alt="Le site ${esc(nom)} sur téléphone" loading="lazy"></span></span></a>`;
  }).join("");
  return `<style>${CSS}</style><section class="r4"><h1>Nos <em>réalisations</em></h1><p class="r4-s">Nos propres boîtes d'abord. <span class="pc">Passez la souris sur un téléphone pour visiter.</span><span class="mo">Faites glisser pour les voir toutes.</span></p><div class="r4-f">${tels}<div class="r4-z">${SITES.map(([k, nom, quoi, url], i) => `<a href="${url}" target="_blank" rel="noopener" data-i="${i}" aria-label="${esc(nom)} : ${esc(quoi)}"></a>`).join("")}</div></div><p class="r4-a">Un clic sur un téléphone ouvre le vrai site.</p></section>
<script>(function(){var f=document.querySelector(".r4-f");if(!f)return;var T=f.querySelectorAll(".r4-t"),Z=f.querySelector(".r4-z");function on(i){T.forEach(function(t,j){t.classList.toggle("on",j===i)})}if(Z){Z.querySelectorAll("a").forEach(function(a){var i=+a.dataset.i;a.addEventListener("mouseenter",function(){on(i)});a.addEventListener("focus",function(){on(i)})});Z.addEventListener("mouseleave",function(){on(-1)})}})();
(function(){if(!matchMedia("(max-width:900px)").matches)return;var f=document.querySelector(".r4-f");if(!f||!("IntersectionObserver" in window))return;var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle("on",e.intersectionRatio>.7)})},{root:f,threshold:[0,.7,1]});f.querySelectorAll(".r4-t").forEach(function(t){io.observe(t)})})();</script>`;
}
