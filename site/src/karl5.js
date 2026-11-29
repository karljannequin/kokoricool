// Essai « maquette complète de Karl » (Karl, 28/11/2026 : « je veux vraiment ça ») :
// menu complet, Karl à gauche, titre « Votre com qui fait vraiment la différence ! », 6 tuiles métiers,
// fond : l'image de Karl (Karl au bureau) nettoyée de ses textes, du logo Apple et de la marque du stylo (`photo/fond-karl.webp`) ; fusée retirée à la demande de Karl,
// 4 blocs à dérouler (qui sommes-nous, d'où venons-nous, objectif, différence), « Pour quels métiers ? ».
import { LOGO } from "./agence.js";

const SV = (c, d) => `<svg viewBox="0 0 32 32" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const B = "#0b2a8a", R = "#d7141a";
const SERVICES = [
  ["Sites<br>internet", "#s-site", SV(B, '<rect x="5" y="7" width="22" height="14" rx="2"/><path d="M2 25h28"/>')],
  ["Référencement<br>Google &amp; IA", "#s-seo", SV(B, `<circle cx="14" cy="14" r="8"/><path d="M20 20l7 7" stroke="${R}"/>`)],
  ["Campagnes<br>pub", "#s-pub", SV(R, '<path d="M5 13v6h4l9 6V7l-9 6z"/><path d="M22 12a5 5 0 0 1 0 8M25 9a9 9 0 0 1 0 14"/>')],
  ["Visuels<br>&amp; réseaux", "#s-visuels", SV(B, `<rect x="4" y="6" width="24" height="20" rx="3"/><circle cx="11" cy="13" r="2.5" stroke="${R}"/><path d="M4 22l7-6 5 4 4-3 8 6"/>`)],
  ["Automatisations<br>&amp; IA", "#s-auto", SV(B, `<rect x="8" y="8" width="16" height="16" rx="3"/><path d="M12 4v4M20 4v4M12 24v4M20 24v4M4 12h4M4 20h4M24 12h4M24 20h4"/><text x="16" y="19.5" font-size="8" font-weight="800" text-anchor="middle" fill="${R}" stroke="none" font-family="Figtree,sans-serif">IA</text>`)],
  ["Jeux-concours<br>&amp; animations", "#s-jeu", SV(R, '<rect x="5" y="13" width="22" height="6" rx="1"/><path d="M7 19v9h18v-9M16 13v15M16 13c-2-5-8-6-8-2 0 2 4 2 8 2zM16 13c2-5 8-6 8-2 0 2-4 2-8 2z"/>')],
];
const BLOCS = [
  ["Qui sommes-nous ?", "Des entrepreneurs au service des entrepreneurs.", "Kokoricool, c'est Karl et une équipe française. On n'est pas une agence de plus : on dirige nous-mêmes des commerces, alors on parle le même langage que vous. Un seul interlocuteur, des mots simples, et du concret.", SV(R, '<circle cx="11" cy="11" r="4"/><circle cx="22" cy="11" r="4"/><path d="M3 26c0-5 4-8 8-8s8 3 8 8M17 20c1-1 3-2 5-2 4 0 7 3 7 8"/>')],
  ["D'où venons-nous ?", "Du terrain, pas des manuels de marketing.", "Une pizzeria, des hébergements insolites, de l'immobilier : on a d'abord construit nos outils pour nos propres affaires (sites, jeux-concours, avis Google, pointage). Ça marche chez nous, alors on vous le propose.", SV(R, '<path d="M16 3l4 4 5-1 1 6 3 4-3 4 1 6-6 1-5 3-5-3-6-1 1-6-3-4 3-4-1-6 6 1z"/>')],
  ["Notre objectif", "Rendre la communication professionnelle accessible à toutes les entreprises.", "Une com de grande marque au prix d'un petit commerce. L'IA nous fait gagner un temps fou : on s'en sert pour aller plus vite et coûter moins cher, en gardant ce qu'aucune machine ne remplace : la confiance, le terrain et le résultat.", SV(R, '<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="7"/><circle cx="16" cy="16" r="2"/><path d="M16 16l11-11M23 5h4v4"/>')],
  ["Notre différence", "Du haut de gamme, sans les tarifs qui vont avec.", "L'IA fait le boulot, un humain garantit le résultat. Le prix est annoncé avant, sans surprise après. 100 % français, 0 % jargon. Et pas de vidéo pour vous présenter tout ça (ça nous gonfle).", SV(R, '<path d="M9 5h14l6 7-13 16L3 12z"/><path d="M3 12h26M12 5l-3 7 7 16 7-16-3-7"/>')],
];
const DETAIL = [
  ["site", "Réalisation de sites internet qui sortent du cadre", "Une vitrine soignée, rapide et parfaite sur téléphone, qui travaille pour vous jour et nuit.", ["Une page d'accueil à vos couleurs, un formulaire de contact, deux pages", "Hébergement, nom de domaine et mises à jour compris dans l'abonnement", "Vous modifiez vos textes et photos vous-même"], "dès 500 €", "/offre/site"],
  ["seo", "Référencement : en haut de Google, pas en page 12", "Quand vos clients cherchent votre métier près de chez eux, c'est vous qu'ils trouvent.", ["Des pages par ville et par service", "Votre fiche Google soignée", "Vos avis clients mis en valeur"], "sur devis", "/offre/seo"],
  ["pub", "Campagnes pub : des clients, pas juste des clics", "Des pubs ciblées autour de chez vous, sur les réseaux et sur Google.", ["Facebook et Instagram autour de votre ville", "Google Ads sur votre métier et votre secteur", "Les visuels et les textes, on s'en occupe"], "sur devis", "/offre/pub"],
  ["visuels", "Visuels & réseaux : on fait parler de vous", "Une image pro qui donne envie, partout où vos clients vous voient.", ["Logo et charte graphique", "Flyers, affiches, cartes de visite", "Publications prêtes pour vos réseaux sociaux"], "sur devis", "/contact?message=" + encodeURIComponent("Bonjour, je voudrais des visuels pour ma com. ")],
  ["auto", "Automatisations & IA : ça tourne tout seul", "Relances, rappels, réponses : ce qui peut tourner tout seul tourne tout seul.", ["Relances et rappels de rendez-vous automatiques", "Demande d'avis Google après chaque visite", "Un assistant qui répond à vos clients, même à 23 h"], "sur devis", "/offre/auto"],
  ["jeu", "Jeux-concours & animations : ils jouent, ils reviennent", "Une roue des cadeaux par QR code : vos clients jouent, gagnent et reviennent (et laissent un avis).", ["Un jeu par QR code, au comptoir ou sur vos réseaux", "Plus d'avis Google et de clients qui reviennent", "Clé en main : affiche, lots, suivi"], "sur devis", "/offre/jeu"],
];
const METIERS = [
  ["Restauration", "&amp; métiers de bouche", SV(R, '<path d="M6 26L16 4l10 22z"/><circle cx="14" cy="14" r="1.5"/><circle cx="18" cy="19" r="1.5"/><circle cx="12" cy="21" r="1.5"/>')],
  ["Commerces", "&amp; artisans", SV(R, '<path d="M4 12l2-7h20l2 7M4 12c0 2 2 3 4 3s4-1 4-3c0 2 2 3 4 3s4-1 4-3c0 2 2 3 4 3s4-1 4-3M6 15v12h20V15M13 27v-7h6v7"/>')],
  ["TPE / PME", "&amp; services", SV(B, '<rect x="6" y="4" width="14" height="24"/><path d="M20 12h6v16M10 9h2M14 9h2M10 14h2M14 14h2M10 19h2M14 19h2M12 28v-4h2v4"/>')],
  ["BTP", "&amp; travaux", SV("#e8a400", '<path d="M4 22h24v4H4zM6 22a10 10 0 0 1 20 0M13 12V7h6v5"/>')],
  ["Automobile", "&amp; mobilité", SV(B, '<path d="M4 20l3-8h18l3 8v5H4zM4 20h24"/><circle cx="9" cy="23" r="1.5"/><circle cx="23" cy="23" r="1.5"/>')],
  ["Immobilier", "&amp; habitat", SV(B, '<path d="M4 15L16 5l12 10M7 13v14h18V13M13 27v-8h6v8"/>')],
  ["Services", "à la personne", SV(R, '<path d="M16 27S4 20 4 12a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 8-12 15-12 15z"/><path d="M8 15h4l2-3 3 6 2-3h5"/>')],
  ["Tourisme", "&amp; hébergements", SV(B, '<path d="M3 24V8M29 24V16a3 3 0 0 0-3-3H14v8M3 21h26"/><circle cx="8.5" cy="16" r="2.5"/>')],
  ["Sport", "&amp; bien-être", SV(B, '<path d="M4 13v6M8 10v12M24 10v12M28 13v6M8 16h16"/>')],
  ["E-commerce", "&amp; réseaux", SV(R, '<path d="M3 5h4l3 15h15l3-10H9"/><circle cx="12" cy="25" r="2"/><circle cx="23" cy="25" r="2"/>')],
];

const _FUSEE_RETIREE = `<svg class="k6-fusee" viewBox="0 0 120 260" aria-hidden="true">
<g class="k6-flamme"><path d="M44 196 Q60 262 76 196 Z" fill="#ffb02e"/><path d="M50 196 Q60 240 70 196 Z" fill="#fff3c4"/></g>
<path d="M28 150 L6 200 L36 186 Z" fill="#d7141a"/><path d="M92 150 L114 200 L84 186 Z" fill="#d7141a"/>
<path d="M60 4 C92 34 98 90 92 192 L28 192 C22 90 28 34 60 4 Z" fill="#ffffff" stroke="#dfe5f0" stroke-width="2"/>
<path d="M60 4 C76 19 85 36 89 56 L31 56 C35 36 44 19 60 4 Z" fill="#d7141a"/>
<path d="M53 192 L60 210 L67 192 Z" fill="#9aa6bf"/>
<circle cx="60" cy="84" r="15" fill="#0b2a8a" stroke="#dfe5f0" stroke-width="4"/><circle cx="55" cy="79" r="4" fill="#7fa2ff"/>
<text x="60" y="146" transform="rotate(90 60 146)" font-family="Figtree,sans-serif" font-weight="900" font-size="14" text-anchor="middle" dominant-baseline="middle"><tspan fill="#0b2a8a">Kokori</tspan><tspan fill="#d7141a">cool</tspan></text>
<path d="M28 192 L92 192 L88 200 L32 200 Z" fill="#d7141a"/>
</svg>`;

const CSS = `
header.top{display:none}
.k6n{position:relative;z-index:6;background:#fff;border-bottom:1px solid #e9edf4}
.k6n-in{max-width:1280px;margin:0 auto;padding:0 22px;height:84px;display:flex;align-items:center;justify-content:space-between;gap:18px}
.k6n .lk{font-size:40px}
.k6n nav{display:flex;align-items:center;gap:26px}
.k6n nav a{color:#0b1a3f;text-decoration:none;font:700 16px Figtree,sans-serif;padding:6px 0;border-bottom:3px solid transparent;white-space:nowrap}
.k6n nav a.on{border-color:#d7141a}.k6n nav a:hover{color:#d7141a}
.k6n nav a.dv{display:inline-flex;align-items:center;gap:9px;background:#d7141a;color:#fff;border:0;padding:13px 22px;border-radius:999px;box-shadow:0 8px 18px rgba(215,20,26,.3)}
.k6n nav a.dv:hover{background:#b80f14;color:#fff}
.k6-fus{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@media (max-width:1100px){.k6n nav a:not(.dv){display:none}.k6n-in{height:68px}.k6n .lk{font-size:30px}.k6n nav a.dv{padding:10px 16px;font-size:14px}}

.k6{position:relative;overflow:hidden;font-family:Figtree,system-ui,sans-serif;color:#fff;isolation:isolate}
.k6-bg{position:absolute;inset:0;z-index:-1;background:#2a3346 url('/visuel/photo/fond-clair.webp?v=1') center 30%/cover no-repeat}
.k6-bg:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(11,22,48,.15) 0,rgba(11,22,48,.5) 38%,rgba(11,22,48,.62) 100%)}
.k6-in{position:relative;max-width:1280px;margin:0 auto;padding:0 22px;min-height:clamp(540px,44vw,700px);display:grid;grid-template-columns:.8fr 1.5fr;align-items:center}
.k6-karl{align-self:end;position:relative;height:100%;min-height:520px}
.k6-karl div{position:absolute;left:-30px;right:0;bottom:0;height:88%;background:url('/visuel/photo/karl-tete.webp?v=2') left bottom/contain no-repeat;filter:drop-shadow(0 16px 30px rgba(0,0,0,.3))}
.k6-txt{position:relative;z-index:3;text-align:center;padding:24px 0 28px}
.k6-sur{display:flex;align-items:center;justify-content:center;gap:16px;text-shadow:0 2px 10px rgba(0,0,0,.35);font:800 16px Figtree,sans-serif;letter-spacing:.32em;text-transform:uppercase}
.k6-sur:before,.k6-sur:after{content:"";width:60px;height:2px;background:rgba(255,255,255,.8)}
.k6 h1,.k6 h2{margin:12px 0 0;font:italic 900 clamp(38px,4.6vw,70px)/1.06 Figtree,sans-serif;letter-spacing:-.02em;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.3);transform:rotate(-2deg)}
.k6-pin{position:relative;display:inline-block;white-space:nowrap;padding:2px 26px 10px;z-index:0}
.k6-pin svg{position:absolute;inset:-4px -14px -2px;width:calc(100% + 28px);height:calc(100% + 6px);z-index:-1}
.k6-trait{display:block;margin:2px auto 0;width:min(440px,70%);height:16px}
.k6-tu{display:flex;justify-content:center;margin:26px auto 0;max-width:840px}
.k6-tu a{flex:1 1 0;white-space:nowrap;color:#fff;text-decoration:none;padding:4px 10px 6px;border-left:1px solid rgba(255,255,255,.35);font:800 16.5px/1.25 Figtree,sans-serif;text-shadow:0 2px 10px rgba(0,0,0,.4);transition:transform .2s,color .2s}
.k6-tu a:first-child{border-left:0}
.k6-tu a:hover{transform:translateY(-3px);color:#ffd5d6}
.k6-tu svg{display:block;width:52px;height:52px;margin:0 auto 10px;filter:drop-shadow(0 2px 8px rgba(0,0,0,.35))}
.k6-tu svg *{stroke:#fff}
.k6-fl{display:block;width:26px;height:26px;margin:10px auto 0;border-radius:50%;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.45);position:relative;transition:background .2s,transform .2s}
.k6-fl:after{content:"";position:absolute;left:50%;top:44%;width:7px;height:7px;border-right:2px solid #fff;border-bottom:2px solid #fff;transform:translate(-50%,-50%) rotate(45deg)}
.k6-tu a:hover .k6-fl{background:#d7141a;border-color:#d7141a;transform:translateY(3px)}.k6-tu svg text{fill:#fff;stroke:none}
.k6-bt{display:inline-flex;align-items:center;gap:14px;margin-top:26px;background:linear-gradient(180deg,#e8222a,#c40f15);color:#fff;text-decoration:none;font:800 21px Figtree,sans-serif;padding:16px 38px;border-radius:999px;border:2px solid rgba(255,255,255,.7);box-shadow:0 14px 30px rgba(0,0,0,.3)}
.k6-bt .k6-fus{width:26px;height:26px}
.k6-ciel{position:relative;align-self:stretch}
.k6-fusee{position:absolute;right:30px;top:30px;width:150px;transform:rotate(32deg);transform-origin:50% 70%;animation:k6-vol 9s infinite;z-index:2;filter:drop-shadow(0 16px 24px rgba(0,0,0,.3))}
.k6-flamme{transform-origin:60px 196px;animation:k6-feu 9s infinite}
.k6-nuage{position:absolute;border-radius:50%;background:radial-gradient(circle at 45% 40%,#fff 0,#fff 38%,rgba(255,255,255,.85) 52%,rgba(255,255,255,0) 70%);animation:k6-fume 9s infinite}
.k6-nuage.n1{width:170px;height:170px;right:90px;bottom:20px}.k6-nuage.n2{width:230px;height:230px;right:-40px;bottom:-30px;animation-delay:.15s}.k6-nuage.n3{width:150px;height:150px;right:200px;bottom:-30px;animation-delay:.3s}.k6-nuage.n4{width:260px;height:260px;right:60px;bottom:-120px;animation-delay:.1s}.k6-nuage.n5{width:130px;height:130px;right:150px;bottom:90px;animation-delay:.25s}.k6-nuage.n6{width:120px;height:120px;right:290px;bottom:10px;animation-delay:.4s}
@keyframes k6-vol{0%,18%{transform:rotate(32deg) translate(0,0);opacity:1}20%,24%,28%,32%,36%{transform:rotate(32deg) translate(-3px,2px)}22%,26%,30%,34%,38%{transform:rotate(32deg) translate(3px,-2px)}40%{transform:rotate(32deg) translate(0,-10px)}56%{transform:rotate(32deg) translate(0,-1100px);opacity:1}57%,74%{transform:rotate(32deg) translate(0,700px);opacity:0}75%{opacity:1}90%,100%{transform:rotate(32deg) translate(0,0);opacity:1}}
@keyframes k6-feu{0%,18%{transform:scaleY(.5)}20%,38%{transform:scaleY(1.1)}24%,32%{transform:scaleY(.9)}42%,56%{transform:scaleY(1.8)}57%,88%{transform:scaleY(.3)}100%{transform:scaleY(.5)}}
@keyframes k6-fume{0%,18%{transform:scale(.6);opacity:.5}38%{transform:scale(1);opacity:.95}60%{transform:scale(1.25);opacity:.8}85%{transform:scale(.8);opacity:.4}100%{transform:scale(.6);opacity:.5}}
@keyframes k6-sol{0%,19%,40%,100%{transform:none}21%,25%,29%,33%,37%{transform:translate(-4px,2px)}23%,27%,31%,35%,39%{transform:translate(4px,-3px)}}

html{scroll-behavior:smooth}
.k6s{background:#fff;padding:60px 0 30px;scroll-margin-top:10px}
.k6s-in{max-width:900px;margin:0 auto;padding:0 22px}
.k6s-sur{font:700 26px/1 Caveat,cursive;color:#d7141a;display:inline-block;transform:rotate(-2deg)}
.k6s h2{font:900 clamp(28px,3.4vw,40px)/1.1 Figtree,sans-serif;letter-spacing:-.03em;margin:4px 0 0;color:#0b1a3f}
.k6s-int{font:500 16px Figtree,sans-serif;color:#5b6478;margin:8px 0 22px}
.k6s-d{background:#f6f8fc;border-radius:18px;margin-bottom:12px;scroll-margin-top:20px;transition:background .2s,box-shadow .2s}
.k6s-d[open]{background:#fff;box-shadow:0 14px 34px rgba(11,26,63,.1)}
.k6s-d summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:44px 1fr 34px;gap:16px;align-items:center;padding:18px 20px}
.k6s-d summary::-webkit-details-marker{display:none}
.k6s-d summary>svg{width:44px;height:44px}
.k6s-t b{display:block;font:800 18px/1.25 Figtree,sans-serif;color:#0b1a3f}
.k6s-t small{display:block;font:500 14.5px/1.45 Figtree,sans-serif;color:#5b6478;margin-top:3px}
.k6s-ch{width:34px;height:34px;border-radius:50%;background:#fff;border:1px solid #e3e8f3;position:relative;transition:transform .25s,background .2s}
.k6s-ch:after{content:"";position:absolute;left:50%;top:44%;width:8px;height:8px;border-right:2.5px solid #d7141a;border-bottom:2.5px solid #d7141a;transform:translate(-50%,-50%) rotate(45deg)}
.k6s-d[open] .k6s-ch{transform:rotate(180deg);background:#fff0f0}
.k6s-d summary:hover .k6s-ch{background:#fff0f0}
.k6s-c{padding:0 20px 20px 80px;animation:k6-ouvre .3s ease}
.k6s-c ul{margin:0;padding:0;list-style:none;display:grid;gap:8px}
.k6s-c li{position:relative;padding-left:26px;font:600 15.5px/1.5 Figtree,sans-serif;color:#2a3550}
.k6s-c li:before{content:"";position:absolute;left:0;top:4px;width:16px;height:16px;border-radius:50%;background:#d7141a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='%23fff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/11px no-repeat}
.k6s-pied{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:16px}
.k6s-prix{font:900 18px Figtree,sans-serif;color:#0b1a3f}
.k6s-a{font:800 15px Figtree,sans-serif;color:#0b2a8a;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#d7141a}
.k6s-b{background:#d7141a;color:#fff;text-decoration:none;font:800 15px Figtree,sans-serif;padding:11px 20px;border-radius:999px}
@media (max-width:700px){.k6s-d summary{grid-template-columns:36px 1fr 30px;gap:12px;padding:14px}.k6s-d summary>svg{width:36px;height:36px}.k6s-t b{font-size:16px}.k6s-c{padding:0 14px 16px 14px}}
.k6b{background:#fff;border-bottom:1px solid #eef1f6}
.k6b-in{max-width:1280px;margin:0 auto;padding:30px 22px;display:grid;grid-template-columns:repeat(4,1fr)}
.k6b details{padding:0 22px;border-left:2px solid rgba(215,20,26,.35)}.k6b details:first-child{border-left:0}
.k6b summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:44px 1fr;gap:4px 12px;align-items:start;color:#0b1a3f}
.k6b summary::-webkit-details-marker{display:none}
.k6b summary svg{width:44px;height:44px;grid-row:span 2}
.k6b summary b{font:800 21px Figtree,sans-serif;color:#0b2a8a}
.k6b summary span{font:500 16px/1.45 Figtree,sans-serif;color:#2a3550}
.k6b summary i{grid-column:2;font-style:normal;display:inline-flex;align-items:center;gap:6px;font:800 13.5px Figtree,sans-serif;color:#d7141a;margin-top:6px}
.k6b summary i:after{content:"";width:8px;height:8px;border-right:2.5px solid #d7141a;border-bottom:2.5px solid #d7141a;transform:rotate(45deg) translateY(-3px);transition:transform .25s}
.k6b details[open] summary i:after{transform:rotate(225deg) translate(-2px,-1px)}
.k6b details[open] summary i em{display:none}.k6b details:not([open]) summary i u{display:none}.k6b summary i u,.k6b summary i em{text-decoration:none;font-style:normal}
.k6b details p{margin:10px 0 0 56px;font:500 15px/1.6 Figtree,sans-serif;color:#5b6478;animation:k6-ouvre .3s ease}
@keyframes k6-ouvre{from{opacity:0;transform:translateY(-6px)}}

.k6m{background:linear-gradient(180deg,#f3f5fa,#eef1f7);padding:34px 0 46px}
.k6m-in{max-width:1280px;margin:0 auto;padding:0 22px}
.k6m h2{display:inline-block;margin:0;background:#0b2a8a;color:#fff;font:italic 900 26px Figtree,sans-serif;padding:10px 26px;border-radius:10px;transform:rotate(-3deg) skewX(-8deg);box-shadow:0 10px 20px rgba(11,42,138,.25)}
.k6m-g{display:grid;grid-template-columns:repeat(10,1fr);gap:10px;margin-top:22px}
.k6m-g a{background:#fff;border-radius:16px;padding:14px 6px;text-align:center;color:#0b1a3f;text-decoration:none;font:800 14px/1.2 Figtree,sans-serif;box-shadow:0 6px 18px rgba(11,26,63,.07);transition:transform .2s,box-shadow .2s}
.k6m-g a:hover{transform:translateY(-3px);box-shadow:0 12px 26px rgba(11,26,63,.12)}
.k6m-g a small{display:block;font:600 12.5px/1.25 Figtree,sans-serif;color:#2a3550;margin-top:2px}
.k6m-g svg{display:block;width:38px;height:38px;margin:0 auto 8px}

@media (max-width:860px){.k6-in{grid-template-columns:1fr;padding:0;min-height:0}.k6-txt{padding:30px 16px 10px;order:-1}.k6 h1,.k6 h2{font-size:27px}.k6-pin{white-space:normal;padding:2px 12px 8px}
.k6-ciel{position:absolute;inset:0;pointer-events:none}.k6-fusee{width:78px;right:14px;top:auto;bottom:70px}.k6-nuage{display:none}
.k6-bg:after{background:linear-gradient(180deg,rgba(11,22,48,.62),rgba(11,22,48,.45) 70%,rgba(11,22,48,.2))}.k6-karl{min-height:0;height:92vw;max-height:460px}.k6-karl div{left:50%;transform:translateX(-50%);width:92vw;max-width:460px;height:100%;background-position:center bottom}
.k6-tu{display:grid;grid-template-columns:repeat(3,1fr);gap:18px 0}.k6-tu a{border-left:0;font-size:13.5px;white-space:normal}.k6-tu svg{width:38px;height:38px}.k6-bt{font-size:18px;padding:14px 26px}.k6-sur{font-size:11px;letter-spacing:.2em}.k6-sur:before,.k6-sur:after{width:24px}
.k6b-in{grid-template-columns:1fr;gap:18px}.k6b details{border-left:0;padding:0;border-top:1px solid #eef1f6;padding-top:16px}.k6b details:first-child{border-top:0;padding-top:0}
.k6m-g{grid-template-columns:repeat(2,1fr)}}
@media (min-width:861px) and (max-width:1250px){.k6m-g{grid-template-columns:repeat(5,1fr)}}
@media (prefers-reduced-motion:reduce){.k6 *,.k6-bg{animation:none!important}}
`;

export function karl5Corps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  const fus = '<svg class="k6-fus" viewBox="0 0 24 24"><path d="M14 4c3-1 5-1 6 0 1 1 1 3 0 6l-6 6-4-4z"/><path d="M10 12l-4 1-3 3 4 1M12 14l-1 4-3 3-1-4"/><circle cx="16" cy="8" r="1.5"/></svg>';
  const pinceau = `<svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path fill="#c40f15" opacity=".55" d="M2 40 L40 26 L120 20 L250 14 L400 8 L560 4 L598 12 L586 26 L600 40 L580 50 L596 66 L572 74 L590 90 L560 104 L420 110 L260 116 L110 114 L18 118 L32 104 L4 96 L26 86 L0 72 L22 62 L6 52 Z"/><path fill="#e01219" d="M14 34 C90 18 220 22 320 14 C420 8 500 10 584 6 L574 24 L594 34 L576 46 L592 58 L570 66 L588 80 L566 90 L580 100 C480 106 380 102 290 108 C190 114 100 106 22 110 L34 98 L10 90 L28 80 L6 70 L26 60 L4 50 L24 44 Z"/><path d="M60 30 L300 22 M120 100 L420 96 M380 16 L560 12" stroke="#ff4a50" stroke-width="2" opacity=".5"/></svg>`;
  return `<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" rel="stylesheet"><div class="k6n"><div class="k6n-in"><a href="/" aria-label="Kokoricool, accueil" style="text-decoration:none">${LOGO}</a><nav><a class="on" href="/">Accueil</a><a href="#qui">Qui sommes-nous</a><a href="#services">Nos services ▾</a><a href="#metiers">Métiers</a><a href="/#realisations">Réalisations</a><a href="/contact">Contact</a><a class="dv" href="/contact">${fus}Demander un devis</a></nav></div></div>
<section class="k6" id="services"><div class="k6-bg"></div><div class="k6-in">
<div class="k6-karl"><div role="img" aria-label="Karl, fondateur de Kokoricool, bras croisés en sweat Kokoricool"></div></div>
<div class="k6-txt"><div class="k6-sur">Agence de com' &amp; marketing</div>
<${T}>Votre com qui fait<br><span class="k6-pin">${pinceau}vraiment la différence&nbsp;!</span></${T}>
<svg class="k6-trait" viewBox="0 0 440 16" aria-hidden="true"><path d="M4 12 C100 2 300 0 436 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>
<nav class="k6-tu">${SERVICES.map(([t, h, i]) => `<a href="${h}">${i}${t}<span class="k6-fl" aria-hidden="true"></span></a>`).join("")}</nav>
<a class="k6-bt" href="#nos-services">${fus}Découvrir nos services →</a></div>
</div></section>
<section class="k6s" id="nos-services"><div class="k6s-in"><span class="k6s-sur">nos services</span><h2>Ce que nous savons faire</h2><p class="k6s-int">Cliquez sur un service pour tout savoir.</p>
${DETAIL.map(([k, t, a, pts, prix, lien], n) => `<details class="k6s-d" id="s-${k}"><summary>${SERVICES[n][2]}<span class="k6s-t"><b>${t}</b><small>${a}</small></span><span class="k6s-ch" aria-hidden="true"></span></summary><div class="k6s-c"><ul>${pts.map((x) => `<li>${x}</li>`).join("")}</ul><div class="k6s-pied"><span class="k6s-prix">${prix}</span><a class="k6s-a" href="${lien}">Voir le détail →</a><a class="k6s-b" href="/contact?message=${encodeURIComponent("Bonjour, je suis intéressé par : " + t + ". ")}">Demander un devis</a></div></div></details>`).join("")}
</div></section>
<section class="k6b" id="qui"><div class="k6b-in">${BLOCS.map(([t, a, p, i]) => `<details><summary>${i}<b>${t}</b><span>${a}</span><i><em>Lire la suite</em><u>Réduire</u></i></summary><p>${p}</p></details>`).join("")}</div></section>
<section class="k6m" id="metiers"><div class="k6m-in"><h2>Pour quels métiers&nbsp;?</h2>
<div class="k6m-g">${METIERS.map(([t, s, i]) => `<a href="/contact?message=${encodeURIComponent("Bonjour, je travaille dans : " + t.replace(/&amp;/g, "&") + " " + s.replace(/&amp;/g, "&") + ". ")}">${i}${t}<small>${s}</small></a>`).join("")}</div></div></section>
<style>${CSS}</style><script>document.querySelectorAll('a[href^="#s-"]').forEach(function(a){a.addEventListener('click',function(e){var d=document.querySelector(a.getAttribute('href'));if(!d)return;e.preventDefault();document.querySelectorAll('.k6s-d[open]').forEach(function(x){if(x!==d)x.open=false});d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})})});</script>`;
}

export function karl5Bas(titreSecteurs = "Pour quels métiers&nbsp;?") {
  return `<section class="k6s" id="nos-services"><div class="k6s-in"><span class="k6s-sur">nos services</span><h2>Ce que nous savons faire</h2><p class="k6s-int">Cliquez sur un service pour tout savoir.</p>
${DETAIL.map(([k, t, a, pts, prix, lien], n) => `<details class="k6s-d" id="s-${k}"><summary>${SERVICES[n][2]}<span class="k6s-t"><b>${t}</b><small>${a}</small></span><span class="k6s-ch" aria-hidden="true"></span></summary><div class="k6s-c"><ul>${pts.map((x) => `<li>${x}</li>`).join("")}</ul><div class="k6s-pied"><span class="k6s-prix">${prix}</span><a class="k6s-a" href="${lien}">Voir le détail →</a><a class="k6s-b" href="/contact?message=${encodeURIComponent("Bonjour, je suis intéressé par : " + t + ". ")}">Demander un devis</a></div></div></details>`).join("")}
</div></section>
<section class="k6b" id="qui"><div class="k6b-in">${BLOCS.map(([t, a, p, i]) => `<details><summary>${i}<b>${t}</b><span>${a}</span><i><em>Lire la suite</em><u>Réduire</u></i></summary><p>${p}</p></details>`).join("")}</div></section>
<section class="k6m" id="metiers"><div class="k6m-in"><h2>${titreSecteurs}</h2>
<div class="k6m-g">${METIERS.map(([t, s, i]) => `<a href="/contact?message=${encodeURIComponent("Bonjour, je travaille dans : " + t.replace(/&amp;/g, "&") + " " + s.replace(/&amp;/g, "&") + ". ")}">${i}${t}<small>${s}</small></a>`).join("")}</div></div></section>
<style>${CSS}</style><script>document.querySelectorAll('a[href^="#s-"]').forEach(function(a){a.addEventListener('click',function(e){var d=document.querySelector(a.getAttribute('href'));if(!d)return;e.preventDefault();document.querySelectorAll('.k6s-d[open]').forEach(function(x){if(x!==d)x.open=false});d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})})});</script>`;
}
