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
      { id: "site-classique", nom: "Site classique", prix: 500, mois: 49,
        inclus: ["Une page d'accueil à vos couleurs (logo, textes, photos)", "Deux pages à votre charte (vos services, qui vous êtes…)", "Une page contact : formulaire, téléphone, horaires, plan", "Beau sur téléphone, sécurisé (cadenas https)", "Les bases de Google : titres, descriptions, fiche bien remplie", "Mentions légales et page confidentialité", "Deux allers-retours de corrections avant la mise en ligne", "Votre espace : vous modifiez vos textes et photos, et ajoutez des pages vous-même"],
        abo: ["Hébergement et nom de domaine branché", "Sécurité, sauvegardes et mises à jour", "Votre espace pour tout modifier, pages illimitées", "Assistance par e-mail, réponse rapide"],
        options: [
          { id: "opt-seo", nom: "Référencement SEO", ico: "🔎", desc: "Pages par ville et par service, fiche Google optimisée : on vous trouve près de chez vous.", prix: null, mois: null },
          { id: "opt-ia", nom: "Intégration IA", ico: "🧠", desc: "Un assistant qui répond à vos clients sur votre site, jour et nuit.", prix: null, mois: null },
          { id: "opt-articles", nom: "Articles automatiques", ico: "✍️", desc: "Des articles de conseils publiés tout seuls sur votre site, bons pour Google.", prix: null, mois: null },
          { id: "opt-anim", nom: "Animation d'entrée de page", ico: "✨", desc: "Une arrivée animée à votre image, pour marquer les esprits dès la première seconde.", prix: null, mois: null },
        ],
        pas: "Non compris : le nom de domaine (environ 10 € par an, à votre nom), la rédaction de vos textes, les photos professionnelles, le logo et la boutique en ligne (sur devis, prix annoncé avant)." },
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
const prixMin = (o) => o.formules.length ? Math.min(...o.formules.map((f) => f.prix)) : null;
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
  F.querySelector('.of-cmd').onclick=function(){var r=tot(),msg='Ma commande : '+r.l.map(function(x){return x.nom+' ('+(x.prix?x.prix+' €':(x.mois?'':'prix à annoncer'))+(x.mois?' + '+x.mois+' €/mois':'')+')'}).join(', ')+'. Total : à partir de '+r.t+' €'+(r.m?' puis '+r.m+' €/mois':'')+'.';location.href='/contact?service='+encodeURIComponent(B.service)+'&commande=1&message='+encodeURIComponent(msg)};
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

export function pageOffre(gabarit, cle, origine) {
  const o = OFFRES.find((x) => x.cle === cle);
  if (!o) return null;
  const formules = o.formules.length
    ? o.formules.map((f) => {
      const base = { id: f.id, nom: f.nom, prix: f.prix, mois: f.mois || 0, service: o.slug };
      const opts = (f.options || []).map((x) => `<label class="of-opt"><input type="checkbox" value='${esc(JSON.stringify({ id: x.id, nom: x.nom, prix: x.prix, mois: x.mois || 0, service: o.slug, option: 1 }))}'><span class="oi">${x.ico}</span><span class="ot"><b>${esc(x.nom)}</b><small>${esc(x.desc)}</small></span><span class="op">${x.prix ? "+ " + x.prix + " €" : x.mois ? "+ " + x.mois + " €/mois" : "prix annoncé avant"}</span></label>`).join("");
      return `<div class="of-form" data-base='${esc(JSON.stringify(base))}'><div class="h"><b>${esc(f.nom)}</b><span><small>à partir de</small> ${f.prix} €</span></div>${f.mois ? `<p class="of-mois">puis <strong>${f.mois} € / mois</strong></p>` : ""}
${opts ? `<p class="of-abo-t">Ajoutez des options (facultatif) :</p><div class="of-opts">${opts}</div>` : ""}
<div class="of-tot"><span>Total</span><span><b class="t1">${f.prix} €</b>${f.mois ? `<small class="t2">puis ${f.mois} € / mois</small>` : ""}<small class="t3" hidden>+ options : prix annoncé avant</small></span></div>
<div class="of-act"><button type="button" class="of-bt of-cmd">✔ Commander</button><button type="button" class="of-lien" data-ajout='${esc(JSON.stringify(base))}'>🛒 Ajouter au panier</button></div>
<details class="of-det" open><summary>Ce qui est compris</summary><ul>${f.inclus.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>${f.mois && f.abo && f.abo.length ? `<p class="of-abo-t">L'abonnement de ${f.mois} € / mois comprend :</p><ul class="of-abo">${f.abo.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}${f.pas ? `<p class="of-pas">${esc(f.pas)}</p>` : ""}</details></div>`;
    }).join("")
    : `<div class="of-form"><div class="h"><b>${esc(o.nom)}</b><span style="font-size:18px">prix annoncé avant</span></div><ul><li>Une proposition claire, adaptée à votre activité</li><li>Le prix annoncé avant, sans surprise</li></ul><a class="of-bt bleu" href="/contact?service=${o.slug}">Demander mon prix</a></div>`;
  const corps = `<section class="of"><div class="of-in"><div class="of-vis">${visuel(o)}</div>
<div><p class="of-fil"><a href="/">Accueil</a> › Nos offres › ${esc(o.nom)}</p><h1>${esc(o.nom)}</h1><p class="acc">${esc(o.accroche)}</p>${formules}
<div class="of-et"><h2>Comment ça se passe ?</h2><ol>${o.etapes.map((e) => `<li>${esc(e)}</li>`).join("")}</ol></div>
<p style="margin-top:18px"><a href="/#realisations" style="font:800 15px Figtree,sans-serif;color:#0b2a8a">Voir nos réalisations →</a></p></div></div>
<div class="of-autres"><h2>Nos autres offres</h2>${boutiqueGrille(OFFRES.filter((x) => x.cle !== cle))}</div></section>${PANIER_BT}<style>${BQ_CSS}</style>${SCRIPT_PANIER}`;
  return gabarit({ titre: `${o.nom} · Kokoricool`, description: o.accroche, chemin: "/offre/" + o.cle, corps, origine });
}

export function pagePanier(gabarit, origine) {
  const corps = `<section class="pn"><div class="pn-in"><h1>🛒 Mon panier</h1><div id="pn"></div></div></section>${PANIER_BT}<style>${BQ_CSS}</style>${SCRIPT_PANIER}
<script>(function(){var Z=document.getElementById('pn');function rendu(){var p=kkPanier.lire();if(!p.length){Z.innerHTML='<p class="pn-vide">Votre panier est vide… pour l\\'instant.</p><p><a class="of-bt" href="/#savoir">Voir nos offres</a></p>';return}
var t=0,mo=0,sd=0,h='';p.forEach(function(x,k){t+=x.prix||0;mo+=x.mois||0;if(!x.prix&&!x.mois)sd=1;h+='<div class="pn-l"><b></b><span>'+(x.prix?x.prix+' €':(x.mois?'':'<small style="color:#45506b">prix annoncé avant</small>'))+(x.mois?' <small style="color:#45506b">+ '+x.mois+' €/mois</small>':'')+'</span><button type="button" data-k="'+k+'" aria-label="Retirer">✕</button></div>'});
h+='<div class="pn-tot"><span>Total</span><span>à partir de '+t+' €'+(mo?' <small style="display:block;text-align:right;font-size:16px">puis '+mo+' € / mois</small>':'')+(sd?' <small style="display:block;text-align:right;font-size:14px;color:#45506b">+ options : prix annoncé avant</small>':'')+'</span></div><a class="of-bt" id="pn-go" href="#">✔ Valider ma commande</a><p class="pn-note">Le paiement en ligne arrive très bientôt. En attendant, validez votre commande : on vous recontacte vite pour la confirmer avec vous, prix annoncé avant.</p>';
Z.innerHTML=h;Z.querySelectorAll('.pn-l b').forEach(function(b,k){b.textContent=p[k].nom});
Z.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var q=kkPanier.lire();q.splice(+b.dataset.k,1);kkPanier.ecrire(q);rendu()}});
var msg='Ma commande : '+p.map(function(x){return x.nom+' ('+(x.prix?x.prix+' €':(x.mois?'':'prix à annoncer'))+(x.mois?' + '+x.mois+' €/mois':'')+')'}).join(', ')+'. Total : à partir de '+t+' €'+(mo?' puis '+mo+' €/mois':'')+'.';
document.getElementById('pn-go').href='/contact?service='+encodeURIComponent(p[0].service||'')+'&message='+encodeURIComponent(msg)}
rendu()})();</script>`;
  return gabarit({ titre: "Mon panier · Kokoricool", description: "Votre panier Kokoricool.", chemin: "/panier", corps, origine }).replace("<head>", '<head><meta name="robots" content="noindex">');
}
