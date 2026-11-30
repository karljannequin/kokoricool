import { METIERS } from "./metiers.js";
// Boutique Kokoricool (Karl, 28/11/2026) : des cases blanches, épurées, aérées, un objet en 3D par offre
// (visuels fournis par Karl, rangés dans R2 sous photo/offre-<clé>.png ; une icône s'affiche tant qu'il manque).
// Au survol, l'objet s'anime, le prix apparaît, on ouvre l'offre. Une page par offre, un panier.
// Seuls les prix donnés par Karl sont affichés ; sinon « prix annoncé avant » (jamais de prix inventé).

// à augmenter à chaque nouveau visuel (sinon les navigateurs gardent l'ancienne image en mémoire)
export const VISUELS_V = "3";

export const OFFRES = [
  {
    cle: "site", nom: "Sites internet", titre: "Réalisation de sites internet [qui sortent du cadre] !", voir: ["Voir nos sites", "/#realisations"], points: ["Une page d'accueil à vos couleurs", "Un formulaire de contact", "Vous modifiez tout vous-même"], ico: "💻", slug: "creation-site-internet",
    accroche: "Une vitrine soignée, rapide et parfaite sur téléphone, qui travaille pour vous jour et nuit.",
    formules: [
      { id: "site-classique", nom: "Site classique", prix: 490, mois: 29, resume: ["Une page d'accueil à vos couleurs", "Un formulaire de contact", "Trois pages à votre charte"],
        inclus: ["Une page d'accueil à vos couleurs (logo, textes, photos)", "Trois pages à votre charte (vos services, qui vous êtes…)", "Une page contact : formulaire, téléphone, horaires, plan", "Beau sur téléphone, sécurisé (cadenas https)", "Les bases de Google : titres, descriptions, fiche bien remplie", "Mentions légales et page confidentialité", "Deux allers-retours de corrections avant la mise en ligne", "Votre espace : vous modifiez vos textes et photos, et ajoutez des pages vous-même"],
        abo: ["Engagement 12 mois, puis sans engagement", "Hébergement et nom de domaine branché", "Sécurité, sauvegardes et mises à jour", "Votre espace pour tout modifier, pages illimitées", "Assistance par e-mail, réponse rapide"],
        options: [
          { id: "opt-seo", nom: "Référencement Google", ico: "🔎", desc: "Votre fiche Google créée et optimisée, des pages par ville et par service : on vous trouve près de chez vous.", prix: 0, mois: 99 },
          { id: "opt-articles", nom: "Articles SEO automatisés", ico: "✍️", desc: "Des articles de conseils et d'actu locale publiés tout seuls sur votre site, bons pour Google.", prix: 0, mois: 49 },
          { id: "opt-liens", nom: "Liens croisés", ico: "🔗", desc: "Votre site cité par d'autres sites du réseau Kokoricool : Google vous fait davantage confiance.", prix: 0, mois: 29 },
          { id: "opt-anim", nom: "Animation d'entrée de site", ico: "✨", desc: "Une arrivée animée à votre image, pour marquer les esprits dès la première seconde.", prix: 150, mois: 0 },
        ],
        pas: "Non compris : le nom de domaine (environ 10 € par an, à votre nom), la rédaction de vos textes, les photos professionnelles et le logo (sur devis, prix annoncé avant)." },
      { id: "site-commande", nom: "Site + commande en ligne", prix: 990, mois: 49, resume: ["Tout le site classique", "La commande en ligne", "Votre back-office pour gérer les commandes"],
        inclus: ["Tout ce que comprend le site classique", "Commande en ligne : vos produits, le panier, la commande", "Votre back-office pour suivre et gérer les commandes"],
        abo: ["Engagement 12 mois, puis sans engagement", "Hébergement et nom de domaine branché", "Sécurité, sauvegardes et mises à jour", "Votre espace pour tout modifier, pages illimitées", "Assistance par e-mail, réponse rapide"] },
      { id: "site-mesure", nom: "Site sur mesure", prix: null, mois: null, resume: ["Vous voulez sortir du cadre ?", "Un site 100 % sur mesure", "Prix annoncé avant, sans surprise"], inclus: [], abo: [] },
    ],
    etapes: ["On échange 20 minutes sur votre activité", "On crée votre site, vous validez", "C'est en ligne, et vous gérez tout"],
  },
  { cle: "pub", nom: "Publicité", ico: "📣", slug: "publicite-facebook-google-ads", accroche: "Des pubs ciblées autour de chez vous : des clients, pas juste des clics.", formules: [], etapes: ["On cible vos futurs clients", "On crée et on lance les campagnes", "On suit les résultats et on ajuste"] },
  { cle: "auto", nom: "Automatisation", ico: "⚙️", slug: "marketing-automation", accroche: "Relances, rappels, e-mails : ce qui peut tourner tout seul tourne tout seul.", formules: [], etapes: ["On repère ce qui vous prend du temps", "On installe les automatismes", "Ça tourne, vous gagnez des heures"] },
  { cle: "ia", nom: "Intelligence artificielle", ico: "🧠", slug: "marketing-automation", accroche: "Un assistant qui répond à vos clients et vous fait gagner du temps.", formules: [], etapes: ["On voit où l'IA vous aide vraiment", "On la met en place, à votre façon", "Vous gardez la main sur tout"] },
  { cle: "jeu", nom: "Jeux-concours", ico: "🎡", slug: "marketing-automation", accroche: "Ils jouent, ils gagnent, ils reviennent (et ils laissent un avis).", formules: [], etapes: ["On choisit les lots avec vous", "On installe la roue et le QR code", "Vos clients jouent et reviennent"] },
  { cle: "seo", nom: "Référencement", titre: "Référencement : [en haut de Google], pas en page 12 !", points: ["Des pages par ville et par service", "Votre fiche Google soignée", "Vos avis clients mis en valeur"], ico: "🔎", slug: "referencement-seo", accroche: "Quand vos clients cherchent votre métier près de chez eux, c'est vous qu'ils trouvent.", formules: [], etapes: ["On regarde où vous en êtes", "On optimise vos pages et votre fiche Google", "Vous montez, on vous montre les résultats"] },
];

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const prixMin = (o) => { const l = o.formules.map((f) => f.prix).filter((x) => typeof x === "number" && x > 0); return l.length ? Math.min(...l) : null; };
export const visuel = (o, cls = "") => `<img class="bq-img ${cls}" src="/visuel/photo/offre-${o.cle}.webp?v=${VISUELS_V}" alt="${esc(o.nom)}" loading="lazy" onerror="this.outerHTML='<span class=&quot;bq-ico ${cls}&quot;>${o.ico}</span>'">`;

export const BQ_CSS = `
.bq{padding:80px 20px 70px;background:#fff}
.bq-tete{text-align:center;max-width:820px;margin:0 auto 40px}
.bq-tete .sur{display:inline-block;font:800 13px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d7141a;margin:0 0 10px}
.bq-tete h1,.bq-tete h2{font:900 clamp(30px,4.4vw,54px)/1.05 Figtree,sans-serif;letter-spacing:-.03em;color:#0b1a3f;margin:0}
.bq-tete h1 span,.bq-tete h2 span{color:#d7141a}
.bq-grille{max-width:1100px;margin:0 auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px 24px}
.bq-case{display:block;text-decoration:none;color:#0b1a3f;text-align:center}
.bq-boite{position:relative;aspect-ratio:1;border-radius:26px;background:#fff;border:1px solid #eceef3;box-shadow:0 2px 10px rgba(11,26,63,.04);display:grid;place-items:center;overflow:hidden;transition:box-shadow .3s,transform .3s}
.bq-img{width:92%;height:92%;object-fit:contain;mix-blend-mode:multiply;transition:transform .5s cubic-bezier(.2,1.4,.4,1)}
.bq-ico{font-size:clamp(70px,9vw,120px);line-height:1;transition:transform .5s cubic-bezier(.2,1.4,.4,1);filter:drop-shadow(0 14px 18px rgba(11,26,63,.12))}
.bq-prix{position:absolute;top:16px;left:16px;background:#d7141a;color:#fff;font:900 14px Figtree,sans-serif;padding:7px 13px;border-radius:999px;opacity:0;transform:translateY(-8px);transition:opacity .3s,transform .3s}
.bq-prix.gris{background:#0b1a3f}
.bq-voir{position:absolute;left:50%;bottom:16px;transform:translate(-50%,10px);background:#0b1a3f;color:#fff;font:800 14px Figtree,sans-serif;padding:9px 16px;border-radius:999px;opacity:0;transition:opacity .3s,transform .3s;white-space:nowrap}
.bq-case b{display:block;margin-top:14px;font:800 20px Figtree,sans-serif;letter-spacing:-.01em}
.bq-case:hover .bq-boite,.bq-case:focus-visible .bq-boite{box-shadow:0 18px 40px rgba(11,26,63,.12);transform:translateY(-4px)}
.bq-case:hover .bq-ico{transform:translateY(-10px) rotate(-4deg) scale(1.06)}
.bq-case:hover .bq-prix,.bq-case:hover .bq-voir,.bq-case:focus-visible .bq-prix,.bq-case:focus-visible .bq-voir{opacity:1;transform:none}
.bq-case:hover .bq-voir{transform:translate(-50%,0)}
@media (hover:none){.bq-prix{opacity:1;transform:none}}
.bq-pied{text-align:center;margin-top:40px;font:600 15px Figtree,sans-serif;color:#45506b}
@media (max-width:860px){.bq-grille{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 14px}.bq-case b{font-size:16px}.bq-prix{top:10px;left:10px;font-size:12px;padding:5px 10px}.bq-voir{display:none}}
/* panier flottant */
.bq-panier{position:fixed;right:18px;bottom:18px;z-index:60;display:none;align-items:center;gap:8px;background:#d7141a;color:#fff;text-decoration:none;font:900 15px Figtree,sans-serif;padding:13px 18px;border-radius:999px;box-shadow:0 10px 26px rgba(215,20,26,.35)}
.bq-panier.on{display:flex}.bq-panier em{font-style:normal;background:#fff;color:#d7141a;border-radius:999px;padding:1px 8px}
.bq-panier.bat{animation:bq-bat .5s}@keyframes bq-bat{40%{transform:scale(1.15)}}
/* page offre */
.of{padding:50px 20px 80px;background:#fff}
.of-in{max-width:1100px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:start}
.of-vis{position:sticky;top:90px;aspect-ratio:1;border-radius:30px;border:1px solid #eceef3;display:grid;place-items:center;background:#fff}
.of-vis .bq-img{width:96%;height:96%}.of-vis .bq-ico{font-size:160px;animation:of-flotte 5s ease-in-out infinite}
@keyframes of-flotte{50%{transform:translateY(-12px) rotate(-2deg)}}
.of-fil{font:700 14px Figtree,sans-serif;color:#8a93a8;margin:0 0 14px}.of-fil a{color:#0b2a8a}
.of h1{font:900 clamp(34px,4.6vw,56px)/1.02 Figtree,sans-serif;letter-spacing:-.03em;color:#0b1a3f;margin:0 0 12px}
.of .acc{font:600 19px/1.5 Figtree,sans-serif;color:#45506b;margin:0 0 26px}
.of-form{border:1px solid #eceef3;border-radius:22px;padding:22px;margin-bottom:16px}
.of-form .h{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.of-form .h b{font:900 22px Figtree,sans-serif;color:#0b1a3f}.of-form .h span{font:900 26px Figtree,sans-serif;color:#d7141a;white-space:nowrap}.of-form .h small{font-size:14px;color:#8a93a8;font-weight:700}
.of-mois{margin:4px 0 0;text-align:right;font:800 15px Figtree,sans-serif;color:#0b1a3f}.of-mois strong{color:#d7141a;font-size:18px}.of-opts{display:grid;gap:8px;margin:0 0 16px}.of-opt{display:grid;grid-template-columns:auto auto 1fr auto;gap:10px;align-items:center;border:1px solid #eceef3;border-radius:16px;padding:12px 14px;cursor:pointer;transition:border-color .2s,background .2s}.of-opt:has(input:checked){border-color:#d7141a;background:#fff5f5}.of-opt input{width:20px;height:20px;accent-color:#d7141a}.of-opt .oi{font-size:24px}.of-opt b{display:block;font:800 15px Figtree,sans-serif;color:#0b1a3f}.of-opt small{display:block;font:600 13px/1.35 Figtree,sans-serif;color:#45506b}.of-opt .op{font:800 13px Figtree,sans-serif;color:#d7141a;text-align:right;white-space:nowrap}@media (max-width:520px){.of-opt{grid-template-columns:auto auto 1fr}.of-opt .op{grid-column:3;text-align:left}}
.of-tot{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-top:1px solid #eceef3;padding:16px 0 4px;margin-top:4px;font:800 18px Figtree,sans-serif;color:#0b1a3f}.of-tot>span:last-child{text-align:right}.of-tot .t1{font:900 30px/1 Figtree,sans-serif;color:#0b1a3f}.of-tot small{display:block;font:700 14px Figtree,sans-serif;color:#45506b;margin-top:4px}
.of-act{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin:14px 0 6px}.of-cmd{font-size:17px!important;padding:16px 28px!important;border-radius:12px!important;background:#d7141a}
.of-lien{border:0;background:none;cursor:pointer;font:800 15px Figtree,sans-serif;color:#0b1a3f;text-decoration:underline;text-underline-offset:5px;text-decoration-color:#d7141a;padding:0}
.of-det{margin-top:14px;border-top:1px solid #eceef3;padding-top:12px}.of-det summary{cursor:pointer;font:800 15px Figtree,sans-serif;color:#0b1a3f;list-style-position:outside}
.of-pas{font:600 13px/1.5 Figtree,sans-serif;color:#8a93a8;margin:0 0 16px}.of-abo-t{font:800 14px Figtree,sans-serif;color:#45506b;margin:0 0 4px}
.of-form ul{list-style:none;margin:14px 0 18px;padding:0}.of-form li{padding:5px 0 5px 26px;position:relative;font:600 16px Figtree,sans-serif;color:#16203a}.of-form li:before{content:"✔";position:absolute;left:0;color:#d7141a;font-weight:900}
.of-bt{display:inline-flex;align-items:center;gap:8px;border:0;cursor:pointer;background:#d7141a;color:#fff;font:900 16px Figtree,sans-serif;padding:14px 22px;border-radius:999px;text-decoration:none}
.of-bt.bleu{background:#0b1a3f}.of-bt.ok{background:#2f9e5a}
.of-et{background:#f6f7fa;border-radius:22px;padding:20px 22px;margin-top:22px}
.of-et h2{font:900 18px Figtree,sans-serif;color:#0b1a3f;margin:0 0 10px}
.of-et ol{margin:0;padding-left:20px;font:600 16px/1.7 Figtree,sans-serif;color:#45506b}
.of-autres{max-width:1100px;margin:60px auto 0}.of-autres h2{font:900 24px Figtree,sans-serif;color:#0b1a3f;margin:0 0 18px}
.of-autres .bq-grille{grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}.of-autres .bq-case b{font-size:15px}.of-autres .bq-ico{font-size:56px}
@media (max-width:860px){.of-in{grid-template-columns:1fr;gap:26px}.of-vis{position:relative;top:0;max-width:420px;width:100%;margin:0 auto}.of-autres .bq-grille{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* page panier */
.pn{padding:50px 20px 90px;background:#fff}.pn-in{max-width:720px;margin:0 auto}
.pn h1{font:900 clamp(32px,4.4vw,50px)/1.05 Figtree,sans-serif;color:#0b1a3f;margin:0 0 24px}
.pn-l{display:flex;align-items:center;gap:14px;border:1px solid #eceef3;border-radius:18px;padding:14px 16px;margin-bottom:10px}
.pn-l b{flex:1;font:800 17px Figtree,sans-serif;color:#0b1a3f}.pn-l span{font:900 18px Figtree,sans-serif;color:#d7141a}
.pn-l button{border:0;background:#f1f3f9;color:#45506b;border-radius:999px;width:34px;height:34px;cursor:pointer;font-size:16px}
.pn-tot{display:flex;justify-content:space-between;font:900 24px Figtree,sans-serif;color:#0b1a3f;margin:20px 4px}
.pn-vide{font:600 18px Figtree,sans-serif;color:#45506b}
.pn-note{font:600 14px/1.5 Figtree,sans-serif;color:#8a93a8;margin-top:14px}
`;

export const SCRIPT_PANIER = `<script>(function(){function lire(){try{return JSON.parse(localStorage.getItem('kk_panier')||'[]')}catch(e){return[]}}
function ecrire(p){try{localStorage.setItem('kk_panier',JSON.stringify(p))}catch(e){}maj()}
function maj(){var p=lire(),b=document.querySelector('.bq-panier');if(b){b.classList.toggle('on',p.length>0);b.querySelector('em').textContent=p.length}}
window.kkPanier={lire:lire,ecrire:ecrire,ajouter:function(x){var p=lire();if(!p.some(function(y){return y.id==x.id}))p.push(x);ecrire(p);var b=document.querySelector('.bq-panier');if(b){b.classList.remove('bat');void b.offsetWidth;b.classList.add('bat')}}};
document.querySelectorAll('[data-ajout]').forEach(function(bt){bt.onclick=function(){kkPanier.ajouter(JSON.parse(bt.getAttribute('data-ajout')));bt.classList.add('ok');bt.innerHTML='✔ Ajouté au panier';setTimeout(function(){location.href='/panier'},700)}});
document.querySelectorAll('.of-form[data-base]').forEach(function(F){var B=JSON.parse(F.getAttribute('data-base')),cs=F.querySelectorAll('.of-opt input');
  function choix(){var l=[B];cs.forEach(function(c){if(c.checked)l.push(JSON.parse(c.value))});return l}
  function tot(){var l=choix(),t=0,m=0,sd=0;l.forEach(function(x){t+=x.prix||0;m+=x.mois||0;if(!x.prix&&!x.mois)sd=1});F.querySelector('.t1').textContent=t+' €';var t2=F.querySelector('.t2');if(t2)t2.textContent='puis '+m+' € / mois';F.querySelector('.t3').hidden=!sd;return{l:l,t:t,m:m}}
  cs.forEach(function(c){c.onchange=tot});
  F.querySelector('.of-cmd').onclick=function(){var r=tot(),msg='Ma commande : '+r.l.map(function(x){return x.nom+' ('+(x.prix?x.prix+' €':(x.mois?'':'prix à annoncer'))+(x.mois?' + '+String(x.mois).replace('.',',')+' €/mois':'')+')'}).join(', ')+'. Total : à partir de '+r.t+' €'+(r.m?' puis '+r.m+' €/mois':'')+'.';location.href='/contact?service='+encodeURIComponent(B.service)+'&commande=1&message='+encodeURIComponent(msg)};
  F.querySelector('.of-lien').addEventListener('click',function(){cs.forEach(function(c){if(c.checked)kkPanier.ajouter(JSON.parse(c.value))})},true)});
maj()})();</script>`;

export const PANIER_BT = `<a class="bq-panier" href="/panier">🛒 Mon panier <em>0</em></a>`;

export function boutiqueGrille(liste = OFFRES) {
  return `<div class="bq-grille">${liste.map((o) => {
    const p = prixMin(o);
    return `<a class="bq-case" href="/offre/${o.cle}"><div class="bq-boite">${visuel(o)}<span class="bq-prix${p ? "" : " gris"}">${p ? `dès ${p} €` : "prix annoncé avant"}</span><span class="bq-voir">Voir l'offre →</span></div><b>${esc(o.nom)}</b></a>`;
  }).join("")}</div>`;
}

export function boutiqueCorps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  return `<section class="bq" id="savoir"><div class="bq-tete"><p class="sur">Que savons-nous faire ?</p><${T}>À ce prix-là, <span>on s'est même permis d'arrondir les prix.</span></${T}></div>
${boutiqueGrille()}<p class="bq-pied">Le prix est annoncé avant, jamais de surprise après. Une équipe française, un seul interlocuteur.</p></section>
${PANIER_BT}<style>${BQ_CSS}</style>${SCRIPT_PANIER}`;
}

const OF_CSS = `
.cf{padding:34px 20px 70px;background:#f6f7fa}
.cf-in{max-width:1180px;margin:0 auto}
.cf-fil{font:700 13px Figtree,sans-serif;color:#8a93a8;margin:0 0 10px}.cf-fil a{color:#0b2a8a}
.cf-tete{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:22px}
.cf-tete h1{font:800 clamp(30px,3.4vw,44px)/1.05 Figtree,sans-serif;letter-spacing:-.03em;color:#0b1a3f;margin:0}
.cf-tete p{font:500 16px/1.5 Figtree,sans-serif;color:#5b6478;margin:6px 0 0;max-width:640px}
.cf-g{display:grid;grid-template-columns:1fr 360px;gap:22px;align-items:start}
.cf-b{background:#fff;border:1px solid #eceef3;border-radius:20px;padding:22px 24px;margin-bottom:16px}
.cf-b h2{display:flex;align-items:center;justify-content:space-between;gap:10px;font:800 17px Figtree,sans-serif;color:#0b1a3f;margin:0 0 14px}
.cf-b h2 small{font:700 13px Figtree,sans-serif;color:#8a93a8}
.cf-base{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:-4px 0 14px}.cf-base b{font:800 20px Figtree,sans-serif;color:#0b1a3f}.cf-base span{font:800 15px Figtree,sans-serif;color:#45506b}.cf-base strong{font:900 22px Figtree,sans-serif;color:#0b1a3f}
.cf-incl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px 22px}
.cf-incl li{position:relative;padding-left:26px;font:600 14.5px/1.35 Figtree,sans-serif;color:#16203a}
.cf-incl li:before,.cf-res li:before{content:"";position:absolute;left:0;top:1px;width:17px;height:17px;border-radius:50%;background:#0b1a3f url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='%23fff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/11px no-repeat}
.cf-opts{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.cf-opt{position:relative;display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:start;border:1.5px solid #e4e7ee;border-radius:16px;padding:14px 16px;cursor:pointer;transition:border-color .2s,background .2s,box-shadow .2s;background:#fff}
.cf-opt:hover{border-color:#c3c9d6}
.cf-opt input{position:absolute;opacity:0;pointer-events:none}
.cf-opt .oi{grid-row:span 2;font-size:26px;line-height:1}
.cf-opt b{font:800 15px Figtree,sans-serif;color:#0b1a3f;padding-right:26px}
.cf-opt small{font:500 13px/1.4 Figtree,sans-serif;color:#5b6478}
.cf-opt .op{grid-column:2;font:800 12.5px Figtree,sans-serif;color:#d7141a;margin-top:4px}
.cf-opt:after{content:"";position:absolute;top:14px;right:14px;width:20px;height:20px;border-radius:6px;border:1.5px solid #c3c9d6;background:#fff center/13px no-repeat}
.cf-opt:has(input:checked){border-color:#d7141a;background:#fff7f7;box-shadow:0 6px 16px rgba(215,20,26,.08)}
.cf-opt:has(input:checked):after{background-color:#d7141a;border-color:#d7141a;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='%23fff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
.cf-et{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.cf-et div{display:flex;gap:10px;align-items:flex-start;font:600 14px/1.4 Figtree,sans-serif;color:#45506b}
.cf-et i{font-style:normal;flex:none;width:26px;height:26px;border-radius:50%;background:#f1f3f9;color:#0b1a3f;display:grid;place-items:center;font:800 13px Figtree,sans-serif}
.cf-pas{font:600 12.5px/1.5 Figtree,sans-serif;color:#8a93a8;margin:4px 4px 0}
.cf-res{position:sticky;top:92px;background:#0b1a3f;color:#fff;border-radius:22px;padding:24px;box-shadow:0 20px 44px rgba(11,26,63,.22)}
.cf-res h2{font:800 17px Figtree,sans-serif;margin:0 0 14px;color:#fff}
.cf-lig{display:flex;justify-content:space-between;gap:12px;font:600 14.5px Figtree,sans-serif;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.1)}.cf-lig span:last-child{font-weight:800;white-space:nowrap}
.cf-tot{display:flex;justify-content:space-between;align-items:baseline;margin:16px 0 2px}.cf-tot span{font:800 16px Figtree,sans-serif}.cf-tot b{font:900 36px/1 Figtree,sans-serif;letter-spacing:-.02em}
.cf-mois{text-align:right;font:700 14px Figtree,sans-serif;color:rgba(255,255,255,.75)}.cf-sd{text-align:right;font:600 12.5px Figtree,sans-serif;color:rgba(255,255,255,.6);margin-top:2px}
.cf-cmd{display:block;width:100%;margin:18px 0 10px;border:0;cursor:pointer;background:#d7141a;color:#fff;font:800 17px Figtree,sans-serif;padding:16px;border-radius:12px;transition:background .2s,transform .2s}.cf-cmd:hover{background:#ef2329;transform:translateY(-1px)}
.cf-pan{display:block;width:100%;border:0;background:none;color:#fff;font:700 14px Figtree,sans-serif;text-decoration:underline;text-underline-offset:4px;cursor:pointer;opacity:.85}
.cf-res ul{list-style:none;margin:18px 0 0;padding:16px 0 0;border-top:1px solid rgba(255,255,255,.12);display:grid;gap:8px}
.cf-res li{position:relative;padding-left:26px;font:600 13px/1.4 Figtree,sans-serif;color:rgba(255,255,255,.85)}.cf-res li:before{background-color:#d7141a}
.cf-abo{margin-top:14px;font:600 12.5px/1.5 Figtree,sans-serif;color:rgba(255,255,255,.65)}
.cf-plus{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.cf-plus span{background:#f1f3f9;border-radius:12px;padding:12px 16px;font:800 16px Figtree,sans-serif;color:#0b1a3f}.cf-plus i{font-style:normal;font:900 22px Figtree,sans-serif;color:#d7141a}
.cf-puis{margin:14px 0 0;font:600 14.5px/1.5 Figtree,sans-serif;color:#45506b}.cf-puis strong{color:#0b1a3f}
.cf-det{margin-top:12px}.cf-det summary{cursor:pointer;font:700 13.5px Figtree,sans-serif;color:#0b2a8a}.cf-det .cf-incl{margin-top:12px}
.cf-liste{display:grid}.cf-ligopt{display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:16px;padding:14px 4px;border-top:1px solid #eef0f4;cursor:pointer}.cf-ligopt:first-child{border-top:0}
.cf-ligopt .n{font:700 16px Figtree,sans-serif;color:#0b1a3f}.cf-ligopt .p{font:800 15px Figtree,sans-serif;color:#d7141a;white-space:nowrap}
.cf-ligopt input{width:22px;height:22px;accent-color:#d7141a;cursor:pointer;margin:0}.cf-ligopt:has(input:checked) .n{color:#d7141a}
.cf-barre{display:none}
@media (max-width:900px){.cf-g{grid-template-columns:1fr}.cf-res{position:relative;top:0}.cf-incl,.cf-opts{grid-template-columns:1fr}.cf-plus{flex-direction:column;align-items:stretch}.cf-plus i{text-align:center;line-height:.6}.cf-et{grid-template-columns:1fr}.cf-tete{display:block}
 .cf-barre{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:70;background:#0b1a3f;color:#fff;padding:12px 16px;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 -8px 20px rgba(11,26,63,.2)}
 .cf-barre b{font:900 22px Figtree,sans-serif}.cf-barre small{display:block;font:600 12px Figtree,sans-serif;opacity:.75}.cf-barre button{border:0;background:#d7141a;color:#fff;font:800 16px Figtree,sans-serif;padding:13px 20px;border-radius:12px}
 .cf{padding-bottom:110px}.bq-panier{bottom:84px}}
.ep{background:#fff;padding:46px 20px 90px}
.ep-in{max-width:720px;margin:0 auto}
.ep .sc{font-family:Caveat,cursive;font-weight:700;color:#d7141a;letter-spacing:0}
.ep-fil{font:600 13px Figtree,sans-serif;color:#9aa3b5;margin:0 0 26px}.ep-fil a{color:#9aa3b5}
.ep h1{font:800 clamp(34px,4.4vw,52px)/1.05 Figtree,sans-serif;letter-spacing:-.03em;color:#0b1a3f;margin:0}
.ep h1 .sc{font-size:1.12em;margin-left:4px;white-space:nowrap}
.ep-acc{font:500 17px/1.6 Figtree,sans-serif;color:#5b6478;margin:12px 0 0}
.ep-bloc{margin-top:40px}
.ep-bloc h2{font-size:30px;line-height:1;margin:0 0 14px}
.ep-plus{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px;margin:0;font:700 19px/1.5 Figtree,sans-serif;color:#0b1a3f}
.ep-plus i{font-style:normal;color:#d7141a;font-weight:800}
.ep-puis{margin:12px 0 0;font:500 15px/1.6 Figtree,sans-serif;color:#7a8296}
.ep-opts{display:grid}
.ep-opt{display:flex;align-items:baseline;gap:12px;padding:12px 0;cursor:pointer}
.ep-opt input{flex:none;align-self:center;width:20px;height:20px;margin:0;accent-color:#d7141a;cursor:pointer}
.ep-opt .n{font:600 17px Figtree,sans-serif;color:#0b1a3f;transition:color .2s}
.ep .pt{flex:1;border-bottom:2px dotted #d5d9e2;transform:translateY(-4px);min-width:20px}
.ep-opt .p{font:700 16px Figtree,sans-serif;color:#0b1a3f;white-space:nowrap}
.ep-opt:has(input:checked) .n{color:#d7141a}
.ep-tot{display:flex;align-items:baseline;gap:12px;margin-top:40px;padding-top:24px;border-top:1px solid #eceef3}
.ep-tot [hidden],.ep [hidden]{display:none!important}
.ep-fs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:30px}
.ep-f{position:relative;display:flex;flex-direction:column;gap:6px;border:2px solid #e3e8f3;border-radius:16px;padding:16px 16px 14px;cursor:pointer;transition:border-color .2s,box-shadow .2s}
.ep-f input{position:absolute;opacity:0}
.ep-f .n{font:800 16px Figtree,sans-serif;color:#0b1a3f}.ep-f .p{font:800 20px Figtree,sans-serif;color:#d7141a}.ep-f .p small{font:600 13px Figtree,sans-serif;color:#7a8296}
.ep-f:has(input:checked){border-color:#d7141a;box-shadow:0 8px 22px rgba(215,20,26,.15)}
@media (max-width:640px){.ep-fs{grid-template-columns:1fr}}
.ep-tot .sc{font-size:34px;line-height:1}
.ep-tot .v{text-align:right}.ep-tot b{font:800 38px/1 Figtree,sans-serif;letter-spacing:-.02em;color:#0b1a3f}.ep-tot small{display:block;font:600 14px Figtree,sans-serif;color:#7a8296;margin-top:4px}
.ep-act{display:flex;align-items:center;justify-content:flex-end;gap:18px;flex-wrap:wrap;margin-top:22px}
.ep-cmd{border:0;cursor:pointer;background:#d7141a;color:#fff;font:800 17px Figtree,sans-serif;padding:16px 44px;border-radius:999px;box-shadow:0 10px 24px rgba(215,20,26,.22);transition:transform .2s,box-shadow .2s}.ep-cmd:hover{transform:translateY(-2px);box-shadow:0 14px 28px rgba(215,20,26,.3)}
.ep-pan{border:0;background:none;cursor:pointer;font:600 15px Figtree,sans-serif;color:#7a8296;text-decoration:underline;text-underline-offset:4px;padding:0}
.ep-gar{text-align:right;margin:22px 0 0;font:600 13.5px Figtree,sans-serif;color:#9aa3b5}
.ep-pas{margin:30px 0 0;font:500 12.5px/1.6 Figtree,sans-serif;color:#aab1c0}
@media (max-width:640px){.ep{padding:28px 18px 70px}.ep-plus{font-size:17px}.ep-opt .n{font-size:16px}.ep-act{justify-content:stretch}.ep-cmd{width:100%}.ep-pan{width:100%;text-align:center}.ep-gar{text-align:center}}
`;

export function pageOffre(gabarit, cle, origine) {
  const o = OFFRES.find((x) => x.cle === cle);
  if (!o) return null;
  const f = o.formules[0];
  const etapes = `<div class="cf-b"><h2>Comment ça se passe ?</h2><div class="cf-et">${o.etapes.map((e, k) => `<div><i>${k + 1}</i><span>${esc(e)}</span></div>`).join("")}</div></div>`;
  let corps;
  if (f) {
    const base = { id: f.id, nom: f.nom, prix: f.prix, mois: f.mois || 0, service: o.slug };
    const opts = (f.options || []).map((x) => `<label class="ep-opt"><input type="checkbox" value='${esc(JSON.stringify({ id: x.id, nom: x.nom, prix: x.prix, mois: x.mois || 0, service: o.slug, option: 1 }))}'><span class="n">${esc(x.nom)}</span><span class="pt"></span><span class="p">${x.prix ? x.prix + " €" : x.mois ? x.mois + " €/mois" : "sur devis"}</span></label>`).join("");
    corps = `<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&display=swap" rel="stylesheet"><section class="ep" data-base='${esc(JSON.stringify(base))}' data-fs='${esc(JSON.stringify(o.formules.map((g) => ({ id: g.id, nom: g.nom, prix: g.prix || 0, mois: g.mois || 0, service: o.slug }))))}'><div class="ep-in">
<p class="ep-fil"><a href="/">Accueil</a> › <a href="/#savoir">Nos offres</a> › ${esc(o.nom)}</p>
<h1>Votre site internet <span class="sc">simplement.</span></h1>
<p class="ep-acc">${esc(o.accroche)}</p>
${o.formules.length > 1 ? `<div class="ep-fs">${o.formules.map((g, k) => `<label class="ep-f"><input type="radio" name="ep-f" value="${k}"${k ? "" : " checked"}><span class="n">${esc(g.nom)}</span><span class="p">${g.prix ? g.prix + " €" + (g.mois ? ` <small>+ ${g.mois} €/mois</small>` : "") : "sur devis"}</span></label>`).join("")}</div>` : ""}
${o.formules.map((g, k) => `<div class="ep-bloc ep-fb"${k ? " hidden" : ""} data-k="${k}"><h2 class="sc">${g.prix ? `La formule à ${g.prix} € comprend :` : "Hors cadre, sur mesure :"}</h2>
<p class="ep-plus">${(g.resume || g.inclus.slice(0, 3)).map((x) => `<span>${esc(x)}</span>`).join('<i>+</i>')}</p>
${g.mois ? `<p class="ep-puis">puis ${g.mois} € / mois : ${(g.abo || []).map((x) => esc(x).toLowerCase()).join(", ")}.</p>` : ""}</div>`).join("")}
${opts ? `<div class="ep-bloc ep-ob"><h2 class="sc">Les options</h2><div class="ep-opts">${opts}</div></div>` : ""}
<div class="ep-tot"><span class="sc">Total</span><span class="pt"></span><span class="v"><b class="t1">${f.prix} €</b>${f.mois ? `<small class="t2">puis ${f.mois} € / mois</small>` : ""}<small class="t3" hidden>+ options sur devis</small></span></div>
<div class="ep-act"><button type="button" class="ep-cmd">Commander</button><button type="button" class="ep-pan">ou ajouter au panier</button></div>
<p class="ep-gar">Prix annoncé avant, sans surprise · Une équipe française · Un seul interlocuteur</p>
${f.pas ? `<p class="ep-pas">${esc(f.pas)}</p>` : ""}</div></section>
${PANIER_BT}<style>${BQ_CSS}${OF_CSS}</style>${SCRIPT_PANIER}
<script>(function(){var G=document.querySelector('.ep');if(!G)return;var B=JSON.parse(G.getAttribute('data-base')),FS=JSON.parse(G.getAttribute('data-fs')||'[]'),cs=G.querySelectorAll('.ep-opt input');
G.querySelectorAll('.ep-f input').forEach(function(r){r.onchange=function(){var k=+r.value;B=FS[k];G.querySelectorAll('.ep-fb').forEach(function(b){b.hidden=+b.dataset.k!==k});var ob=G.querySelector('.ep-ob');if(ob)ob.hidden=!B.prix;maj()}});
function choix(){var l=[B];cs.forEach(function(c){if(c.checked)l.push(JSON.parse(c.value))});return l}
function choix2(){return B.prix?choix():[B]}
function maj(){var l=choix2(),t=0,m=0,sd=0;l.forEach(function(x){t+=x.prix||0;m+=x.mois||0;if(!x.prix&&!x.mois)sd=1});G.querySelector('.t1').textContent=B.prix?t+' €':'Sur devis';var t2=G.querySelector('.t2');if(t2){t2.hidden=!B.prix;t2.textContent='puis '+m+' € / mois'};G.querySelector('.t3').hidden=!sd||!B.prix;return{l:l,t:t,m:m}}
function commander(){var r=maj(),msg='Ma commande : '+r.l.map(function(x){return x.nom+' ('+(x.prix?x.prix+' €':(x.mois?'':'prix à annoncer'))+(x.mois?' + '+String(x.mois).replace('.',',')+' €/mois':'')+')'}).join(', ')+'. Total : à partir de '+r.t+' €'+(r.m?' puis '+r.m+' €/mois':'')+'.';location.href='/contact?service='+encodeURIComponent(B.service)+'&commande=1&message='+encodeURIComponent(msg)}
cs.forEach(function(c){c.onchange=maj});G.querySelector('.ep-cmd').onclick=commander;
G.querySelector('.ep-pan').onclick=function(){choix2().forEach(function(x){kkPanier.ajouter(x)});location.href='/panier'};maj()})();</script>`;
  } else {
    corps = `<section class="cf"><div class="cf-in"><p class="cf-fil"><a href="/">Accueil</a> › <a href="/#savoir">Nos offres</a> › ${esc(o.nom)}</p>
<div class="cf-tete"><div><h1>${esc(o.nom)}</h1><p>${esc(o.accroche)}</p></div></div>
<div class="cf-g"><div>${etapes}</div><aside class="cf-res"><h2>Votre prix</h2><p style="font:600 15px/1.5 Figtree,sans-serif;color:rgba(255,255,255,.85);margin:0">Une proposition claire, adaptée à votre activité. Le prix est annoncé avant, sans surprise.</p><a class="cf-cmd" style="text-align:center;text-decoration:none" href="/contact?service=${o.slug}">Demander mon prix</a><ul><li>Réponse rapide</li><li>Une équipe française, un seul interlocuteur</li></ul></aside></div></div></section>${PANIER_BT}<style>${BQ_CSS}${OF_CSS}</style>${SCRIPT_PANIER}`;
  }
  return gabarit({ titre: `${o.nom} · Kokoricool`, description: o.accroche, chemin: "/offre/" + o.cle, corps, origine });
}

// Page « Commander en ligne » (Karl, 29/11/2026 : « quand on arrive sur Commander en ligne, la liste de ce que le client peut acheter, famille par famille »)
const FAM_PANIER = [["Création web", "🖥️"], ["Visibilité", "🔎"], ["Publicité", "📣"], ["Marketing", "✉️"], ["Fidélisation", "🎁"], ["Atypique", "🎯"]];
export function pagePanier(gabarit, origine) {
  const IMG = (k) => (k === "seo" || k === "pub") ? `met-${k}2` : k === "site" ? "met-site-k" : k === "pack" ? "met-vip" : `met-${k}`;
  const site = OFFRES.find((o) => o.cle === "site");
  const lignes = (f) => METIERS.filter((m) => m.f === f).flatMap((m) => m.k === "site"
    ? site.formules.map((g) => ({ k: "site", t: g.nom, c: (g.resume || []).join(" + "), prix: g.prix ? `${g.prix} € HT + ${g.mois} €/mois` : "sur devis", art: { id: g.id, nom: g.nom, prix: g.prix || 0, mois: g.mois || 0, service: "creation-site-internet" } }))
    : (["seo", "articles"].includes(m.k) ? [] : [m]));
  const opts = (site.formules[0].options || []).map((x) => ({ id: x.id, nom: x.nom, prix: x.prix || 0, mois: x.mois || 0, service: "creation-site-internet", option: 1 }));
  const optLib = (o) => o.prix ? o.prix + " € HT" : o.mois ? String(o.mois).replace(".", ",") + " € HT / mois" : "sur devis";
  const carte = (m) => `<div class="cm-l"><img src="/visuel/photo/${IMG(m.k)}.webp?v=1" alt="" loading="lazy"><div class="cm-t"><b>${esc(m.t)}</b><small>${esc(m.c || "")}</small></div><span class="cm-p">${esc(m.prix)}</span><button type="button" class="cm-add" data-art='${esc(JSON.stringify(m.art))}'>Ajouter</button></div>${m.opts ? `<div class="cm-o"><span class="cm-o-t">En plus :</span>${m.opts.map((o) => `<div class="cm-ol"><span>+ ${esc(o.nom)}</span><em>${esc(optLib(o))}</em><button type="button" class="cm-add cm-add-o" data-art='${esc(JSON.stringify(o))}'>Ajouter</button></div>`).join("")}</div>` : ""}${m.k === "site" && m.art.prix ? `<div class="cm-o"><span class="cm-o-t">Options pour ce site :</span>${opts.map((o) => `<div class="cm-ol"><span>+ ${esc(o.nom)}</span><em>${esc(optLib(o))}</em><button type="button" class="cm-add cm-add-o" data-art='${esc(JSON.stringify(o))}'>Ajouter</button></div>`).join("")}</div>` : ""}`;
  const corps = `<section class="cm"><div class="cm-in"><div class="cm-cat"><h1>Commander en ligne</h1><p class="cm-s">Choisissez ce qui vous fait envie, on s'occupe du reste. Prix annoncés avant, sans surprise.</p>
${FAM_PANIER.map(([f, i]) => { const l = lignes(f); return l.length ? `<div class="cm-f"><h2>${i} ${esc(f === "Atypique" ? "Communication atypique" : f)}</h2>${l.map(carte).join("")}</div>` : ""; }).join("")}</div>
<aside class="cm-pan"><h2>🛒 Mon panier</h2><div id="pn"></div></aside></div></section>${PANIER_BT}<style>${BQ_CSS}
.cm{background:#f6f7fb;padding:34px 0 80px;font-family:Figtree,system-ui,sans-serif;color:#0b1a3f}
.cm-in{max-width:1200px;margin:0 auto;padding:0 18px;display:grid;grid-template-columns:1.6fr 1fr;gap:26px;align-items:start}
.cm h1{margin:0;font:italic 900 clamp(28px,3.2vw,42px)/1 Figtree,sans-serif}.cm-s{margin:8px 0 18px;font:500 16px Figtree,sans-serif;color:#5b6478}
.cm-f{background:#fff;border-radius:20px;box-shadow:0 8px 24px rgba(11,26,63,.06);padding:16px 18px;margin-bottom:16px}
.cm-f h2{margin:0 0 8px;font:900 19px Figtree,sans-serif}
.cm-l{display:grid;grid-template-columns:64px 1fr auto auto;gap:14px;align-items:center;padding:10px 0;border-top:1px solid #eef1f6}.cm-f h2+.cm-l{border-top:0}
.cm-l img{width:64px;height:44px;object-fit:cover;border-radius:10px}
.cm-t b{display:block;font:800 16px Figtree,sans-serif}.cm-t small{display:block;font:500 13.5px Figtree,sans-serif;color:#5b6478;margin-top:2px}
.cm-p{font:800 14px Figtree,sans-serif;color:#0b2a8a;white-space:nowrap}
.cm-add{border:2px solid #e8141c;background:#fff;color:#e8141c;font:800 14px Figtree,sans-serif;padding:8px 14px;border-radius:999px;cursor:pointer;white-space:nowrap}.cm-add:hover{background:#e8141c;color:#fff}.cm-add.ok{background:#1a8a4a;border-color:#1a8a4a;color:#fff}
.cm-o{margin:-2px 0 8px 78px;padding:8px 12px;background:#f6f7fb;border-radius:14px}.cm-o-t{display:block;font:800 12.5px Figtree,sans-serif;color:#5b6478;margin-bottom:4px}
.cm-ol{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center;padding:5px 0;font:700 14px Figtree,sans-serif}.cm-ol em{font-style:normal;font:800 13px Figtree,sans-serif;color:#0b2a8a;white-space:nowrap}.cm-add-o{padding:5px 11px;font-size:12.5px}
@media (max-width:900px){.cm-o{margin-left:0}}
.cm-pan{position:sticky;top:104px;background:#fff;border-radius:20px;box-shadow:0 12px 32px rgba(11,26,63,.1);padding:20px}
.cm-pan h2{margin:0 0 10px;font:900 20px Figtree,sans-serif}
.cm-pan .pn-vide{font:600 15px Figtree,sans-serif;color:#7a8296;margin:0}
.bq-panier{display:none!important}
@media (max-width:900px){.cm-in{grid-template-columns:1fr}.cm-pan{position:static;order:-1}.cm-l{grid-template-columns:52px 1fr auto;gap:10px}.cm-l img{width:52px;height:38px}.cm-p{grid-column:2;grid-row:2;font-size:13px}.cm-add{grid-column:3;grid-row:1/3}}
</style>${SCRIPT_PANIER}
<script>(function(){var Z=document.getElementById('pn');function rendu(){var p=kkPanier.lire();document.querySelectorAll('.cm-add').forEach(function(b){var x=JSON.parse(b.getAttribute('data-art'));var on=p.some(function(y){return y.id==x.id});b.classList.toggle('ok',on);b.textContent=on?'✓ Ajouté':'Ajouter'});
if(!p.length){Z.innerHTML='<p class="pn-vide">Votre panier est vide pour l’instant : cliquez sur « Ajouter » à côté de ce qui vous intéresse.</p>';return}
var t=0,mo=0,sd=0,h='';p.forEach(function(x,k){t+=x.prix||0;mo+=x.mois||0;if(!x.prix&&!x.mois)sd=1;h+='<div class="pn-l"><b></b><span>'+(x.prix?x.prix+' €':(x.mois?'':'<small style="color:#45506b">sur devis</small>'))+(x.mois?' <small style="color:#45506b">+ '+String(x.mois).replace('.',',')+' €/mois</small>':'')+'</span><button type="button" data-k="'+k+'" aria-label="Retirer">✕</button></div>'});
h+='<div class="pn-tot"><span>Total</span><span>'+t+' €'+(mo?' <small style="display:block;text-align:right;font-size:15px">puis '+String(Math.round(mo*100)/100).replace('.',',')+' € / mois</small>':'')+(sd?' <small style="display:block;text-align:right;font-size:13px;color:#45506b">+ lignes sur devis</small>':'')+'</span></div><a class="of-bt" id="pn-go" href="#">✔ Valider ma commande</a><p class="pn-note">Le paiement en ligne arrive très bientôt. En attendant, validez : Karl vous rappelle pour finaliser.</p>';
Z.innerHTML=h;Z.querySelectorAll('.pn-l b').forEach(function(b,k){b.textContent=p[k].nom});
Z.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var q=kkPanier.lire();q.splice(+b.dataset.k,1);kkPanier.ecrire(q);rendu()}});
var msg='Ma commande : '+p.map(function(x){return x.nom+' ('+(x.prix?x.prix+' €':(x.mois?'':'sur devis'))+(x.mois?' + '+String(x.mois).replace('.',',')+' €/mois':'')+')'}).join(', ')+'. Total : '+t+' €'+(mo?' puis '+String(Math.round(mo*100)/100).replace('.',',')+' €/mois':'')+'.';
document.getElementById('pn-go').href='/contact?message='+encodeURIComponent(msg)}
document.querySelectorAll('.cm-add').forEach(function(b){b.onclick=function(){var x=JSON.parse(b.getAttribute('data-art'));var p=kkPanier.lire(),k=p.findIndex(function(y){return y.id==x.id});if(k>-1)p.splice(k,1);else p.push(x);kkPanier.ecrire(p);rendu()}});
rendu()})();</script>`;
  return gabarit({ titre: "Commander en ligne · Kokoricool", description: "Commandez en ligne votre site, votre référencement, vos campagnes : prix annoncés avant, sans surprise.", chemin: "/panier", corps, origine }).replace("<head>", '<head><meta name="robots" content="noindex">');
}

// Essai « Commander en ligne » nouvelle génération (Karl, 30/11/2026 : « ça ne fait pas rêver, il faut que ça fasse site à la pointe de la technologie »)
export function pagePanier2(gabarit, origine) {
  const IMG = (k) => (k === "seo" || k === "pub") ? `met-${k}2` : k === "site" ? "met-site-k" : k === "pack" ? "met-vip" : `met-${k}`;
  const site = OFFRES.find((o) => o.cle === "site");
  const opts = (site.formules[0].options || []).map((x) => ({ id: x.id, nom: x.nom, desc: x.desc, prix: x.prix || 0, mois: x.mois || 0, service: "creation-site-internet", option: 1 }));
  const nf = (n) => n % 1 ? n.toFixed(2).replace(".", ",") : String(n);
  const lib = (p, m) => p && m ? `${p} €<small> + ${nf(m)} €/mois</small>` : p ? `${p} €<small> HT</small>` : m ? `${nf(m)} €<small>/mois</small>` : `<span class="nx-dv">Sur devis</span>`;
  const art = (a) => esc(JSON.stringify(a));
  const formules = site.formules.map((g, k) => ({ g, a: { id: g.id, nom: g.nom, prix: g.prix || 0, mois: g.mois || 0, service: "creation-site-internet" }, top: k === 0 }));
  const autres = METIERS.filter((m) => m.k !== "site" && !["seo", "articles"].includes(m.k));
  const FAMI = { Visibilité: "🔎 Visibilité", Fidélisation: "🎁 Fidélisation", Atypique: "🎯 Atypique" };
  const corps = `<section class="nx"><div class="nx-glow"></div><div class="nx-in">
<header class="nx-tete"><span class="nx-tag">● Commande en ligne · prix annoncés avant</span><h1>Composez votre com'<br><em>à la carte.</em></h1>
<ol class="nx-et"><li class="on"><b>1</b>Choisissez</li><li><b>2</b>Ajustez</li><li><b>3</b>Validez</li></ol></header>
<div class="nx-g"><div class="nx-cat">
<h2 class="nx-h">🖥️ Votre site internet</h2>
<div class="nx-sites">${formules.map(({ g, a, top }) => `<article class="nx-site${top ? " top" : ""}">${top ? `<span class="nx-badge">⭐ Le plus choisi</span>` : ""}<img src="/visuel/photo/met-site-k.webp?v=1" alt="" loading="lazy"><h3>${esc(g.nom)}</h3><div class="nx-px">${lib(g.prix, g.mois)}</div><ul>${(g.resume || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul><button type="button" class="nx-add" data-art='${art(a)}'><span>Choisir</span></button></article>`).join("")}</div>
<div class="nx-opts"><h3>✨ Boostez votre site <small>(options)</small></h3>${opts.map((o) => `<label class="nx-opt"><input type="checkbox" data-art='${art(o)}'><span class="nx-sw"></span><span class="nx-ot"><b>${esc(o.nom)}</b><small>${esc(o.desc || "")}</small></span><span class="nx-op">${lib(o.prix, o.mois)}</span></label>`).join("")}</div>
${Object.entries(FAMI).map(([f, t]) => { const l = autres.filter((m) => m.f === f); return l.length ? `<h2 class="nx-h">${t}</h2><div class="nx-cards">${l.map((m) => `<article class="nx-card"><div class="nx-ci"><img src="/visuel/photo/${IMG(m.k)}.webp?v=1" alt="" loading="lazy"></div><div class="nx-cb"><h3>${esc(m.t)}</h3><p>${esc(m.c || "")}</p><div class="nx-cf"><span class="nx-px s">${lib(m.art.prix, m.art.mois)}</span><button type="button" class="nx-add" data-art='${art(m.art)}'><span>Ajouter</span></button></div>${(m.opts || []).map((o) => `<label class="nx-opt mini"><input type="checkbox" data-art='${art(o)}'><span class="nx-sw"></span><span class="nx-ot"><b>+ ${esc(o.nom)}</b></span><span class="nx-op">${lib(o.prix, o.mois)}</span></label>`).join("")}</div></article>`).join("")}</div>` : ""; }).join("")}
</div>
<aside class="nx-pan" id="nx-pan"><div class="nx-ph"><h2>Votre commande</h2><span class="nx-nb" id="nx-nb">0</span></div><div id="nx-l" class="nx-l"></div>
<div class="nx-tot"><div><span>À la commande</span><b id="nx-t1">0 €</b></div><div><span>Puis chaque mois</span><b id="nx-t2">0 €</b></div><p id="nx-dv" hidden>+ lignes sur devis</p></div>
<a class="nx-go" id="nx-go" href="/contact">Valider ma commande →</a><p class="nx-ga">🔒 Sans engagement caché · 🇫🇷 Équipe française · ⚡ Réponse rapide</p></aside></div></div>
<div class="nx-bar" id="nx-bar"><span><b id="nx-bt">0 €</b> <small id="nx-bm"></small></span><a href="#nx-pan">Voir ma commande (<i id="nx-bn">0</i>)</a></div></section>
<style>
header.top{position:sticky}
.nx{position:relative;overflow:hidden;background:#070d1f;color:#fff;font-family:Figtree,system-ui,sans-serif;padding:40px 0 110px;min-height:100vh}
.nx-glow{position:absolute;inset:-20% -10% auto;height:900px;background:radial-gradient(600px 400px at 15% 10%,rgba(45,91,255,.35),transparent 70%),radial-gradient(500px 380px at 85% 0%,rgba(232,20,28,.28),transparent 70%),radial-gradient(700px 500px at 60% 60%,rgba(11,42,138,.35),transparent 70%);pointer-events:none;animation:nx-gl 14s ease-in-out infinite alternate}
@keyframes nx-gl{to{transform:translate(-3%,4%) scale(1.06)}}
.nx:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:44px 44px;mask:linear-gradient(#000,transparent 70%);pointer-events:none}
.nx-in{position:relative;max-width:1260px;margin:0 auto;padding:0 18px}
.nx-tag{display:inline-block;font:700 13px Figtree,sans-serif;color:#9fb4ff;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);padding:7px 14px;border-radius:999px;backdrop-filter:blur(6px)}
.nx h1,.nx h2,.nx h3{color:#fff}.nx h1{margin:16px 0 0;font:900 clamp(38px,5vw,68px)/1 Figtree,sans-serif;letter-spacing:-.035em}
.nx h1 em{font-style:normal;background:linear-gradient(90deg,#ff3b43,#ff8a5c);-webkit-background-clip:text;background-clip:text;color:transparent}
.nx-et{display:flex;gap:10px;list-style:none;padding:0;margin:22px 0 30px;flex-wrap:wrap}
.nx-et li{display:flex;align-items:center;gap:8px;font:700 14px Figtree,sans-serif;color:#8d98b8;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);padding:8px 14px 8px 8px;border-radius:999px}
.nx-et b{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.1);font-size:12px}
.nx-et li.on{color:#fff;border-color:rgba(255,59,67,.6)}.nx-et li.on b{background:#e8141c}
.nx-g{display:grid;grid-template-columns:1fr 360px;gap:26px;align-items:start}
.nx-h{margin:30px 0 14px;font:900 22px Figtree,sans-serif}.nx-h:first-child{margin-top:0}
.nx-sites{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.nx-site,.nx-card,.nx-opts,.nx-pan{background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);border-radius:22px;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.nx-site{position:relative;padding:14px;display:flex;flex-direction:column;transition:transform .35s cubic-bezier(.2,1.2,.4,1),border-color .3s,box-shadow .3s}
.nx-site:hover,.nx-card:hover{transform:translateY(-6px);border-color:rgba(159,180,255,.45);box-shadow:0 24px 50px rgba(0,0,0,.45),0 0 0 1px rgba(159,180,255,.2)}
.nx-site.top{border-color:rgba(255,59,67,.6);box-shadow:0 0 40px rgba(232,20,28,.25)}
.nx-badge{position:absolute;top:-11px;left:50%;transform:translateX(-50%);background:linear-gradient(90deg,#e8141c,#ff6a3d);font:800 12px Figtree,sans-serif;padding:5px 12px;border-radius:999px;white-space:nowrap;box-shadow:0 6px 16px rgba(232,20,28,.4)}
.nx-site img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px}
.nx-site h3{margin:12px 0 4px;font:800 18px Figtree,sans-serif}
.nx-px{font:900 26px Figtree,sans-serif;letter-spacing:-.02em}.nx-px small{font:700 13px Figtree,sans-serif;color:#9fb4ff}.nx-px.s{font-size:19px}.nx-dv{font:800 18px Figtree,sans-serif;color:#ffb3b6}
.nx-site ul{list-style:none;padding:0;margin:10px 0 14px;display:grid;gap:5px;flex:1}.nx-site li{position:relative;padding-left:20px;font:600 13.5px/1.35 Figtree,sans-serif;color:#c9d2ec}.nx-site li:before{content:"✓";position:absolute;left:0;color:#3ad16f;font-weight:900}
.nx-add{position:relative;overflow:hidden;border:0;cursor:pointer;font:800 15px Figtree,sans-serif;color:#fff;background:linear-gradient(90deg,#e8141c,#ff5a3c);padding:12px 18px;border-radius:14px;box-shadow:0 10px 24px rgba(232,20,28,.35);transition:transform .2s,background .3s}
.nx-add:hover{transform:translateY(-2px)}.nx-add.ok{background:linear-gradient(90deg,#18a957,#3ad16f);box-shadow:0 10px 24px rgba(58,209,111,.3)}
.nx-add:after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35),transparent 70%);transform:translateX(-100%)}.nx-add:hover:after{transform:translateX(100%);transition:transform .6s}
.nx-opts{margin-top:14px;padding:16px 18px}.nx-opts h3{margin:0 0 6px;font:800 17px Figtree,sans-serif}.nx-opts h3 small{font-weight:600;color:#8d98b8}
.nx-opt{display:grid;grid-template-columns:46px 1fr auto;gap:12px;align-items:center;padding:10px 0;border-top:1px solid rgba(255,255,255,.08);cursor:pointer}.nx-opts h3+.nx-opt{border-top:0}
.nx-opt input{position:absolute;opacity:0}
.nx-sw{position:relative;width:44px;height:26px;border-radius:999px;background:rgba(255,255,255,.15);transition:background .25s}.nx-sw:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .3s cubic-bezier(.2,1.6,.4,1)}
.nx-opt input:checked+.nx-sw{background:#3ad16f}.nx-opt input:checked+.nx-sw:after{transform:translateX(18px)}
.nx-ot b{display:block;font:800 15px Figtree,sans-serif}.nx-ot small{display:block;font:500 12.5px/1.35 Figtree,sans-serif;color:#8d98b8;margin-top:2px}
.nx-op{font:800 14px Figtree,sans-serif;white-space:nowrap}.nx-op small{color:#9fb4ff}
.nx-opt.mini{grid-template-columns:46px 1fr auto;padding:8px 0 0;margin-top:10px}
.nx-cards{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
.nx-card{overflow:hidden;display:flex;flex-direction:column;transition:transform .35s cubic-bezier(.2,1.2,.4,1),border-color .3s,box-shadow .3s}
.nx-ci{aspect-ratio:16/7;overflow:hidden}.nx-ci img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.nx-card:hover .nx-ci img{transform:scale(1.07)}
.nx-cb{padding:14px 16px 16px;display:flex;flex-direction:column;flex:1}.nx-cb h3{margin:0;font:800 17px Figtree,sans-serif}.nx-cb p{margin:4px 0 12px;font:500 13.5px Figtree,sans-serif;color:#aab4d4;flex:1}
.nx-cf{display:flex;align-items:center;justify-content:space-between;gap:10px}
.nx-pan{position:sticky;top:104px;padding:18px;box-shadow:0 30px 60px rgba(0,0,0,.4)}
.nx-ph{display:flex;align-items:center;justify-content:space-between}.nx-ph h2{margin:0;font:900 20px Figtree,sans-serif}
.nx-nb{min-width:30px;height:30px;border-radius:15px;background:#e8141c;display:grid;place-items:center;font:900 14px Figtree,sans-serif;transition:transform .3s}.nx-nb.pop{animation:nx-pop .45s}
@keyframes nx-pop{40%{transform:scale(1.4)}}
.nx-l{margin:14px 0;display:grid;gap:8px;max-height:46vh;overflow:auto}
.nx-li{display:grid;grid-template-columns:1fr auto 26px;gap:8px;align-items:center;background:rgba(255,255,255,.06);border-radius:12px;padding:9px 10px;font:700 13.5px Figtree,sans-serif;animation:nx-in .35s cubic-bezier(.2,1.4,.4,1)}
@keyframes nx-in{from{opacity:0;transform:translateX(20px)}}
.nx-li em{font-style:normal;color:#9fb4ff;white-space:nowrap;font-size:12.5px}.nx-li button{border:0;background:rgba(255,255,255,.1);color:#fff;border-radius:50%;width:26px;height:26px;cursor:pointer}
.nx-vide{font:600 14px/1.5 Figtree,sans-serif;color:#8d98b8;margin:0}
.nx-tot{border-top:1px solid rgba(255,255,255,.12);padding-top:12px;display:grid;gap:6px}.nx-tot div{display:flex;justify-content:space-between;align-items:baseline;font:600 14px Figtree,sans-serif;color:#aab4d4}
.nx-tot b{font:900 26px Figtree,sans-serif;color:#fff}.nx-tot div+div b{font-size:20px;color:#9fb4ff}.nx-tot p{margin:0;font:600 12.5px Figtree,sans-serif;color:#ffb3b6;text-align:right}
.nx-go{display:block;text-align:center;margin-top:14px;text-decoration:none;font:800 17px Figtree,sans-serif;color:#fff;background:linear-gradient(90deg,#e8141c,#ff5a3c);padding:15px;border-radius:16px;box-shadow:0 14px 30px rgba(232,20,28,.4)}
.nx-go.off{opacity:.35;pointer-events:none}
.nx-ga{margin:12px 0 0;font:600 12px/1.6 Figtree,sans-serif;color:#8d98b8;text-align:center}
.nx-bar{display:none}
@media (max-width:980px){.nx-g{grid-template-columns:1fr}.nx-pan{position:static}.nx-sites{grid-template-columns:1fr}.nx-cards{grid-template-columns:1fr}
.nx-bar{display:flex;position:fixed;left:10px;right:10px;bottom:10px;z-index:70;align-items:center;justify-content:space-between;gap:10px;background:rgba(7,13,31,.92);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.15);border-radius:18px;padding:10px 12px 10px 16px;box-shadow:0 14px 40px rgba(0,0,0,.5)}
.nx-bar b{font:900 20px Figtree,sans-serif}.nx-bar small{font:700 12px Figtree,sans-serif;color:#9fb4ff}.nx-bar a{text-decoration:none;color:#fff;font:800 14px Figtree,sans-serif;background:#e8141c;padding:11px 14px;border-radius:12px}.nx-bar i{font-style:normal}}
@media (prefers-reduced-motion:reduce){.nx-glow{animation:none}}
</style>${SCRIPT_PANIER}
<script>(function(){var L=document.getElementById('nx-l');
function f(n){n=Math.round(n*100)/100;return n%1?n.toFixed(2).replace('.',','):String(n)}
function anim(el,to,suf){var from=parseFloat((el.dataset.v||'0'));el.dataset.v=to;var t0=performance.now();(function s(t){var k=Math.min(1,(t-t0)/450);el.textContent=f(from+(to-from)*(1-Math.pow(1-k,3)))+suf;if(k<1)requestAnimationFrame(s)})(t0)}
function rendu(){var p=kkPanier.lire(),t=0,m=0,d=0;
document.querySelectorAll('[data-art]').forEach(function(b){var x=JSON.parse(b.getAttribute('data-art'));var on=p.some(function(y){return y.id==x.id});if(b.tagName==='INPUT')b.checked=on;else{b.classList.toggle('ok',on);b.querySelector('span').textContent=on?'✓ Ajouté':(b.closest('.nx-site')?'Choisir':'Ajouter')}});
L.innerHTML=p.length?'':'<p class="nx-vide">Votre commande est vide. Choisissez une formule ou une offre à gauche : le total se calcule en direct.</p>';
p.forEach(function(x,k){t+=x.prix||0;m+=x.mois||0;if(!x.prix&&!x.mois)d=1;var l=document.createElement('div');l.className='nx-li';var b=document.createElement('span');b.textContent=x.nom;var e=document.createElement('em');e.textContent=(x.prix?x.prix+' €':'')+(x.prix&&x.mois?' + ':'')+(x.mois?f(x.mois)+' €/mois':'')+(!x.prix&&!x.mois?'sur devis':'');var r=document.createElement('button');r.type='button';r.setAttribute('aria-label','Retirer');r.textContent='×';r.onclick=function(){var q=kkPanier.lire();q.splice(k,1);kkPanier.ecrire(q);rendu()};l.appendChild(b);l.appendChild(e);l.appendChild(r);L.appendChild(l)});
anim(document.getElementById('nx-t1'),t,' €');anim(document.getElementById('nx-t2'),m,' €');anim(document.getElementById('nx-bt'),t,' €');document.getElementById('nx-bm').textContent=m?'+ '+f(m)+' €/mois':'';
document.getElementById('nx-dv').hidden=!d;var nb=document.getElementById('nx-nb');if(nb.textContent!=String(p.length)){nb.textContent=p.length;nb.classList.remove('pop');void nb.offsetWidth;nb.classList.add('pop')}document.getElementById('nx-bn').textContent=p.length;
var go=document.getElementById('nx-go');go.classList.toggle('off',!p.length);var msg='Ma commande : '+p.map(function(x){return x.nom+' ('+(x.prix?x.prix+' €':'')+(x.prix&&x.mois?' + ':'')+(x.mois?f(x.mois)+' €/mois':'')+(!x.prix&&!x.mois?'sur devis':'')+')'}).join(', ')+'. Total : '+f(t)+' €'+(m?' puis '+f(m)+' €/mois':'')+'.';go.href='/contact?message='+encodeURIComponent(msg);
document.querySelectorAll('.nx-et li').forEach(function(li,i){li.classList.toggle('on',i===0||(i===1&&p.length>0))})}
document.querySelectorAll('[data-art]').forEach(function(b){var h=function(){var x=JSON.parse(b.getAttribute('data-art'));var p=kkPanier.lire(),k=p.findIndex(function(y){return y.id==x.id});if(k>-1)p.splice(k,1);else{if(/^site-/.test(x.id))p=p.filter(function(y){return !/^site-/.test(y.id)});p.push(x)}kkPanier.ecrire(p);rendu()};if(b.tagName==='INPUT')b.addEventListener('change',h);else b.addEventListener('click',h)});
rendu()})();</script>`;
  return gabarit({ titre: "Commander en ligne · Kokoricool", description: "Composez votre com' à la carte : site, référencement, jeux, fidélité. Prix annoncés avant.", chemin: "/panier", corps, origine }).replace("<head>", '<head><meta name="robots" content="noindex">');
}
