// Essai « nouveau site Kokoricool » (Karl, 28/11/2026) : mise en page inspirée d'un site de référence montré par Karl
// (grand bandeau arrondi, gros titres avec un mot en couleur, cartes visuelles avec petites interfaces posées dessus,
// onglets, questions fréquentes), aux couleurs de Kokoricool et avec NOS métiers. Aucun texte ni image repris : tout est à nous.
import { OFFRES, VISUELS_V } from "./boutique.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const site = OFFRES.find((o) => o.cle === "site");
const f = site.formules[0];
const V = (k) => `/visuel/photo/offre-${k}.webp?v=${VISUELS_V}`;

const CSS = `
.vt{--fond:#fbf8f3;--nuit:#0b1a3f;--bleu:#0b2a8a;--rouge:#d7141a;--doux:#5b6478;background:var(--fond);color:var(--nuit);font-family:Figtree,system-ui,sans-serif}
.vt *{box-sizing:border-box}
.vt-w{max-width:1240px;margin:0 auto;padding:0 20px}
.vt h1,.vt h2{font-weight:700;letter-spacing:-.035em;line-height:1.04;margin:0}
.vt h2{font-size:clamp(32px,4vw,54px)}.vt h2 em,.vt h1 em{font-style:normal;color:var(--rouge)}
.vt p{margin:0}
.vt-bt{display:inline-flex;align-items:center;gap:12px;background:#fff;color:var(--nuit);border-radius:999px;padding:8px 8px 8px 22px;font:700 15px Figtree,sans-serif;text-decoration:none;box-shadow:0 4px 14px rgba(11,26,63,.12);transition:transform .2s}
.vt-bt i{font-style:normal;width:34px;height:34px;border-radius:50%;background:var(--nuit);color:#fff;display:grid;place-items:center;font-size:15px}
.vt-bt:hover{transform:translateY(-2px)}.vt-bt.r{background:var(--rouge);color:#fff}.vt-bt.r i{background:#fff;color:var(--rouge)}
.vt-sec{padding:90px 0}
/* bandeau */
.vt-hero{padding:16px 16px 0}
.vt-hero-in{position:relative;border-radius:28px;overflow:hidden;min-height:min(640px,82vh);background:radial-gradient(circle at 78% 40%,#1d3c9e 0,#0b2a8a 30%,#0b1a3f 70%);display:grid;grid-template-columns:1.05fr 1fr;align-items:center}
.vt-hero-txt{padding:60px 0 60px 56px;color:#fff;position:relative;z-index:2}
.vt-hero-txt small{display:block;font:600 17px Figtree,sans-serif;opacity:.85;margin-bottom:14px}
.vt-hero h1{font-size:clamp(40px,5.4vw,74px);color:#fff}.vt-hero h1 em{color:#ff3b43}
.vt-hero-txt p{font:500 17px/1.6 Figtree,sans-serif;opacity:.85;max-width:470px;margin:20px 0 30px}
.vt-hero-txt .ln{display:flex;gap:14px;flex-wrap:wrap}
.vt-hero-vis{position:relative;height:100%;display:grid;place-items:center}
.vt-hero-vis .disque{position:absolute;width:86%;aspect-ratio:1;border-radius:50%;background:#fff;opacity:.97}
.vt-hero-vis img{position:relative;width:96%;mix-blend-mode:multiply}
.vt-hero-vis .ui{position:absolute;background:#fff;border-radius:14px;box-shadow:0 14px 30px rgba(0,0,0,.25);padding:10px 14px;font:700 13px Figtree,sans-serif;color:var(--nuit);display:flex;align-items:center;gap:10px;z-index:3}
.vt-hero-vis .ui span{color:#f4b400;letter-spacing:1px}.vt-hero-vis .u1{left:4%;top:18%}.vt-hero-vis .u2{right:4%;bottom:16%}
.vt-hero-vis .ui b{display:block}.vt-hero-vis .ui small{display:block;font-weight:600;color:var(--doux);font-size:11.5px}
/* faits */
.vt-faits{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:18px}
.vt-fait{background:#f3eee6;border-radius:22px;padding:30px 24px;text-align:center}
.vt-fait b{display:block;font:700 clamp(40px,4.4vw,60px)/1 Figtree,sans-serif;letter-spacing:-.03em;color:var(--bleu)}
.vt-fait span{display:block;margin-top:10px;font:500 15px/1.45 Figtree,sans-serif;color:var(--doux)}
/* deux colonnes */
.vt-duo{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center}
.vt-duo p{font:500 17px/1.65 Figtree,sans-serif;color:var(--doux);margin-top:22px;max-width:480px}
.vt-carte{position:relative;border-radius:24px;overflow:hidden;aspect-ratio:5/4;display:grid;place-items:center}
.vt-carte.c1{background:linear-gradient(135deg,#ffe9e3,#ffd0c7)}.vt-carte.c2{background:linear-gradient(135deg,#e3ebff,#c9d7ff)}.vt-carte.c3{background:linear-gradient(135deg,#0b2a8a,#0b1a3f)}.vt-carte.c4{background:linear-gradient(135deg,#fff3d6,#ffe2a3)}.vt-carte.c5{background:linear-gradient(135deg,#e6f6ec,#c3ebd1)}.vt-carte.c6{background:linear-gradient(135deg,#f1e6ff,#dccaff)}
.vt-ui{background:#fff;border-radius:16px;box-shadow:0 18px 40px rgba(11,26,63,.18);padding:14px 16px;width:min(78%,360px);font-family:Figtree,sans-serif}
.vt-ui .l{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #f0f1f5}.vt-ui .l:first-child{border-top:0}
.vt-ui .av{width:32px;height:32px;border-radius:10px;background:#f1f3f9;display:grid;place-items:center;font-size:16px;flex:none}
.vt-ui b{font:700 13.5px Figtree,sans-serif;color:var(--nuit)}.vt-ui small{display:block;font:600 11.5px Figtree,sans-serif;color:var(--doux)}
.vt-ui .et{color:#f4b400;font-size:12px;letter-spacing:1px}.vt-ui .tag{margin-left:auto;font:800 10.5px Figtree,sans-serif;background:var(--rouge);color:#fff;border-radius:999px;padding:3px 8px;white-space:nowrap}
.vt-ui .tag.v{background:#2f9e5a}.vt-ui .gris{height:7px;border-radius:4px;background:#eef0f4;margin:5px 0}
.vt-ui.top{position:absolute;left:8%;top:9%;width:auto}
/* liste + visuel */
.vt-tete2{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:end;margin-bottom:46px}
.vt-tete2 p{font:500 16.5px/1.65 Figtree,sans-serif;color:var(--doux)}
.vt-liste{display:grid;gap:0;border-top:1px solid #e9e3d9}
.vt-liste a{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px 4px;border-bottom:1px solid #e9e3d9;text-decoration:none;color:var(--nuit);font:600 17px Figtree,sans-serif;transition:padding .2s,color .2s}
.vt-liste a:hover{padding-left:12px;color:var(--rouge)}.vt-liste a span{font:700 13px Figtree,sans-serif;color:var(--doux);white-space:nowrap}
.vt-liste a i{font-style:normal;width:34px;height:34px;border-radius:10px;border:1px solid #e1dbd0;display:grid;place-items:center;font-size:16px;flex:none}
.vt-liste a .t{flex:1;display:flex;align-items:center;gap:14px}
.vt-grille{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:60px}
.vt-g{text-decoration:none;color:var(--nuit)}.vt-g .vt-carte{aspect-ratio:4/3}
.vt-g h3{font:700 19px Figtree,sans-serif;margin:16px 0 4px}.vt-g p{font:500 14.5px/1.5 Figtree,sans-serif;color:var(--doux)}
/* onglets */
.vt-tabs{display:flex;gap:30px;border-bottom:1px solid #e9e3d9;margin:40px 0 26px}
.vt-tabs button{border:0;background:none;padding:0 0 12px;font:600 22px Figtree,sans-serif;color:#9aa3b5;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}
.vt-tabs button.on{color:var(--nuit);border-color:var(--nuit)}
.vt-pan{display:none;border-radius:26px;background:linear-gradient(135deg,#f3eee6,#fff);padding:46px;grid-template-columns:1fr 1fr;gap:40px;align-items:center}
.vt-pan.on{display:grid}
.vt-pan h3{font:700 clamp(26px,2.8vw,36px)/1.1 Figtree,sans-serif;letter-spacing:-.03em;margin:0 0 14px}
.vt-pan p{font:500 16px/1.6 Figtree,sans-serif;color:var(--doux)}
.vt-pan .vt-carte{aspect-ratio:4/3}
/* réalisations */
.vt-real{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:40px}
.vt-real a{background:#fff;border:1px solid #ece6dc;border-radius:20px;padding:24px;text-decoration:none;color:var(--nuit);transition:transform .2s,box-shadow .2s}
.vt-real a:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(11,26,63,.08)}
.vt-real b{display:block;font:700 20px Figtree,sans-serif}.vt-real span{display:block;margin-top:6px;font:500 14.5px/1.5 Figtree,sans-serif;color:var(--doux)}.vt-real em{display:block;margin-top:14px;font:700 13px Figtree,sans-serif;font-style:normal;color:var(--rouge)}
/* questions */
.vt-faq{max-width:820px;margin:40px auto 0}
.vt-faq details{border-bottom:1px solid #e9e3d9;padding:20px 4px}
.vt-faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:20px;font:600 18px Figtree,sans-serif}
.vt-faq summary::-webkit-details-marker{display:none}.vt-faq summary:after{content:"+";font:400 26px/1 Figtree,sans-serif;color:var(--rouge)}
.vt-faq details[open] summary:after{content:"–"}
.vt-faq p{margin-top:12px;font:500 16px/1.65 Figtree,sans-serif;color:var(--doux)}
/* fin */
.vt-fin{margin:0 16px 16px;border-radius:28px;background:var(--rouge);color:#fff;text-align:center;padding:90px 20px}
.vt-fin h2{color:#fff;font-size:clamp(34px,4.6vw,62px)}.vt-fin p{font:500 18px/1.6 Figtree,sans-serif;opacity:.92;margin:18px auto 30px;max-width:620px}
.vt .rev{opacity:0;transform:translateY(26px);transition:opacity .7s,transform .8s cubic-bezier(.2,1,.3,1)}.vt .rev.vu{opacity:1;transform:none}
@media (max-width:900px){.vt-hero-in{grid-template-columns:1fr;min-height:0}.vt-hero-txt{padding:44px 26px 10px}.vt-hero-vis{padding:10px 0 30px}.vt-faits,.vt-grille,.vt-real{grid-template-columns:1fr}.vt-duo,.vt-tete2,.vt-pan{grid-template-columns:1fr;gap:30px}.vt-pan{padding:26px}.vt-sec{padding:64px 0}.vt-tabs{gap:18px;overflow-x:auto}.vt-tabs button{font-size:18px;white-space:nowrap}}
`;

const ui = {
  google: `<div class="vt-ui"><div class="l"><div class="av">🔎</div><div><b>coiffeur près de moi</b><small>Recherche Google</small></div></div><div class="l"><div class="av">✂️</div><div><b>Votre salon</b><small><span class="et">★★★★★</span> Ouvert · 1,2 km</small></div><span class="tag">N°1</span></div><div class="l"><div class="av" style="opacity:.5">✂️</div><div style="flex:1"><div class="gris" style="width:70%"></div><div class="gris" style="width:45%"></div></div></div></div>`,
  site: `<div class="vt-ui"><div class="l"><div class="av">💻</div><div><b>chez-mario.fr</b><small>Votre site, à vos couleurs</small></div><span class="tag v">En ligne</span></div><div class="l"><div class="av">✉️</div><div><b>Nouveau message</b><small>« Bonjour, vous êtes ouverts samedi ? »</small></div></div></div>`,
  pub: `<div class="vt-ui"><div class="l"><div class="av">📣</div><div><b>Campagne locale</b><small>Autour de chez vous, 15 km</small></div><span class="tag">Active</span></div><div class="l"><div class="av">👥</div><div><b>Nouveaux contacts</b><small>Arrivés cette semaine</small></div></div></div>`,
  jeu: `<div class="vt-ui"><div class="l"><div class="av">🎡</div><div><b>Roue des cadeaux</b><small>Par QR code, en boutique</small></div><span class="tag">Gagné !</span></div><div class="l"><div class="av">⭐</div><div><b>Nouvel avis Google</b><small><span class="et">★★★★★</span> « Super accueil ! »</small></div></div></div>`,
  auto: `<div class="vt-ui"><div class="l"><div class="av">⚙️</div><div><b>Relance envoyée</b><small>Automatiquement, à 18 h</small></div><span class="tag v">Fait</span></div><div class="l"><div class="av">📅</div><div><b>Rappel de rendez-vous</b><small>SMS envoyé la veille</small></div><span class="tag v">Fait</span></div></div>`,
  ia: `<div class="vt-ui"><div class="l"><div class="av">💬</div><div><b>Client</b><small>« Vous livrez le dimanche ? »</small></div></div><div class="l"><div class="av">🧠</div><div><b>Votre assistant</b><small>« Oui, de 11 h à 14 h ! Je vous réserve un créneau ? »</small></div></div></div>`,
};

const METIERS = [
  ["site", "💻", "Sites internet", "Une vitrine soignée qui travaille pour vous jour et nuit.", "c2", ui.site, `dès ${f.prix} €`],
  ["seo", "🔎", "Référencement", "En haut de Google, là où vos clients vous cherchent.", "c1", ui.google, "sur devis"],
  ["pub", "📣", "Publicité", "Des campagnes ciblées autour de chez vous.", "c4", ui.pub, "sur devis"],
  ["jeu", "🎡", "Jeux-concours", "Ils jouent, ils gagnent, ils reviennent et laissent un avis.", "c5", ui.jeu, "sur devis"],
  ["auto", "⚙️", "Automatisation", "Relances, rappels, e-mails : ça tourne tout seul.", "c6", ui.auto, "sur devis"],
  ["ia", "🧠", "Intelligence artificielle", "Un assistant qui répond à vos clients, même le dimanche.", "c3", ui.ia, "sur devis"],
];

export function vitrineCorps() {
  const liste = METIERS.map(([k, ico, nom, , , , px]) => `<a href="/offre/${k}"><span class="t"><i>${ico}</i>${esc(nom)}</span><span>${px} →</span></a>`).join("");
  const grille = METIERS.map(([k, , nom, txt, c, u]) => `<a class="vt-g rev" href="/offre/${k}"><div class="vt-carte ${c}">${u}</div><h3>${esc(nom)}</h3><p>${esc(txt)}</p></a>`).join("");
  const tabs = [
    ["Créer", "Un site qui vous ressemble", "Une page d'accueil à vos couleurs, un formulaire de contact, vos pages à votre charte. Vous modifiez tout vous-même, sans nous appeler.", "c2", ui.site],
    ["Attirer", "Des clients qui vous trouvent", "Google, publicité locale, réseaux sociaux : on vous rend visible auprès des gens qui cherchent exactement ce que vous faites, près de chez vous.", "c1", ui.google],
    ["Fidéliser", "Des clients qui reviennent", "Jeux-concours, e-mails, SMS, relances automatiques : vos clients repensent à vous au bon moment, et reviennent.", "c5", ui.jeu],
  ];
  const faq = [
    ["Combien coûte un site internet ?", `Le site classique est à ${f.prix} €, puis ${f.mois} € par mois. Il comprend une page d'accueil à vos couleurs, un formulaire de contact et deux pages à votre charte. Les options (Google, IA, articles…) sont annoncées avant, sans surprise.`],
    ["Est-ce que je peux modifier mon site moi-même ?", "Oui. Vous avez votre espace : vous changez vos textes et vos photos, et vous ajoutez des pages quand vous voulez."],
    ["Et mon nom de domaine ?", "Il reste à votre nom. Vous ajoutez simplement une ligne dans les réglages de votre domaine, on vous guide pas à pas (ou on le fait avec vous). Vos e-mails ne sont pas touchés."],
    ["J'ai déjà un site, vous pouvez le reprendre ?", "On le refait à neuf sur notre système, en gardant vos textes, vos photos et votre adresse. Vos anciennes pages sont redirigées pour ne pas perdre votre place sur Google."],
    ["Vous faites des vidéos ?", "Non. La vidéo, ça nous gonfle. Et les reportages en hauteur non plus : on a le vertige. Pour tout le reste, on est là."],
  ];
  const real = [["ZeBooster", "Jeux-concours par QR code pour les commerçants.", "https://zebooster.fr/"], ["CONTROLATOR", "Pointage et suivi des équipes par QR code.", "https://controlator.fr/"], ["Yellow Immo", "Site d'un réseau immobilier.", "https://yellowimmo.fr/"], ["Hébergements insolites", "Réservation de gîtes près de Vendôme.", "https://hebergements-insolites-vendome.fr/"], ["Speedy Pizz & Co", "Site et com d'une pizzeria.", "https://www.speedypizz.fr/"], ["Ce site", "Plus de 1 000 pages et un blog qui s'écrit tout seul.", "/blog"]];
  return `<div class="vt" id="vt">
<div class="vt-hero"><div class="vt-hero-in"><div class="vt-hero-txt"><small>Agence de com · 100 % français</small><h1>Vous ne passerez <em>plus inaperçu.</em></h1><p>Site internet, Google, publicité, jeux-concours, automatisation : on s'occupe de votre com, vous vous occupez de vos clients.</p><div class="ln"><a class="vt-bt" href="#offres">Voir nos offres <i>→</i></a><a class="vt-bt r" href="/contact">Parlons-en <i>→</i></a></div></div>
<div class="vt-hero-vis"><div class="disque"></div><img src="${V("site")}" alt="Un boulanger sort de l'écran d'un ordinateur, le pouce levé"><div class="ui u1"><span>★★★★★</span><div><b>Nouvel avis</b><small>« On ne voit que vous ! »</small></div></div><div class="ui u2">✉️<div><b>Nouveau client</b><small>via votre site</small></div></div></div></div></div>
<div class="vt-w"><div class="vt-faits"><div class="vt-fait rev"><b>${f.prix} €</b><span>votre site internet complet, à vos couleurs</span></div><div class="vt-fait rev"><b>${f.mois} €</b><span>par mois : hébergement, sécurité, modifications</span></div><div class="vt-fait rev"><b>1</b><span>seul interlocuteur, une équipe 100 % française</span></div></div></div>
<section class="vt-sec"><div class="vt-w vt-duo"><div class="rev"><h2>Vos clients vous cherchent <em>avant de venir</em></h2><p>Avant de pousser votre porte, ils tapent votre métier sur Google, regardent les avis, ouvrent votre site. Si vous n'y êtes pas, c'est chez le voisin qu'ils vont. On fait en sorte qu'ils tombent sur vous.</p></div><div class="vt-carte c1 rev">${ui.google}</div></div></section>
<section class="vt-sec" id="offres" style="padding-top:20px"><div class="vt-w"><div class="vt-tete2"><h2 class="rev">Tout ce qu'il faut pour <em>faire du bruit</em></h2><p class="rev">Un site, une présence sur Google, des clients qui reviennent : on fabrique tout, simplement, avec des prix annoncés avant. Choisissez ce dont vous avez besoin.</p></div><div class="vt-liste rev">${liste}</div><div class="vt-grille">${grille}</div></div></section>
<section class="vt-sec" style="padding-top:20px"><div class="vt-w"><h2 class="rev">Créer, attirer, <em>fidéliser</em></h2><div class="vt-tabs" role="tablist">${tabs.map((t, k) => `<button type="button" role="tab"${k ? "" : ' class="on"'}>${t[0]}</button>`).join("")}</div>${tabs.map((t, k) => `<div class="vt-pan${k ? "" : " on"}"><div><h3>${esc(t[1])}</h3><p>${esc(t[2])}</p><p style="margin-top:22px"><a class="vt-bt" href="#offres">Voir les offres <i>→</i></a></p></div><div class="vt-carte ${t[3]}">${t[4]}</div></div>`).join("")}</div></section>
<section class="vt-sec" id="realisations" style="padding-top:20px"><div class="vt-w"><h2 class="rev">On se l'applique <em>d'abord à nous-mêmes</em></h2><div class="vt-real">${real.map(([n, d, u]) => `<a class="rev" href="${u}"${u.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}><b>${esc(n)}</b><span>${esc(d)}</span><em>Voir →</em></a>`).join("")}</div></div></section>
<section class="vt-sec" style="padding-top:20px"><div class="vt-w"><h2 class="rev" style="text-align:center">Questions <em>fréquentes</em></h2><div class="vt-faq">${faq.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join("")}</div></div></section>
<div class="vt-fin rev"><h2>Plus de clients. Plus de bruit.<br>Zéro prise de tête.</h2><p>Une équipe française, un seul interlocuteur, le prix annoncé avant.</p><a class="vt-bt" href="/contact">Parlons de votre projet <i>→</i></a></div>
</div><style>${CSS}</style>
<script>(function(){var R=document.getElementById('vt');if(!R)return;
var b=R.querySelectorAll('.vt-tabs button'),p=R.querySelectorAll('.vt-pan');b.forEach(function(x,k){x.onclick=function(){b.forEach(function(y,j){y.classList.toggle('on',j==k)});p.forEach(function(y,j){y.classList.toggle('on',j==k)})}});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vu');io.unobserve(e.target)}})},{threshold:.12});R.querySelectorAll('.rev').forEach(function(e){io.observe(e)})})();</script>`;
}
