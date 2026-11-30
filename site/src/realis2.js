// « Nos réalisations » version liste typographique (Karl, 29/11/2026 : « à la place du blog, nos réalisations d'une façon originale, à la charte, sans faire IA »).
// Grands noms en Figtree très gras, ligne par ligne ; au survol, un téléphone avec la VRAIE capture du site suit la souris et l'écran défile.
// Sur téléphone : le téléphone s'affiche dans la ligne. Captures réelles : R2 photo/real-<clé>.webp.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SITES = [
  ["zebooster", "ZeBooster", "Jeux-concours par QR code", "Les clients jouent, les avis Google décollent.", "Jeu-concours", "https://zebooster.fr/"],
  ["speedy", "Speedy Pizz & Co", "Site + commande en ligne", "Une pizzeria : à emporter ou en livraison.", "Commande en ligne", "https://www.speedypizz.fr/"],
  ["hebergements", "Hébergements insolites", "Site de réservation", "Des suites avec jacuzzi, réservées en direct.", "Réservation", "https://hebergements-insolites-vendome.fr/"],
  ["controlator", "Controlator", "Application métier", "Pointage et suivi des équipes par QR code.", "Application", "https://controlator.fr/"],
  ["acquisitor", "Acquisitor", "Prospection par e-mail", "On trouve les pros de votre zone et on leur envoie votre campagne.", "Acquisition", "https://www.acquisitor.fr/"],
  ["adopte", "Adopte une Franchise", "Site d'acquisition", "Franchiseurs et futurs franchisés se rencontrent.", "Acquisition", "https://adopteunefranchise.fr/"],
  ["maison", "La Maison des Marques", "Plateforme de recrutement", "Les franchiseurs recrutent leurs futurs franchisés.", "Plateforme", "https://lamaisondesmarques.fr/"],
  ["yellowtravaux", "Yellow Travaux", "Site + réseau d'artisans", "Des travaux au prix clair, sans devis à rallonge.", "Réseau", "https://yellowtravaux.fr/"],
];
const CSS = `
.r2{position:relative;background:#fff;padding:30px 0 70px;font-family:Figtree,system-ui,sans-serif;color:#0b1a3f}
.r2-in{max-width:1320px;margin:0 auto;padding:0 22px}
.r2-tete{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-bottom:18px}
.r2 h2{position:relative;margin:0;font:italic 900 clamp(28px,3vw,44px)/1 Figtree,sans-serif;letter-spacing:-.02em}
.r2 h2 svg{position:absolute;left:28%;bottom:-.2em;width:70%;height:.2em}
.r2-sous{margin:0;font:700 clamp(15px,1.3vw,19px) Figtree,sans-serif;color:#5b6478}.r2-sous b{color:#e8141c}
.r2-l{list-style:none;margin:0;padding:0;border-top:2px solid #0b1a3f}
.r2-l a{position:relative;display:grid;grid-template-columns:50px 1fr auto 40px;align-items:center;gap:18px;padding:16px 6px;border-bottom:1px solid #dfe3ec;text-decoration:none;color:#0b1a3f;overflow:hidden}
.r2-l a:before{content:"";position:absolute;inset:0;background:#0b1a3f;transform:scaleY(0);transform-origin:bottom;transition:transform .45s cubic-bezier(.7,0,.2,1);z-index:0}
.r2-l a>*{position:relative;z-index:1;transition:color .3s,transform .45s cubic-bezier(.2,1,.3,1)}
.r2-n{font:800 15px Figtree,sans-serif;color:#e8141c;letter-spacing:.08em}
.r2-nom{font:900 clamp(22px,2.6vw,40px)/1.05 Figtree,sans-serif;letter-spacing:-.04em}
.r2-nom small{display:block;margin-top:5px;font:600 clamp(13px,1vw,15.5px)/1.3 Figtree,sans-serif;letter-spacing:0;color:#5b6478;transition:color .3s}
.r2-tag{font:800 13px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.08em;border:2px solid currentColor;border-radius:999px;padding:7px 14px;white-space:nowrap}
.r2-fl{width:40px;height:40px;border-radius:50%;background:#e8141c;color:#fff;display:grid;place-items:center;font:700 20px/1 Figtree,sans-serif}
.r2-l a:hover:before,.r2-l a:focus-visible:before{transform:scaleY(1)}
.r2-l a:hover .r2-nom,.r2-l a:focus-visible .r2-nom{color:#fff;transform:translateX(18px)}
.r2-l a:hover small,.r2-l a:hover .r2-tag{color:rgba(255,255,255,.75)}
.r2-l a:hover .r2-fl{transform:rotate(-45deg)}
.r2-tel{position:fixed;left:0;top:0;z-index:30;width:200px;aspect-ratio:9/18.5;border-radius:32px;background:#0b1a3f;padding:8px;box-shadow:0 30px 60px rgba(0,0,0,.35);pointer-events:none;opacity:0;transform:translate(-50%,-50%) scale(.6) rotate(-8deg);transition:opacity .25s,transform .35s cubic-bezier(.2,1.4,.4,1)}
.r2-tel.on{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-6deg)}
.r2-tel:before{content:"";position:absolute;top:14px;left:50%;transform:translateX(-50%);width:34%;height:14px;border-radius:999px;background:#0b1a3f;z-index:2}
.r2-ec{width:100%;height:100%;border-radius:25px;overflow:hidden;background:#f1f3f9}
.r2-ec img{width:100%;display:block;animation:r2-def 9s ease-in-out infinite alternate}
@keyframes r2-def{0%,10%{transform:translateY(0)}90%,100%{transform:translateY(calc(-100% + 380px))}}
.r2-mob{display:none}
@media (hover:none),(max-width:820px){.r2-tel{display:none}.r2-l a{grid-template-columns:1fr 70px;gap:6px 14px;padding:14px 0}.r2-n,.r2-tag,.r2-fl{display:none}.r2-nom{font-size:21px}
.r2-mob{display:block;grid-column:2;grid-row:1;width:70px;aspect-ratio:9/18.5;border-radius:18px;background:#0b1a3f;padding:5px;box-shadow:0 10px 24px rgba(11,26,63,.25);transform:rotate(-5deg)}.r2-mob span{display:block;width:100%;height:100%;border-radius:14px;overflow:hidden;background:#f1f3f9}.r2-mob img{width:100%;display:block}}
`;
export function realis2Corps(titre = "Nos réalisations", id = "realisations") {
  return `<section class="r2" id="${id}"><div class="r2-in"><div class="r2-tete"><h2>${titre}<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 C80 4 200 2 296 8" fill="none" stroke="#e8141c" stroke-width="7" stroke-linecap="round"/></svg></h2></div>
<ul class="r2-l">${SITES.map(([k, nom, quoi, d, tag, url], n) => `<li><a href="${url}" target="_blank" rel="noopener" data-k="${k}"><span class="r2-n">${String(n + 1).padStart(2, "0")}</span><span class="r2-nom">${esc(nom)}<small>${esc(quoi)} · ${esc(d)}</small></span><span class="r2-tag">${esc(tag)}</span><span class="r2-fl">→</span><span class="r2-mob"><span><img src="/visuel/photo/real-${k}.webp?v=3" alt="Le site ${esc(nom)} sur téléphone" loading="lazy"></span></span></a></li>`).join("")}</ul></div>
<div class="r2-tel" aria-hidden="true"><div class="r2-ec"><img alt=""></div></div></section><style>${CSS}</style>
<script>(function(){var T=document.querySelector('.r2-tel');if(!T||matchMedia('(hover: none)').matches)return;var I=T.querySelector('img'),x=0,y=0,cx=0,cy=0,on=0;
document.querySelectorAll('.r2-l a').forEach(function(a){a.addEventListener('mouseenter',function(){var s='/visuel/photo/real-'+a.dataset.k+'.webp?v=3';if(I.getAttribute('src')!==s)I.src=s;T.classList.add('on');on=1});a.addEventListener('mouseleave',function(){T.classList.remove('on');on=0})});
addEventListener('mousemove',function(e){x=e.clientX+150;y=e.clientY});(function f(){cx+=(x-cx)*.15;cy+=(y-cy)*.15;T.style.left=cx+'px';T.style.top=cy+'px';requestAnimationFrame(f)})();})();</script>`;
}
