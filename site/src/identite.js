// Essai « identité de La Gazette de Vendôme » (Karl, 03/12/2026 : « il lui faut une identité forte »).
// 3 pistes côte à côte : bandeau du site, avatar Facebook, carte d'article. Page de test, non indexée.
import { LOGO } from "./agence.js";

const ICON_CLOCHER = `<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 2 L27 18 H13 Z" fill="currentColor"/><rect x="14" y="18" width="12" height="22" fill="currentColor"/><rect x="18" y="22" width="4" height="6" rx="2" fill="#fff"/><rect x="6" y="30" width="8" height="10" fill="currentColor"/><rect x="26" y="30" width="8" height="10" fill="currentColor"/><rect x="2" y="40" width="36" height="4" fill="currentColor"/></svg>`;

export function pageIdentite() {
  const kk = `<span class="kk">${LOGO}</span>`;
  const pistes = [
    { id: "A", nom: "Le journal d'antan", dit: "La vraie gazette de grand-père : grand titre à empattements, filets noirs, papier crème, tampon rouge. Sérieux, chaleureux, se lit comme un journal.",
      mast: `<div class="a-m"><div class="a-top"><span>Jeudi 3 décembre</span><span>Vendôme et alentours</span><span>Gratuit</span></div><div class="a-t"><small>La</small>Gazette<em>de Vendôme</em></div><div class="a-s"><span class="a-tamp">100 % positif ✓</span>Offerte par ${kk}</div></div>`,
      av: `<div class="av a-av"><b>G</b><i>Vendôme</i></div>`,
      carte: `<div class="cd a-cd"><span class="a-rub">Sorties</span><h3>Le marché de Noël s'installe place Saint-Martin</h3><p>Samedi et dimanche · Vendôme</p></div>` },
    { id: "B", nom: "La Gazette Kokoricool", dit: "Dans la famille Kokoricool : même écriture que le logo (Figtree très gras), bleu et rouge, « Vendôme » dans l'étiquette rouge penchée. Moderne, tout de suite reconnu comme « de chez nous ».",
      mast: `<div class="b-m"><div class="b-t">La Gazette<span class="b-v">de Vendôme</span></div><div class="b-s">L'actu positive de ta ville · offerte par ${kk}</div></div>`,
      av: `<div class="av b-av"><b>La<br>Gazette</b><span>Vendôme</span></div>`,
      carte: `<div class="cd b-cd"><span class="b-rub">Sorties</span><h3>Le marché de Noël s'installe place Saint-Martin</h3><p>Samedi et dimanche · Vendôme</p></div>` },
    { id: "C", nom: "L'affiche du kiosque", dit: "Comme l'enseigne d'un marchand de journaux : bandeau bleu nuit, grand titre crème, clocher de la ville en emblème, étoiles tricolores. Rétro, très visuel, ressort bien en petit sur Facebook.",
      mast: `<div class="c-m"><div class="c-ic">${ICON_CLOCHER}</div><div><div class="c-t">La Gazette <em>de Vendôme</em></div><div class="c-s">★ L'actu positive, offerte par ${kk} ★</div></div></div>`,
      av: `<div class="av c-av">${ICON_CLOCHER}<b>Gazette</b><i>de Vendôme</i></div>`,
      carte: `<div class="cd c-cd"><span class="c-rub">★ Sorties</span><h3>Le marché de Noël s'installe place Saint-Martin</h3><p>Samedi et dimanche · Vendôme</p></div>` },
  ];
  const blocs = pistes.map((p) => `<section class="pi"><div class="pi-h"><span class="pi-n">${p.id}</span><div><h2>${p.nom}</h2><p>${p.dit}</p></div></div>
<p class="lb">Le haut du site</p>${p.mast}
<div class="pi-b"><div><p class="lb">Photo de la page Facebook</p>${p.av}</div><div class="pi-c"><p class="lb">Une info (exemple)</p>${p.carte}</div></div></section>`).join("");
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Identité · La Gazette de Vendôme (essai)</title>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@500;700;800;900&family=Playfair+Display:ital,wght@0,900;1,700&family=Abril+Fatface&display=swap" rel="stylesheet"><style>
:root{--bleu:#0b2a8a;--rouge:#d7141a;--nuit:#0b1a3f;--creme:#f6efe0}
*{box-sizing:border-box}body{margin:0;background:#f3f4f7;font-family:Figtree,system-ui,sans-serif;color:#1b1b1b}
.w{max-width:1100px;margin:0 auto;padding:36px 16px 60px}
h1{font:900 34px/1.1 Figtree;margin:0 0 6px;color:var(--nuit)}.intro{color:#555;margin:0 0 30px;font-size:16px}
.pi{background:#fff;border-radius:18px;padding:24px;margin-bottom:28px;box-shadow:0 4px 18px rgba(11,26,63,.07)}
.pi-h{display:flex;gap:16px;align-items:flex-start;margin-bottom:16px}.pi-n{flex:none;width:44px;height:44px;border-radius:50%;background:var(--nuit);color:#fff;display:grid;place-items:center;font:900 22px Figtree}
.pi h2{margin:0 0 4px;font:900 22px Figtree;color:var(--nuit)}.pi-h p{margin:0;color:#555;font-size:15px;line-height:1.45}
.lb{margin:14px 0 6px;font:800 11px Figtree;text-transform:uppercase;letter-spacing:.8px;color:#8a8f9c}
.pi-b{display:grid;grid-template-columns:auto 1fr;gap:26px;align-items:start}
.kk .lk{font:900 20px/1 Figtree;letter-spacing:-.5px;display:inline-flex;align-items:baseline;padding-top:6px}.kk .lk-b{color:var(--bleu)}.kk .lk-r{color:var(--rouge)}.kk .lk-i{position:relative}.kk .lk-d{position:absolute;left:50%;bottom:.66em;transform:translateX(-42%);width:.6em;display:block}
.av{width:170px;height:170px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;overflow:hidden}
.cd{max-width:420px;padding:16px 18px}.cd h3{margin:8px 0 6px;font-size:20px;line-height:1.2}.cd p{margin:0;font-size:13px;color:#666}
/* A */
.a-m{background:var(--creme);padding:12px 20px 14px;border:1px solid #e1d7c1}
.a-top{display:flex;justify-content:space-between;border-top:3px solid #1b1b1b;border-bottom:1px solid #1b1b1b;padding:3px 0;font:700 11px Figtree;text-transform:uppercase;letter-spacing:.6px}
.a-t{text-align:center;font:900 clamp(48px,9vw,96px)/.95 "Playfair Display",serif;padding:10px 0 4px}.a-t small{display:block;font:italic 700 20px "Playfair Display"}.a-t em{display:block;font:italic 700 clamp(22px,3.4vw,34px) "Playfair Display";color:var(--rouge)}
.a-s{display:flex;gap:10px;align-items:center;justify-content:center;border-top:1px solid #1b1b1b;border-bottom:3px double #1b1b1b;padding:6px 0;font:600 14px Figtree;flex-wrap:wrap}
.a-tamp{font:900 12px Figtree;color:var(--rouge);border:2.5px solid var(--rouge);padding:2px 7px;border-radius:3px;transform:rotate(-6deg);text-transform:uppercase}
.a-av{background:var(--creme);border:3px double #1b1b1b}.a-av b{font:900 92px/1 "Playfair Display";margin-top:-6px}.a-av i{font:italic 700 20px "Playfair Display";color:var(--rouge);margin-top:-6px}
.a-cd{background:var(--creme);border:1px solid #1b1b1b}.a-rub{font:800 11px Figtree;text-transform:uppercase;color:var(--rouge);border-bottom:2px solid var(--rouge)}.a-cd h3{font-family:"Playfair Display",serif;font-weight:900}
/* B */
.b-m{background:#fff;padding:18px 20px;border-bottom:4px solid var(--rouge);text-align:center}
.b-t{font:900 clamp(44px,8vw,86px)/1 Figtree;letter-spacing:-2px;color:var(--bleu);display:inline-flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:center}
.b-v{font:900 clamp(18px,2.8vw,28px) Figtree;letter-spacing:0;background:var(--rouge);color:#fff;padding:6px 14px;transform:rotate(-4deg);box-shadow:4px 4px 0 var(--bleu)}
.b-s{margin-top:10px;font:700 15px Figtree;color:#444;display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap}
.b-av{background:var(--bleu);color:#fff}.b-av b{font:900 34px/1 Figtree;letter-spacing:-1px}.b-av span{margin-top:8px;background:var(--rouge);padding:4px 10px;font:900 15px Figtree;transform:rotate(-5deg);box-shadow:3px 3px 0 #fff}
.b-cd{background:#fff;border-radius:14px;border:1px solid #e3e6ee}.b-rub{background:var(--bleu);color:#fff;font:800 12px Figtree;padding:3px 10px;border-radius:99px}.b-cd h3{font-weight:900;color:var(--nuit)}
/* C */
.c-m{background:var(--nuit);color:var(--creme);padding:18px 22px;display:flex;gap:18px;align-items:center;justify-content:center;border-radius:10px;box-shadow:inset 0 0 0 3px var(--nuit),inset 0 0 0 5px var(--creme)}
.c-ic{width:clamp(48px,7vw,78px);color:var(--rouge);flex:none}.c-ic svg{width:100%}
.c-t{font:400 clamp(38px,7vw,74px)/1 "Abril Fatface",serif}.c-t em{font-style:normal;color:#ff5a5f}
.c-s{margin-top:6px;font:700 14px Figtree;color:#dfe5f5;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.c-s .kk .lk{background:#fff;padding:5px 8px 2px;border-radius:6px}
.c-av{background:var(--nuit);color:var(--creme);box-shadow:inset 0 0 0 5px var(--nuit),inset 0 0 0 8px var(--creme)}.c-av svg{width:42px;color:var(--rouge)}.c-av b{font:400 32px/1 "Abril Fatface";margin-top:4px}.c-av i{font:700 14px Figtree;font-style:normal;color:#ff8a8e}
.c-cd{background:#fff;border-left:6px solid var(--nuit);border-radius:4px;box-shadow:0 2px 10px rgba(0,0,0,.06)}.c-rub{font:800 12px Figtree;color:var(--rouge);text-transform:uppercase}.c-cd h3{font-family:"Abril Fatface",serif;font-weight:400;color:var(--nuit)}
@media (max-width:640px){.pi{padding:16px}.pi-b{grid-template-columns:1fr}.av{width:130px;height:130px}.a-av b{font-size:70px}.c-m{flex-direction:column;text-align:center}.c-s{justify-content:center}}
</style></head><body><div class="w"><h1>La Gazette de Vendôme : 3 identités</h1><p class="intro">Le logo Kokoricool ne change pas, il signe chaque piste. Choisissez A, B ou C, ou un mélange.</p>${blocs}</div></body></html>`;
}
