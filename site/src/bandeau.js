// Bandeau « Découvrez la gazette de votre ville » posé en travers en haut de l'accueil (essai).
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
@media(min-width:1000px){#intro .i2{padding-right:42vw}}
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
@media(max-width:999px){.igz{top:auto;bottom:-8px;right:50%;width:min(96vw,560px);transform:translateX(50%)}#intro .i2-aide{display:none}#intro .i2{justify-content:flex-start;padding-top:40px}#intro .i2-chien{width:min(30vh,60vw);margin-top:0}.igz-g{position:absolute;top:-6px;right:8%;margin:0;font-size:14px;transform:rotate(3deg)}.igz-g span{font-size:0}.igz-g span:after{content:"Glissez pour l’ouvrir";font-size:14px}.igz-g b{font-size:16px}
#intro.gz-on .igz{bottom:auto;top:50%;right:50%;width:98vw;transform:translate(50%,-50%)}}
@media(prefers-reduced-motion:reduce){.igz-in,.igz-img{animation:none}}
@media(max-width:1320px){.bgz-s{display:none}}@media(max-width:760px){.bgz-t{white-space:normal}}@media(max-width:760px){.bgz{padding:46px 0 34px}.pile{width:124px;height:80px;margin:-40px 0 4px;flex-basis:100%;max-width:124px}.jp b{font-size:12px}.bgz-in{flex-wrap:wrap;gap:10px;padding:13px 16px}.bgz-s{display:none}.bgz-go{font-size:14px;padding:8px 16px}}
</style>`;
  const b = `<div class="bgz"><a class="bgz-r" href="${lien}"><div class="bgz-in"><span class="pile" aria-hidden="true">${[0,1,2,3].map(() => `<span class="jp"><b>La Gazette<br>vendômoise</b><i></i><em>Votre ville, du bon côté.</em><u><s></s><s></s></u></span>`).join("")}</span><span class="bgz-new">NOUVEAU</span><span class="bgz-t">📰 Découvrez la <em>gazette</em> de votre ville</span><span class="bgz-s">100 % positive · offerte par Kokoricool</span><span class="bgz-go">Lire la gazette →</span></div></a></div>`;
  const pile = `<span class="pile" aria-hidden="true">${[0,1,2,3].map(() => `<span class="jp"><b>La Gazette<br>vendômoise</b><i></i><em>Votre ville, du bon côté.</em><u><s></s><s></s></u></span>`).join("")}</span>`;
  const gz = `<div class="igz" role="button" tabindex="0" aria-label="Ouvrir la Gazette vendômoise"><span class="igz-in"><img class="igz-img" src="/visuel/photo/gz-une-pliee.webp?v=2" alt="La Gazette vendômoise : agenda, sorties, jeux-concours. 100 % positif, 100 % gratuit, offert par Kokoricool"><span class="igz-g"><span>Faites défiler pour l'ouvrir</span><b>↓</b></span></span><span class="igz-o"><a href="${lien}">Lire la gazette →</a></span><button class="igz-x" type="button" aria-label="Refermer la gazette">×</button></div>
<script>(function(){var I=document.getElementById("intro"),g=I&&I.querySelector(".igz");if(!g)return;var ok=0;function ouvre(){if(!document.getElementById("intro")||I.classList.contains("gz-on"))return;I.classList.add("gz-on");g.classList.add("on")}function ferme(e){e&&e.stopPropagation();I.classList.remove("gz-on");g.classList.remove("on");ok=Date.now()}
window.addEventListener("wheel",function(e){if(e.deltaY>8&&Date.now()-ok>900)ouvre()},{passive:true});var y0=null;window.addEventListener("touchstart",function(e){y0=e.touches[0].clientY},{passive:true});window.addEventListener("touchmove",function(e){if(y0!==null&&y0-e.touches[0].clientY>30){y0=null;ouvre()}},{passive:true});
window.addEventListener("keydown",function(e){if(/ArrowDown|PageDown|^ $/.test(e.key))ouvre();if(e.key==="Escape")ferme()});
g.addEventListener("click",function(e){if(e.target.closest("a"))return;if(!I.classList.contains("gz-on")){ouvre();return}location.href="${lien}"});g.querySelector(".igz-x").addEventListener("click",ferme);
I.addEventListener("click",function(e){if(I.classList.contains("gz-on")&&!e.target.closest(".igz"))ferme(e)})})();</script>`;
  html = html.replace('<p class="i2-aide">Psst… touchez le chien !</p></div>', '<p class="i2-aide">Psst… touchez le chien !</p></div>' + gz);
  return html.replace("</head>", css + "</head>").replace("<main>", "<main>" + b).replace("<head>", enLigne ? "<head>" : '<head><meta name="robots" content="noindex,nofollow">');
}
