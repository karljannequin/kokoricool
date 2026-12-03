// Bandeau « Découvrez la gazette de votre ville » posé en travers en haut de l'accueil (essai).
export function bandeauGazette(html, lien = "/vendome", enLigne = false) {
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
.igz{position:absolute;right:max(24px,calc(50% - 600px));top:50%;z-index:5;width:clamp(260px,28vw,380px);text-decoration:none;color:#0b1a3f;transform:translateY(-50%) rotate(7deg);animation:igzIn .9s cubic-bezier(.3,1.4,.5,1) 1.2s both;transition:transform .35s cubic-bezier(.3,1.4,.5,1)}
.igz:hover{transform:translateY(-52%) rotate(2deg) scale(1.04)}
.igz-p{position:relative;display:block;background:#fbf8f0;padding:14px 16px 16px;box-shadow:0 18px 40px rgba(11,26,63,.28),0 2px 6px rgba(11,26,63,.15);background-image:linear-gradient(180deg,transparent 49%,rgba(0,0,0,.07) 50%,rgba(255,255,255,.7) 51.5%,transparent 54%)}
.igz-p:before{content:"";position:absolute;inset:6px -8px -8px 8px;background:#f1ecdf;z-index:-1;transform:rotate(-4deg);box-shadow:0 10px 24px rgba(11,26,63,.2)}
.igz-d{display:flex;justify-content:space-between;font:700 8.5px Figtree,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#5a6378;border-bottom:1px solid #0b1a3f;padding-bottom:4px}
.igz-m{display:block;font:900 clamp(30px,3vw,40px)/.95 "Playfair Display",Georgia,serif;text-align:center;margin:8px 0 6px;letter-spacing:-.01em}
.igz-m em{font-style:italic;color:#d7141a}
.igz-r{display:block;border-top:3px double #0b1a3f;border-bottom:1px solid #0b1a3f;font:800 9px/1 Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;text-align:center;padding:5px 0;margin-bottom:10px}
.igz-h{display:block;font:900 clamp(19px,1.9vw,24px)/1.05 "Playfair Display",Georgia,serif;margin-bottom:9px}
.igz-c{display:grid;grid-template-columns:1.1fr 1fr;gap:10px}
.igz-c img{width:100%;aspect-ratio:1;object-fit:cover;background:#fff;filter:saturate(.9)}
.igz-c i{display:block;height:100%;background:repeating-linear-gradient(#b9b2a2 0 2px,transparent 2px 7px)}
.igz-n{position:absolute;top:-16px;left:-22px;background:#d7141a;color:#fff;font:900 15px Figtree,sans-serif;letter-spacing:.14em;padding:7px 13px;transform:rotate(-12deg);box-shadow:3px 3px 0 #0b2a8a}
.igz-g{display:block;text-align:center;margin-top:16px;font:900 19px Figtree,sans-serif;color:#d7141a;transform:rotate(-7deg)}
.igz-g b{display:inline-block;transition:transform .2s}.igz:hover .igz-g b{transform:translateX(6px)}
@keyframes igzIn{from{opacity:0;transform:translate(60%,-50%) rotate(30deg)}to{opacity:1;transform:translateY(-50%) rotate(7deg)}}
@media(max-width:1180px){.igz{width:200px;right:12px}.igz-p{padding:9px 10px 11px}.igz-m{font-size:24px}.igz-h{font-size:15px}.igz-n{font-size:11px;padding:5px 9px}.igz-g{font-size:15px}}
@media(max-width:760px){#intro .i2{justify-content:flex-start;padding-top:48px}#intro .i2-chien{width:min(34vh,66vw);margin-top:0}.igz{top:auto;bottom:-190px;right:auto;left:50%;width:min(84vw,340px);margin-left:calc(min(84vw,340px) / -2);transform:rotate(-4deg);animation:igzInM .9s cubic-bezier(.3,1.4,.5,1) 1.2s both}.igz:hover{transform:rotate(-2deg) translateY(-10px)}.igz-g{position:absolute;top:-30px;right:6px;margin:0;font-size:16px;transform:rotate(3deg)}.igz-m{font-size:34px}.igz-h{font-size:20px}.igz-n{top:-14px;left:-10px;font-size:12px}}
@keyframes igzInM{from{opacity:0;transform:translateY(80%) rotate(6deg)}to{opacity:1;transform:rotate(-4deg)}}
@media(max-width:1320px){.bgz-s{display:none}}@media(max-width:760px){.bgz-t{white-space:normal}}@media(max-width:760px){.bgz{padding:46px 0 34px}.pile{width:124px;height:80px;margin:-40px 0 4px;flex-basis:100%;max-width:124px}.jp b{font-size:12px}.bgz-in{flex-wrap:wrap;gap:10px;padding:13px 16px}.bgz-s{display:none}.bgz-go{font-size:14px;padding:8px 16px}}
</style>`;
  const b = `<div class="bgz"><a class="bgz-r" href="${lien}"><div class="bgz-in"><span class="pile" aria-hidden="true">${[0,1,2,3].map(() => `<span class="jp"><b>La Gazette<br>vendômoise</b><i></i><em>Votre ville, du bon côté.</em><u><s></s><s></s></u></span>`).join("")}</span><span class="bgz-new">NOUVEAU</span><span class="bgz-t">📰 Découvrez la <em>gazette</em> de votre ville</span><span class="bgz-s">100 % positive · offerte par Kokoricool</span><span class="bgz-go">Lire la gazette →</span></div></a></div>`;
  const pile = `<span class="pile" aria-hidden="true">${[0,1,2,3].map(() => `<span class="jp"><b>La Gazette<br>vendômoise</b><i></i><em>Votre ville, du bon côté.</em><u><s></s><s></s></u></span>`).join("")}</span>`;
  const gz = `<a class="igz" href="${lien}" aria-label="Lire la Gazette vendômoise"><span class="igz-p"><span class="igz-n">NOUVEAU</span><span class="igz-d"><span>Vendôme et alentours</span><span>Gratuit</span></span><span class="igz-m">La Gazette <em>vendômoise</em></span><span class="igz-r">100 % positif · offert par Kokoricool</span><span class="igz-h">Votre ville, du bon côté&nbsp;!</span><span class="igz-c"><img src="/visuel/photo/gz-sorties.webp" alt=""><i></i></span></span><span class="igz-g">Lire la gazette <b>→</b></span></a>`;
  html = html.replace('<p class="i2-aide">Psst… touchez le chien !</p></div>', '<p class="i2-aide">Psst… touchez le chien !</p></div>' + gz);
  return html.replace("</head>", css + "</head>").replace("<main>", "<main>" + b).replace("<head>", enLigne ? "<head>" : '<head><meta name="robots" content="noindex,nofollow">');
}
