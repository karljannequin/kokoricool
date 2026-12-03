// Bandeau « Découvrez la gazette de votre ville » posé en travers en haut de l'accueil (essai).
export function bandeauGazette(html, lien = "/essai-une") {
  const css = `<style>
.bgz{position:relative;overflow:hidden;padding:26px 0 30px;margin:0}
.bgz-r{display:block;text-decoration:none;color:#0b1a3f;background:#fff;transform:rotate(-2.2deg);margin:0 -40px;padding:0 40px;border-top:3px solid #0b1a3f;border-bottom:3px solid #0b1a3f;box-shadow:0 10px 24px rgba(11,26,63,.13);position:relative}
.bgz-r:before,.bgz-r:after{content:"";position:absolute;left:0;right:0;height:1px;background:#0b1a3f}
.bgz-r:before{top:4px}.bgz-r:after{bottom:4px}
.bgz-in{max-width:1240px;margin:0 auto;display:flex;align-items:center;justify-content:center;gap:18px;padding:15px 16px;flex-wrap:nowrap}
.bgz-new{background:#d7141a;color:#fff;font:900 13px Figtree,sans-serif;letter-spacing:.14em;padding:6px 11px;transform:rotate(-4deg);box-shadow:3px 3px 0 #0b2a8a}
.bgz-t{font:900 clamp(20px,2.3vw,32px)/1 Figtree,sans-serif;letter-spacing:-.01em}
.bgz-t em{font-style:normal;color:#d7141a}
.bgz-s{font:700 13px "Roboto Condensed",Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#5a6378;border-left:2px solid #0b1a3f;padding-left:14px}
.bgz-go{background:#0b1a3f;color:#fff;font:800 15px Figtree,sans-serif;padding:10px 20px;border-radius:999px;white-space:nowrap;transition:transform .2s}
.bgz-r:hover .bgz-go{transform:translateX(4px)}
.bgz-r:hover{box-shadow:0 14px 30px rgba(11,26,63,.2)}
@media(max-width:1100px){.bgz-s{display:none}}@media(max-width:760px){.bgz{padding:18px 0 22px}.bgz-in{flex-wrap:wrap;gap:10px;padding:13px 16px}.bgz-s{display:none}.bgz-go{font-size:14px;padding:8px 16px}}
</style>`;
  const b = `<div class="bgz"><a class="bgz-r" href="${lien}"><div class="bgz-in"><span class="bgz-new">NOUVEAU</span><span class="bgz-t">📰 Découvrez la <em>gazette</em> de votre ville</span><span class="bgz-s">100 % positive · offerte par Kokoricool</span><span class="bgz-go">Lire la gazette →</span></div></a></div>`;
  return html.replace("</head>", css + "</head>").replace("<main>", "<main>" + b).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">');
}
