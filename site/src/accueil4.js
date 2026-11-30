// Accueil « pro tendance » d'après la maquette de Karl (30/11/2026) : grand titre à gauche, vraie photo de Looping à droite,
// ligne 01 / 02 / 03, puis « Des idées. Du concret. » avec deux concepts (présentés comme des concepts, pas comme des clients).
const CSS = `.a4h-ph{position:relative}
.a4h-bul{position:absolute;left:-40px;bottom:18px;width:min(340px,80%);background:#fff;border-radius:18px;padding:16px 18px;box-shadow:0 18px 40px rgba(11,26,63,.16),0 0 0 1px #eceef4;opacity:0;transform:translateY(16px) scale(.96);transform-origin:80% 100%;transition:opacity .45s ease,transform .45s cubic-bezier(.2,1.3,.4,1);pointer-events:none}
.a4h-bul:after{content:"";position:absolute;right:-9px;top:34px;width:18px;height:18px;background:#fff;transform:rotate(45deg);box-shadow:3px -3px 0 0 #eceef4}
.a4h-bul.on{opacity:1;transform:none;pointer-events:auto}
.a4h-bul b{display:block;font:900 18px Figtree,sans-serif;color:#e8141c;margin-bottom:6px}.a4h-bul p{font:500 14px/1.5 Figtree,sans-serif;color:#1d2742;margin:0 0 6px}.a4h-bul .a4h-bul-f{font:italic 800 14px/1.4 Figtree,sans-serif;color:#0b1a3f;margin:0}
@media (max-width:900px){.a4h-bul{position:relative;left:auto;bottom:auto;width:auto;margin:14px 0 0}.a4h-bul:after{right:auto;left:50%;top:-8px;margin-left:-9px;box-shadow:-3px -3px 0 0 #eceef4}.a4h-ph{flex-direction:column;align-items:center}}
@media (prefers-reduced-motion:reduce){.a4h-bul{transition:none}}.a4h{padding:28px 16px 0}.a4h-in{max-width:1240px;margin:0 auto;display:grid;grid-template-columns:1fr 1.05fr;gap:48px;align-items:center}
.a4h-sur{font:700 14px Figtree,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#0b1a3f;margin:0 0 16px}.a4h-sur i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#e8141c;margin:0 12px 2px;vertical-align:middle}
.a4h h1{font:900 clamp(40px,5vw,84px)/.98 Figtree,sans-serif;white-space:nowrap;letter-spacing:-.035em;color:#0b1a3f;margin:0}.a4h h1 em{font-style:normal;color:#e8141c;display:block}.a4h h1 span{display:block}
.a4h-txt{font:500 clamp(17px,1.5vw,21px)/1.45 Figtree,sans-serif;color:#1d2742;margin:22px 0 0;max-width:600px}
.a4h-bt{display:flex;align-items:center;gap:36px;flex-wrap:wrap;margin-top:30px}
.a4h-b1{text-decoration:none;background:#e8141c;color:#fff;font:800 18px Figtree,sans-serif;padding:16px 38px;border-radius:999px;box-shadow:0 10px 24px rgba(232,20,28,.25);transition:background .2s}.a4h-b1:hover{background:#c40f16}
.a4h-b2{text-decoration:none;color:#0b1a3f;font:700 17px Figtree,sans-serif;border-bottom:2px solid #0b1a3f;padding-bottom:4px}.a4h-b2:hover{color:#e8141c;border-color:#e8141c}
.a4h-ph{display:flex;justify-content:center}.a4h-ph img{display:block;width:100%;max-width:540px;height:auto}
.a4l{padding:44px 16px 0}.a4l-in{max-width:1240px;margin:0 auto;display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid #e3e6ee;padding-bottom:26px}
.a4l a{display:flex;align-items:center;justify-content:center;gap:12px;padding:0 14px;text-decoration:none;color:#0b1a3f;font:800 clamp(17px,1.85vw,30px) Figtree,sans-serif;letter-spacing:-.01em;border-left:1px solid #c9cedb}.a4l a:first-child{border-left:0;justify-content:flex-start}.a4l a:last-child{justify-content:flex-end}
.a4l b{color:#e8141c;font-weight:900}.a4l span{white-space:nowrap}.a4l a:hover span{color:#e8141c}
.a4i{padding:34px 16px 20px}.a4i-in{max-width:1240px;margin:0 auto;display:grid;grid-template-columns:.8fr 1fr 1fr;gap:22px;align-items:center}
.a4i h2{font:900 clamp(36px,4vw,60px)/1.02 Figtree,sans-serif;letter-spacing:-.035em;color:#0b1a3f;margin:0}.a4i h2:after{content:"";display:block;width:90px;height:5px;background:#e8141c;margin-top:28px}
.a4i figure{margin:0}.a4i figure img{display:block;width:100%;height:auto;aspect-ratio:2/1.03;object-fit:cover;border-radius:4px}.a4i figcaption{font:500 18px Figtree,sans-serif;color:#0b1a3f;margin-top:10px}
@media (max-width:900px){.a4h-in{grid-template-columns:1fr;gap:24px}.a4h-ph{order:0!important}.a4h-ph img{max-width:260px}.a4h-bul{opacity:1!important;transform:none!important}.a4h h1{font-size:clamp(34px,10.5vw,60px)}.a4h-ph{order:-1}.a4h-bt{gap:22px}.a4l-in{grid-template-columns:1fr;gap:14px;border-bottom:0}.a4l a,.a4l a:first-child,.a4l a:last-child{border-left:0;justify-content:flex-start;border-bottom:1px solid #e3e6ee;padding-bottom:12px}
.a4i-in{grid-template-columns:1fr}.a4i h2:after{margin-top:16px}}`;

export function accueil4Corps() {
  return `<section class="a4h"><div class="a4h-in"><div><p class="a4h-sur">Agence de communication<i></i>Partout en France</p>
<h1><span>On vous</span><em>remarque.</em><span>On vous choisit.</span></h1>
<p class="a4h-txt">Sites internet, visibilité Google et campagnes créatives pour les entreprises qui veulent avancer.</p>
<div class="a4h-bt"><a class="a4h-b1" href="/contact">Parlons de votre projet</a><a class="a4h-b2" href="#realisations">Voir nos réalisations ↗</a></div></div>
<div class="a4h-ph"><img src="/visuel/photo/looping-aviateur.webp?v=1" alt="Looping, la mascotte de Kokoricool, en aviateur" width="1289" height="1220"><div class="a4h-bul" id="a4-bul" aria-live="polite"><b>Salut, moi c'est Looping&nbsp;!</b><p>La mascotte des bureaux Kokoricool. L'équipe adore me déguiser. Moi, ça me gonfle… Mais bon, je ne vais pas me plaindre : friandises à volonté, salon privé sous le bureau et 13<sup>e</sup> mois en croquettes. Alors je les laisse faire&nbsp;!</p><p>D'après vous, grâce à qui le président de la République a trouvé ses lunettes d'aviateur&nbsp;? Hé ouiii, merci bibi&nbsp;!!</p><p class="a4h-bul-f">Au plaisir de vous gueuler dessus quand vous passerez nous voir, et bienvenue d'avance&nbsp;!!</p></div></div></div></section>
<section class="a4l"><div class="a4l-in"><a href="/creation-site-internet"><b>01</b>—<span>Sites internet</span></a><a href="/referencement-seo"><b>02</b>—<span>Visibilité Google &amp; IA</span></a><a href="/panier"><b>03</b>—<span>Campagnes &amp; contenus</span></a></div></section>
<section class="a4i"><div class="a4i-in"><h2>Des idées.<br>Du concret.</h2>
<figure><img src="/visuel/photo/concept-resto.webp?v=1" alt="Concept de campagne pour une pizzeria : huile pimentée maison" loading="lazy" width="518" height="265"><figcaption>Concept de campagne — Restauration</figcaption></figure>
<figure><img src="/visuel/photo/concept-site.webp?v=1" alt="Concept de site internet pour une boulangerie artisanale" loading="lazy" width="551" height="265"><figcaption>Concept de site — Commerce</figcaption></figure></div></section><style>${CSS}</style><script>(function(){var b=document.getElementById("a4-bul");if(!b)return;function go(){if(scrollY>40){b.classList.add("on");removeEventListener("scroll",go)}}addEventListener("scroll",go,{passive:true});setTimeout(function(){b.classList.add("on")},6000)})();</script>`;
}
