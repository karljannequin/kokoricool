// ===== Kokoricool, l'agence de communication taquine, pro et 100 % française (Karl, 27/11/2026) =====
// Remplace le média local. Pages : accueil, services, service + ville (SEO local), métiers, blog (articles quotidiens automatiques), contact.
import { esc, slugify, LOGO_DETAILS, iaDisponible } from "./media.js";
import { VILLES_FR } from "./villes-fr.js";

export const SERVICES = [
  { slug: "creation-site-internet", nom: "Création de site internet", court: "Sites internet", ico: "💻", mot: "création site internet",
    accroche: "Un site qui vous ressemble, rapide, beau sur téléphone et pensé pour faire venir des clients.",
    points: ["Site vitrine, site e-commerce ou refonte", "Adapté au téléphone et ultra rapide", "Référencement de base inclus", "Vous gardez la main sur vos textes et vos photos"] },
  { slug: "referencement-seo", nom: "Référencement naturel (SEO)", court: "Référencement", ico: "🔎", mot: "référencement naturel",
    accroche: "Être trouvé sur Google quand vos clients cherchent ce que vous vendez, près de chez eux.",
    points: ["Référencement local et fiche Google", "Pages optimisées par service et par ville", "Articles de blog qui ramènent du trafic", "Suivi des positions, sans jargon"] },
  { slug: "creation-logo-identite-visuelle", nom: "Logo et identité visuelle", court: "Logo et visuels", ico: "🎨", mot: "création logo",
    accroche: "Un logo qui claque, une charte claire et des supports qui donnent envie d'entrer chez vous.",
    points: ["Logo et charte graphique", "Flyers, cartes de visite, affiches, plaquettes", "Visuels pour vos réseaux sociaux", "Fichiers prêts pour l'imprimeur et le web"] },
  { slug: "community-manager-reseaux-sociaux", nom: "Réseaux sociaux et community management", court: "Réseaux sociaux", ico: "📱", mot: "community manager",
    accroche: "Des publications régulières, belles et utiles, sans que vous y passiez vos soirées.",
    points: ["Calendrier de publications", "Visuels et textes à votre image", "Facebook, Instagram, LinkedIn", "Réponses aux commentaires et aux messages"] },
  { slug: "publicite-facebook-google-ads", nom: "Publicité Facebook, Instagram et Google Ads", court: "Publicité en ligne", ico: "📣", mot: "publicité Facebook",
    accroche: "Des campagnes ciblées sur votre zone, avec un budget maîtrisé et des résultats mesurés.",
    points: ["Campagnes Meta (Facebook, Instagram)", "Google Ads et annonces locales", "Ciblage par ville et par centre d'intérêt", "Bilan clair : ce que ça coûte, ce que ça rapporte"] },
  { slug: "campagne-emailing", nom: "Campagnes e-mailing et newsletters", court: "E-mailing", ico: "✉️", mot: "campagne emailing",
    accroche: "Des e-mails que vos clients ont envie d'ouvrir, envoyés au bon moment.",
    points: ["Newsletters et offres promotionnelles", "Modèles à votre charte", "Envoi conforme au RGPD", "Statistiques d'ouverture et de clics"] },
  { slug: "sms-marketing", nom: "SMS marketing", court: "SMS marketing", ico: "💬", mot: "campagne SMS",
    accroche: "Le message qui est lu dans les trois minutes : idéal pour une offre, un rappel, un événement.",
    points: ["Campagnes SMS ciblées", "Rappels de rendez-vous et relances", "Liens courts et suivi des clics", "Respect des règles d'envoi et du désabonnement"] },
  { slug: "marketing-automation", nom: "Automatisation marketing", court: "Automatisation", ico: "⚙️", mot: "marketing automation",
    accroche: "Vos relances, vos avis Google et vos messages de fidélité partent tout seuls, pendant que vous travaillez.",
    points: ["Relances automatiques (devis, panier, rendez-vous)", "Collecte d'avis Google", "Scénarios de fidélisation", "Branchement à vos outils (site, caisse, agenda)"] },
];
export const VILLES = VILLES_FR.map(([slug, nom, dep, depn, region, pop, vois]) => [slug, nom, dep, depn, region, pop, vois]);
export const PROCHES = VILLES.slice(0, 8);
const DEP_ART = { "Paris": "de Paris", "Loiret": "du Loiret", "La Réunion": "de La Réunion", "Mayotte": "de Mayotte", "Martinique": "de la Martinique", "Guyane": "de la Guyane", "Bouches-du-Rhône": "des Bouches-du-Rhône", "Alpes-Maritimes": "des Alpes-Maritimes", "Pyrénées-Orientales": "des Pyrénées-Orientales", "Pyrénées-Atlantiques": "des Pyrénées-Atlantiques", "Hauts-de-Seine": "des Hauts-de-Seine", "Yvelines": "des Yvelines", "Deux-Sèvres": "des Deux-Sèvres", "Côte-d'Or": "de la Côte-d'Or" };
const pDep = (dep) => DEP_ART[dep] || (/^[AEIOUYÂÉÈÊÎÔH]/i.test(dep) && !/^Haut|^Hau/.test(dep) ? "de l'" + dep : /^(Haute|Charente|Corse|Drôme|Gironde|Loire|Manche|Marne|Meurthe|Moselle|Sarthe|Savoie|Seine|Somme|Vienne|Haute-Vienne|Aube|Aude)/.test(dep) ? "de la " + dep : "du " + dep);
const taille = (pop) => pop >= 200000 ? "une grande métropole" : pop >= 80000 ? "une grande ville" : pop >= 30000 ? "une ville moyenne dynamique" : "une ville à taille humaine";
const enjeu = (pop) => pop >= 200000 ? "la concurrence est forte : il faut sortir du lot sur Google, soigner sa fiche et viser son quartier plutôt que toute la ville" : pop >= 80000 ? "les clients comparent beaucoup en ligne : avis Google, site rapide et présence régulière sur les réseaux font la différence" : "le bouche-à-oreille compte, mais il passe désormais par Google et Facebook : une fiche soignée et des avis suffisent souvent à prendre la tête";
const voisines = (v, chemin) => (v[6] || []).map(([k, n, km]) => VILLES.some((x) => x[0] === k) ? `<a class="carte" style="padding:10px 16px" href="${chemin}/${k}">${esc(n)} <small style="color:var(--doux)">· ${km} km</small></a>` : `<span class="carte" style="padding:10px 16px">${esc(n)} <small style="color:var(--doux)">· ${km} km</small></span>`).join("");
const blocLocal = (v, quoi) => `<section style="background:var(--fond)"><div class="wrap"><h2>${esc(quoi)} à ${esc(v[1])} : ce qu'il faut savoir</h2>
<p>${esc(v[1])}, ${taille(v[5])} ${pDep(v[2])} (${esc(v[3])}) en région ${esc(v[4])}, compte environ ${Number(v[5]).toLocaleString("fr-FR")} habitants (Insee). Pour une entreprise d'ici, ${enjeu(v[5])}.</p>
<p>Kokoricool travaille à distance avec les entreprises de ${esc(v[1])} et de tout le département : visio, téléphone, et des rendus que vous validez en ligne. Prix annoncés avant, sans surprise après.</p>
${(v[6] || []).length ? `<h3 style="margin-top:22px">Aussi autour de ${esc(v[1])}</h3><div class="ligne">${voisines(v, "")}</div>` : ""}</div></section>`;

export const METIERS = [
  ["restaurants", "Restaurants et pizzerias", "Remplir la salle et les commandes à emporter : fiche Google, avis, réseaux sociaux, SMS les soirs creux."],
  ["artisans", "Artisans du bâtiment", "Être trouvé quand on cherche un artisan près de chez soi, inspirer confiance avec un site et des avis."],
  ["commerces", "Commerces de proximité", "Faire revenir les clients : jeux, fidélité, réseaux sociaux et campagnes SMS ciblées."],
  ["immobilier", "Agences immobilières", "Visibilité locale, pages par ville, campagnes vendeurs et suivi automatique des contacts."],
  ["hebergements", "Gîtes et hébergements", "Réservations en direct, photos qui donnent envie, avis et relances automatiques."],
];

const LOGO = `<span class="lk"><span class="lk-b">Kokor</span><span class="lk-i">ı<span class="lk-d">${LOGO_DETAILS.hautparleur}</span></span><span class="lk-r">cool</span></span>`;
const CSS = `:root{--bleu:#0b2a8a;--rouge:#d7141a;--encre:#16203a;--doux:#5b6478;--fond:#f4f6fb;--trait:#e3e7f0}
*{box-sizing:border-box}body{margin:0;font:400 16px/1.6 Inter,system-ui,sans-serif;color:var(--encre);background:#fff}a{color:inherit}
.wrap{max-width:1180px;margin:0 auto;padding:0 20px}
header.top{border-bottom:1px solid var(--trait);background:#fff;position:sticky;top:0;z-index:5}header.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:72px}
.lk{font:900 34px/1 Figtree,system-ui,sans-serif;letter-spacing:-1px;display:inline-flex;align-items:baseline;text-decoration:none;padding-top:10px}.lk-b{color:var(--bleu)}.lk-i,.lk-r{color:var(--rouge)}.lk-i{position:relative}.lk-d{position:absolute;left:50%;bottom:.66em;transform:translateX(-42%);width:.6em;display:block}
.base{font:800 11px Figtree,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--bleu);margin-top:4px}.base b{color:var(--rouge)}
nav.menu{display:flex;gap:6px;flex-wrap:wrap}nav.menu a{text-decoration:none;font:700 14.5px Figtree,sans-serif;color:var(--bleu);padding:8px 12px;border-radius:999px}nav.menu a:hover{background:var(--fond)}nav.menu a.cta{background:var(--rouge);color:#fff}
h1,h2,h3{font-family:Figtree,system-ui,sans-serif;line-height:1.12;color:#0b1a3f}h1{font-size:clamp(32px,5vw,54px);font-weight:900;margin:.2em 0}h2{font-size:clamp(24px,3vw,34px);font-weight:900}
.hero{padding:56px 0 40px;background:radial-gradient(120% 120% at 90% 0%,#e8eeff 0%,#fff 60%)}.hero p.intro{font-size:19px;color:var(--doux);max-width:720px}
.sur{font:800 13px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.08em;color:var(--rouge)}
.btn{display:inline-block;text-decoration:none;font:800 16px Figtree,sans-serif;padding:13px 22px;border-radius:999px;background:var(--rouge);color:#fff;box-shadow:0 4px 0 #9b0a12}.btn.bleu{background:var(--bleu);box-shadow:0 4px 0 #061a5c}
.grille{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.carte{background:var(--fond);border-radius:18px;padding:22px;text-decoration:none;display:block;border:1px solid var(--trait)}.carte b{display:block;font:900 19px Figtree,sans-serif;color:var(--bleu);margin:6px 0}.carte span{color:var(--doux);font-size:15px}.carte .ico{font-size:28px}
section{padding:44px 0}.ligne{display:flex;gap:12px;flex-wrap:wrap}
ul.points{padding-left:20px}ul.points li{margin:6px 0}
.blog-grille{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.art{text-decoration:none;display:flex;flex-direction:column;border:1px solid var(--trait);border-radius:18px;overflow:hidden;background:#fff}
.vis{position:relative;aspect-ratio:16/9;background:linear-gradient(135deg,#2a5be0,#0b2a8a) center/cover;container-type:size}.vis:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(9,26,82,0) 40%,rgba(9,26,82,.92))}
.vis .g-logo{position:absolute;left:3cqw;top:4cqh;z-index:2;background:#fff;border-radius:1.4cqw;padding:.25em .5em .1em;font:900 5.2cqw/1 Figtree,sans-serif;letter-spacing:-.04em;display:flex;align-items:baseline}.vis .g-logo .lk-d{width:.6em}
.vis .g-fam{position:absolute;right:3cqw;top:4cqh;z-index:2;background:var(--bleu);color:#fff;font:italic 900 4.4cqw/1 Figtree,sans-serif;padding:1.4cqw 2.4cqw;border-radius:1.2cqw;transform:rotate(-4deg)}
.vis .g-titre{position:absolute;z-index:2;left:4cqw;right:5cqw;bottom:16cqh;font:800 max(14px,min(6cqw,11cqh))/1.08 "Roboto Condensed",Figtree,sans-serif;color:#fff;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.vis .g-ville{position:absolute;z-index:2;left:4cqw;bottom:5cqh;display:flex;align-items:center;gap:1.5cqw;font:900 4.2cqw/1 Figtree,sans-serif;color:#fff;text-transform:uppercase}.vis .g-ville i{display:block;width:11cqw;height:1.8cqw;background:#e3101b}
.art h3{font:800 19px/1.18 "Roboto Condensed",Figtree,sans-serif;margin:14px 14px 8px}.art p{margin:0 14px 16px;font:700 15.5px/1.3 "Roboto Condensed",Figtree,sans-serif;color:#1a2238;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
article.page{max-width:780px;margin:0 auto}article.page .vis{border-radius:18px;overflow:hidden;margin:18px 0}article.page h2{font-size:26px;margin-top:1.4em}
.source{background:#fff4d6;border-radius:14px;padding:12px 14px;font-size:15px;margin-top:22px}
form.contact{display:grid;gap:12px;max-width:620px}form.contact input,form.contact textarea,form.contact select{font:inherit;padding:12px 14px;border-radius:12px;border:1px solid var(--trait);background:#fff}
footer.bas{background:#0b1a3f;color:#dfe5f5;padding:44px 0 26px;margin-top:40px;font-size:14.5px}footer.bas a{color:#dfe5f5;text-decoration:none}footer.bas a:hover{text-decoration:underline}
.cols{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}.cols h4{font:900 15px Figtree,sans-serif;color:#fff;margin:0 0 10px;text-transform:uppercase;letter-spacing:.05em}.cols ul{list-style:none;padding:0;margin:0;display:grid;gap:6px}
.nos-sites{margin-top:26px;padding-top:18px;border-top:1px solid #23305a;display:flex;flex-wrap:wrap;gap:12px}.copy{margin-top:14px;color:#9aa6c8}
.fil{font-size:14px;color:var(--doux);margin-top:14px}.fil a{color:var(--bleu)}
@media (max-width:900px){.grille,.blog-grille{grid-template-columns:1fr 1fr}.cols{grid-template-columns:1fr 1fr}nav.menu{display:none}}
@media (max-width:600px){.grille,.blog-grille{grid-template-columns:1fr}.lk{font-size:28px}}`;

const piedDePage = () => `<footer class="bas"><div class="wrap"><div class="cols">
<div><h4>Nos services</h4><ul>${SERVICES.map((s) => `<li><a href="/${s.slug}">${esc(s.nom)}</a></li>`).join("")}</ul></div>
<div><h4>Agence de communication</h4><ul>${PROCHES.map(([v, n]) => `<li><a href="/agence-de-communication/${v}">Agence de communication à ${esc(n)}</a></li>`).join("")}</ul></div>
<div><h4>Création de site internet</h4><ul>${PROCHES.map(([v, n]) => `<li><a href="/creation-site-internet/${v}">Création de site à ${esc(n)}</a></li>`).join("")}</ul></div>
<div><h4>Par métier</h4><ul>${METIERS.map(([m, n]) => `<li><a href="/communication/${m}">${esc(n)}</a></li>`).join("")}<li><a href="/agence-de-communication">Toutes nos villes</a></li><li><a href="/blog">Actu &amp; blog</a></li><li><a href="/contact">Contact</a></li><li><a href="/mentions-legales">Mentions légales</a></li></ul></div>
</div>
<nav class="nos-sites" aria-label="Nos autres sites"><span>Nos sites :</span><a href="https://zebooster.fr/">ZeBooster</a><a href="https://controlator.fr/">CONTROLATOR</a><a href="https://www.speedypizz.fr/">Speedy Pizz &amp; Co</a><a href="https://hebergements-insolites-vendome.fr/">Hébergements insolites à Vendôme</a><a href="https://yellowimmo.fr/">Yellow Immo</a><a href="https://www.meddleygroup.fr/">Meddley</a></nav>
<div class="copy">© 2026 Kokoricool · une marque Meddley · Agence de communication 100 % française, basée à Vendôme (Loir-et-Cher).</div></div></footer>`;

export function gabarit({ titre, description, chemin, corps, origine, ld }) {
  const url = origine + chemin;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titre)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(url)}">
<meta property="og:title" content="${esc(titre)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:type" content="website"><meta property="og:locale" content="fr_FR">
<link rel="icon" href="/img/pin.webp"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@700;800;900&family=Inter:wght@400;600;700&family=Roboto+Condensed:wght@700;800&family=Kalam:wght@700&display=swap" rel="stylesheet">
<style>${CSS}</style>${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}</head><body>
<header class="top"><div class="wrap"><a href="/" style="text-decoration:none"><div>${LOGO}</div><div class="base">Agence de com · Sites · Visuels · Réseaux · <b>100 % français</b></div></a>
<nav class="menu"><a href="/blog">Actu &amp; blog</a><a class="cta" href="/contact">Parlons-en</a></nav></div></header>
<main>${corps}</main>${piedDePage()}<style>
.lk-d{cursor:pointer;pointer-events:auto}.lk-d svg{transition:transform .2s}.lk-d:hover svg{transform:scale(1.15) rotate(-8deg)}.lk-d.crie svg{animation:mega-crie .6s}
@keyframes mega-crie{0%{transform:scale(1) rotate(0)}30%{transform:scale(1.35) rotate(-14deg)}60%{transform:scale(1.15) rotate(8deg)}100%{transform:scale(1)}}
@keyframes kok-secoue{0%,100%{transform:none}20%{transform:translateX(-14px) rotate(-1deg)}40%{transform:translateX(12px) rotate(1deg)}60%{transform:translateX(-8px)}80%{transform:translateX(6px)}}
main.secoue{animation:kok-secoue .45s}
.onde{position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:200;display:flex;align-items:center;justify-content:center}.onde b{font:900 clamp(60px,14vw,200px)/1 Figtree,sans-serif;color:#d7141a;letter-spacing:-.04em;animation:onde 1.1s ease-out forwards;text-shadow:6px 6px 0 #0b2a8a}
@keyframes onde{0%{transform:scale(.3);opacity:0}25%{opacity:1}100%{transform:scale(1.5);opacity:0}}
.toast-coq{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:201;background:#0b1a3f;color:#fff;font:800 16px Figtree,sans-serif;padding:12px 18px;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.25);max-width:92vw;text-align:center;animation:toast 3s forwards}
@keyframes toast{0%{opacity:0;transform:translate(-50%,20px)}10%,85%{opacity:1;transform:translate(-50%,0)}100%{opacity:0}}
</style>
<script>(function(){var M=["Cocorico ! Même votre concurrent a sursauté.","Voilà. Tout le quartier vous a entendu.","Ça, c'est de la visibilité. Et on n'a même pas commencé.","Encore ? Vous êtes fait pour la com, vous.","On ne passe jamais inaperçu chez Kokoricool. La preuve.","Votre voisin a ouvert sa fenêtre. C'est bon signe.","Du bruit, oui. Mais du bon."],i=0;
document.addEventListener('click',function(ev){var d=ev.target.closest&&ev.target.closest('.lk-d');if(!d)return;ev.preventDefault();ev.stopPropagation();
d.classList.remove('crie');void d.offsetWidth;d.classList.add('crie');var mm=document.querySelector('main');if(mm){mm.classList.remove('secoue');void mm.offsetWidth;mm.classList.add('secoue');}
var o=document.createElement('div');o.className='onde';o.innerHTML='<b>KOKORICOOL !</b>';document.body.appendChild(o);setTimeout(function(){o.remove()},1200);
var t=document.querySelector('.toast-coq');if(t)t.remove();t=document.createElement('div');t.className='toast-coq';t.textContent=M[i++%M.length];document.body.appendChild(t);setTimeout(function(){t.remove()},3100);
fetch('/api/cocorico',{method:'POST'}).catch(function(){});},true);})();</script></body></html>`;
}

const ORG = (origine) => ({ "@context": "https://schema.org", "@type": "ProfessionalService", name: "Kokoricool", url: origine, logo: origine + "/img/pin.webp", address: { "@type": "PostalAddress", streetAddress: "55 faubourg Chartrain", postalCode: "41100", addressLocality: "Vendôme", addressCountry: "FR" }, areaServed: "FR", description: "Agence de communication taquine, pro et 100 % française : sites internet, référencement, visuels, réseaux sociaux, publicité, e-mailing, SMS et automatisation." });
const carteArt = (a) => `<a class="art" href="/blog/${a.slug}">${visuel(a)}<h3>${esc(a.titre)}</h3><p>${esc(a.chapo || "")}</p></a>`;
export const visuel = (a) => `<div class="vis" style="${a.image ? `background-image:url('/visuel/${esc(a.image)}')` : ""}"><span class="g-logo">${LOGO.replace('class="lk"', 'class="lk" style="font-size:inherit;padding:0"')}</span><span class="g-fam">${esc(CAT_NOM[a.rubrique] || "Conseils")}</span><span class="g-titre">${esc(a.titre)}</span><span class="g-ville"><i></i>Kokoricool</span></div>`;
export const CAT_NOM = { site: "Sites internet", seo: "Référencement", visuel: "Visuels", reseaux: "Réseaux sociaux", pub: "Publicité", emailing: "E-mailing", sms: "SMS", auto: "Automatisation", actu: "Actu marketing", conseils: "Conseils" };

export async function pageAccueil(env, origine) {
  const arts = (await env.DB.prepare("SELECT * FROM articles WHERE ville = 'blog' AND statut = 'publie' ORDER BY publie_le DESC LIMIT 3").all()).results;
  const cpt = Number((await env.DB.prepare("SELECT valeur FROM cache WHERE cle = 'cocorico'").first())?.valeur || 0);
  const MEGA = LOGO_DETAILS.hautparleur;
  const corps = `<div id="intro" aria-hidden="true"><button id="intro-passer" type="button">Passer →</button>
<div class="i-grille">
<div class="i-c c1"><b>KOK</b><p>K comme <strong>Karl</strong>, le fondateur.</p></div>
<div class="i-c c2"><b>O</b><p>Oh là… votre com<br><strong>s'apprête à décoller</strong> !</p></div>
<div class="i-c c3"><b>RI</b><p>Ça, c'est juste parce qu'on aime bien <strong>le riz</strong>.</p></div>
<div class="i-c c4"><b>COOL</b><p>Parce que la com, ça doit rester <strong>cool</strong>.</p></div>
</div>
<div class="i-mot"><div class="i-bloc"><span class="i-sur">La boîte de com</span><div class="i-ligne"><span class="m1">KOK</span><span class="m2">O</span><span class="m3">RI</span><span class="m4">COOL</span></div><div class="i-base"><span class="i-base-t"></span></div></div><span class="i-hp">${MEGA}</span></div></div>
<style>
#intro{position:fixed;inset:0;z-index:100;background:#fff;overflow:hidden;transition:opacity .7s,visibility .7s}
#intro.fini{opacity:0;visibility:hidden}
#intro-passer{position:absolute;top:16px;right:16px;z-index:9;border:0;background:rgba(255,255,255,.92);color:#0b2a8a;font:800 14px Figtree,sans-serif;padding:9px 16px;border-radius:999px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.12)}
.i-grille{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
.i-c{display:grid;place-content:center;justify-items:center;text-align:center;padding:20px;opacity:0;transform:scale(.4) rotate(-8deg);transition:transform .32s cubic-bezier(.6,-0.3,.3,1.3),opacity .5s}
.i-c b{font:900 clamp(70px,13vw,210px)/.9 Figtree,system-ui,sans-serif;letter-spacing:-.05em;display:inline-block}
.i-c p{font:800 clamp(16px,1.9vw,27px)/1.3 Figtree,sans-serif;margin:14px 0 0;max-width:24em}
.c1{background:#fff;color:#0b2a8a}.c1 p{color:#16203a}.c2{background:#0b2a8a;color:#fff}.c3{background:#d7141a;color:#fff}.c4{background:#0b1a3f;color:#fff}.c4 b{color:#ff3b43}
.i-c.vu{opacity:1;transform:none;animation:i-pop .8s cubic-bezier(.2,1.6,.4,1)}
@keyframes i-pop{0%{transform:scale(.3) rotate(-12deg)}55%{transform:scale(1.08) rotate(3deg)}80%{transform:scale(.97) rotate(-1deg)}100%{transform:none}}
.c1.vu b{animation:i-tilt 1.2s .5s 2}.c2.vu b{animation:i-decolle 1.3s .6s}.c3.vu b{animation:i-tilt 1s .5s 2}.c4.vu b{animation:i-cool 1.6s .5s}
@keyframes i-tilt{0%,100%{transform:none}25%{transform:rotate(-6deg) scale(1.05)}75%{transform:rotate(6deg) scale(1.05)}}
@keyframes i-decolle{0%,100%{transform:none}40%{transform:translateY(-.35em) rotate(-10deg)}70%{transform:translateY(-.12em)}}
@keyframes i-cool{0%,100%{transform:none}50%{transform:scale(1.12);text-shadow:0 0 40px rgba(255,59,67,.6)}}
/* le mélange des carrés */
.i-grille.m1 .c1{transform:translate(100%,0)}.i-grille.m1 .c2{transform:translate(0,100%)}.i-grille.m1 .c3{transform:translate(0,-100%)}.i-grille.m1 .c4{transform:translate(-100%,0)}
.i-grille.m2 .c1{transform:translate(100%,100%)}.i-grille.m2 .c2{transform:translate(-100%,100%)}.i-grille.m2 .c3{transform:translate(100%,-100%)}.i-grille.m2 .c4{transform:translate(-100%,-100%)}
.i-grille.m3 .c1{transform:translate(0,100%)}.i-grille.m3 .c2{transform:translate(-100%,0)}.i-grille.m3 .c3{transform:translate(100%,0)}.i-grille.m3 .c4{transform:translate(0,-100%)}
.i-grille.m1 .i-c,.i-grille.m2 .i-c,.i-grille.m3 .i-c{animation:none;opacity:1}
.i-grille.aspire .i-c{transform:scale(0) rotate(25deg);opacity:0;transition:transform .7s cubic-bezier(.6,0,.9,.4),opacity .6s}
/* le mot qui se forme puis explose */
.i-mot{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none}
.i-bloc{display:flex;flex-direction:column;align-items:flex-start}
.i-ligne{font:900 clamp(52px,12vw,190px)/1 Figtree,system-ui,sans-serif;letter-spacing:-.05em;white-space:nowrap}
.i-sur{display:inline-flex;align-items:center;gap:.45em;font:800 clamp(18px,2.5vw,34px) Figtree,sans-serif;text-transform:uppercase;letter-spacing:.1em;color:#0b2a8a;margin:0 0 .2em .2em;opacity:0}
.i-sur-hp{display:inline-block;width:1.6em}.i-sur-hp svg{width:100%;display:block}
#intro.mot .i-sur{animation:e-haut .6s .9s both}
.i-base{align-self:center;margin-top:.25em;font:800 clamp(20px,2.8vw,40px)/1.2 Figtree,system-ui,sans-serif;letter-spacing:-.01em;color:#d7141a;min-height:1.3em;white-space:nowrap}
.i-stylo{display:inline-block;opacity:0;margin-left:.1em;transform:rotate(-15deg)}#intro.ecrit .i-stylo{opacity:1;animation:i-stylo .25s infinite alternate}
@keyframes i-stylo{to{transform:rotate(-5deg) translateY(-3px)}}
.i-mot span{display:inline-block;opacity:0}.i-mot .i-base-t,.i-mot .i-sur-hp{opacity:1}
.i-mot .m1,.i-mot .m2{color:#0b2a8a}.i-mot .m3,.i-mot .m4{color:#d7141a}
#intro.mot .m1{animation:i-vient 0.7s cubic-bezier(.2,1.5,.4,1) forwards;--dx:-60vw;--dy:-40vh}
#intro.mot .m2{animation:i-vient 0.7s .08s cubic-bezier(.2,1.5,.4,1) forwards;--dx:60vw;--dy:-40vh}
#intro.mot .m3{animation:i-vient 0.7s .16s cubic-bezier(.2,1.5,.4,1) forwards;--dx:-60vw;--dy:40vh}
#intro.mot .m4{animation:i-vient 0.7s .24s cubic-bezier(.2,1.5,.4,1) forwards;--dx:60vw;--dy:40vh}
@keyframes i-vient{from{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.4) rotate(30deg)}to{opacity:1;transform:none}}
.i-hp{position:fixed!important;width:clamp(28px,5.2vw,84px);top:0;left:0;opacity:0}.i-hp svg{width:100%;display:block}
#intro .i-hp.pose{animation:i-hp .7s cubic-bezier(.2,1.6,.4,1) forwards}
@keyframes i-hp{0%{opacity:0;transform:translateY(-90px) rotate(-40deg) scale(.5)}100%{opacity:1;transform:none}}
#intro .i-hp.pose.bouge{opacity:1;animation:i-bouge 1.8s ease-in-out infinite;transform-origin:50% 100%}
@keyframes i-bouge{0%,100%{transform:rotate(0)}25%{transform:rotate(6deg)}75%{transform:rotate(-6deg)}}
.i-mot span.ch{opacity:1;display:inline-block}.miette{position:absolute;z-index:6;border-radius:2px;pointer-events:none}
#intro.boum .i-mot{animation:i-boum .9s cubic-bezier(.3,0,.2,1) forwards}#intro.boum{background:#fff}
@keyframes i-boum{0%{transform:scale(1)}25%{transform:scale(1.18) rotate(-2deg)}45%{transform:scale(.96)}100%{transform:scale(3.2);opacity:0;filter:blur(6px)}}
.conf{position:fixed;top:50%;left:50%;width:14px;height:14px;border-radius:3px;z-index:120;pointer-events:none;animation:conf 1.4s cubic-bezier(.15,.8,.3,1) forwards}
@keyframes conf{from{transform:translate(-50%,-50%) rotate(0);opacity:1}to{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) rotate(var(--r));opacity:0}}
/* entrée de l'accueil après l'intro */
body.entree .a4 .k-logo{animation:e-logo .9s cubic-bezier(.2,1.5,.4,1) both}body.entree .a4 .k-texte{animation:e-haut .8s .25s both}body.entree .a4 .btn,body.entree .a4 p{animation:e-haut .8s .4s both}
@keyframes e-logo{from{opacity:0;transform:scale(.5) rotate(-6deg)}to{opacity:1;transform:none}}@keyframes e-haut{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
@media (max-width:700px){.i-c b{font-size:clamp(54px,18vw,120px)}.i-c p{font-size:15px}}
@media (prefers-reduced-motion:reduce){#intro{display:none}}
</style>
<script>(function(){var i=document.getElementById('intro');var vu=false;try{vu=sessionStorage.getItem('kk_intro')}catch(e){}
var g=i.querySelector('.i-grille'),T=[];function at(ms,f){T.push(setTimeout(f,ms))}
function fin(){T.forEach(clearTimeout);i.classList.add('fini');document.documentElement.style.overflow='';document.body.classList.add('entree');try{sessionStorage.setItem('kk_intro','1')}catch(e){}setTimeout(function(){i.remove()},800)}
if(vu){i.remove();return}document.documentElement.style.overflow='hidden';document.getElementById('intro-passer').onclick=fin;
['.c1','.c2','.c3','.c4'].forEach(function(c,k){at(300+k*2300,function(){i.querySelector(c).classList.add('vu')})});
at(9700,function(){g.classList.add('m1')});at(10050,function(){g.classList.remove('m1');g.classList.add('m2')});at(10400,function(){g.classList.remove('m2');g.classList.add('m3')});at(10750,function(){g.classList.remove('m3');g.classList.add('m1')});at(11100,function(){g.classList.remove('m1')});
at(11500,function(){g.classList.add('aspire')});at(12000,function(){i.classList.add('mot')});
// le haut-parleur se pose pile au-dessus du « I » de RI
at(13000,function(){var t=i.querySelector('.m3').firstChild,hp=i.querySelector('.i-hp'),r=document.createRange();r.setStart(t,1);r.setEnd(t,2);var b=r.getBoundingClientRect(),w=hp.getBoundingClientRect().width||60;hp.style.left=(b.left+b.width/2-w/2)+'px';hp.style.top=(b.top-w*0.95)+'px';hp.classList.add('pose')});
// la baseline s'écrit au stylo
at(13300,function(){i.classList.add('ecrit');var el=i.querySelector('.i-base-t'),txt="Vous ne passerez plus inaperçu !",k=0;(function w(){el.textContent=txt.slice(0,++k);if(k<txt.length)T.push(setTimeout(w,k%6?55:95));else T.push(setTimeout(function(){i.classList.remove('ecrit')},300))})()});
at(13800,function(){i.querySelector('.i-hp').classList.add('bouge')});
// 2 secondes après, le nom tombe en miettes au sol, puis fondu vers l'accueil
at(17600,function(){var H=window.innerHeight,els=[i.querySelector('.i-sur'),i.querySelector('.i-base-t')].concat([].slice.call(i.querySelectorAll('.i-ligne span')));
  els.forEach(function(el){if(!el||el.querySelector('.ch'))return;el.innerHTML=el.textContent.replace(/./g,function(c){return '<span class="ch">'+(c==' '?'&nbsp;':c)+'</span>'})});
  function tombe(el,big){var r=el.getBoundingClientRect(),col=el.classList.contains('i-hp')?'#d7141a':getComputedStyle(el).color,d=Math.random()*450,n=big?14:4;
    el.animate([{transform:'none',opacity:1},{transform:'translate('+(Math.random()*40-20)+'px,'+(r.height*.5)+'px) rotate('+(Math.random()*30-15)+'deg) scale(.9)',opacity:0}],{duration:420,delay:d,easing:'ease-in',fill:'forwards'});
    for(var k=0;k<n;k++){var m=document.createElement('i'),z=big?4+Math.random()*9:2+Math.random()*5,x=r.left+Math.random()*r.width,y=r.top+Math.random()*r.height,f=H-z-Math.random()*14-y,dx=Math.random()*90-45;
      m.className='miette';m.style.cssText='left:'+x+'px;top:'+y+'px;width:'+z+'px;height:'+(z*(.6+Math.random()*.8))+'px;background:'+col;i.appendChild(m);
      m.animate([{transform:'translate(0,0) rotate(0)'},{transform:'translate('+dx+'px,'+f+'px) rotate('+(Math.random()*540)+'deg)',offset:.72,easing:'ease-out'},{transform:'translate('+(dx*1.15)+'px,'+(f-10-Math.random()*14)+'px) rotate('+(Math.random()*600)+'deg)',offset:.86,easing:'ease-in'},{transform:'translate('+(dx*1.25)+'px,'+f+'px) rotate('+(Math.random()*640)+'deg)'}],{duration:900+Math.random()*400,delay:d+80,easing:'cubic-bezier(.55,0,1,.45)',fill:'forwards'})}}
  i.querySelectorAll('.i-ligne .ch').forEach(function(c){tombe(c,true)});i.querySelectorAll('.i-sur .ch,.i-base-t .ch').forEach(function(c){tombe(c,false)});
  var hp=i.querySelector('.i-hp');hp.style.animation='none';hp.style.opacity=1;tombe(hp,true)});
at(19700,fin)})();</script>
<style>
.k-acte{min-height:100vh;display:grid;place-items:center;text-align:center;padding:40px 20px;position:relative;overflow:hidden}
.k-acte .k-lettres{font:900 clamp(120px,28vw,380px)/.85 Figtree,system-ui,sans-serif;letter-spacing:-.06em;opacity:0;transform:translateY(60px) scale(.94);transition:opacity .9s ease,transform .9s cubic-bezier(.2,.9,.2,1.2)}
.k-acte .k-texte{font:700 clamp(19px,2.4vw,28px)/1.35 Figtree,sans-serif;max-width:760px;margin:18px auto 0;opacity:0;transform:translateY(24px);transition:opacity .8s .35s,transform .8s .35s}
.k-acte.vu .k-lettres,.k-acte.vu .k-texte{opacity:1;transform:none}
.k-acte small{display:block;font:800 13px Figtree,sans-serif;letter-spacing:.2em;text-transform:uppercase;opacity:.6;margin-bottom:6px}
.a1{background:#fff;color:#0b2a8a}.a1 .k-lettres{color:#0b2a8a}
.a2{background:#0b1a3f;color:#fff}.a2 .k-lettres{color:#d7141a;text-shadow:0 0 0 #fff}.a2.vu .k-lettres{animation:kok-secoue .5s .9s 2}
@keyframes kok-secoue{0%,100%{transform:none}20%{transform:translateX(-14px) rotate(-2deg)}40%{transform:translateX(12px) rotate(2deg)}60%{transform:translateX(-8px)}80%{transform:translateX(6px)}}
.a3{background:linear-gradient(180deg,#eaf1ff,#fff);color:#0b1a3f}.a3 .k-lettres{color:#d7141a;transition-duration:1.6s}
.a4{background:#fff}.a4 .k-logo{font:900 clamp(64px,13vw,170px)/1 Figtree,sans-serif;letter-spacing:-.05em;display:inline-flex;align-items:baseline;opacity:0;transform:scale(.6);transition:opacity .8s,transform .9s cubic-bezier(.2,1.4,.3,1)}.a4.vu .k-logo{opacity:1;transform:none}
.a4 .k-logo .lk-b{color:#0b2a8a}.a4 .k-logo .lk-i,.a4 .k-logo .lk-r{color:#d7141a}.a4 .k-logo .lk-i{position:relative}.a4 .k-logo .lk-d{position:absolute;left:50%;bottom:.66em;transform:translateX(-42%);width:.6em;display:block}
.k-defile{position:absolute;bottom:26px;left:50%;transform:translateX(-50%);font:800 13px Figtree,sans-serif;letter-spacing:.15em;text-transform:uppercase;opacity:.55;animation:k-haut 1.6s ease-in-out infinite}
@keyframes k-haut{50%{transform:translate(-50%,8px)}}
.chante{background:#d7141a;color:#fff;text-align:center;padding:80px 20px}
.chante h2{color:#fff;font-size:clamp(30px,5vw,56px);margin:0 0 10px}
.bouton-coq{margin:30px auto 18px;width:min(280px,70vw);aspect-ratio:1;border-radius:50%;border:0;background:#fff;cursor:pointer;display:grid;place-items:center;box-shadow:0 14px 0 #8f0c11,0 30px 60px rgba(0,0,0,.25);transition:transform .08s}
.bouton-coq:active{transform:translateY(10px);box-shadow:0 4px 0 #8f0c11}
.bouton-coq svg{width:58%;transition:transform .2s}.bouton-coq.crie svg{animation:mega-crie .6s}
.bouton-coq span{display:block;font:900 22px Figtree,sans-serif;color:#0b2a8a;margin-top:-18%}
@keyframes mega-crie{0%{transform:scale(1) rotate(0)}30%{transform:scale(1.25) rotate(-12deg)}60%{transform:scale(1.15) rotate(8deg)}100%{transform:scale(1)}}
#coq-msg{font:800 clamp(20px,2.6vw,30px)/1.3 Figtree,sans-serif;min-height:2.6em;max-width:820px;margin:0 auto}
.coq-cpt{opacity:.85;font-weight:600}
.onde{position:fixed;inset:0;pointer-events:none;z-index:50;display:grid;place-items:center}.onde b{font:900 clamp(60px,14vw,200px)/1 Figtree,sans-serif;color:#d7141a;letter-spacing:-.04em;animation:onde 1.1s ease-out forwards;text-shadow:6px 6px 0 #0b2a8a}
@keyframes onde{0%{transform:scale(.3);opacity:0}25%{opacity:1}100%{transform:scale(1.5);opacity:0}}
main.secoue{animation:kok-secoue .45s}
.menu-coq{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.menu-coq a{background:#fff;border:2px solid #0b1a3f;border-radius:18px;padding:18px;text-decoration:none;box-shadow:6px 6px 0 #0b1a3f;transition:transform .15s,box-shadow .15s}.menu-coq a:hover{transform:translate(-3px,-3px);box-shadow:9px 9px 0 #d7141a}.menu-coq b{display:block;font:900 18px Figtree,sans-serif;color:#0b2a8a;margin:6px 0}.menu-coq span{font-size:14.5px;color:var(--doux)}
@media (max-width:900px){.menu-coq{grid-template-columns:1fr 1fr}}@media (max-width:560px){.menu-coq{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.k-acte .k-lettres,.k-acte .k-texte,.a4 .k-logo{opacity:1;transform:none;transition:none}.a2.vu .k-lettres{animation:none}}
</style>
<section class="k-acte a4 vu" style="min-height:78vh"><div><div class="k-logo"><span class="lk-b">Kokor</span><span class="lk-i">ı<span class="lk-d">${MEGA}</span></span><span class="lk-r">cool</span></div>
<p class="k-texte" style="color:var(--encre)">L'agence de com qui fait chanter vos clients.<br><span style="color:var(--doux);font-size:.8em">Sites · Google · Visuels · Réseaux · Pub · E-mails · SMS · Automatisation</span></p>
<p style="margin-top:26px"><a class="btn bleu" href="/contact">Parlons de votre projet</a></p>
<p class="k-texte" style="color:var(--encre);margin-top:34px;font-size:clamp(16px,1.8vw,21px)">On ne fait pas de <b>vidéo</b> ni de <b>reportage en hauteur</b>.<br><span style="color:var(--doux)">Pourquoi ? La vidéo, ça nous gonfle. Et la hauteur… on a le vertige. Pour tout le reste, on est dispo !</span></p></div></section>

<style>
.savoir{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.sf{border:2px solid #0b1a3f;border-radius:20px;padding:22px;background:#fff;box-shadow:6px 6px 0 #0b1a3f;display:flex;flex-direction:column;gap:8px}
.sf .t{font:900 21px/1.15 Figtree,sans-serif;color:#0b2a8a}.sf .q{font:800 13px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:#d7141a}
.sf ul{margin:4px 0 0;padding-left:18px;color:var(--encre);font-size:15px}.sf li{margin:3px 0}
.sf .preuve{margin-top:auto;padding-top:10px;border-top:1px dashed #cdd5e6;font-size:14px;color:var(--doux)}.sf .preuve a{color:#0b2a8a;font-weight:800}
.realis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.re{background:#0b1a3f;color:#fff;border-radius:20px;padding:22px;text-decoration:none;display:flex;flex-direction:column;gap:6px;transition:transform .15s}.re:hover{transform:translateY(-4px)}
.re b{font:900 22px Figtree,sans-serif}.re span{font-size:15px;opacity:.88}.re em{font-style:normal;margin-top:auto;padding-top:8px;font:800 13px Figtree,sans-serif;color:#ffd23a}

/* « Montez le son » : la table de mixage de ce qu'on sait faire */
.mix{background:#0b1a3f;color:#fff;border-radius:26px;padding:26px 28px;margin:6px 0 26px;display:grid;grid-template-columns:auto 1fr;gap:18px 30px;align-items:center;box-shadow:0 14px 40px rgba(11,26,63,.25)}
.mix-vu{display:flex;gap:5px;align-items:flex-end;height:78px}
.mix-vu i{width:12px;border-radius:4px;background:#22305a;transition:background .2s,transform .2s}
.mix-vu i.on{background:#3ad16f}.mix-vu i.on.j{background:#ffd23a}.mix-vu i.on.r{background:#ff3b43}
.mix-txt{font:900 clamp(20px,2.6vw,30px)/1.2 Figtree,sans-serif;min-height:2.4em;display:flex;align-items:center}
.mix-reg{grid-column:1/-1;display:flex;align-items:center;gap:14px}
.mix-reg span{font:800 13px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.08em;opacity:.75;white-space:nowrap}
.mix input[type=range]{flex:1;-webkit-appearance:none;appearance:none;height:14px;border-radius:999px;background:linear-gradient(90deg,#3ad16f,#ffd23a 60%,#ff3b43);outline:none;cursor:pointer}
.mix input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:38px;height:38px;border-radius:50%;background:#fff;border:6px solid #d7141a;box-shadow:0 3px 10px rgba(0,0,0,.4)}
.mix input[type=range]::-moz-range-thumb{width:28px;height:28px;border-radius:50%;background:#fff;border:6px solid #d7141a}
.mix-max{border:0;background:#d7141a;color:#fff;font:900 14px Figtree,sans-serif;padding:11px 18px;border-radius:999px;cursor:pointer;white-space:nowrap}
.js-son .savoir .sf{opacity:.28;filter:grayscale(1);transform:scale(.96);transition:opacity .35s,filter .35s,transform .45s cubic-bezier(.2,1.6,.4,1)}
.js-son .savoir .sf.on{opacity:1;filter:none;transform:none}
.js-son .savoir .sf.on.pop{animation:sf-pop .5s}
@keyframes sf-pop{40%{transform:scale(1.05) rotate(-1deg)}}
.son-fin{display:none;text-align:center;margin-top:24px}.son-fin.on{display:block;animation:e-haut .6s both}
@media (max-width:640px){.mix{grid-template-columns:1fr;padding:22px}.mix-vu{height:50px}.mix-reg{flex-wrap:wrap}.mix input[type=range]{min-width:60%}}

/* ils font déjà du bruit avec nous : bandeau défilant de logos en gris */
.marques{overflow:hidden;padding:8px 0;-webkit-mask:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.marques-piste{display:flex;gap:64px;width:max-content;animation:marques 28s linear infinite;align-items:center}
.marques:hover .marques-piste{animation-play-state:paused}
@keyframes marques{to{transform:translateX(-50%)}}
.mq{color:#9aa3b5;text-decoration:none;white-space:nowrap;filter:grayscale(1);opacity:.8;transition:color .25s,opacity .25s,filter .25s,transform .25s}
.mq:hover{opacity:1;filter:none;transform:scale(1.06)}
.mq1{font:900 30px Figtree,sans-serif;letter-spacing:-.03em}.mq1:hover{color:#7b2ff7}
.mq2{font:800 24px 'Roboto Condensed',sans-serif;letter-spacing:.12em}.mq2:hover{color:#d7141a}
.mq3{font:900 28px Figtree,sans-serif}.mq3:hover{color:#e0b800}
.mq4{font:700 26px Georgia,serif;font-style:italic}.mq4:hover{color:#2f7d4a}
.mq5{font:900 28px 'Roboto Condensed',sans-serif;text-transform:uppercase}.mq5:hover{color:#e2541b}
/* qui sommes-nous */
.qui{display:grid;grid-template-columns:1.1fr 1fr;gap:34px;align-items:center}
.qui p{font-size:17px;line-height:1.65;color:var(--encre);margin:0 0 14px}
.qui-cartes{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.qui-cartes div{background:var(--fond);border-radius:18px;padding:16px 18px;font:800 15px/1.35 Figtree,sans-serif;color:#0b1a3f}
.qui-cartes b{display:block;font-size:24px;margin-bottom:4px}
@media (max-width:800px){.qui{grid-template-columns:1fr}.marques-piste{gap:40px}.mq1,.mq3,.mq5{font-size:24px}.mq2,.mq4{font-size:20px}}
@media (max-width:900px){.savoir,.realis{grid-template-columns:1fr 1fr}}@media (max-width:560px){.savoir,.realis{grid-template-columns:1fr}}
</style>
<section id="son"><div class="wrap"><p class="sur">Ce qu'on sait faire (pour de vrai)</p><h2>Votre com est à 0 décibel. Montez le son.</h2>
<div class="mix" aria-label="Montez le son pour découvrir ce qu'on sait faire"><div class="mix-vu">${'<i></i>'.repeat(14)}</div><div class="mix-txt" aria-live="polite">🔇 Chut… votre com fait la sieste.</div>
<div class="mix-reg"><span>🔈 Volume</span><input type="range" min="0" max="6" step="1" value="0" aria-label="Volume"><button type="button" class="mix-max">📢 À fond !</button></div></div>
<div class="savoir">
<div class="sf"><span class="q">💻 Sites internet</span><span class="t">Des sites rapides, beaux sur téléphone, qui font venir des clients</span><ul><li>Site vitrine, e-commerce, réservation</li><li>Back-office simple pour tout modifier vous-même</li><li>Hébergement rapide et sécurisé</li></ul><span class="preuve">La preuve : <a href="https://yellowimmo.fr/" target="_blank" rel="noopener">Yellow Immo</a>, <a href="https://hebergements-insolites-vendome.fr/" target="_blank" rel="noopener">Hébergements insolites</a>, <a href="https://www.speedypizz.fr/" target="_blank" rel="noopener">Speedy Pizz</a></span></div>
<div class="sf"><span class="q">🔎 Référencement Google</span><span class="t">Être trouvé quand on vous cherche, près de chez vous</span><ul><li>Pages par ville et par service, générées automatiquement</li><li>Fiche Google et collecte d'avis</li><li>Blog qui s'écrit tout seul chaque jour</li></ul><span class="preuve">La preuve : ce site, avec plus de 1 000 pages et un article par jour</span></div>
<div class="sf"><span class="q">⚙️ Automatisation</span><span class="t">Ce qui peut tourner tout seul tourne tout seul</span><ul><li>Relances clients, rappels, e-mails automatiques</li><li>Robots qui collectent et publient l'info</li><li>Outils sur mesure pour vos équipes (QR codes, pointage, check-lists)</li></ul><span class="preuve">La preuve : <a href="https://controlator.fr/" target="_blank" rel="noopener">CONTROLATOR</a></span></div>
<div class="sf"><span class="q">🎮 Jeux et fidélité</span><span class="t">Faire revenir vos clients en les faisant gagner</span><ul><li>Jeux-concours et roue des cadeaux par QR code</li><li>Récupération des contacts clients (RGPD)</li><li>Campagnes pour chaque fête de l'année</li></ul><span class="preuve">La preuve : <a href="https://zebooster.fr/" target="_blank" rel="noopener">ZeBooster</a></span></div>
<div class="sf"><span class="q">🎨 Visuels et réseaux sociaux</span><span class="t">Des visuels qui claquent, à votre charte, prêts à publier</span><ul><li>Logo, charte, flyers, affiches</li><li>Visuels de publications et de pub</li><li>Calendrier de publications</li></ul><span class="preuve">La preuve : tous les visuels de nos sites et de nos campagnes</span></div>
<div class="sf"><span class="q">✉️ E-mails, SMS et pub</span><span class="t">Le bon message, au bon moment, à la bonne personne</span><ul><li>Newsletters et campagnes e-mail</li><li>SMS de rappel et d'offres</li><li>Publicité Facebook, Instagram et Google ciblée sur votre zone</li></ul><span class="preuve">Pour vous, comme pour nos propres activités</span></div>
</div><div class="son-fin"><a class="btn" href="/contact">On en parle ? C'est gratuit.</a></div></div></section>
<script>(function(){var s=document.getElementById('son');if(!s)return;s.classList.add('js-son');var r=s.querySelector('input'),t=s.querySelector('.mix-txt'),cs=s.querySelectorAll('.sf'),vu=s.querySelectorAll('.mix-vu i'),fin=s.querySelector('.son-fin'),der=0,cri=false;
var P=['🔇 Chut… votre com fait la sieste.','🔈 Tiens, un site qui se réveille…','🔈 Google commence à tendre l’oreille.','🔉 Ça tourne tout seul, même la nuit.','🔉 Vos clients reviennent pour jouer.','🔊 Vos visuels font tourner les têtes.','📢 KOKORICOOL ! Là, on vous entend.'];
vu.forEach(function(b,k){b.style.height=(18+k*6)+'%';if(k>=8)b.classList.add('j');if(k>=11)b.classList.add('r')});
function maj(v){v=+v;t.textContent=P[v];cs.forEach(function(c,k){var on=k<v;if(on&&!c.classList.contains('on')){c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}c.classList.toggle('on',on)});
  vu.forEach(function(b,k){b.classList.toggle('on',k<Math.round(v*vu.length/6))});fin.classList.toggle('on',v==6);
  if(v==6&&!cri){cri=true;var m=document.querySelector('main');if(m){m.classList.remove('secoue');void m.offsetWidth;m.classList.add('secoue')}var o=document.createElement('div');o.className='onde';o.innerHTML='<b>KOKORICOOL !</b>';document.body.appendChild(o);setTimeout(function(){o.remove()},1200)}if(v<6)cri=false;der=v}
r.addEventListener('input',function(){maj(r.value)});
s.querySelector('.mix-max').onclick=function(){var v=+r.value;(function up(){if(v<6){r.value=++v;maj(v);setTimeout(up,260)}})()};
maj(0)})();</script>
<section style="background:var(--fond)"><div class="wrap"><p class="sur">Nos réalisations</p><h2>On se l'applique d'abord à nous-mêmes</h2><p style="color:var(--doux);font-size:17px;max-width:760px">Avant de vous le vendre, on l'a construit pour nos propres entreprises. Allez voir, c'est en ligne.</p>
<div class="realis">
<a class="re" href="https://zebooster.fr/" target="_blank" rel="noopener"><b>ZeBooster</b><span>Jeux-concours par QR code pour les commerçants : plus d'avis, plus de contacts, des clients qui reviennent.</span><em>Voir le site →</em></a>
<a class="re" href="https://controlator.fr/" target="_blank" rel="noopener"><b>CONTROLATOR</b><span>Pointage, check-lists et suivi des équipes par QR code, avec alertes et archives automatiques.</span><em>Voir le site →</em></a>
<a class="re" href="https://yellowimmo.fr/" target="_blank" rel="noopener"><b>Yellow Immo</b><span>Site d'un réseau immobilier : agents, annonces, demandes dirigées vers le bon agent.</span><em>Voir le site →</em></a>
<a class="re" href="https://hebergements-insolites-vendome.fr/" target="_blank" rel="noopener"><b>Hébergements insolites</b><span>Site de réservation de gîtes insolites près de Vendôme.</span><em>Voir le site →</em></a>
<a class="re" href="https://www.speedypizz.fr/" target="_blank" rel="noopener"><b>Speedy Pizz &amp; Co</b><span>Site et com d'une pizzeria : commandes, fidélité, avis Google.</span><em>Voir le site →</em></a>
<a class="re" href="/blog"><b>Ce site</b><span>Plus de 1 000 pages de référencement et un blog qui s'écrit tout seul chaque jour.</span><em>Voir le blog →</em></a>
</div></div></section>
<section><div class="wrap"><p class="sur">Ils font déjà du bruit avec nous</p>
<div class="marques"><div class="marques-piste"><a class="mq mq1" href="https://zebooster.fr/" target="_blank" rel="noopener">ZeBooster</a><a class="mq mq2" href="https://controlator.fr/" target="_blank" rel="noopener">CONTROLATOR</a><a class="mq mq3" href="https://yellowimmo.fr/" target="_blank" rel="noopener">Yellow Immo</a><a class="mq mq4" href="https://hebergements-insolites-vendome.fr/" target="_blank" rel="noopener">Hébergements insolites</a><a class="mq mq5" href="https://www.speedypizz.fr/" target="_blank" rel="noopener">Speedy Pizz &amp; Co</a><a tabindex="-1" class="mq mq1" href="https://zebooster.fr/" target="_blank" rel="noopener">ZeBooster</a><a tabindex="-1" class="mq mq2" href="https://controlator.fr/" target="_blank" rel="noopener">CONTROLATOR</a><a tabindex="-1" class="mq mq3" href="https://yellowimmo.fr/" target="_blank" rel="noopener">Yellow Immo</a><a tabindex="-1" class="mq mq4" href="https://hebergements-insolites-vendome.fr/" target="_blank" rel="noopener">Hébergements insolites</a><a tabindex="-1" class="mq mq5" href="https://www.speedypizz.fr/" target="_blank" rel="noopener">Speedy Pizz &amp; Co</a></div></div></div></section>
<section><div class="wrap qui"><div><p class="sur">Qui sommes-nous ?</p><h2>Des entrepreneurs, pas des donneurs de leçons.</h2>
<p>Kokoricool, c'est la boîte de com fondée par <strong>Karl</strong>. Entrepreneur avant d'être communicant : restauration, hébergement, immobilier… Il a d'abord construit ses propres outils pour ses propres affaires : sites, jeux-concours, automatisations, visuels. Ça a marché. Alors on a décidé d'en faire profiter les autres.</p>
<p>Kokoricool est une marque <strong>Meddley</strong>. Notre équipe est française, on parle cash, on ne vend pas du vent et <strong>le prix est annoncé avant</strong>, jamais de surprise après.</p></div>
<div class="qui-cartes"><div><b>🇫🇷</b>Une équipe 100 % française</div><div><b>💬</b>Un seul interlocuteur, qui répond vite</div><div><b>🧾</b>Prix annoncés avant, sans surprise</div><div><b>🛠️</b>Testé d'abord sur nos propres entreprises</div></div></div></section>
${arts.length ? `<section style="background:var(--fond)"><div class="wrap"><p class="sur">Actu &amp; blog</p><h2>Les conseils du matin</h2><div class="blog-grille">${arts.map(carteArt).join("")}</div><p style="margin-top:18px"><a class="btn bleu" href="/blog">Tout le blog</a></p></div></section>` : ""}
<section style="text-align:center"><div class="wrap"><h2>Prêt à ne plus passer inaperçu ?</h2><p style="color:var(--doux);font-size:18px">On vous répond vite, avec une proposition claire, prix compris.</p><a class="btn" href="/contact">Parlons-en</a></div></section>
`;
  return gabarit({ titre: "Kokoricool · L'agence de com qui ne passe jamais inaperçue", description: "Kokoricool, agence de communication 100 % française au ton taquin : création de site internet, référencement, logo, réseaux sociaux, publicité, e-mailing, SMS et automatisation marketing.", chemin: "/", corps, origine, ld: ORG(origine) });
}

export function pageService(s, ville, origine) {
  const v = ville ? VILLES.find(([k]) => k === ville) : null;
  if (ville && !v) return null;
  const lieu = v ? ` à ${v[1]}` : "";
  const titre = `${s.nom}${lieu}${v ? ` (${v[3]})` : ""} · Kokoricool`;
  const corps = `<section class="hero"><div class="wrap"><p class="fil"><a href="/">Accueil</a> › <a href="/${s.slug}">${esc(s.court)}</a>${v ? ` › ${esc(v[1])}` : ""}</p><p class="sur">${s.ico} ${esc(s.court)}${lieu}</p>
<h1>${esc(s.nom)}${esc(lieu)}</h1><p class="intro">${esc(s.accroche)}${v ? ` Kokoricool accompagne les entreprises de ${esc(v[1])} et de tout le département ${pDep(v[2])}.` : ""}</p>
<div class="ligne"><a class="btn" href="/contact?service=${s.slug}${v ? "&ville=" + v[0] : ""}">Demander un devis gratuit</a></div></div></section>
<section><div class="wrap"><h2>Ce qu'on vous apporte</h2><ul class="points">${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
<h2>Comment ça se passe ?</h2><ol class="points"><li>On échange 20 minutes sur votre activité et vos objectifs.</li><li>On vous envoie une proposition claire, prix compris.</li><li>On réalise, vous validez, on met en ligne.</li><li>On mesure et on améliore, chaque mois si vous le souhaitez.</li></ol></div></section>
<section style="background:var(--fond)"><div class="wrap"><h2>Nos autres services${esc(lieu)}</h2><div class="grille">${SERVICES.filter((x) => x.slug !== s.slug).map((x) => `<a class="carte" href="/${x.slug}${v ? "/" + v[0] : ""}"><span class="ico">${x.ico}</span><b>${esc(x.nom)}</b></a>`).join("")}</div>
${v ? "" : `<h2 style="margin-top:34px">${esc(s.nom)} près de chez vous</h2><div class="ligne">${PROCHES.map(([k, n]) => `<a class="carte" style="padding:10px 16px" href="/${s.slug}/${k}">${esc(n)}</a>`).join("")}<a class="carte" style="padding:10px 16px" href="/agence-de-communication">Toutes les villes →</a></div>`}</div></section>${v ? blocLocal(v, s.nom).replace(/href="\/([a-z-]+)"/g, `href="/${s.slug}/$1"`) : ""}`;
  const ld = { ...ORG(origine), "@type": "Service", serviceType: s.nom, provider: ORG(origine), areaServed: v ? v[1] : "France" };
  return gabarit({ titre, description: `${s.nom}${lieu} : ${s.accroche} Devis gratuit, prix annoncés avant, équipe 100 % française.`, chemin: `/${s.slug}${v ? "/" + v[0] : ""}`, corps, origine, ld });
}

export function pageAgenceVille(ville, origine) {
  const v = VILLES.find(([k]) => k === ville); if (!v) return null;
  const corps = `<section class="hero"><div class="wrap"><p class="fil"><a href="/">Accueil</a> › Agence de communication à ${esc(v[1])}</p><p class="sur">📍 ${esc(v[1])} · ${esc(v[2])}</p>
<h1>Agence de communication à ${esc(v[1])}</h1><p class="intro">Vous êtes à ${esc(v[1])} ou alentour et vous voulez plus de clients ? Site, Google, réseaux sociaux, publicité, e-mails et SMS : Kokoricool s'occupe de toute votre com, avec des prix annoncés avant.</p>
<a class="btn" href="/contact?ville=${v[0]}">Parlons de votre projet</a></div></section>
<section><div class="wrap"><h2>Nos services à ${esc(v[1])}</h2><div class="grille">${SERVICES.map((s) => `<a class="carte" href="/${s.slug}/${v[0]}"><span class="ico">${s.ico}</span><b>${esc(s.nom)}</b><span>${esc(s.accroche)}</span></a>`).join("")}</div></div></section>${blocLocal(v, "Communication").replace(/href="\/([a-z-]+)"/g, 'href="/agence-de-communication/$1"')}`;
  return gabarit({ titre: `Agence de communication à ${v[1]} (${v[3]}) · Kokoricool`, description: `Agence de communication à ${v[1]} : création de site internet, référencement local, logo, réseaux sociaux, publicité, e-mailing et SMS. Devis gratuit.`, chemin: `/agence-de-communication/${v[0]}`, corps, origine, ld: { ...ORG(origine), areaServed: v[1] } });
}

export function pageToutesVilles(origine) {
  const reg = {}; for (const v of VILLES) (reg[v[4]] = reg[v[4]] || []).push(v);
  const corps = `<section class="hero"><div class="wrap"><p class="fil"><a href="/">Accueil</a> › Toutes nos villes</p><p class="sur">Partout en France</p><h1>Agence de communication près de chez vous</h1><p class="intro">Kokoricool travaille avec les entreprises de toute la France, à distance. Choisissez votre ville.</p></div></section>
<section><div class="wrap">${Object.keys(reg).sort((x, y) => x.localeCompare(y, "fr")).map((r) => `<h2 style="font-size:24px;margin-top:30px">${esc(r)}</h2><div class="ligne">${reg[r].sort((x, y) => x[1].localeCompare(y[1], "fr")).map((v) => `<a class="carte" style="padding:10px 16px" href="/agence-de-communication/${v[0]}">${esc(v[1])}</a>`).join("")}</div>`).join("")}</div></section>`;
  return gabarit({ titre: "Agence de communication partout en France · Kokoricool", description: "Kokoricool, agence de communication 100 % française : sites internet, référencement, réseaux sociaux, publicité, e-mailing et SMS dans plus de 100 villes de France.", chemin: "/agence-de-communication", corps, origine, ld: ORG(origine) });
}
export function pageMetier(metier, origine) {
  const m = METIERS.find(([k]) => k === metier); if (!m) return null;
  const corps = `<section class="hero"><div class="wrap"><p class="fil"><a href="/">Accueil</a> › ${esc(m[1])}</p><p class="sur">Communication pour ${esc(m[1].toLowerCase())}</p><h1>La com des ${esc(m[1].toLowerCase())}</h1><p class="intro">${esc(m[2])}</p><a class="btn" href="/contact?metier=${m[0]}">Parlons-en</a></div></section>
<section><div class="wrap"><h2>Ce qu'on peut faire pour vous</h2><div class="grille">${SERVICES.map((s) => `<a class="carte" href="/${s.slug}"><span class="ico">${s.ico}</span><b>${esc(s.nom)}</b></a>`).join("")}</div></div></section>`;
  return gabarit({ titre: `Communication pour ${m[1].toLowerCase()} · Kokoricool`, description: `${m[2]} Agence de communication 100 % française.`, chemin: `/communication/${m[0]}`, corps, origine, ld: ORG(origine) });
}

export async function pageBlog(env, origine, cat) {
  const arts = (await env.DB.prepare(`SELECT * FROM articles WHERE ville = 'blog' AND statut = 'publie' ${cat ? "AND rubrique = ?" : ""} ORDER BY publie_le DESC LIMIT 60`).bind(...(cat ? [cat] : [])).all()).results;
  const corps = `<section class="hero"><div class="wrap"><p class="sur">Actu &amp; blog</p><h1>Ça, c'est cadeau !</h1><p style="font:900 clamp(20px,2.6vw,30px) Figtree,sans-serif;color:var(--rouge);margin:0">Merci qui ? Merci Kokoricool !</p><p class="intro">Sites, Google, réseaux sociaux, e-mails, SMS, automatisation : chaque jour, un conseil concret et l'actu du marketing, sans jargon.</p>
<div class="ligne">${Object.entries(CAT_NOM).map(([k, n]) => `<a class="carte" style="padding:8px 14px${cat === k ? ";background:var(--bleu);color:#fff" : ""}" href="/blog${k === cat ? "" : "?cat=" + k}">${esc(n)}</a>`).join("")}</div></div></section>
<section><div class="wrap">${arts.length ? `<div class="blog-grille">${arts.map(carteArt).join("")}</div>` : `<p>Les premiers articles arrivent très vite.</p>`}</div></section>`;
  return gabarit({ titre: "Actu & blog marketing · Kokoricool", description: "Conseils et actualités du marketing pour TPE, artisans et commerçants : site internet, référencement, réseaux sociaux, e-mailing, SMS et automatisation.", chemin: "/blog", corps, origine });
}

export async function pageArticleBlog(env, slug, origine) {
  const a = await env.DB.prepare("SELECT * FROM articles WHERE ville = 'blog' AND slug = ? AND statut = 'publie'").bind(slug).first();
  if (!a) return null;
  const html = String(a.texte || "").replace(/\r/g, "").split(/\n{2,}|\n(?=## )/).map((b) => {
    const l = b.split("\n").map((x) => x.trim()).filter(Boolean); if (!l.length) return "";
    let h = ""; if (/^#{1,3} /.test(l[0])) h = `<h2>${esc(l.shift().replace(/^#+ /, ""))}</h2>`;
    const li = l.filter((x) => /^[-•] /.test(x)), p = l.filter((x) => !/^[-•] /.test(x));
    if (p.length) h += `<p>${esc(p.join(" "))}</p>`; if (li.length) h += `<ul class="points">${li.map((x) => `<li>${esc(x.replace(/^[-•] /, ""))}</li>`).join("")}</ul>`;
    return h;
  }).join("");
  const autres = (await env.DB.prepare("SELECT * FROM articles WHERE ville = 'blog' AND statut = 'publie' AND id != ? ORDER BY (rubrique = ?) DESC, publie_le DESC LIMIT 3").bind(a.id, a.rubrique).all()).results;
  const corps = `<section><div class="wrap"><article class="page"><p class="fil"><a href="/">Accueil</a> › <a href="/blog">Actu &amp; blog</a> › ${esc(CAT_NOM[a.rubrique] || "Conseils")}</p>
<h1 style="font-size:clamp(28px,4vw,42px)">${esc(a.titre)}</h1><p style="font-size:19px;color:var(--doux)">${esc(a.chapo || "")}</p>${visuel(a)}${a.image ? `<p style="font-size:12.5px;color:var(--doux);margin-top:-8px">Image d'illustration générée par IA.</p>` : ""}
${html}${a.source_url ? `<div class="source">📰 <b>Source :</b> ${esc(a.source_nom || "")}. <a href="${esc(a.source_url)}" target="_blank" rel="noopener">Lire l'article d'origine →</a></div>` : ""}
<div class="carte" style="margin-top:26px"><b>Besoin d'un coup de main ?</b><span>Kokoricool s'en occupe, avec le sourire et des prix annoncés avant. <a href="/contact">Parlons-en →</a></span></div></article>
${autres.length ? `<h2 style="margin-top:40px">À lire aussi</h2><div class="blog-grille">${autres.map(carteArt).join("")}</div>` : ""}</div></section>`;
  const ld = { "@context": "https://schema.org", "@type": "BlogPosting", headline: a.titre.slice(0, 110), description: a.chapo || "", datePublished: String(a.publie_le).replace(" ", "T") + "Z", author: { "@type": "Organization", name: "Kokoricool" }, publisher: ORG(origine), mainEntityOfPage: origine + "/blog/" + a.slug, image: a.image ? origine + "/visuel/" + a.image : undefined };
  return gabarit({ titre: `${a.titre} · Kokoricool`, description: String(a.chapo || a.titre).slice(0, 158), chemin: "/blog/" + a.slug, corps, origine, ld });
}

export function pageContact(origine, q) {
  const corps = `<section class="hero"><div class="wrap"><p class="sur">Contact</p><h1>Parlons de votre projet</h1><p class="intro">Dites-nous en deux mots ce que vous voulez, on vous répond vite avec une proposition claire, prix compris.</p>
<form class="contact" method="post" action="/api/agence-contact"><input name="nom" placeholder="Votre nom" required maxlength="80"><input name="entreprise" placeholder="Votre entreprise" maxlength="100"><input name="email" type="email" placeholder="Votre e-mail" required maxlength="120"><input name="tel" placeholder="Votre téléphone (facultatif)" maxlength="30">
<select name="service"><option value="">Votre besoin</option>${SERVICES.map((s) => `<option value="${s.slug}"${q.get("service") === s.slug ? " selected" : ""}>${esc(s.nom)}</option>`).join("")}<option value="autre">Autre chose</option></select>
<input name="ville" placeholder="Votre ville" value="${esc((VILLES.find(([k]) => k === q.get("ville")) || [])[1] || "")}" maxlength="60"><textarea name="message" rows="5" placeholder="Votre projet en quelques mots" maxlength="2000"></textarea><input name="site_web" style="display:none" tabindex="-1" autocomplete="off">
<button class="btn" type="submit" style="border:0;cursor:pointer">Envoyer ma demande</button><small style="color:var(--doux)">Vos informations servent uniquement à vous répondre. Elles ne sont jamais revendues.</small></form></div></section>`;
  return gabarit({ titre: "Contact · Kokoricool, agence de communication", description: "Contactez Kokoricool, agence de communication 100 % française : devis gratuit pour votre site, votre référencement, vos visuels, vos réseaux sociaux ou vos campagnes.", chemin: "/contact", corps, origine });
}

export function plansDuSite(origine, arts) {
  const urls = ["/", "/blog", "/contact", "/agence-de-communication", ...SERVICES.map((s) => "/" + s.slug), ...SERVICES.flatMap((s) => VILLES.map(([v]) => `/${s.slug}/${v}`)), ...VILLES.map(([v]) => "/agence-de-communication/" + v), ...METIERS.map(([m]) => "/communication/" + m), ...arts.map((a) => "/blog/" + a.slug)];
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${origine}${u}</loc></url>`).join("")}</urlset>`;
}

// ===== Le blog automatique : 2 articles par jour (un conseil + une actu), dans le quota gratuit =====
export const SUJETS_BLOG = [
  ["site", "Combien coûte un site internet en 2026 ?"], ["seo", "Comment être premier sur Google quand on est une petite entreprise locale ?"], ["seo", "Comment avoir plus d'avis Google sans les acheter ?"],
  ["reseaux", "Combien coûte un community manager, et en a-t-on vraiment besoin ?"], ["visuel", "Quel prix pour un logo professionnel, et comment bien le choisir ?"], ["sms", "E-mailing ou SMS : que choisir pour faire revenir ses clients ?"],
  ["conseils", "Comment attirer des clients dans son commerce sans se ruiner ?"], ["site", "Faut-il vraiment un site internet quand on est artisan ?"], ["seo", "Fiche Google : les 10 réglages que presque personne ne fait"],
  ["reseaux", "Que publier sur Facebook quand on est un commerce de proximité ?"], ["pub", "Publicité Facebook : comment cibler uniquement sa ville ?"], ["pub", "Google Ads pour une petite entreprise : par où commencer ?"],
  ["emailing", "Newsletter : à quelle fréquence envoyer sans lasser ses clients ?"], ["emailing", "Les règles du RGPD pour envoyer des e-mails commerciaux"], ["sms", "SMS marketing : ce qui est autorisé et ce qui ne l'est pas"],
  ["auto", "5 automatisations qui font gagner une heure par jour à un commerçant"], ["auto", "Relancer un devis automatiquement : la méthode simple"], ["visuel", "Flyer ou carte de visite : ce qui marche encore en 2026"],
  ["site", "Site vitrine ou site e-commerce : que choisir ?"], ["seo", "Référencement local : comment apparaître dans la carte Google ?"], ["reseaux", "Instagram pour un restaurant : le guide pratique"],
  ["conseils", "Le calendrier marketing de l'année pour un commerçant"], ["conseils", "Comment répondre à un avis négatif sans perdre son calme"], ["site", "Les 7 erreurs qui font fuir les visiteurs d'un site internet"],
  ["auto", "Qu'est-ce que le marketing automation, expliqué simplement ?"], ["pub", "Quel budget pour une première campagne de publicité en ligne ?"], ["emailing", "Comment construire sa liste d'e-mails clients légalement"],
  ["visuel", "Charte graphique : à quoi ça sert pour une petite entreprise ?"], ["seo", "Blog d'entreprise : est-ce encore utile pour le référencement ?"], ["reseaux", "LinkedIn pour les artisans et les PME : vraiment utile ?"],
];
export const FLUX_BLOG = [
  ["Google Search Central (blog officiel)", "https://developers.google.com/search/blog/feed.xml"],
  ["CNIL", "https://www.cnil.fr/fr/rss.xml"],
  ["Blog du Modérateur", "https://www.blogdumoderateur.com/feed/"],
];
const CONSIGNE_BLOG = `Tu es rédacteur pour Kokoricool, agence de communication française au ton TAQUIN, PRO et BIEN FRANÇAIS (clins d'œil, expressions bien de chez nous, jamais vulgaire). Lecteurs : commerçants, artisans, TPE, sans jargon. Écris un article de blog utile et concret, en français, avec : un titre accrocheur (pas de piège à clics), un chapô de 2 phrases, puis 450 à 800 mots en 4 à 6 parties séparées par une ligne vide, chaque partie commençant par un intertitre « ## » seul sur sa ligne ; des listes à puces « - » quand c'est utile ; termine par une partie « ## En résumé » de 3 puces. N'invente AUCUN chiffre précis (prix, statistiques, pourcentages) : donne des fourchettes prudentes en disant « environ » ou « selon les cas », ou aucune. Pas de nom de marque concurrente. Réponds uniquement en JSON : {"titre":"...","chapo":"...","texte":"...","rubrique":"site|seo|visuel|reseaux|pub|emailing|sms|auto|actu|conseils","motcles":"3 mots-clés visuels en anglais pour une illustration"}. Dans le JSON, les retours à la ligne du texte s'écrivent \\n.`;
async function ecrireBlog(env, brut) {
  if (!(await iaDisponible(env, 120))) return null;
  for (const m of ["@cf/meta/llama-4-scout-17b-16e-instruct", "@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/meta/llama-3.3-70b-instruct-fp8-fast"]) {
    try { const r = await env.AI.run(m, { messages: [{ role: "system", content: CONSIGNE_BLOG }, { role: "user", content: brut.slice(0, 9000) }], max_tokens: 2600 });
      const t = typeof r.response === "object" ? JSON.stringify(r.response) : String(r.response || ""); const j = t.match(/\{[\s\S]*\}/); if (!j) continue;
      try { return JSON.parse(j[0]); } catch (e) { return JSON.parse(j[0].replace(/[\u0000-\u001f]+/g, " ")); } } catch (e) { console.log("blog IA " + m + " : " + String(e).slice(0, 100)); }
  }
  return null;
}
async function imageBlog(env, a) {
  if (!env.IMAGES || !(await iaDisponible(env, 220))) return null;
  const prompt = `Professional realistic photograph, magazine quality, warm natural light, wide 16:9 composition, subject centered and clearly recognizable: ${a.motcles || a.titre}. Small French business context (shop counter, workshop, cafe table, notebook and coffee, hands). If a screen appears it is turned away or completely blank. Absolutely no text, no letters, no words, no numbers, no logos, no signs, no recognizable faces.`;
  try { const r = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 6 }); if (!r || !r.image) return null;
    const cle = `art/blog-${a.id}-${Date.now().toString(36)}.jpg`; await env.IMAGES.put(cle, Uint8Array.from(atob(r.image), (c) => c.charCodeAt(0)), { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } }); return cle; } catch (e) { return null; }
}
async function publierBlog(env, ia, source) {
  if (!ia || !ia.titre || !ia.texte || String(ia.texte).length < 800) return null;
  let slug = slugify(ia.titre); if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = 'blog' AND slug = ?").bind(slug).first()) slug += "-" + Date.now().toString(36);
  const rub = CAT_NOM[ia.rubrique] ? ia.rubrique : "conseils";
  const ins = await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, publie_le, motcles) VALUES ('blog',?,?,?,?,?,?,?,'publie','robot:blog', datetime('now'), ?)")
    .bind(slug, source ? "actu" : rub, String(ia.titre).slice(0, 140), String(ia.chapo || "").slice(0, 400), String(ia.texte).replace(/\\n/g, "\n").slice(0, 12000), source ? source.nom : null, source ? source.lien : null, String(ia.motcles || "").slice(0, 200)).run();
  const a = { id: ins.meta.last_row_id, titre: ia.titre, motcles: ia.motcles };
  const img = await imageBlog(env, a); if (img) await env.DB.prepare("UPDATE articles SET image = ? WHERE id = ?").bind(img, a.id).run();
  return a.id;
}
const nettoieB = (t) => String(t || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;|&rsquo;/g, "’").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
export async function refaireImagesBlog(env) { let n = 0; for (const x of (await env.DB.prepare("SELECT id, titre, motcles FROM articles WHERE ville = 'blog' AND statut = 'publie'").all()).results) { const k = await imageBlog(env, x); if (k) { await env.DB.prepare("UPDATE articles SET image = ? WHERE id = ?").bind(k, x.id).run(); n++; } } return n; }
export async function robotBlog(env, force = false) {
  const jour = new Date().toISOString().slice(0, 10);
  const deja = await env.DB.prepare("SELECT count(*) n FROM articles WHERE ville = 'blog' AND origine = 'robot:blog' AND publie_le >= date('now')").first();
  if (!force && deja.n >= 2) return { n: 0, raison: "déjà 2 aujourd'hui" };
  let n = 0;
  // 1) Le conseil du jour : le prochain sujet SEO pas encore traité
  for (const [cat, q] of SUJETS_BLOG) {
    const cle = "blog-sujet:" + slugify(q);
    if (await env.DB.prepare("SELECT 1 FROM robot_vus WHERE cle = ?").bind(cle).first()) continue;
    const id = await publierBlog(env, await ecrireBlog(env, `Sujet de l'article (catégorie ${cat}) : ${q}\nÉcris le guide pratique qui répond le mieux à cette question pour un commerçant ou un artisan français.`), null);
    if (id) { n++; await env.DB.prepare("INSERT OR IGNORE INTO robot_vus (cle) VALUES (?)").bind(cle).run(); } // sujet gardé pour demain si le quota du jour est atteint
    break;
  }
  // 2) L'actu du marketing : un article d'une source fiable, réécrit avec nos mots et cité
  for (const [nom, url] of FLUX_BLOG) {
    if (n >= 2) break;
    let items = [];
    try { const x = await (await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; Kokoricool/1.0; +https://kokoricool.fr)" } })).text();
      items = (x.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/g) || []).map((b) => { const g = (t) => (b.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`)) || [])[1] || ""; return { titre: nettoieB(g("title")), lien: nettoieB(g("link")) || (b.match(/<link[^>]*href="([^"]+)"/) || [])[1] || "", date: new Date(nettoieB(g("pubDate") || g("published") || g("updated"))), texte: nettoieB(g("content:encoded") || g("description") || g("summary") || g("content")).slice(0, 5000) }; }); } catch (e) { continue; }
    for (const it of items.slice(0, 8)) {
      if (!it.titre || !it.lien || (it.date && Date.now() - it.date.getTime() > 10 * 864e5)) continue;
      const cle = "blog-actu:" + it.lien; if (await env.DB.prepare("SELECT 1 FROM robot_vus WHERE cle = ?").bind(cle).first()) continue;
      await env.DB.prepare("INSERT OR IGNORE INTO robot_vus (cle) VALUES (?)").bind(cle).run();
      if (!/google|seo|r[ée]f[ée]rencement|r[ée]seaux? sociaux|instagram|facebook|linkedin|tiktok|newsletter|e-?mailing|sms|prospection|publicit|marketing|site (web|internet)|e-?commerce|avis (clients|google)|cookies?/i.test(it.titre)) continue;
      if (/sant[ée]|m[ée]dic|h[ôo]pital|soins|patient|police|justice|cyberattaque|piratage|fuite de donn/i.test(it.titre + " " + it.texte.slice(0, 500))) continue;
      const id = await publierBlog(env, await ecrireBlog(env, `Actualité publiée par ${nom}. Écris NOTRE article Kokoricool à partir de ces faits : réécris entièrement avec tes mots (ne recopie aucune phrase), explique ce que ça change concrètement pour un commerçant ou une TPE, et ce qu'il doit faire. N'ajoute aucun fait absent du texte.\nTitre d'origine : ${it.titre}\nTexte : ${it.texte}`), { nom, lien: it.lien });
      if (id) { n++; break; }
    }
  }
  return { n, jour };
}
