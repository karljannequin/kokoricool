// Bandeau « Découvrez Kokoricool Vendôme de votre ville » posé en travers en haut de l'accueil (essai).
export function bandeauGazette(html, lien = "/vendome", enLigne = false, titres = []) {
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const T = titres.length ? titres : [{ slug: "", titre: "Les sorties du week-end" }, { slug: "", titre: "Ça ouvre à Vendôme" }, { slug: "", titre: "On va marcher ?" }];
  const css = `<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@900&display=swap" rel="stylesheet"><style>
.bgz{position:relative;overflow:hidden;padding:46px 0 50px;margin:0}
.pile{position:relative;width:150px;height:96px;flex:none;margin:-34px 6px -34px 0}
.jp{position:absolute;inset:0;background:#fbf8f0;border:1px solid #d9d2bf;border-radius:3px;box-shadow:0 4px 10px rgba(11,26,63,.18);padding:7px 9px;overflow:hidden;transition:transform .35s cubic-bezier(.3,1.4,.5,1)}
.jp:after{content:"";position:absolute;left:0;right:0;top:50%;height:16px;transform:translateY(-50%);background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.09) 45%,rgba(255,255,255,.6) 55%,rgba(0,0,0,0))}
.jp b{display:block;font:900 14px/1 "Playfair Display",Georgia,serif;color:#0b1a3f;text-align:center}
.jp i{display:block;height:2px;background:#d7141a;margin:4px 14px 5px}
.jp em{display:block;font:800 8.5px/1.15 Figtree,sans-serif;color:#0b1a3f;font-style:normal}
.jp u{display:flex;gap:5px;margin-top:5px;text-decoration:none}.jp u s{flex:1;height:18px;background:repeating-linear-gradient(#c9c2b0 0 2px,transparent 2px 6px)}.jp u s:first-child{flex:.8;background:#e7dcc2}
.jp:nth-child(1){transform:rotate(-9deg) translate(-8px,6px)}.jp:nth-child(2){transform:rotate(5deg) translate(6px,4px)}.jp:nth-child(3){transform:rotate(-3deg) translate(-2px,-2px)}.jp:nth-child(4){transform:rotate(2deg)}
.bgz-r:hover .jp:nth-child(4){transform:rotate(-4deg) translateY(-12px)}.bgz-r:hover .jp:nth-child(3){transform:rotate(-8deg) translate(-8px,-4px)}.bgz-r:hover .jp:nth-child(2){transform:rotate(9deg) translate(10px,4px)}
.bgz-r{display:block;text-decoration:none;color:#0b1a3f;background:#fff;transform:rotate(-2.2deg);margin:0 -40px;padding:0 40px;border-top:3px solid #0b1a3f;border-bottom:3px solid #0b1a3f;box-shadow:0 10px 24px rgba(11,26,63,.13);position:relative}
.bgz-r:before,.bgz-r:after{content:"";position:absolute;left:0;right:0;height:1px;background:#0b1a3f}
.bgz-r:before{top:4px}.bgz-r:after{bottom:4px}
.bgz-in{max-width:1240px;margin:0 auto;display:flex;align-items:center;justify-content:center;gap:18px;padding:15px 16px;flex-wrap:nowrap}
.bgz-new{background:#d7141a;color:#fff;font:900 13px Figtree,sans-serif;letter-spacing:.14em;padding:6px 11px;transform:rotate(-4deg);box-shadow:3px 3px 0 #0b2a8a}
.bgz-t{white-space:nowrap;font:900 clamp(20px,2.3vw,32px)/1 Figtree,sans-serif;letter-spacing:-.01em}
.bgz-t em{font-style:normal;color:#d7141a}
.bgz-s{font:700 13px "Roboto Condensed",Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#5a6378;border-left:2px solid #0b1a3f;padding-left:14px}
.bgz-go{background:#0b1a3f;color:#fff;font:800 15px Figtree,sans-serif;padding:10px 20px;border-radius:999px;white-space:nowrap;transition:transform .2s}
.bgz-r:hover .bgz-go{transform:translateX(4px)}
.bgz-r:hover{box-shadow:0 14px 30px rgba(11,26,63,.2)}
.igz{position:absolute;right:2.5vw;top:50%;z-index:6;width:clamp(320px,40vw,640px);transform:translateY(-50%);transition:all .8s cubic-bezier(.6,0,.2,1);cursor:pointer;-webkit-tap-highlight-color:transparent}
.igz-in{display:block;animation:igzIn 1s cubic-bezier(.3,1.3,.5,1) .9s both}
.igz-img{display:block;width:100%;height:auto;filter:drop-shadow(0 14px 24px rgba(11,26,63,.18));animation:igzF 5s ease-in-out 2s infinite;transition:transform .35s cubic-bezier(.3,1.4,.5,1)}
.igz:not(.on):hover .igz-img{transform:rotate(-1.5deg) scale(1.04)}
.igz-g{display:flex;justify-content:center;align-items:center;gap:8px;margin-top:-4px;font:900 18px Figtree,sans-serif;color:#d7141a;transition:opacity .3s}
.igz-g b{display:inline-block;font-size:22px;animation:igzB 1.2s ease-in-out infinite}
.igz-o{display:none;justify-content:center;margin-top:6px}
.igz-o a{background:#d7141a;color:#fff;text-decoration:none;font:900 18px Figtree,sans-serif;padding:13px 26px;border-radius:999px;box-shadow:0 8px 20px rgba(215,20,26,.35)}
.igz-x{position:absolute;top:2%;right:2%;z-index:4;width:40px;height:40px;border-radius:50%;border:2px solid #0b1a3f;background:#fff;color:#0b1a3f;font:900 20px/1 Figtree,sans-serif;cursor:pointer;display:none}

#intro .i2{transition:filter .6s,opacity .6s}
#intro.gz-on .i2{filter:blur(4px);opacity:.2}
#intro.gz-on .igz{right:50%;top:50%;width:min(92vw,980px);transform:translate(50%,-50%)}
#intro.gz-on .igz-img{animation:none;transform:none}
#intro.gz-on .igz-g{display:none}
#intro.gz-on .igz-o{display:flex;animation:igzUp .5s .6s both}
#intro.gz-on .igz-x{display:block}
@keyframes igzIn{from{opacity:0;transform:translate(40%,6%) rotate(12deg)}to{opacity:1;transform:none}}
@keyframes igzF{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-10px) rotate(-.6deg)}}
@keyframes igzB{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}
@keyframes igzUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.igz-in,.igz-img{animation:none}}
@media(max-width:1320px){.bgz-s{display:none}}@media(max-width:760px){.bgz-t{white-space:normal}}@media(max-width:760px){.bgz{padding:46px 0 34px}.pile{width:124px;height:80px;margin:-40px 0 4px;flex-basis:100%;max-width:124px}.jp b{font-size:12px}.bgz-in{flex-wrap:wrap;gap:10px;padding:13px 16px}.bgz-s{display:none}.bgz-go{font-size:14px;padding:8px 16px}}
</style>`;
  const b = `<div class="bgz"><a class="bgz-r" href="${lien}"><div class="bgz-in"><span class="pile" aria-hidden="true">${[0,1,2,3].map(() => `<span class="jp"><b>Kokoricool<br>Vendôme</b><i></i><em>Le guide positif de votre ville</em><u><s></s><s></s></u></span>`).join("")}</span><span class="bgz-new">NOUVEAU</span><span class="bgz-t">📰 Découvrez <em>Kokoricool</em> dans votre ville</span><span class="bgz-s">100 % positive · offerte par Kokoricool</span><span class="bgz-go">Lire Kokoricool Vendôme →</span></div></a></div>`;
  const pile = `<span class="pile" aria-hidden="true">${[0,1,2,3].map(() => `<span class="jp"><b>Kokoricool<br>Vendôme</b><i></i><em>Le guide positif de votre ville</em><u><s></s><s></s></u></span>`).join("")}</span>`;
  const tick = (r) => `<svg class="i3-t" viewBox="0 0 30 30" aria-hidden="true" style="transform:scaleX(${r})"><path d="M6 6l6 6M2 16h9M6 26l6-6" stroke="#d7141a" stroke-width="3.2" stroke-linecap="round"/></svg>`;
  const gz = `<div class="i3-d"><a class="i3-in" href="${lien}" aria-label="Ouvrir Kokoricool Vendôme"><p class="i3-k">${tick(1)}<span>Notre média local</span>${tick(-1)}</p><h2 class="i3-h">Kokoricool <span>Vendôme<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 C80 4 200 2 296 9" stroke="#d7141a" stroke-width="5" fill="none" stroke-linecap="round"/></svg></span></h2><p class="i3-s">La bonne humeur se partage près de chez vous.</p><span class="i3-img"><img src="/visuel/photo/gz-une-pliee-k.webp" alt="Kokoricool Vendôme : agenda, sorties, jeux-concours. Offerte par Kokoricool"><b class="i3-pill">100 % positif •<br>100 % gratuit</b>${tick(-1).replace('class="i3-t"', 'class="i3-t i3-tp"')}</span><span class="i3-btn">Ouvrir Kokoricool Vendôme <i>→</i></span><p class="i3-r">Actus locales · Sorties · Commerces · Jeux</p></a></div>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,400;1,800&display=swap" rel="stylesheet">
<style>
@media(min-width:1000px){#intro .i2{right:50%}#intro .i2-chien{width:min(52vh,40vw)}.i3-d{position:absolute;left:50%;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;padding:4vh 3vw}.i3-d:before{content:"";position:absolute;left:0;top:14%;bottom:14%;width:1px;background:#e3e6ee}}
.i3-in{display:flex;flex-direction:column;align-items:center;text-align:center;text-decoration:none;color:#0b1a3f;width:100%;max-width:640px;animation:i2-fade .8s 1.6s both}
.i3-k{display:flex;align-items:center;gap:12px;margin:0;font:800 clamp(14px,1.3vw,19px) Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase}.i3-t{width:26px;height:26px;flex:0 0 auto}
.i3-h{margin:1.2vh 0 0;font:italic 800 clamp(32px,3.5vw,58px)/1.05 "Playfair Display",Georgia,serif;letter-spacing:-.01em;color:#0b1a3f}.i3-h span{position:relative;display:inline-block}.i3-h svg{position:absolute;left:8%;right:-2%;bottom:-.22em;width:94%;height:.3em}
.i3-s{margin:2.2vh 0 0;font:italic 400 clamp(16px,1.35vw,21px) "Playfair Display",Georgia,serif;color:#2b3550}
.i3-img{position:relative;display:block;width:min(100%,560px);margin:2vh 0 0}.i3-img img{display:block;width:100%;height:auto;filter:drop-shadow(0 18px 22px rgba(11,26,63,.16));animation:igzF 5s ease-in-out infinite;transition:transform .3s}.i3-in:hover .i3-img img{transform:scale(1.03) rotate(-1deg)}
@media(min-width:1000px){.i3-img{width:min(100%,560px,62vh)}}
.i3-pill{position:absolute;right:-2%;top:12%;background:#e3121b;color:#fff;font:800 clamp(13px,1.3vw,19px)/1.15 Figtree,sans-serif;padding:.55em 1em;border-radius:999px;transform:rotate(-14deg);box-shadow:0 8px 18px rgba(215,20,26,.3);text-align:center}
.i3-tp{position:absolute;right:-5%;top:2%;width:30px;height:30px}
.i3-btn{margin-top:2.4vh;background:#0b2a6b;color:#fff;font:800 clamp(16px,1.4vw,21px) Figtree,sans-serif;padding:.75em 2.2em;border-radius:999px;box-shadow:0 10px 22px rgba(11,42,107,.28);transition:transform .2s}.i3-btn i{font-style:normal}.i3-in:hover .i3-btn{transform:translateY(-3px)}
.i3-r{margin:1.8vh 0 0;font:italic 500 clamp(14px,1.2vw,18px) Figtree,sans-serif;color:#2b3550}
#intro.sort .i3-d{animation:i2-cache .1s .5s forwards}
@media(max-width:999px){#intro{overflow-y:auto!important;-webkit-overflow-scrolling:touch}#intro .i2{position:relative;inset:auto;min-height:auto;padding:30px 16px 26px}#intro .i2-chien{width:min(34vh,62vw)}#intro .i2-aide{display:none}.i3-d{position:relative;padding:26px 16px 40px;border-top:1px solid #e3e6ee;margin:0 6%}.i3-img{width:min(100%,460px)}.i3-pill{right:0;top:6%}}
/* Téléphone : tout sur un seul écran, centré dans la hauteur (Karl, 06/12/2026) */@media(max-width:999px){#intro{display:flex!important;flex-direction:column;justify-content:flex-start;min-height:100%}#intro .i2{padding:.6svh 16px 0!important;flex:0 0 auto}#intro .i2-chien{width:min(25svh,52vw)!important}#intro .i2-logo .lk{font-size:clamp(34px,6.2svh,56px)!important}#intro .i2-base{font-size:clamp(14px,2.2svh,18px)!important;margin-top:.6svh!important}#intro #intro-passer{margin-top:1.6svh!important;font-size:clamp(15px,2.3svh,19px)!important;padding:.6em 1.7em!important}.i3-d{flex:0 0 auto;padding:1.8svh 8px 2.4svh!important;margin:auto 6%!important}.i3-in{max-width:420px;margin:0 auto}.i3-k{font-size:clamp(11px,1.6svh,13px)!important;gap:8px!important;letter-spacing:.1em!important}.i3-k .i3-t{width:18px;height:18px}.i3-s,.i3-r{display:none!important}.i3-h{margin:.6svh 0 0!important;font-size:clamp(24px,4svh,34px)!important;white-space:nowrap}.i3-img{display:inline-block!important;width:auto!important;margin:1.4svh 0 0!important}.i3-img img{height:clamp(90px,17svh,170px)!important;width:auto!important;max-width:78vw}.i3-pill{font-size:clamp(9px,1.4svh,12px)!important;right:-14%!important;top:4%!important}.i3-tp{display:none}.i3-btn{margin-top:1.6svh!important;font-size:clamp(14px,2.1svh,17px)!important;padding:.6em 1.5em!important}}
@media(prefers-reduced-motion:reduce){.i3-img img{animation:none}}
</style>`;
  // Karl, 09/12/2026 : plus d'écran coupé en deux ni de visuel « journal » ; le chien tient le panneau d'entrée de ville « VENDÔME »
  // et, sous lui, « Kokoricool Vendôme · Le guide positif de Vendôme · Offert par Kokoricool, la boîte de kom atypique ».
  void gz; void pile; void b;
  const LOGO_K = (html.match(/<div class="i2-logo">([\s\S]*?)<\/div><p class="i2-base">/) || [])[1] || "Kokoricool";
  // Karl, 11/12/2026 : la boîte de kom passe en premier (bouton principal), le guide en 2e bouton « offert par la maison ».
  const guide = `<div class="ig-g"><span class="ig-l">${LOGO_K}</span><b class="ig-t">La boîte de <span class="kr">kom</span> française <em class="kc">atypique</em>&nbsp;!</b></div>`;
  html = html.replace(/<div class="i2-logo">[\s\S]*?<\/span>&nbsp;!<\/p>/, guide)
    // Animation d'origine gardée (Karl : « l'animation d'avant était top ») : chiens détourés (-t) pour voir le grand panneau derrière ;
    // à l'arrêt, le chien tient le petit panneau « VENDÔME » ; de dos et pour le pipi, chien sans panneau (le texte serait à l'envers / cacherait le jet).
    // Karl : pas de panneau devant le chien pendant l'animation ; une étape à part où il prend le panneau « VENDÔME » et le secoue, puis la suite
    .replace("e[2]!=='Encore ?')", "(e[2].indexOf('boîte de kom')>-1?false:e[2]!=='Encore ?'))")
    .replace("['chien-doigts','arrete pose','Tadaaa !'],", "['chien-doigts','arrete pose','Tadaaa !'],['chien-tient-t','arrete secoue','Bienvenue à Vendôme\\u00a0!'],['chien-debout','arrete','C\u2019est ma boîte de kom qui vous offre ce guide\\u00a0!'],")
    .replace(/chien-debout(?!-t)/g, "chien-debout-t").replace(/chien-danse/g, "chien-danse-t").replace(/chien-doigts/g, "chien-doigts-t")
    .replace('alt=""><span class="i2-bul"', 'alt=""><span class="ig-pw" aria-hidden="true"><img class="ig-pan" src="/visuel/photo/panneau-vendome.webp" alt=""></span><span class="i2-bul"')
    .replace('<button id="intro-passer" type="button">Accéder au site <i>→</i></button>', '<div class="kk"><button id="intro-passer" class="kk1" type="button">Découvrir la boîte de kom <em>atypique</em> <i>→</i></button><a class="kk2" href="https://vendome.kokoricool.fr/"><span>📍 Découvrir le guide positif de votre ville <i>→</i></span><small>offert par la maison</small></a></div>');
  html = html.replace("</body>", `<script>(function(){var i=document.getElementById("intro");if(!i)return;var B=i.querySelector(".i2-bul");if(!B)return;new MutationObserver(function(){B.classList.toggle("ig-kb",/boîte de kom/.test(B.textContent))}).observe(B,{childList:true,characterData:true,subtree:true});B.addEventListener("click",function(e){if(/boîte de kom/.test(B.textContent)){e.stopPropagation();document.getElementById("intro-passer").click()}})})();</script></body>`);
  const css2 = `<style>
#intro .i2-chien{width:min(40vh,64vw)!important;margin-top:15vh!important}#intro .i2-sol{margin-bottom:4.5vh!important}
#intro .i2-chien img{position:relative;z-index:1;mix-blend-mode:normal;-webkit-mask:none;mask:none}
#intro .i2-chien .ig-pw{position:absolute;z-index:0;left:-17.5%;bottom:1%;width:135%;animation:igPan .8s 1.35s cubic-bezier(.3,1.5,.5,1) both;transform-origin:50% 100%;pointer-events:none}#intro .i2-chien .ig-pan{position:static;display:block;width:100%;height:auto;transform:rotate(-8deg);transform-origin:50% 100%;animation:none!important;mix-blend-mode:normal;-webkit-mask:none;mask:none}
#intro .i2-chien.secoue img:not(.ig-pan){animation:igSec .17s ease-in-out 16 alternate!important;transform-origin:50% 99%}@keyframes igSec{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}#intro .i2-chien.secoue .ig-pan{animation:igSecP .17s ease-in-out 16 alternate!important}@keyframes igSecP{from{transform:rotate(-14deg)}to{transform:rotate(-2deg)}}#intro .i2-chien .ig-pw:after{content:"";position:absolute;left:41%;bottom:-1.2%;width:18%;height:3.2%;background:radial-gradient(closest-side,rgba(11,26,63,.28),transparent);z-index:-1}
@keyframes igPan{from{opacity:0;transform:translateY(30%) scale(.6)}to{opacity:1}}
#intro .i2-bul{z-index:2}@media(max-width:760px){#intro .i2-bul{top:38%!important;right:-21%!important;left:auto!important;max-width:40vw!important;font-size:12.5px!important;padding:8px 10px!important}#intro .i2-chien.secoue .i2-bul{right:auto!important;left:-18%!important;top:52%!important}}#intro .i2-pipi{z-index:2}
.ig-g{display:flex;flex-direction:column;align-items:center;gap:.5vh;text-decoration:none;color:#0b1a3f;text-align:center;animation:i2-fade .8s 1s both}
.ig-l{display:inline-flex;align-items:center;gap:.28em;font-size:clamp(60px,9.5vw,104px);line-height:1}.ig-l .lk{font-size:1em!important;padding-top:0!important}
.ig-v{display:inline-block;font:900 .62em/1 Figtree,sans-serif;color:#fff;background:#d7141a;padding:.14em .32em .18em;border-radius:6px;transform:rotate(-4deg);box-shadow:.09em .09em 0 #0b1a3f}
.ig-t{font:800 clamp(18px,2.2vw,28px)/1.15 Figtree,sans-serif;color:#0b1a3f;margin-top:.6vh}
.ig-s{font:600 clamp(15px,1.4vw,19px) Figtree,sans-serif;color:#2b3550}.ig-o{margin-top:.4vh;font:600 clamp(13px,1.2vw,17px) Figtree,sans-serif;color:#2b3550}.ig-o b{color:#d7141a}.ig-o em{font:700 1.25em Caveat,cursive;color:#d7141a}
.ig-b{display:inline-block;margin-top:1.4vh;background:#d7141a;color:#fff;text-decoration:none;font:800 clamp(16px,1.4vw,20px) Figtree,sans-serif;padding:.7em 1.9em;border-radius:999px;white-space:nowrap;max-width:94vw;box-sizing:border-box;box-shadow:0 10px 22px rgba(215,20,26,.28)}@media(max-width:480px){.ig-b{font-size:15px!important;padding:.75em 1.2em!important}}@media(max-width:360px){.ig-b{font-size:13.5px!important;padding:.75em .9em!important}}.ig-b i{font-style:normal}
#intro #intro-passer{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);margin:0!important;background:none!important;color:#0b2a6b!important;border:0!important;box-shadow:none!important;font:700 clamp(16px,1.45vw,21px) Figtree,sans-serif!important;padding:.4em .8em!important;opacity:1!important;animation:none!important;cursor:pointer;width:max-content;max-width:94vw;white-space:normal!important;text-align:center}#intro #intro-passer:hover{text-decoration:underline}#intro #intro-passer b,#intro #intro-passer em{color:#d7141a}#intro #intro-passer em{font:700 1.3em Caveat,cursive}#intro #intro-passer i{font-style:normal}#intro .i2-aide{display:none!important}#intro .i2{padding-bottom:56px}@media(max-width:760px),(max-height:720px){#intro #intro-passer{position:static;transform:none;margin:2.2vh auto 0!important;font-size:16px!important;line-height:1.35}#intro .i2{padding-bottom:20px}}
.ig-l{position:relative}.ig-tp{position:absolute;left:100%;margin-left:.9em;top:-.2em;white-space:nowrap;transform:rotate(14deg);font:800 .17em/1.15 Figtree,sans-serif;color:#d7141a;border:3px double #d7141a;border-radius:10px;padding:.45em .7em;background:rgba(255,255,255,.88);text-align:center;cursor:pointer;letter-spacing:.02em;text-transform:uppercase;animation:igTp 3.2s ease-in-out 2.2s infinite}.ig-tp em{font:700 1.35em Caveat,cursive;text-transform:none}.ig-tp:hover{background:#d7141a;color:#fff}.ig-tp:hover em,.ig-tp:hover b{color:#fff}@keyframes igTp{0%,86%,100%{transform:rotate(14deg) scale(1)}90%{transform:rotate(9deg) scale(1.12)}95%{transform:rotate(17deg) scale(1.05)}}
@media(max-width:1100px){.ig-tp{left:auto;margin-left:0;right:-.3em;top:auto;bottom:118%;font-size:.2em}}
.ig-t .kr{color:#d7141a}.ig-t .kc{font:700 1.3em Caveat,cursive;color:#d7141a}
#intro .kk{display:flex;flex-direction:column;align-items:center;gap:12px;margin-top:2vh;width:100%;animation:i2-fade .8s 1.2s both}
#intro .kk #intro-passer,#intro .kk .kk2{all:unset;box-sizing:border-box!important;cursor:pointer!important;font-family:Figtree,sans-serif!important;border-radius:999px!important;text-align:center!important;letter-spacing:0!important;white-space:normal!important;line-height:1.25!important;position:static!important;transform:none!important;margin:0!important;opacity:1!important}
#intro .kk #intro-passer{display:block!important;width:100%!important;max-width:min(92vw,560px)!important;background:#d7141a!important;color:#fff!important;font-weight:800!important;font-size:clamp(17px,1.5vw,21px)!important;padding:.85em 1.4em!important;box-shadow:0 12px 26px rgba(215,20,26,.3)!important;transition:transform .15s,box-shadow .15s}#intro .kk #intro-passer:hover{transform:translateY(-2px)!important;box-shadow:0 16px 30px rgba(215,20,26,.38)!important;text-decoration:none!important}
#intro .kk #intro-passer em{font:700 1.3em Caveat,cursive!important;color:#fff!important}#intro .kk i{font-style:normal}
#intro .kk .kk2{display:flex!important;flex-direction:column!important;align-items:center!important;width:100%!important;max-width:min(86vw,460px)!important;background:#fff!important;color:#0b1a3f!important;border:2px solid #0b1a3f!important;font-weight:700!important;font-size:clamp(14px,1.15vw,16px)!important;padding:.6em 1.1em .5em!important}#intro .kk .kk2:hover{background:#f3f5fa!important}
#intro .kk .kk2 small{display:block;font:600 12px Figtree,sans-serif;color:#7a8195;margin-top:3px}
@media(max-width:420px){#intro .kk #intro-passer{font-size:16px!important;padding:.85em .9em!important}#intro .kk .kk2{font-size:13.5px!important;padding:.6em .7em .5em!important}}@media(max-width:380px){#intro .kk #intro-passer{font-size:14.5px!important}#intro .kk .kk2{font-size:12px!important}}
#intro .i2-bul.ig-kb{cursor:pointer;text-decoration:underline;pointer-events:auto!important}
@media(prefers-reduced-motion:reduce){#intro .i2-chien img{animation:none}}
</style>`;
  return html.replace("</head>", css2 + "</head>").replace("<head>", enLigne ? "<head>" : '<head><meta name="robots" content="noindex,nofollow">');
}
