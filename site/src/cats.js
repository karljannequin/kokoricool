// Essai des visuels des catégories de Kokoricool Vendôme, « à l'ancienne » (Karl, 03/12/2026) : un objet rétro par catégorie,
// dessiné en code aux couleurs Kokoricool (bleu, rouge, crème). Aucune marque réelle (pompe sans logo de constructeur).
// La partie agence (« la com ») n'est pas touchée.
const B = "#0b2a8a", R = "#d7141a", C = "#f6f0e1", N = "#14213d";
const S = (inner) => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${N}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const OBJ = {
  essence: { nom: "Le plein le moins cher", dit: "La vieille pompe, prix en francs… pour rire (le vrai prix est dessous, en euros).", svg: S(`
    <rect x="58" y="40" width="70" height="130" rx="14" fill="${R}"/><rect x="66" y="22" width="54" height="26" rx="13" fill="${C}"/><text x="93" y="40" font-family="Figtree" font-weight="900" font-size="12" fill="${R}" stroke="none" text-anchor="middle">SUPER</text>
    <rect x="70" y="58" width="46" height="34" rx="4" fill="${C}"/><text x="93" y="74" font-family="Courier New" font-weight="700" font-size="11" fill="${N}" stroke="none" text-anchor="middle">5,12 F</text><text x="93" y="87" font-family="Courier New" font-size="8" fill="${N}" stroke="none" text-anchor="middle">LE LITRE</text>
    <rect x="72" y="104" width="42" height="40" rx="4" fill="${B}"/><path d="M80 116h26M80 126h26M80 136h18" stroke="${C}" stroke-width="3"/>
    <rect x="50" y="168" width="86" height="10" rx="3" fill="${N}"/>
    <path d="M128 70 q30 0 30 30 v40 q0 14 -10 14" /><path d="M140 150 l14 -6 l6 14 l-14 6z" fill="${N}"/>`) },
  medecin: { nom: "Se soigner", dit: "Le stéthoscope du docteur de famille : urgences, garde, pharmacie.", svg: S(`
    <path d="M62 34 v44 q0 34 34 34 q34 0 34 -34 v-44" stroke-width="6"/><circle cx="62" cy="30" r="7" fill="${N}"/><circle cx="130" cy="30" r="7" fill="${N}"/>
    <path d="M96 112 v26 q0 26 26 26 q22 0 22 -22 v-14" stroke-width="6"/><circle cx="144" cy="118" r="18" fill="${R}"/><circle cx="144" cy="118" r="8" fill="${C}"/>
    <path d="M40 150 h20 M50 140 v20" stroke="${R}" stroke-width="7"/>`) },
  commerces: { nom: "Les commerçants", dit: "La boutique d'autrefois : store rayé, caisse enregistreuse.", svg: S(`
    <rect x="34" y="76" width="132" height="94" fill="${C}"/><path d="M28 50 h144 l-8 30 h-128z" fill="${R}"/>
    <path d="M52 50 l-6 30 M76 50 l-4 30 M100 50 v30 M124 50 l4 30 M148 50 l6 30" stroke="${C}" stroke-width="7"/>
    <path d="M36 80 q8 10 16 0 q8 10 16 0 q8 10 16 0 q8 10 16 0 q8 10 16 0 q8 10 16 0 q8 10 16 0 q8 10 16 0" fill="${R}"/>
    <rect x="46" y="100" width="44" height="70" fill="${B}"/><circle cx="82" cy="138" r="3" fill="${C}" stroke="none"/>
    <rect x="104" y="112" width="50" height="34" rx="4" fill="${N}"/><rect x="110" y="102" width="30" height="12" rx="2" fill="${R}"/><text x="125" y="111" font-family="Courier New" font-weight="700" font-size="9" fill="${C}" stroke="none" text-anchor="middle">12 F</text>
    <path d="M112 124 h6 M124 124 h6 M136 124 h6 M112 134 h6 M124 134 h6 M136 134 h6" stroke="${C}" stroke-width="3"/>`) },
  agenda: { nom: "L'agenda des sorties", dit: "Le ticket de bal à l'ancienne, avec son talon à déchirer.", svg: S(`
    <path d="M24 64 h152 v20 a16 16 0 0 0 0 32 v20 h-152 v-20 a16 16 0 0 0 0 -32z" fill="${C}" transform="rotate(-8 100 100)"/>
    <g transform="rotate(-8 100 100)"><path d="M130 66 v68" stroke-dasharray="5 6"/><text x="78" y="96" font-family="Figtree" font-weight="900" font-size="20" fill="${R}" stroke="none" text-anchor="middle">GRAND BAL</text><text x="78" y="116" font-family="Figtree" font-weight="800" font-size="11" fill="${B}" stroke="none" text-anchor="middle">SAMEDI · 21 H</text><text x="153" y="106" font-family="Courier New" font-weight="700" font-size="13" fill="${N}" stroke="none" text-anchor="middle">N°7</text></g>`) },
  mairie: { nom: "La mairie vous informe", dit: "Le garde champêtre et son tambour : « Avis à la population ! »", svg: S(`
    <ellipse cx="100" cy="78" rx="52" ry="16" fill="${C}"/><path d="M48 78 v62 q52 26 104 0 v-62" fill="${B}"/><ellipse cx="100" cy="78" rx="52" ry="16" fill="${C}"/>
    <path d="M52 92 l20 46 l20 -48 l16 50 l20 -50 l18 44" stroke="${C}" stroke-width="4"/><path d="M48 140 q52 26 104 0" stroke="${R}" stroke-width="8"/><path d="M48 82 q52 26 104 0" stroke="${R}" stroke-width="8"/>
    <path d="M40 30 l44 38 M160 30 l-44 38" stroke-width="6"/><circle cx="40" cy="30" r="7" fill="${R}"/><circle cx="160" cy="30" r="7" fill="${R}"/>`) },
  assos: { nom: "Les assos", dit: "Le porte-voix des kermesses et des fêtes de village.", svg: S(`
    <path d="M44 86 l84 -40 v108 l-84 -40z" fill="${R}"/><rect x="26" y="84" width="22" height="32" rx="6" fill="${B}"/><path d="M128 46 q14 54 0 108" stroke-width="6"/>
    <path d="M62 116 l10 40 h18 l-8 -32" fill="${C}"/><path d="M150 76 q14 24 0 48 M164 64 q22 36 0 72" stroke="${B}" stroke-width="5"/>`) },
  jeu: { nom: "Le jeu du jour", dit: "La roue de la tombola de la fête foraine.", svg: S(`
    <circle cx="100" cy="92" r="64" fill="${C}"/>
    <path d="M100 92 L100 28 A64 64 0 0 1 155 60z" fill="${R}"/><path d="M100 92 L155 124 A64 64 0 0 1 100 156z" fill="${R}"/><path d="M100 92 L45 124 A64 64 0 0 1 45 60z" fill="${R}"/>
    <path d="M100 92 L155 60 A64 64 0 0 1 155 124z" fill="${B}"/><path d="M100 92 L100 156 A64 64 0 0 1 45 124z" fill="${B}"/><path d="M100 92 L45 60 A64 64 0 0 1 100 28z" fill="${B}"/>
    <circle cx="100" cy="92" r="64"/><circle cx="100" cy="92" r="10" fill="${C}"/><path d="M100 14 l-10 16 h20z" fill="${N}"/><path d="M78 156 l-14 30 M122 156 l14 30 M58 186 h84"/>`) },
  actus: { nom: "Les actus positives", dit: "Le petit crieur de journaux : « Demandez Kokoricool Vendôme ! »", svg: S(`
    <path d="M40 54 l90 -10 l14 112 l-90 10z" fill="${C}"/><path d="M52 66 l62 -7 M54 80 l64 -7" stroke="${N}" stroke-width="6"/>
    <path d="M56 98 l30 -3 l4 30 l-30 3z" fill="${R}"/><path d="M98 94 l26 -3 M100 106 l26 -3 M101 118 l26 -3 M60 140 l66 -7 M62 152 l50 -5" stroke-width="3"/>
    <path d="M144 70 l26 -8 l6 18 l-26 8" fill="${B}"/><text x="160" y="80" font-family="Figtree" font-weight="900" font-size="9" fill="${C}" stroke="none" text-anchor="middle" transform="rotate(-17 160 76)">EXTRA</text>`) },
};
const ORDRE = ["actus", "agenda", "jeu", "commerces", "assos", "mairie", "medecin", "essence"];

export function pageCats() {
  const tuiles = ORDRE.map((k) => { const o = OBJ[k]; return `<figure class="t"><div class="v">${o.svg}</div><figcaption><b>${o.nom}</b><span>${o.dit}</span></figcaption></figure>`; }).join("");
  const T = (cls, nom, note) => `<div class="ti ${cls}"><div class="tt"><span class="l1">Kokoricool</span><span class="l2">Vendôme</span></div><p>${note}</p></div>`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Visuels des catégories (essai)</title>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@600;800;900&family=Roboto+Condensed:wght@700;900&family=Abril+Fatface&family=Rye&family=UnifrakturMaguntia&family=Playfair+Display:ital,wght@1,900&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box}body{margin:0;background:#ecebe6;font-family:Figtree,sans-serif;color:${N}}
.pg{max-width:1100px;margin:20px auto;background:#fff;padding:28px 32px 36px}
h1{font:900 30px "Roboto Condensed";text-transform:uppercase;margin:0 0 4px}h2{font:900 22px "Roboto Condensed";text-transform:uppercase;margin:34px 0 14px;display:flex;gap:12px;align-items:center}h2::after{content:"";flex:1;height:2px;background:${N}}
.int{color:#555;margin:0 0 6px;font-weight:600}
.gr{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.t{margin:0;background:${C};border-radius:4px;padding:18px 16px 16px;text-align:center;border:2px solid ${N};box-shadow:5px 5px 0 ${N}}
.v{width:150px;height:150px;margin:0 auto 8px}.v svg{width:100%;height:100%;animation:bal 4s ease-in-out infinite;transform-origin:50% 90%}.t:nth-child(2n) .v svg{animation-delay:-2s}
@keyframes bal{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
.t b{display:block;font:900 18px "Roboto Condensed";text-transform:uppercase;color:${R}}.t span{font-size:13.5px;line-height:1.35;color:#333}
.tis{display:grid;grid-template-columns:repeat(2,1fr);gap:18px}
.ti{border:2px solid ${N};padding:22px 18px 14px;text-align:center;background:#fff}.ti p{margin:12px 0 0;font-size:13px;color:#555;font-weight:600}
.tt{line-height:.9}.l1,.l2{display:block}
.a .l1{font:400 64px "Abril Fatface";color:${N}}.a .l2{font:400 34px "Abril Fatface";color:${R};letter-spacing:2px}
.b .l1{font:400 60px "Rye";color:${N}}.b .l2{font:400 30px "Rye";color:${R}}
.c .l1{font:400 70px "UnifrakturMaguntia";color:${N}}.c .l2{font:400 38px "UnifrakturMaguntia";color:${R}}
.d .l1{font:italic 900 62px "Playfair Display";color:${N}}.d .l2{font:900 18px Figtree;color:#fff;background:${R};display:inline-block;padding:4px 12px;letter-spacing:6px;text-transform:uppercase;margin-top:8px}
.ok{margin-top:26px;background:#f5f5f2;padding:12px 14px;font-size:14px;line-height:1.5}
@media(max-width:860px){.pg{margin:0;padding:18px 16px}.gr{grid-template-columns:1fr 1fr;gap:12px}.v{width:110px;height:110px}.tis{grid-template-columns:1fr}.a .l1,.b .l1,.d .l1{font-size:48px}.c .l1{font-size:56px}}
</style></head><body><div class="pg">
<h1>Kokoricool Vendôme · les visuels à l'ancienne</h1><p class="int">Essai : un objet rétro par catégorie, dessiné aux couleurs Kokoricool. La partie agence n'est pas touchée.</p>
<h2>Le titre du journal, 4 écritures rétro</h2><div class="tis">
${T("a", "", "A · « Journal de 1900 » : grandes lettres contrastées")}${T("b", "", "B · « Western / foire » : lettres à empattements épais")}
${T("c", "", "C · « Gothique », comme les vieux quotidiens")}${T("d", "", "D · Italique élégante + bandeau rouge")}</div>
<h2>Les catégories</h2><div class="gr">${tuiles}</div>
<div class="ok">Chaque nouvelle écriture du titre est une police de plus : elle ne servirait qu'à Kokoricool Vendôme, et seulement si tu la choisis. Les objets sont dessinés en code : ils restent nets en petit comme en grand. Si tu préfères de vrais visuels (comme la pompe ou le Minitel en photo), envoie-les et je les mets à la place.</div>
</div></body></html>`;
}
