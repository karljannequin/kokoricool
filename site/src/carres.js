// « Que savons-nous faire ? » en 8 grands carrés aux couleurs de l'intro.
// Chaque carré surgit en rebondissant ; au survol (ou au toucher) il se retourne et montre le détail.

const CARRES = [
  // [fond, icône, titre, phrase taquine, [3 étapes], slug du service, prix « à partir de » (null = pas encore fixé par Karl), libellé du lien réalisations]
  ["blanc", "💻", "Site internet", "Beau, rapide… et il bosse même la nuit.", ["On échange 20 minutes", "On crée, vous validez", "En ligne, vous gérez tout"], "creation-site-internet", 500, "Voir nos sites"],
  ["bleu", "🛒", "Commande en ligne", "Vos clients commandent, vous encaissez.", ["Votre carte ou vos produits", "Paiement et commandes installés", "Vos clients commandent"], "creation-site-internet", null, "Voir nos sites"],
  ["rouge", "🔎", "Référencement", "En haut de Google. Pas en page 12.", ["On regarde où vous en êtes", "Pages et fiche Google optimisées", "Vous montez sur Google"], "referencement-seo", null, "Voir nos réalisations"],
  ["nuit", "📱", "Réseaux sociaux", "Des publications qui font parler (en bien).", ["Votre ton, vos couleurs", "On prépare le calendrier", "On publie, vous suivez"], "community-manager-reseaux-sociaux", null, "Voir nos réalisations"],
  ["rouge", "🎁", "Jeu\u2011concours", "Ils jouent, ils gagnent, ils reviennent.", ["On choisit les lots avec vous", "Roue et QR code installés", "Vos clients jouent et reviennent"], "marketing-automation", null, "Voir nos réalisations"],
  ["nuit", "🎨", "Logo & charte", "Une image qu'on reconnaît de loin.", ["On écoute votre histoire", "On vous propose des pistes", "Votre charte prête à l'emploi"], "creation-logo-identite-visuelle", null, "Voir nos réalisations"],
  ["blanc", "🪧", "Flyers & affichage", "Même dans la rue, on ne voit que vous.", ["Votre message, votre offre", "On crée le visuel", "Fichiers prêts à imprimer"], "creation-logo-identite-visuelle", null, "Voir nos réalisations"],
  ["bleu", "🎯", "Pub, e-mails & IA", "Des nouveaux clients, pas juste des clics.", ["On cible vos futurs clients", "On lance les campagnes", "On suit et on ajuste"], "publicite-facebook-google-ads", null, "Voir nos réalisations"],
];

const CSS = `
.k8{padding:80px 20px 70px;background:#fff}
.k8-tete{text-align:center;max-width:820px;margin:0 auto 34px}
.k8-tete .sur{display:inline-block;font:800 13px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d7141a;margin:0 0 10px}
.k8-tete h1,.k8-tete h2{font:900 clamp(32px,4.8vw,62px)/1.02 Figtree,sans-serif;letter-spacing:-.03em;color:#0b1a3f;margin:0}
.k8-tete h1 span,.k8-tete h2 span{color:#d7141a}
.k8-grille{max-width:1240px;margin:0 auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.k8c{aspect-ratio:1;perspective:1100px;opacity:0;transform:scale(.4) rotate(-8deg)}
.k8.vu .k8c{animation:k8-pop .8s cubic-bezier(.2,1.6,.4,1) both;animation-delay:calc(var(--k) * .1s)}
@keyframes k8-pop{0%{opacity:0;transform:scale(.3) rotate(-12deg)}55%{opacity:1;transform:scale(1.06) rotate(2deg)}100%{opacity:1;transform:none}}
.k8-in{position:relative;width:100%;height:100%;transition:transform .7s cubic-bezier(.4,1.4,.5,1);transform-style:preserve-3d;cursor:pointer}
.k8c:hover .k8-in,.k8c.tourne .k8-in{transform:rotateY(180deg)}
.k8-f,.k8-d{position:absolute;inset:0;border-radius:24px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;padding:clamp(16px,2vw,28px);box-sizing:border-box}
.k8-f{justify-content:space-between}
.k8-d{transform:rotateY(180deg);justify-content:center;gap:10px}
.k8-f i{font-style:normal;font-size:clamp(40px,4.6vw,64px);line-height:1;display:inline-block;transition:transform .3s}
.k8-f b{font:900 clamp(22px,2.4vw,34px)/1 Figtree,sans-serif;letter-spacing:-.03em;text-transform:uppercase}
.k8-f p{font:800 clamp(14px,1.25vw,17px)/1.3 Figtree,sans-serif;margin:8px 0 0;opacity:.9}
.k8-f em{position:absolute;top:18px;right:20px;font:900 14px Figtree,sans-serif;font-style:normal;opacity:.45}
.k8-d b{font:900 clamp(18px,1.8vw,24px)/1.05 Figtree,sans-serif;text-transform:uppercase}
.k8-d ol{margin:0;padding:0;list-style:none;counter-reset:et;font:700 clamp(13px,1.15vw,15px)/1.3 Figtree,sans-serif}
.k8-d li{padding:4px 0 4px 30px;position:relative;counter-increment:et}.k8-d li:before{content:counter(et);position:absolute;left:0;top:2px;width:21px;height:21px;border-radius:50%;background:rgba(255,255,255,.22);display:grid;place-items:center;font:900 12px Figtree,sans-serif}
.k8-d b small{font-size:.62em;opacity:.85;white-space:nowrap}.k8-bt{display:flex;flex-direction:column;gap:7px;margin-top:4px}
.k8-prix{display:inline-block;margin-top:12px;font:800 13px Figtree,sans-serif;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.18)}.k8-prix strong{font-size:16px;font-weight:900}
.k8c.blanc .k8-prix{background:#fff;color:#d7141a}.k8c.blanc .k8-d li:before{background:#fff}
.k8-d a{align-self:flex-start;font:900 14px Figtree,sans-serif;text-decoration:none;padding:10px 16px;border-radius:999px}.k8-d a.voir{background:none!important;padding:2px 4px;color:inherit!important;text-decoration:underline;font-weight:800}
.k8c.blanc .k8-f,.k8c.blanc .k8-d{background:#f1f3f9;color:#0b2a8a}.k8c.blanc .k8-f p{color:#16203a}.k8c.blanc .k8-d li:before{color:#d7141a}.k8c.blanc .k8-d a{background:#d7141a;color:#fff}
.k8c.bleu .k8-f,.k8c.bleu .k8-d{background:#0b2a8a;color:#fff}.k8c.bleu .k8-d a{background:#fff;color:#0b2a8a}
.k8c.rouge .k8-f,.k8c.rouge .k8-d{background:#d7141a;color:#fff}.k8c.rouge .k8-d a{background:#fff;color:#d7141a}
.k8c.nuit .k8-f,.k8c.nuit .k8-d{background:#0b1a3f;color:#fff}.k8c.nuit .k8-f b{color:#ff3b43}.k8c.nuit .k8-d li:before{color:#ff3b43}.k8c.nuit .k8-d a{background:#d7141a;color:#fff}
.k8-astuce{text-align:center;font:700 14px Figtree,sans-serif;color:#8a93a8;margin:18px 0 0}
.k8-pied{text-align:center;margin-top:26px}
.k8-pied a{display:inline-block;background:#d7141a;color:#fff;font:900 17px Figtree,sans-serif;padding:15px 26px;border-radius:999px;text-decoration:none;box-shadow:0 8px 20px rgba(215,20,26,.3)}
.k8-pied p{font:600 15px Figtree,sans-serif;color:#45506b;margin:22px auto 0;max-width:640px}
@media (max-width:980px){.k8-grille{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){.k8c{aspect-ratio:3/4}.k8-f b{font-size:clamp(16px,4.9vw,22px)}.k8-d{gap:6px}.k8-d li{padding:2px 0 2px 26px}.k8-d li:before{width:19px;height:19px}}
@media (max-width:420px){.k8-grille{gap:10px}.k8-f,.k8-d{border-radius:18px;padding:14px}.k8-f p{font-size:13px}.k8-d li{font-size:12.5px;padding:2px 0 2px 18px}.k8-d a{font-size:12px;padding:8px 12px}.k8-d b{font-size:16px}}
@media (prefers-reduced-motion:reduce){.k8c{opacity:1;transform:none;animation:none!important}}
`;

export function carresCorps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  const prix = (p) => p ? `<span class="k8-prix">dès <strong>${p} €</strong></span>` : `<span class="k8-prix">prix annoncé avant</span>`;
  const cases = CARRES.map(([fond, ico, titre, phrase, etapes, slug, p, voir], k) => `<div class="k8c ${fond}" style="--k:${k}"><div class="k8-in" tabindex="0">
<div class="k8-f"><em>0${k + 1}</em><i>${ico}</i><div><b>${titre}</b><p>${phrase}</p>${prix(p)}</div></div>
<div class="k8-d"><b>${titre}${p ? ` <small>dès ${p} €</small>` : ""}</b><ol>${etapes.map((d) => `<li>${d}</li>`).join("")}</ol><div class="k8-bt"><a class="cmd" href="/contact?service=${slug}&commande=1">🛒 Je commande en ligne</a><a class="voir" href="/#realisations">${voir} →</a></div></div></div></div>`).join("");
  return `<section class="k8" id="savoir"><div class="k8-tete"><p class="sur">Que savons-nous faire ?</p><${T}>À ce prix-là, <span>on s'est même permis d'arrondir les prix.</span></${T}></div>
<div class="k8-grille">${cases}</div><p class="k8-astuce">Passez la souris (ou touchez) un carré pour le retourner.</p>
<div class="k8-pied"><a href="/contact">📢 On en parle ?</a>${accueil ? '<p>On ne fait pas de <b>vidéo</b> ni de <b>reportage en hauteur</b>. La vidéo, ça nous gonfle. Et la hauteur… on a le vertige. Pour tout le reste, on est dispo !</p>' : ""}</div></section>
<style>${CSS}</style>
<script>(function(){var S=document.getElementById('savoir');if(!S)return;
S.querySelectorAll('.k8c').forEach(function(c){c.addEventListener('click',function(e){if(e.target.closest('a'))return;var t=c.classList.contains('tourne');S.querySelectorAll('.k8c.tourne').forEach(function(x){x.classList.remove('tourne')});if(!t)c.classList.add('tourne')})});
var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){S.classList.add('vu');io.disconnect()}},{threshold:.15});io.observe(S);})();</script>`;
}
