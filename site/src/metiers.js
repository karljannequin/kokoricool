// Section « Nos Métiers » (Karl, 29/11/2026, sa maquette) : 6 métiers en 3 x 2, photo + icône + titre + texte.
// Animation au défilement : chaque carte apparaît (photo dévoilée, icône qui saute, titre qui glisse, trait rouge qui se dessine).
// Clic = fenêtre de détail (points, prix) avec « Commander en ligne » (panier) ; bas : « Besoin d'une communication qui sort du lot ? ».
// Images tirées de la maquette ; logo Google et logos des réseaux sociaux retirés (marques).
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const I = (d) => `<svg viewBox="0 0 32 32" fill="none" stroke="#e8141c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const METIERS = [
  { k: "site", t: "Création de sites internet", p: "Sites vitrines, e-commerce, réservation, commande en ligne… clés en main.",
    pts: ["Une page d'accueil à vos couleurs, un formulaire de contact, deux pages", "Hébergement, nom de domaine et mises à jour compris dans l'abonnement", "Parfait sur téléphone, rapide, et vous modifiez vous-même"],
    prix: "500 € puis 49 € / mois", art: { id: "site-classique", nom: "Site classique", prix: 500, mois: 49, service: "creation-site-internet" }, lien: "/offre/site",
    i: I('<rect x="4" y="5" width="24" height="16" rx="2"/><path d="M12 27h8M16 21v6"/>') },
  { k: "seo", t: "Référencement Google & IA", p: "Soyez visible sur Google, dans Google Maps et sur les nouvelles recherches avec l'IA.",
    pts: ["Des pages par ville et par service", "Votre fiche Google soignée et vos avis mis en valeur", "Présent aussi dans les réponses des assistants IA"],
    prix: "sur devis", art: { id: "seo", nom: "Référencement Google & IA", prix: 0, mois: 0, service: "referencement-seo" }, lien: "/offre/seo",
    i: I('<path d="M5 27h22"/><rect x="7" y="18" width="4" height="7"/><rect x="14" y="13" width="4" height="12"/><rect x="21" y="8" width="4" height="17"/><path d="M6 13l7-6 4 3 8-6M21 4h4v4"/>') },
  { k: "pub", t: "Campagnes publicitaires", p: "Publicités ciblées et performantes sur Facebook, Instagram, TikTok, Google…",
    pts: ["Des pubs ciblées autour de chez vous", "Les visuels et les textes, on s'en occupe", "Des clients, pas juste des clics"],
    prix: "sur devis", art: { id: "pub", nom: "Campagnes publicitaires", prix: 0, mois: 0, service: "publicite-facebook-google-ads" }, lien: "/offre/pub",
    i: I('<path d="M4 13v6h4l11 7V6L8 13z"/><path d="M23 11a6 6 0 0 1 0 10M26 8a10 10 0 0 1 0 16M8 19l2 7h4l-2-7"/>') },
  { k: "articles", t: "Articles automatiques & SEO", p: "Publication d'articles en automatique (actu, agenda, conseils, vie locale…) pour booster durablement votre référencement.",
    pts: ["De vrais articles publiés chaque semaine sur votre site", "Actu, agenda, conseils et vie locale de votre ville", "Plus de visites venues de Google, mois après mois"],
    prix: "sur devis", art: { id: "articles", nom: "Articles automatiques & SEO", prix: 0, mois: 0, service: "referencement-seo" }, lien: "/contact?message=" + encodeURIComponent("Bonjour, je suis intéressé par les articles automatiques. "),
    i: I('<rect x="4" y="5" width="24" height="22" rx="2"/><path d="M8 10h16M8 15h7M8 19h7M8 23h7"/><rect x="18" y="14" width="6" height="9"/>') },
  { k: "ia", t: "Automatisations & IA", p: "Gagnez du temps, automatisez vos tâches (prospects, e-mails, avis, réseaux sociaux…) et développez votre activité.",
    pts: ["Relances, rappels et e-mails qui partent tout seuls", "Demande d'avis Google après chaque visite", "Un assistant qui répond à vos clients, même à 23 h"],
    prix: "sur devis", art: { id: "auto-ia", nom: "Automatisations & IA", prix: 0, mois: 0, service: "marketing-automation" }, lien: "/offre/auto",
    i: I('<rect x="6" y="9" width="20" height="16" rx="4"/><path d="M16 4v5M3 15v5M29 15v5"/><circle cx="12" cy="16" r="1.6"/><circle cx="20" cy="16" r="1.6"/><path d="M12 21h8"/>') },
  { k: "atypique", t: "Campagnes originales & atypiques", p: "Opérations événementielles, lancements décalés, animations en point de vente, idées sur-mesure…",
    pts: ["Jeux-concours par QR code : ils jouent, gagnent et reviennent", "Lancements et opérations qui font parler de vous", "Animations en boutique, idées sur-mesure"],
    prix: "sur devis", art: { id: "atypique", nom: "Campagnes originales & atypiques", prix: 0, mois: 0, service: "marketing-automation" }, lien: "/offre/jeu",
    i: I('<circle cx="15" cy="17" r="11"/><circle cx="15" cy="17" r="6.5"/><circle cx="15" cy="17" r="2"/><path d="M15 17L27 5M22 5h5v5"/>') },
];

const CSS = `
.mt{position:relative;background:#fff;padding:60px 0 120px;font-family:Figtree,system-ui,sans-serif;color:#0b1a3f;overflow:hidden}
.mt-in{max-width:1320px;margin:0 auto;padding:0 22px}
.mt-tete{display:flex;align-items:center;gap:40px;flex-wrap:wrap}
.mt h2{position:relative;margin:0 0 0 46px;font:italic 900 clamp(40px,4.6vw,70px)/1 Figtree,sans-serif;letter-spacing:-.02em;color:#0b1a3f}
.mt h2:before{content:"";position:absolute;left:-50px;top:10%;width:38px;height:44px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 44'%3E%3Cg stroke='%23e8141c' stroke-width='4.5' stroke-linecap='round'%3E%3Cpath d='M22 4l8 10M4 22h22M22 40l8-10'/%3E%3C/g%3E%3C/svg%3E") center/contain no-repeat}
.mt h2 svg{position:absolute;left:30%;bottom:-.22em;width:70%;height:.2em}
.mt-sous{margin:0;font:800 clamp(17px,1.8vw,28px)/1.2 Figtree,sans-serif}
.mt-sous u{text-decoration:none;background:linear-gradient(transparent 88%,#e8141c 88% 98%,transparent 98%)}
.mt-g{display:grid;grid-template-columns:repeat(3,1fr);gap:34px 30px;margin-top:40px}
.mt-c{display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;cursor:pointer;text-align:left;background:none;border:0;padding:0;color:inherit;font:inherit}
.mt-img{position:relative;border-radius:18px;overflow:hidden;aspect-ratio:517/190;box-shadow:0 12px 30px rgba(11,26,63,.12)}
.mt-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s cubic-bezier(.2,.8,.3,1)}
.mt-img i{position:absolute;right:12px;bottom:12px;background:#fff;color:#e8141c;font:800 13px Figtree,sans-serif;font-style:normal;padding:7px 13px;border-radius:999px;box-shadow:0 6px 16px rgba(0,0,0,.18);transform:translateY(8px);opacity:0;transition:.25s}
.mt-c:hover .mt-img img{transform:scale(1.07)}.mt-c:hover .mt-img i,.mt-c:focus-visible .mt-img i{opacity:1;transform:none}
.mt-txt{display:grid;grid-template-columns:62px 1fr;gap:4px 14px;margin-top:16px}
.mt-txt svg{grid-row:span 2;width:56px;height:56px}
.mt-txt b{font:800 clamp(19px,1.7vw,27px)/1.15 Figtree,sans-serif;letter-spacing:-.01em;position:relative;width:fit-content}
.mt-txt b:after{content:"";position:absolute;left:0;bottom:-3px;height:3px;width:100%;background:#e8141c;border-radius:3px;transform:scaleX(0);transform-origin:left;transition:transform .5s .55s}
.mt-txt span{font:500 clamp(14px,1.15vw,17.5px)/1.45 Figtree,sans-serif;color:#2a3550}
.mt-fin{display:flex;align-items:center;justify-content:center;gap:30px;flex-wrap:wrap;margin-top:56px}
.mt-q{position:relative;padding:14px 40px 18px;color:#fff;font:italic 900 clamp(20px,2vw,32px)/1.05 Figtree,sans-serif;text-align:center;transform:rotate(-4deg);z-index:0}
.mt-q svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.mt-fl{width:90px;height:40px}
.mt-bt{display:inline-flex;align-items:center;gap:16px;background:linear-gradient(180deg,#f0222a,#c90e15);color:#fff;text-decoration:none;font:800 clamp(19px,2vw,30px) Figtree,sans-serif;padding:16px 46px;border-radius:999px;box-shadow:0 14px 30px rgba(215,20,26,.35);transition:transform .2s}
.mt-bt:hover{transform:translateY(-3px)}
.mt-bt svg{width:1.2em;height:1.2em;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mt-vague{position:absolute;bottom:0;width:30%;height:110px;pointer-events:none}.mt-vague.g{left:0}.mt-vague.d{right:0;transform:scaleX(-1)}
/* animation au défilement */
.js-mt .mt-c .mt-img{clip-path:inset(0 100% 0 0 round 18px);transition:clip-path .9s cubic-bezier(.7,0,.2,1)}
.js-mt .mt-c .mt-img img{transform:scale(1.25)}
.js-mt .mt-c .mt-txt svg{opacity:0;transform:scale(.3) rotate(-25deg);transition:transform .6s .35s cubic-bezier(.2,1.8,.4,1),opacity .3s .35s}
.js-mt .mt-c .mt-txt b,.js-mt .mt-c .mt-txt span{opacity:0;transform:translateY(16px);transition:opacity .5s .45s,transform .5s .45s}
.js-mt .mt-c .mt-txt span{transition-delay:.6s}
.js-mt .mt-c.vu .mt-img{clip-path:inset(0 0 0 0 round 18px)}
.js-mt .mt-c.vu .mt-img img{transform:none;transition:transform 1.4s cubic-bezier(.2,.8,.3,1)}
.js-mt .mt-c.vu:hover .mt-img img{transform:scale(1.07);transition-duration:.6s}
.js-mt .mt-c.vu .mt-txt svg,.js-mt .mt-c.vu .mt-txt b,.js-mt .mt-c.vu .mt-txt span{opacity:1;transform:none}
.js-mt .mt-c.vu .mt-txt b:after{transform:scaleX(1)}
.js-mt .mt-tete,.js-mt .mt-fin{opacity:0;transform:translateY(24px);transition:opacity .7s,transform .7s}
.js-mt .mt-tete.vu,.js-mt .mt-fin.vu{opacity:1;transform:none}
.mt-c.vu .mt-txt svg{animation:mt-saute 3.5s 1.4s ease-in-out infinite}
@keyframes mt-saute{0%,86%,100%{transform:none}90%{transform:translateY(-6px) rotate(-6deg)}95%{transform:translateY(0) rotate(4deg)}}
/* fenêtre de détail */
.mt-dlg{border:0;padding:0;border-radius:24px;width:min(720px,94vw);max-height:92vh;box-shadow:0 30px 80px rgba(11,26,63,.35);font-family:Figtree,sans-serif;color:#0b1a3f}
.mt-dlg::backdrop{background:rgba(11,26,63,.55);backdrop-filter:blur(3px)}
.mt-dlg[open]{animation:mt-ouvre .35s cubic-bezier(.2,1.2,.4,1)}@keyframes mt-ouvre{from{opacity:0;transform:translateY(30px) scale(.96)}}
.mt-dlg img{width:100%;aspect-ratio:517/190;object-fit:cover;display:block}
.mt-dlg-c{padding:22px 28px 26px}
.mt-dlg h3{margin:0;font:900 28px/1.15 Figtree,sans-serif}
.mt-dlg p{margin:8px 0 0;font:500 16px/1.55 Figtree,sans-serif;color:#2a3550}
.mt-dlg ul{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:9px}
.mt-dlg li{position:relative;padding-left:28px;font:600 15.5px/1.45 Figtree,sans-serif}
.mt-dlg li:before{content:"";position:absolute;left:0;top:3px;width:18px;height:18px;border-radius:50%;background:#e8141c url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='%23fff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/12px no-repeat}
.mt-dlg-pied{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:20px;padding-top:18px;border-top:1px solid #eef1f6}
.mt-prix{font:900 20px Figtree,sans-serif;margin-right:auto}.mt-prix small{display:block;font:600 12.5px Figtree,sans-serif;color:#5b6478}
.mt-cmd{border:0;cursor:pointer;display:inline-flex;align-items:center;gap:10px;background:#e8141c;color:#fff;font:800 16px Figtree,sans-serif;padding:14px 24px;border-radius:999px;box-shadow:0 10px 22px rgba(215,20,26,.3)}
.mt-cmd:hover{background:#c40f15}.mt-cmd svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mt-det{font:800 15px Figtree,sans-serif;color:#0b2a8a;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#e8141c}
.mt-x{position:absolute;right:12px;top:12px;width:38px;height:38px;border-radius:50%;border:0;background:#fff;cursor:pointer;font:700 22px/1 Figtree,sans-serif;color:#0b1a3f;box-shadow:0 4px 14px rgba(0,0,0,.2)}
@media (max-width:1000px){.mt-g{grid-template-columns:1fr 1fr;gap:28px 20px}.mt-tete{gap:14px}.mt h2{margin-left:40px}}
@media (max-width:620px){.mt-g{grid-template-columns:1fr}.mt-txt{grid-template-columns:48px 1fr}.mt-txt svg{width:44px;height:44px}.mt-fl{display:none}.mt{padding-bottom:90px}.mt-vague{height:60px}}
@media (prefers-reduced-motion:reduce){.js-mt .mt-c *,.js-mt .mt-tete,.js-mt .mt-fin{transition:none!important;animation:none!important;opacity:1!important;transform:none!important;clip-path:none!important}}
`;

export function metiersCorps() {
  const brosse = `<svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path fill="#e8141c" d="M14 34 C90 18 220 22 320 14 C420 8 500 10 584 6 L574 24 L594 34 L576 46 L592 58 L570 66 L588 80 L566 90 L580 100 C480 106 380 102 290 108 C190 114 100 106 22 110 L34 98 L10 90 L28 80 L6 70 L26 60 L4 50 L24 44 Z"/></svg>`;
  const fus = '<svg viewBox="0 0 24 24"><path d="M14 4c3-1 5-1 6 0 1 1 1 3 0 6l-6 6-4-4z"/><path d="M10 12l-4 1-3 3 4 1M12 14l-1 4-3 3-1-4"/><circle cx="16" cy="8" r="1.5"/></svg>';
  const vague = `<svg viewBox="0 0 500 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 Q200 50 500 110 L0 110Z" fill="#0b2a8a"/><path d="M0 40 Q200 58 470 110 L0 110Z" fill="#fff"/><path d="M0 62 Q180 76 400 110 L0 110Z" fill="#e8141c"/></svg>`;
  return `<section class="mt" id="nos-metiers"><div class="mt-in">
<div class="mt-tete"><h2>Nos Métiers<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 C80 4 200 2 296 8" fill="none" stroke="#e8141c" stroke-width="7" stroke-linecap="round"/></svg></h2><p class="mt-sous">Des solutions concrètes pour <u>développer</u> votre activité&nbsp;!</p></div>
<div class="mt-g">${METIERS.map((m, n) => `<button type="button" class="mt-c" data-n="${n}" style="transition-delay:${(n % 3) * 0.12}s"><div class="mt-img" style="transition-delay:${(n % 3) * 0.12}s"><img src="/visuel/photo/met-${m.k}.webp?v=1" alt="" loading="lazy"><i>Voir le détail +</i></div><div class="mt-txt">${m.i}<b>${esc(m.t)}</b><span>${esc(m.p)}</span></div></button>`).join("")}</div>
<div class="mt-fin"><div class="mt-q">${brosse}Besoin d'une communication<br>qui sort du lot&nbsp;?</div><svg class="mt-fl" viewBox="0 0 90 40" aria-hidden="true"><path d="M4 30 C30 6 56 6 80 22" fill="none" stroke="#e8141c" stroke-width="3.5" stroke-linecap="round"/><path d="M70 12 L82 23 L68 28" fill="none" stroke="#e8141c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><a class="mt-bt" href="#nos-services">${fus}Découvrez nos offres →</a></div>
</div><div class="mt-vague g">${vague}</div><div class="mt-vague d">${vague}</div>
<dialog class="mt-dlg" id="mt-dlg"><button class="mt-x" type="button" aria-label="Fermer">×</button><img alt=""><div class="mt-dlg-c"><h3></h3><p></p><ul></ul><div class="mt-dlg-pied"><span class="mt-prix"></span><a class="mt-det" href="#">Voir le détail</a><button class="mt-cmd" type="button"><svg viewBox="0 0 24 24"><path d="M2 3h3l2.5 12h11l2.5-8H7"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/></svg>Commander en ligne</button></div></div></dialog>
</section><style>${CSS}</style>
<script>(function(){var S=document.getElementById('nos-metiers');if(!S)return;var M=${JSON.stringify(METIERS.map(({ i, ...r }) => r))};
if('IntersectionObserver' in window){document.documentElement.classList.add('js-mt');var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vu');io.unobserve(e.target)}})},{threshold:.25});S.querySelectorAll('.mt-c,.mt-tete,.mt-fin').forEach(function(x){io.observe(x)})}
var D=document.getElementById('mt-dlg'),cur=null;
S.querySelectorAll('.mt-c').forEach(function(c){c.onclick=function(){var m=M[+c.dataset.n];cur=m;D.querySelector('img').src='/visuel/photo/met-'+m.k+'.webp?v=1';D.querySelector('h3').textContent=m.t;D.querySelector('p').textContent=m.p;D.querySelector('ul').innerHTML=m.pts.map(function(x){return '<li>'+x.replace(/</g,'&lt;')+'</li>'}).join('');
D.querySelector('.mt-prix').innerHTML=(m.prix==='sur devis'?'Sur devis<small>Prix annoncé avant, sans surprise</small>':m.prix+'<small>Prix annoncé, sans surprise</small>');var l=D.querySelector('.mt-det');l.href=m.lien;
var b=D.querySelector('.mt-cmd');b.lastChild.textContent=m.art.prix?'Commander en ligne':'Ajouter au panier (devis)';if(D.showModal)D.showModal();else D.setAttribute('open','')}});
D.querySelector('.mt-x').onclick=function(){D.close()};D.addEventListener('click',function(e){if(e.target===D)D.close()});
D.querySelector('.mt-cmd').onclick=function(){if(window.kkPanier&&cur){kkPanier.ajouter(cur.art);this.lastChild.textContent='✔ Ajouté, direction le panier';setTimeout(function(){location.href='/panier'},700)}else location.href='/panier'};
})();</script>`;
}
