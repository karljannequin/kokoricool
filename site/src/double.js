// Essai « écran coupé en deux » (Karl, 01/12/2026) : à gauche l'intro du chien (la boîte de com),
// à droite Kokoricool le média (sans chien). Le visuel du média sera fourni par Karl.
import { LOGO } from "./agence.js";
export function introDouble(html) {
  const droite = `<div class="dbl-m"><span class="dbl-tag">Le média positif</span><div class="dbl-logo">${LOGO}</div><p class="dbl-b">L'actu positive <b>de votre ville</b></p><p class="dbl-c">Sorties du week-end, nouveaux commerces, bons plans. C'est offert.</p><p class="dbl-q">Choisissez votre ville :</p><div class="dbl-villes"><a href="/vendome">Vendôme</a><span class="bientot">Châteaudun <i>bientôt</i></span><span class="bientot">Blois <i>bientôt</i></span></div></div>`;
  const css = `<style>
#intro.dbl .i2{right:50%}
#intro.dbl:before{content:"";position:absolute;top:8%;bottom:8%;left:50%;width:1px;background:#e3e6ee;z-index:2}
.dbl-m{position:absolute;top:0;bottom:0;left:50%;right:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;background:#f6f8fc;z-index:1}
.dbl-tag{display:inline-block;background:#0b1a3f;color:#fff;font:800 13px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:7px 14px;border-radius:999px;transform:rotate(-3deg);margin-bottom:14px}
.dbl-logo .lk{font-size:clamp(46px,6vw,86px)}
.dbl-b{margin:10px 0 0;font:700 clamp(16px,1.6vw,21px) Figtree,sans-serif;color:#0b1a3f}.dbl-b b{color:#e8141c}
.dbl-vis{margin:22px 0 0;width:min(440px,80%);aspect-ratio:16/10;border:2px dashed #c9d0de;border-radius:18px;display:grid;place-items:center;color:#8a93a8;font:700 15px Figtree,sans-serif;background:#fff}
.dbl-c{margin:8px 0 0;font:500 15px/1.4 Figtree,sans-serif;color:#4a5368;max-width:380px}.dbl-q{margin:22px 0 0;font:800 14px Figtree,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#6b7386}.dbl-villes{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:10px}.dbl-villes a{background:#e8141c;color:#fff;text-decoration:none;border-radius:999px;padding:12px 22px;font:800 17px Figtree,sans-serif;box-shadow:0 8px 20px rgba(232,20,28,.25)}.dbl-villes a:hover{transform:translateY(-2px)}.dbl-villes .bientot{opacity:.6}.dbl-villes .bientot i{font-style:normal;font-size:11px;color:#e8141c;margin-left:4px}.dbl-villes span{background:#fff;border:1px solid #e3e6ee;border-radius:999px;padding:7px 14px;font:700 14px Figtree,sans-serif;color:#0b1a3f}
.dbl-go{margin-top:18px;background:#0b1a3f;color:#fff;text-decoration:none;font:800 clamp(16px,1.8vw,20px) Figtree,sans-serif;padding:14px 30px;border-radius:999px}
#intro.dbl.sort .dbl-m,#intro.dbl.sort:before{opacity:0;transition:opacity .3s .4s}
#intro.dbl .i2-chien{width:min(46vh,40vw)}
@media (max-width:800px){#intro.dbl .i2{right:0;bottom:46%}#intro.dbl:before{display:none}.dbl-m{left:0;top:54%;padding:14px}.dbl-logo .lk{font-size:40px}.dbl-vis{display:none}.dbl-go{padding:11px 22px}#intro.dbl .i2-chien{width:min(27vh,70vw);margin-top:2vh}#intro.dbl .i2{justify-content:center}#intro.dbl .i2 .lk{font-size:38px}#intro.dbl .i2 p{font-size:15px}}
@media (max-width:800px){#intro.dbl .i2{bottom:44%!important}.dbl-m{top:56%!important;justify-content:flex-start;padding-top:22px}#intro.dbl .i2-aide,.dbl-c{display:none}#intro.dbl .i2-chien{width:min(22vh,60vw)!important}#intro.dbl .lk{font-size:34px}.dbl-tag{font-size:11px;padding:5px 11px;margin-bottom:6px}.dbl-b{font-size:16px;margin-top:6px}.dbl-q{margin-top:12px;font-size:12px}.dbl-villes{gap:7px}.dbl-villes a{padding:9px 16px;font-size:15px}.dbl-villes span{padding:6px 11px;font-size:13px}#intro-passer{padding:12px 26px;margin-top:1.5vh}}
</style>`;
  return html
    .replace("<head>", '<head><meta name="robots" content="noindex">')
    .replace('<div id="intro" aria-hidden="true">', `<script>try{sessionStorage.removeItem('kk_intro')}catch(e){}</script>${css}<div id="intro" class="dbl" aria-hidden="true">${droite}`);
}
