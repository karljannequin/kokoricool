// « Nos réalisations » en défilé de cartes 4:3 (vraies captures ordinateur), essai Karl 01/12/2026. Responsive.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SITES = [
  ["zebooster", "ZeBooster", "Jeux-concours par QR code", "https://zebooster.fr/", "zebooster.fr"],
  ["speedy", "Speedy Pizz & Co", "Site + commande en ligne", "https://www.speedypizz.fr/", "speedypizz.fr"],
  ["hebergements", "Hébergements insolites", "Site de réservation", "https://hebergements-insolites-vendome.fr/", "hebergements-insolites-vendome.fr"],
  ["controlator", "Controlator", "Application métier", "https://controlator.fr/", "controlator.fr"],
  ["acquisitor", "Acquisitor", "Prospection par e-mail", "https://www.acquisitor.fr/", "acquisitor.fr"],
  ["adopte", "Adopte une Franchise", "Site d'acquisition", "https://adopteunefranchise.fr/", "adopteunefranchise.fr"],
  ["maison", "La Maison des Marques", "Plateforme de recrutement", "https://lamaisondesmarques.fr/", "lamaisondesmarques.fr"],
  ["yellowtravaux", "Yellow Travaux", "Site + réseau d'artisans", "https://yellowtravaux.fr/", "yellowtravaux.fr"],
];
const CSS = `
.r6{padding:60px 0 80px;overflow:hidden}
.r6 h1{font:900 clamp(32px,4.4vw,54px)/1.05 Figtree,sans-serif;color:#0b1a3f;margin:0 0 8px;text-align:center;letter-spacing:-.02em;padding:0 16px}.r6 h1 em{font-style:normal;color:#e8141c}
.r6-s{font:600 16.5px/1.5 Figtree,sans-serif;color:#5b6478;margin:0 0 38px;text-align:center;padding:0 16px}
.r6-v{position:relative;-webkit-mask:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.r6-p{display:flex;gap:28px;width:max-content;padding:14px 0 26px;animation:r6d 48s linear infinite}
.r6-v:hover .r6-p,.r6-v.stop .r6-p{animation-play-state:paused}
@keyframes r6d{to{transform:translateX(calc(-50% - 14px))}}
.r6-c{flex:0 0 auto;width:400px;text-decoration:none;color:inherit;display:block;transition:transform .3s cubic-bezier(.3,1.4,.5,1)}
.r6-c:hover{transform:translateY(-8px)}
.r6-f{background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 16px 36px rgba(11,26,63,.14);border:1px solid #e6e9f1}
.r6-b{display:flex;align-items:center;gap:6px;padding:9px 12px;background:#f3f5f9;border-bottom:1px solid #e6e9f1}
.r6-b i{width:9px;height:9px;border-radius:50%;background:#ff5f57}.r6-b i+i{background:#febc2e}.r6-b i+i+i{background:#28c840}
.r6-b span{margin-left:8px;flex:1;background:#fff;border-radius:6px;font:600 11.5px/1 Figtree,sans-serif;color:#7a8296;padding:6px 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r6-i{aspect-ratio:4/3;overflow:hidden;background:#eef1f6}.r6-i img{display:block;width:100%;height:100%;object-fit:cover;object-position:top;transition:transform .6s}
.r6-c:hover .r6-i img{transform:scale(1.04)}
.r6-t{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:14px 4px 0}
.r6-t b{font:900 19px/1.15 Figtree,sans-serif;color:#0b1a3f}.r6-t small{font:700 13.5px/1.2 Figtree,sans-serif;color:#e8141c;text-align:right}
.r6-a{text-align:center;font:600 14px/1.4 Figtree,sans-serif;color:#8a91a3;margin:10px 16px 0}
@media (max-width:700px){.r6{padding:40px 0 60px}.r6-s{margin-bottom:22px}.r6-c{width:280px}.r6-p{gap:18px;animation-duration:36s}@keyframes r6d{to{transform:translateX(calc(-50% - 9px))}}.r6-t b{font-size:16px}.r6-t small{font-size:12px}}
@media (prefers-reduced-motion:reduce){.r6-p{animation:none}.r6-v{overflow-x:auto}}`;
export function realis6Corps() {
  const carte = ([k, nom, quoi, url, dom]) => `<a class="r6-c" href="${url}" target="_blank" rel="noopener"><div class="r6-f"><div class="r6-b"><i></i><i></i><i></i><span>${esc(dom)}</span></div><div class="r6-i"><img src="/visuel/photo/c43-${k}.webp?v=1" alt="Le site ${esc(nom)}" loading="lazy" width="960" height="720"></div></div><div class="r6-t"><b>${esc(nom)}</b><small>${esc(quoi)}</small></div></a>`;
  const une = SITES.map(carte).join("");
  const dbl = SITES.map(carte).join("").replace(/<a class="r6-c"/g, '<a class="r6-c" aria-hidden="true" tabindex="-1"');
  return `<style>${CSS}</style><section class="r6"><h1>Un extrait de nos <em>réalisations</em></h1><p class="r6-s">Nos propres boîtes d'abord. Cliquez sur un site pour le visiter en vrai.</p><div class="r6-v"><div class="r6-p">${une}${dbl}</div></div><p class="r6-a">Le défilé s'arrête quand vous passez dessus.</p></section>
<script>(function(){var v=document.querySelector(".r6-v");if(!v)return;v.addEventListener("touchstart",function(){v.classList.add("stop")},{passive:true});v.addEventListener("touchend",function(){setTimeout(function(){v.classList.remove("stop")},2500)})})();</script>`;
}
