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
.igz{position:absolute;right:max(20px,calc(50% - 610px));top:50%;z-index:6;width:clamp(300px,30vw,420px);color:#0b1a3f;transform:translateY(-60%) rotate(6deg);transition:all .9s cubic-bezier(.6,0,.2,1);cursor:pointer;-webkit-tap-highlight-color:transparent}
.igz-in{display:block;animation:igzIn 1s cubic-bezier(.3,1.4,.5,1) 1.2s both,igzF 4.5s ease-in-out 2.4s infinite}
.gz3{position:relative;perspective:1600px;transform-style:preserve-3d}
.gz-t,.gz-b,.gz-bk{background:#fbf8f0;padding:14px 16px;display:block}
.gz-t{position:relative;z-index:2;padding-bottom:12px;box-shadow:0 1px 0 #e6dfcd;background:linear-gradient(180deg,#fdfbf5,#f7f2e6)}
.gz-pl{position:absolute;left:3px;right:-3px;bottom:-7px;height:8px;background:#ece5d4;border-radius:0 0 2px 2px;box-shadow:0 14px 30px rgba(11,26,63,.32);z-index:1;transition:opacity .4s}
.gz-b{position:absolute;left:0;right:0;top:100%;transform-origin:top center;transform:rotateX(180deg);transform-style:preserve-3d;transition:transform 1.1s cubic-bezier(.5,0,.15,1) .35s;padding-top:10px}
.gz-f{display:block;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.gz-bk{position:absolute;inset:0;transform:rotateX(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;background:#efe9da repeating-linear-gradient(#e2dac6 0 2px,transparent 2px 9px)}
.igz-d{display:flex;justify-content:space-between;font:700 8.5px Figtree,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#5a6378;border-bottom:1px solid #0b1a3f;padding-bottom:4px}
.igz-m{display:block;font:900 clamp(30px,2.9vw,40px)/.95 "Playfair Display",Georgia,serif;text-align:center;margin:9px 0 7px;letter-spacing:-.01em}
.igz-m em{font-style:italic;color:#d7141a}
.igz-r{display:block;border-top:3px double #0b1a3f;border-bottom:1px solid #0b1a3f;font:800 9px/1 Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;text-align:center;padding:5px 0;margin-bottom:9px}
.igz-h{display:block;font:900 clamp(19px,1.8vw,24px)/1.05 "Playfair Display",Georgia,serif;text-align:center}
.gz-c{display:grid;grid-template-columns:1fr 1fr;gap:10px;border-top:1px solid #0b1a3f;padding-top:9px}
.gz-c img{width:100%;aspect-ratio:4/3;object-fit:cover}
.gz-a{display:block;font:800 12.5px/1.2 "Roboto Condensed",Figtree,sans-serif;color:#0b1a3f;text-decoration:none;padding:5px 0;border-bottom:1px dashed #cfc7b3}
.gz-a:before{content:"● ";color:#d7141a;font-size:9px}
.gz-li{display:block;height:34px;margin-top:7px;background:repeating-linear-gradient(#b9b2a2 0 2px,transparent 2px 7px)}
.igz-n{position:absolute;top:-16px;left:-22px;z-index:3;background:#d7141a;color:#fff;font:900 15px Figtree,sans-serif;letter-spacing:.14em;padding:7px 13px;transform:rotate(-12deg);box-shadow:3px 3px 0 #0b2a8a}
.igz-g{display:flex;flex-direction:column;align-items:center;gap:2px;margin-top:26px;font:900 17px Figtree,sans-serif;color:#d7141a;transform:rotate(-6deg);transition:opacity .3s}
.igz-g b{font-size:22px;animation:igzB 1.2s ease-in-out infinite}
.igz-o{display:flex;justify-content:center;margin-top:12px}
.igz-o a{background:#d7141a;color:#fff;text-decoration:none;font:900 15px Figtree,sans-serif;padding:10px 20px;border-radius:999px;box-shadow:0 8px 20px rgba(215,20,26,.35)}
.igz-x{position:absolute;top:-18px;right:-18px;z-index:4;width:38px;height:38px;border-radius:50%;border:2px solid #0b1a3f;background:#fff;color:#0b1a3f;font:900 20px/1 Figtree,sans-serif;cursor:pointer;display:none}
#intro .i2{transition:filter .6s,opacity .6s}
#intro.gz-on .i2{filter:blur(3px);opacity:.25}
#intro.gz-on .igz{right:50%;top:46%;transform:translate(50%,-50%) rotate(0deg) scale(1.22)}
#intro.gz-on .igz-in{animation:none}
#intro.gz-on .gz-b{transform:rotateX(0deg)}
#intro.gz-on .gz-pl,#intro.gz-on .igz-g{opacity:0}
#intro.gz-on .igz-x{display:block}
#intro.gz-on .gz-b{box-shadow:0 30px 50px rgba(11,26,63,.3)}
.igz:not(.on):hover .igz-in{animation-play-state:paused}
.igz:not(.on) .gz-b{visibility:hidden;transition:transform 1.1s cubic-bezier(.5,0,.15,1),visibility 0s 1.1s}
#intro.gz-on .gz-b{visibility:visible;transition:transform 1.1s cubic-bezier(.5,0,.15,1) .35s,visibility 0s .35s}
.igz:not(.on):hover .gz3{transform:rotate(-2deg) scale(1.03)}.gz3{transition:transform .3s}
@keyframes igzIn{from{opacity:0;transform:translate(70%,10%) rotate(25deg)}to{opacity:1;transform:none}}
@keyframes igzF{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes igzB{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}
@keyframes igzUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media(max-width:1180px){.igz{width:220px;right:14px}.igz-m{font-size:25px}.igz-h{font-size:16px}.igz-g{font-size:14px}}
@media(max-width:760px){#intro .i2-aide{display:none}.igz-g span{font-size:0}.igz-g span:after{content:"Glissez pour l'ouvrir";font-size:14px}#intro .i2{justify-content:flex-start;padding-top:48px}#intro .i2-chien{width:min(34vh,66vw);margin-top:0}.igz{top:auto;bottom:-14px;right:auto;left:50%;width:min(80vw,320px);transform:translateX(-50%) rotate(-3deg)}.igz-g{position:absolute;top:-40px;right:-6px;margin:0;font-size:14px;flex-direction:row;gap:6px;transform:rotate(4deg)}.igz-g b{font-size:16px}.igz-m{font-size:32px}.igz-h{font-size:19px}.igz-n{top:-14px;left:-10px;font-size:12px}
#intro.gz-on .igz{left:50%;right:auto;top:44%;bottom:auto;transform:translate(-50%,-50%) rotate(0) scale(1)}#intro.gz-on .igz{width:min(88vw,340px)}}
@media(prefers-reduced-motion:reduce){.gz-b{transition:none}.igz-in{animation:none}}
@media(max-width:1320px){.bgz-s{display:none}}@media(max-width:760px){.bgz-t{white-space:normal}}@media(max-width:760px){.bgz{padding:46px 0 34px}.pile{width:124px;height:80px;margin:-40px 0 4px;flex-basis:100%;max-width:124px}.jp b{font-size:12px}.bgz-in{flex-wrap:wrap;gap:10px;padding:13px 16px}.bgz-s{display:none}.bgz-go{font-size:14px;padding:8px 16px}}
</style>`;
  const b = `<div class="bgz"><a class="bgz-r" href="${lien}"><div class="bgz-in"><span class="pile" aria-hidden="true">${[0,1,2,3].map(() => `<span class="jp"><b>La Gazette<br>vendômoise</b><i></i><em>Votre ville, du bon côté.</em><u><s></s><s></s></u></span>`).join("")}</span><span class="bgz-new">NOUVEAU</span><span class="bgz-t">📰 Découvrez la <em>gazette</em> de votre ville</span><span class="bgz-s">100 % positive · offerte par Kokoricool</span><span class="bgz-go">Lire la gazette →</span></div></a></div>`;
  const pile = `<span class="pile" aria-hidden="true">${[0,1,2,3].map(() => `<span class="jp"><b>La Gazette<br>vendômoise</b><i></i><em>Votre ville, du bon côté.</em><u><s></s><s></s></u></span>`).join("")}</span>`;
  const gz = `<div class="igz" role="button" tabindex="0" aria-label="Ouvrir la Gazette vendômoise"><span class="igz-in"><span class="gz3"><span class="igz-n">NOUVEAU</span><span class="gz-t"><span class="igz-d"><span>Vendôme et alentours</span><span>Gratuit</span></span><span class="igz-m">La Gazette <em>vendômoise</em></span><span class="igz-r">100 % positif · offert par Kokoricool</span><span class="igz-h">Votre ville, du bon côté&nbsp;!</span></span><span class="gz-pl"></span><span class="gz-b"><span class="gz-f"><span class="gz-c"><span><img src="/visuel/photo/gz-sorties.webp" alt=""><i class="gz-li"></i></span><span>${T.map((a) => `<a class="gz-a" href="${a.slug ? lien + "/" + esc(a.slug) : lien}">${esc(a.titre)}</a>`).join("")}</span></span><span class="igz-o"><a href="${lien}">Lire la gazette →</a></span></span><span class="gz-bk"></span></span></span><span class="igz-g"><span>Faites défiler pour l'ouvrir</span><b>↓</b></span></span><button class="igz-x" type="button" aria-label="Refermer la gazette">×</button></div>
<script>(function(){var I=document.getElementById("intro"),g=I&&I.querySelector(".igz");if(!g)return;var ok=0;function ouvre(){if(!document.getElementById("intro")||I.classList.contains("gz-on"))return;I.classList.add("gz-on");g.classList.add("on")}function ferme(e){e&&e.stopPropagation();I.classList.remove("gz-on");g.classList.remove("on");ok=Date.now()}
window.addEventListener("wheel",function(e){if(e.deltaY>8&&Date.now()-ok>900)ouvre()},{passive:true});var y0=null;window.addEventListener("touchstart",function(e){y0=e.touches[0].clientY},{passive:true});window.addEventListener("touchmove",function(e){if(y0!==null&&y0-e.touches[0].clientY>30){y0=null;ouvre()}},{passive:true});
window.addEventListener("keydown",function(e){if(/ArrowDown|PageDown|^ $/.test(e.key))ouvre();if(e.key==="Escape")ferme()});
g.addEventListener("click",function(e){if(e.target.closest("a"))return;if(!I.classList.contains("gz-on")){ouvre();return}location.href="${lien}"});g.querySelector(".igz-x").addEventListener("click",ferme);
I.addEventListener("click",function(e){if(I.classList.contains("gz-on")&&!e.target.closest(".igz"))ferme(e)})})();</script>`;
  html = html.replace('<p class="i2-aide">Psst… touchez le chien !</p></div>', '<p class="i2-aide">Psst… touchez le chien !</p></div>' + gz);
  return html.replace("</head>", css + "</head>").replace("<main>", "<main>" + b).replace("<head>", enLigne ? "<head>" : '<head><meta name="robots" content="noindex,nofollow">');
}
