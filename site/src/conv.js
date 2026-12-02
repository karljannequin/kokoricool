// Essai « accueil qui convertit » (Karl, 02/12/2026) : l'accueil en ligne, retouché pour transformer les visiteurs en demandes.
// 1) L'écran du chien ne s'affiche qu'à la toute première visite, et jamais pour ceux qui arrivent de Google, Bing ou d'une pub.
// 2) Le haut de page dit pour qui et combien (dès 490 € HT, basés à Vendôme, un seul interlocuteur).
// 3) Offre directe (Karl, 02/12/2026 : « on gère de A à Z pour 490 € ») : bouton vers la commande en ligne.
// 4) « Comment ça marche » en 3 étapes juste sous les logos ; sur téléphone, Looping en petit sans les bulles.
// 5) Le texte « À l'ère de l'IA… » descend, avant le bloc de Karl.
const RAPPEL = "/contact?message=" + encodeURIComponent("Je veux mon site géré de A à Z (formule à 490 € HT + 29 € HT / mois). Rappelez-moi.");

export function accueilConvertit(html, essai = false) {
  // Le texte manifeste : on le retire du haut pour le remettre juste avant le bloc de Karl
  let manif = "";
  html = html.replace(/<div class="a4i-m">[\s\S]*?<\/div>/, (m) => { manif = m; return ""; });

  const tete = `<head>${essai ? '<meta name="robots" content="noindex">' : ""}<script>(function(){try{var r=document.referrer||"",q=location.search;
if(/google\\.|bing\\.|qwant\\.|duckduckgo\\.|yahoo\\.|ecosia\\./i.test(r)||/[?&](gclid|fbclid|utm_)/.test(q)||localStorage.getItem("kk_vu"))sessionStorage.setItem("kk_intro","1");
localStorage.setItem("kk_vu","1")}catch(e){}})();</script>`;

  const txt = `<p class="a4h-txt">Sites internet, visibilité Google et campagnes créatives pour les <b>TPE, PME, commerçants, artisans, associations et collectivités</b>.</p>
<ul class="cv-pts"><li><b>Votre site géré de A à Z : 490 € HT</b></li><li>Basés à Vendôme, partout en France</li><li>Un seul interlocuteur, prix annoncé avant</li><li>Mairies et associations : sur devis</li></ul>`;
  const bt = `<div class="a4h-bt"><a class="a4h-b1" href="/panier">On s'occupe de tout · 490 € HT</a><a class="a4h-b2" href="${RAPPEL}">Je préfère être rappelé ↗</a></div>
<p class="cv-note">Création, textes, mise en ligne, hébergement, mises à jour : on gère tout. 490 € HT à la création, puis 29 € HT / mois.</p>`;

  const etapes = `<section class="cv-et"><div class="cv-et-in"><p class="cv-et-t">Comment ça marche ?</p><ol>
<li><b>1</b><span><strong>Vous commandez</strong>En ligne en 2 minutes, ou on vous rappelle si vous préférez.</span></li>
<li><b>2</b><span><strong>On gère tout, de A à Z</strong>Karl vous appelle, on récupère vos infos et vos photos, on crée tout.</span></li>
<li><b>3</b><span><strong>Votre site est en ligne</strong>Vous validez, on publie. Un seul interlocuteur du début à la fin.</span></li>
</ol><a class="cv-et-b" href="/panier">Je commande mon site · 490 € HT →</a></div></section>`;

  const css = `<style>
.a4h-txt b{color:#0b1a3f}
.cv-pts{list-style:none;padding:0;margin:16px 0 0;display:flex;flex-wrap:wrap;gap:8px 18px;font:700 15px Figtree,sans-serif;color:#1d2742}
.cv-pts li{display:flex;align-items:center;gap:7px}.cv-pts li:before{content:"✓";color:#fff;background:#e8141c;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:12px;flex:none}
.cv-pts b{color:#e8141c}
.cv-note{margin:12px 0 0;font:600 13.5px Figtree,sans-serif;color:#6b7386}
.cv-et{padding:46px 16px 10px}.cv-et-in{max-width:1240px;margin:0 auto;text-align:center}
.cv-et-t{font:900 clamp(26px,3vw,38px) Figtree,sans-serif;color:#0b1a3f;margin:0 0 22px}
.cv-et ol{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:18px;text-align:left}
.cv-et li{display:flex;gap:14px;background:#f6f7fb;border-radius:20px;padding:20px}
.cv-et li b{flex:none;width:40px;height:40px;border-radius:50%;background:#0b1a3f;color:#fff;display:grid;place-items:center;font:900 18px Figtree,sans-serif}
.cv-et li span{font:500 15px/1.45 Figtree,sans-serif;color:#4a5368}.cv-et li strong{display:block;font:800 17px Figtree,sans-serif;color:#0b1a3f;margin-bottom:3px}
.cv-et-b{display:inline-block;margin-top:22px;background:#e8141c;color:#fff;text-decoration:none;font:800 17px Figtree,sans-serif;padding:15px 28px;border-radius:999px;box-shadow:0 10px 24px rgba(232,20,28,.28)}
.cv-manif{padding:10px 16px 0}.cv-manif .a4i-m{max-width:900px;margin:0 auto}
@media (max-width:900px){.a4h-ph .lpb-z{display:none!important}.a4h-ph .lpb-chien{max-width:190px!important}.cv-et ol{grid-template-columns:1fr}.cv-pts{flex-direction:column;gap:8px}.a4h-bt{gap:18px}}
</style>`;

  return html
    .replace("<head>", tete)
    .replace(/<p class="a4h-txt">[\s\S]*?<\/p>/, txt)
    .replace(/<div class="a4h-bt">[\s\S]*?<\/div>/, bt)
    .replace('<section class="a4i"', etapes + '<section class="a4i"')
    .replace('<section class="a4k">', `${manif ? `<section class="cv-manif">${manif}</section><hr class="a4sep">` : ""}<section class="a4k">`)
    .replace("</head>", css + "</head>");
}
