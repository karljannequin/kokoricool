// Extrait des réalisations sans téléphone (Karl, 30/11/2026 : « j'aime pas la démo de nos sites sur le tel » ; « on met ma tête, on dégage le chien »).
// Karl (photo détourée, sweat Kokoricool) + bulle, puis une grille de vignettes : le haut de chaque vrai site, nom, ce qu'on a fait, lien.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SITES = [
  ["speedy", "Speedy Pizz & Co", "Site + commande en ligne", "https://www.speedypizz.fr/"],
  ["hebergements", "Hébergements insolites", "Site de réservation en direct", "https://hebergements-insolites-vendome.fr/"],
  ["zebooster", "ZeBooster", "Jeux-concours par QR code", "https://zebooster.fr/"],
  ["controlator", "Controlator", "Application de suivi des équipes", "https://controlator.fr/"],
  ["maison", "La Maison des Marques", "Plateforme de recrutement", "https://lamaisondesmarques.fr/"],
  ["yellowtravaux", "Yellow Travaux", "Site + réseau d'artisans", "https://yellowtravaux.fr/"],
  ["acquisitor", "Acquisitor", "Prospection par e-mail", "https://www.acquisitor.fr/"],
  ["adopte", "Adopte une Franchise", "Site d'acquisition", "https://adopteunefranchise.fr/"],
];
const CSS = `.r3{padding:70px 16px 40px}.r3-in{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:300px 1fr;gap:36px;align-items:start}
.r3-karl{position:sticky;top:110px;text-align:center}.r3-karl img{width:100%;height:auto;display:block;filter:drop-shadow(0 18px 30px rgba(11,26,63,.18))}
.r3-bul{position:relative;margin:-6px 6px 0;background:#fff;border:3px solid #0b1a3f;border-radius:20px;padding:14px 16px;font:italic 900 17px/1.25 Figtree,sans-serif;color:#0b1a3f;box-shadow:5px 5px 0 #0b1a3f;transform:rotate(-1.5deg)}
.r3-bul:before{content:"";position:absolute;left:50%;top:-16px;margin-left:-10px;border:10px solid transparent;border-bottom:14px solid #0b1a3f;border-top:0}
.r3-bul:after{content:"";position:absolute;left:50%;top:-10px;margin-left:-6px;border:6px solid transparent;border-bottom:10px solid #fff;border-top:0}
.r3 h2{font:900 clamp(26px,3.2vw,38px)/1.1 Figtree,sans-serif;color:#0b1a3f;margin:0 0 6px}.r3 h2 em{font-style:italic;color:#d7141a}
.r3-sous{font:600 16px Figtree,sans-serif;color:#5b6478;margin:0 0 22px}
.r3-g{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.r3-c{display:block;text-decoration:none;color:#0b1a3f;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 0 0 1px #e6e9f2,0 10px 24px rgba(11,26,63,.07);transition:transform .2s,box-shadow .2s}
.r3-c:hover{transform:translateY(-4px);box-shadow:0 0 0 1px #d6dbe8,0 16px 34px rgba(11,26,63,.14)}
.r3-img{display:block;aspect-ratio:4/5;overflow:hidden;background:#f5f6fa;border-bottom:1px solid #eef0f6}.r3-img img{width:100%;height:100%;object-fit:cover;object-position:top;display:block;transition:transform .4s}
.r3-c:hover .r3-img img{transform:scale(1.04)}
.r3-t{display:block;padding:10px 12px 12px}.r3-t b{display:block;font:900 15px/1.2 Figtree,sans-serif}.r3-t small{display:block;font:600 12.5px/1.3 Figtree,sans-serif;color:#5b6478;margin-top:3px}.r3-t i{display:block;font:800 12.5px Figtree,sans-serif;font-style:normal;color:#d7141a;margin-top:6px}
.r3-tout{display:inline-block;margin-top:22px;font:800 16px Figtree,sans-serif;color:#0b1a3f;text-decoration:none;border-bottom:3px solid #d7141a}
.r3-sk .r3-in{grid-template-columns:1fr}.r3-sk .r3-img{aspect-ratio:4/3}.r3-sk .r3-karl{display:none}
@media (max-width:1020px){.r3-g{grid-template-columns:repeat(3,1fr)}}
@media (max-width:820px){.r3-in{grid-template-columns:1fr;gap:18px}.r3-karl{position:static;display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:center;text-align:left}.r3-bul{margin:0;transform:none;font-size:15px}.r3-bul:before,.r3-bul:after{display:none}.r3-g{grid-template-columns:repeat(2,1fr);gap:12px}}`;

export function realis3Corps(sansKarl = false) {
  return `<section class="r3${sansKarl ? " r3-sk" : ""}" id="realisations"><div class="r3-in"><div class="r3-karl"><img src="/visuel/photo/karl-blanc.webp?v=1" alt="Karl, fondateur de Kokoricool" width="1254" height="1254" loading="lazy"><p class="r3-bul">Tous ces sites, c'est nous. Et on s'en sert tous les jours&nbsp;!</p></div>
<div><h2>Un extrait de <em>nos réalisations</em></h2><p class="r3-sous">Nos propres entreprises d'abord : on teste chez nous, on vous le fait ensuite.</p>
<div class="r3-g">${SITES.map(([k, nom, quoi, url]) => `<a class="r3-c" href="${url}" target="_blank" rel="noopener"><span class="r3-img"><img src="/visuel/photo/real-${k}-h.webp?v=1" alt="Le site ${esc(nom)}" loading="lazy" width="400" height="500"></span><span class="r3-t"><b>${esc(nom)}</b><small>${esc(quoi)}</small><i>Voir le site →</i></span></a>`).join("")}</div>
<a class="r3-tout" href="/realisations">Voir toutes nos réalisations →</a></div></div></section><style>${CSS}</style>`;
}
