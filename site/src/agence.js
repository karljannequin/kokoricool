import { visiteCorps } from "./visite.js";
import { realis2Corps } from "./realis2.js";
import { karl8Corps } from "./karl8.js";
import { accueil2Corps } from "./accueil2.js";
import { realisationsCorps } from "./realisations.js";
// ===== Kokoricool, l'agence de communication taquine, pro et 100 % française (Karl, 27/11/2026) =====
// Remplace le média local. Pages : accueil, services, service + ville (SEO local), métiers, blog (articles quotidiens automatiques), contact.
import { esc, slugify, LOGO_DETAILS, iaDisponible } from "./media.js";
import { VILLES_FR } from "./villes-fr.js";
import { corpsMetierSeo } from "./seo-metiers.js";
import { realis3Corps } from "./realis3.js";
import { accueil4Corps } from "./accueil4.js";

const TOUS_SERVICES = [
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
// Karl, 30/11/2026 : on ne garde en pages que les services réellement vendus ; les autres renvoient vers /panier (301).
export const SERVICES_RETIRES = ["creation-logo-identite-visuelle", "community-manager-reseaux-sociaux", "publicite-facebook-google-ads", "campagne-emailing", "sms-marketing", "marketing-automation"];
export const SERVICES = TOUS_SERVICES.filter((x) => !SERVICES_RETIRES.includes(x.slug));
export const VILLES = VILLES_FR.map(([slug, nom, dep, depn, region, pop, vois]) => [slug, nom, dep, depn, region, pop, vois]);
export const PROCHES = VILLES.slice(0, 8);
// Zone locale prioritaire (Karl, 01/12/2026 : « numéro un à Vendôme, Châteaudun et les alentours »)
export const ZONE = ["vendome", "chateaudun", "montoire-sur-le-loir", "saint-ouen-41", "naveil", "savigny-sur-braye", "cloyes-les-trois-rivieres", "bonneval", "brou", "mer", "saint-calais", "illiers-combray", "blois"];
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

export const LOGO = `<span class="lk"><span class="lk-b">Kokor</span><span class="lk-i">ı<span class="lk-d">${LOGO_DETAILS.hautparleur}</span></span><span class="lk-r">cool</span></span>`;
const CSS = `:root{--bleu:#0b2a8a;--rouge:#d7141a;--encre:#16203a;--doux:#5b6478;--fond:#f4f6fb;--trait:#e3e7f0}
*{box-sizing:border-box}body{margin:0;font:400 16px/1.6 Inter,system-ui,sans-serif;color:var(--encre);background:#fff}a{color:inherit}
.wrap{max-width:1060px;margin:0 auto;padding:0 20px}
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
.vis2{background:#fff;aspect-ratio:16/10;display:flex;align-items:center;justify-content:center;overflow:hidden}.vis2 img{width:100%;height:100%;object-fit:contain;display:block;transition:transform .5s}a.art:hover .vis2 img{transform:scale(1.04)}
.vis{position:relative;aspect-ratio:16/9;background:linear-gradient(135deg,#2a5be0,#0b2a8a) center/cover;container-type:size}.vis:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(9,26,82,0) 40%,rgba(9,26,82,.92))}
.vis .g-logo{position:absolute;left:3cqw;top:4cqh;z-index:2;background:#fff;border-radius:1.4cqw;padding:.25em .5em .1em;font:900 5.2cqw/1 Figtree,sans-serif;letter-spacing:-.04em;display:flex;align-items:baseline}.vis .g-logo .lk-d{width:.6em}
.vis .g-chien{position:absolute;right:2cqw;bottom:2cqh;z-index:3;width:22cqw;border-radius:2cqw;box-shadow:0 1cqw 3cqw rgba(0,0,0,.35);transform:rotate(4deg)}
.vis .g-fam{position:absolute;right:3cqw;top:4cqh;z-index:2;background:#d7141a;color:#fff;font:italic 900 4.4cqw/1 Figtree,sans-serif;padding:1.4cqw 2.4cqw;border-radius:1.2cqw;transform:rotate(-4deg)}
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
<div><h4>Nos services</h4><ul>${SERVICES.map((s) => `<li><a href="/${s.slug}">${esc(s.nom)}</a></li>`).join("")}<li><a href="/panier">Nos offres et prix</a></li><li><a href="/communication/commerces">Jeux-concours et fidélité</a></li><li><a href="/communication/restaurants">Commande en ligne sans commission</a></li><li><a href="/realisations">Nos réalisations</a></li></ul></div>
<div><h4>Agence de communication</h4><ul>${PROCHES.map(([v, n]) => `<li><a href="/agence-de-communication/${v}">Agence de communication à ${esc(n)}</a></li>`).join("")}</ul></div>
<div><h4>Création de site internet</h4><ul>${PROCHES.map(([v, n]) => `<li><a href="/creation-site-internet/${v}">Création de site à ${esc(n)}</a></li>`).join("")}</ul></div>
<div><h4>Par métier</h4><ul>${METIERS.map(([m, n]) => `<li><a href="/communication/${m}">${esc(n)}</a></li>`).join("")}<li><a href="/agence-de-communication">Toutes nos villes</a></li><li><a href="/blog">Actu &amp; blog</a></li><li><a href="/contact">Contact</a></li><li><a href="/mentions-legales">Mentions légales</a></li><li><a href="/cgv">CGV</a></li></ul></div>
</div>
<nav class="nos-sites" aria-label="Nos autres sites"><span>Nos sites :</span><a href="https://zebooster.fr/">ZeBooster</a><a href="https://controlator.fr/">Controlator</a><a href="https://www.speedypizz.fr/">Speedy Pizz &amp; Co</a><a href="https://hebergements-insolites-vendome.fr/">Hébergements insolites à Vendôme</a><a href="https://yellowtravaux.fr/">Yellow Travaux</a><a href="https://adopteunefranchise.fr/">Adopte une Franchise</a><a href="https://lamaisondesmarques.fr/">La Maison des Marques</a><a href="https://www.acquisitor.fr/">Acquisitor</a><a href="https://www.meddleygroup.fr/">Meddley</a></nav>
<div class="copy">© 2026 Kokoricool · une marque Meddley · Agence de communication 100 % française, basée à Vendôme (Loir-et-Cher). · <a href="/admin" rel="nofollow">🔒 Admin</a></div></div></footer>`;

export function gabarit({ titre, description, chemin, corps, origine, ld, image }) {
  const url = origine + chemin;
  image = image || "/visuel/photo/partage.jpg";
  if (chemin && chemin !== "/") { const fil = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: origine + "/" }, { "@type": "ListItem", position: 2, name: String(titre).split(" · ")[0], item: url }] }; ld = ld ? (Array.isArray(ld) ? [...ld, fil] : [ld, fil]) : fil; }
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titre)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(url)}">
<meta property="og:title" content="${esc(titre)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="Kokoricool">${image ? `<meta property="og:image" content="${esc(origine + image)}"><meta name="twitter:card" content="summary_large_image">` : ""}
<link rel="icon" href="/img/pin.webp"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@700;800;900&family=Inter:wght@400;600;700&family=Roboto+Condensed:wght@700;800&family=Kalam:wght@700&family=Caveat:wght@700&display=swap" rel="stylesheet">
<style>${CSS}</style>${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}</head><body>
<header class="top hd"><div class="hd-in">${chemin !== "/" ? `<button type="button" class="retour" aria-label="Revenir à la page précédente" onclick="if(history.length>1&&document.referrer.indexOf(location.host)>-1)history.back();else location.href='/'">←</button>` : ""}<div class="hd-lw"><a class="hd-logo" href="/" aria-label="Kokoricool, accueil">${LOGO}<span class="hd-base">La boîte de <b>kom</b> française <em>atypique</em>&nbsp;!</span></a></div>
<nav class="hd-nav"><a href="/"${chemin === "/" ? ' class="on"' : ""}>Accueil</a><a href="/#nos-metiers" class="hd-srv${SERVICES.some((x) => chemin.startsWith("/" + x.slug)) || chemin.startsWith("/communication/") ? " on" : ""}">Nos services</a><a href="/panier"${(chemin.startsWith("/offre") || chemin === "/panier") ? ' class="on"' : ""}>Nos offres</a><a href="/realisations"${chemin === "/realisations" ? ' class="on"' : ""}>Réalisations</a><a href="/blog"${chemin.startsWith("/blog") ? ' class="on"' : ""}>Actu &amp; Blog</a><a href="/vendome" class="hd-gz">Kokoricool Vendôme<sup>nouveau</sup></a><a href="/contact"${chemin === "/contact" ? ' class="on"' : ""}>Contact</a><a class="hd-cmd" href="/panier"><svg class="k8-fus" viewBox="0 0 24 24"><path d="M2 3h3l2.5 12h11l2.5-8H7"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/></svg><span class="hd-cl1">Commander</span><span class="hd-cl2">&nbsp;en ligne</span></a></nav><a class="hd-gzm" href="/vendome" aria-label="Kokoricool Vendôme">📰<span>&nbsp;Kokoricool Vendôme</span><sup>nouveau</sup></a><button type="button" class="hd-bg" aria-label="Ouvrir le menu" aria-expanded="false" onclick="var h=this.closest('header'),o=h.classList.toggle('ouvert');this.setAttribute('aria-expanded',o)"><i></i><i></i><i></i></button></div><div class="hd-mob">${[["/","Accueil"],["/#nos-metiers","Nos services"],["/panier","Nos offres"],["/realisations","Réalisations"],["/blog","Actu &amp; Blog"],["/vendome","📰 Kokoricool Vendôme"],["/contact","Contact"],["/panier","🛒 Commander en ligne"]].map(([u,t])=>`<a href="${u}"${u===chemin||(u!=="/"&&u.length>2&&chemin.startsWith(u))?' class="on"':""} onclick="this.closest('header').classList.remove('ouvert')">${t}</a>`).join("")}</div></header><script>addEventListener("DOMContentLoaded",function(){if(location.pathname!=="/")return;var h=document.querySelector("header.hd"),s=document.getElementById("nos-metiers");if(!h||!s)return;function set(on){h.querySelectorAll('a[href="/"],a[href="/#nos-metiers"]').forEach(function(a){var srv=a.getAttribute("href")!=="/";a.classList.toggle("on",srv?on:!on)})}function chk(){var r=s.getBoundingClientRect();set(r.top<innerHeight*.5&&r.bottom>innerHeight*.3)}addEventListener("scroll",chk,{passive:true});addEventListener("hashchange",chk);h.addEventListener("click",function(e){var a=e.target.closest('a[href="/#nos-metiers"]');if(a)setTimeout(function(){set(true)},50)});chk()});</script>
<style>header.hd{background:#fff;border-bottom:1px solid #eef1f6;position:sticky;top:0;z-index:50}.hd-in{max-width:1320px;margin:0 auto;padding:0 22px;height:86px;display:flex;align-items:center;gap:16px}
.hd-lw{position:relative;margin-right:auto;display:flex}.hd-logo{text-decoration:none;display:flex;flex-direction:column;align-items:flex-start;line-height:1}.hd-plus{position:absolute;left:calc(100% + 10px);top:4px;white-space:nowrap;background:#e8141c;color:#fff;text-decoration:none;font:800 12px/1 Figtree,sans-serif;padding:6px 10px 7px;border-radius:7px;transform:rotate(-6deg);box-shadow:3px 3px 0 #0b1a3f;transition:transform .2s}.hd-plus:hover{transform:rotate(-3deg) scale(1.05)}@media (max-width:1270px){.hd-plus{left:calc(100% + 6px);top:6px;font-size:10.5px;padding:5px 8px 6px}}@media (max-width:520px){.hd-plus{display:none}}.hd-logo .lk{font-size:40px}.hd-base{display:block;margin-top:5px;font:800 13.5px Figtree,sans-serif;color:#0b1a3f;white-space:nowrap;letter-spacing:-.01em}.hd-base b{color:#e8141c;font-weight:900}.hd-base em{font:700 1.45em/1 Caveat,cursive;color:#e8141c;position:relative;display:inline-block;padding:0 1px;margin-left:1px}.hd-base em:after{content:"";position:absolute;left:-2px;right:-1px;bottom:-3px;height:2.5px;border-radius:2px;background:#e8141c;transform:rotate(-2.5deg)}
.hd-nav{display:flex;align-items:center;gap:24px}.hd-nav a{color:#0b1a3f;text-decoration:none;font:700 16px Figtree,sans-serif;padding:6px 0;border-bottom:3px solid transparent;white-space:nowrap}.hd-nav a.on{border-color:#d7141a}.hd-nav a:hover{color:#d7141a}
.hd-nav a.hd-cmd{display:inline-flex;align-items:center;gap:9px;background:#e8141c;color:#fff;border:0;padding:12px 20px;border-radius:999px;box-shadow:0 8px 18px rgba(215,20,26,.3);font-weight:800}.hd-nav a.hd-cmd:hover{background:#c40f15;color:#fff}.hd-cl2{margin-left:-9px}
.hd-gzm{display:none}@media (max-width:1270px){.hd-gzm{display:inline-flex;align-items:center;position:relative;margin-right:12px;padding:9px 14px;border:1.5px solid #e3e7ef;border-radius:999px;color:#0b1a3f;text-decoration:none;font:800 14px Figtree,sans-serif;white-space:nowrap}.hd-gzm sup{position:absolute;top:-8px;right:-6px;background:#d7141a;color:#fff;font:800 8.5px Figtree,sans-serif;text-transform:uppercase;padding:2px 5px;border-radius:6px;transform:rotate(6deg)}}@media (max-width:760px){.hd-gzm{width:44px;height:44px;padding:0;justify-content:center;font-size:20px;margin:0 8px}.hd-gzm span{display:none}}@media (max-width:420px){.hd-gzm{width:36px;height:36px;font-size:16px;margin:0 3px 0 0}.hd-gzm sup{font-size:7.5px;right:-8px}}@media (max-width:370px){.hd-in{padding:0 8px!important;gap:6px!important}.retour{width:36px!important;height:36px!important}.hd-bg{width:38px!important;height:38px!important;flex-basis:38px!important}.hd-gzm{margin:0 2px 0 -4px!important}}.hd-nav a.hd-gz{position:relative}.hd-nav a.hd-gz sup{position:absolute;top:-9px;right:-14px;background:#d7141a;color:#fff;font:800 9px Figtree,sans-serif;letter-spacing:.04em;text-transform:uppercase;padding:2px 5px;border-radius:6px;transform:rotate(6deg)}
.k8-fus{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.retour{flex:none;width:46px;height:46px;border-radius:50%;border:2.5px solid #0b1a3f;background:#fff;color:#0b1a3f;font:800 22px/1 Figtree,sans-serif;cursor:pointer;box-shadow:3px 3px 0 #0b1a3f;transition:transform .2s,background .2s,color .2s}.retour:hover{background:#0b1a3f;color:#fff;transform:translateY(-2px)}
.hd-bg{display:none;width:44px;height:44px;flex:0 0 44px;border:1.5px solid #e3e7ef;border-radius:12px;background:#fff;cursor:pointer;padding:0;flex-direction:column;align-items:center;justify-content:center;gap:5px}.hd-bg i{display:block;width:20px;height:2.5px;border-radius:2px;background:#0b1a3f;transition:transform .25s,opacity .2s}.hd.ouvert .hd-bg i:nth-child(1){transform:translateY(7.5px) rotate(45deg)}.hd.ouvert .hd-bg i:nth-child(2){opacity:0}.hd.ouvert .hd-bg i:nth-child(3){transform:translateY(-7.5px) rotate(-45deg)}.hd-mob{display:none}@media (max-width:1270px){.hd-bg{display:flex}.hd.ouvert .hd-mob{display:block;position:absolute;left:0;right:0;top:100%;background:#fff;border-bottom:1px solid #eef1f6;box-shadow:0 18px 30px rgba(11,26,63,.12);padding:6px 22px 14px}.hd-mob a{display:block;padding:14px 2px;border-bottom:1px solid #f0f2f7;color:#0b1a3f;text-decoration:none;font:800 18px Figtree,sans-serif}.hd-mob a:last-child{border-bottom:0}.hd-mob a.on{color:#e8141c}}@media (max-width:1270px){.hd-nav a:not(.hd-cmd){display:none}.hd-in{height:72px}.hd-logo .lk{font-size:30px}.hd-base{font-size:10.5px}.hd-nav a.hd-cmd{padding:10px 14px;font-size:14px}}
@media (max-width:520px){.hd-cl2{display:none}.hd-bg{width:40px;height:40px;flex-basis:40px}.hd-nav a.hd-cmd{padding:0;width:42px;height:42px;justify-content:center;gap:0}.hd-cl1{display:none}.hd.ouvert .hd-mob{padding:4px 16px 12px}.hd-in{padding:0 12px;gap:10px}.hd-logo .lk{font-size:26px}.retour{width:40px;height:40px;font-size:19px}}</style>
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
fetch('/api/cocorico',{method:'POST'}).catch(function(){});},true);})();</script><a class="wa" href="https://wa.me/33610174626?text=${encodeURIComponent("Bonjour Kokoricool, je voudrais parler de mon projet.")}" target="_blank" rel="noopener" aria-label="Nous écrire sur WhatsApp"><span class="wa-b">Une question ? <b>On répond sur WhatsApp</b></span><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.8 2 6.8L3.4 29l6.6-1.7c1.9 1 4 1.6 6.1 1.6 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.5c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-3.9 1 1-3.8-.3-.4c-1.1-1.7-1.7-3.7-1.7-5.7C5.3 10 10.1 5.3 16 5.3S26.7 10 26.7 15.8 21.9 26.5 16 26.5zm5.9-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.1 1.3 3.4c.2.2 2.3 3.5 5.6 4.9.8.3 1.4.5 1.9.7.8.2 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.2-.6-.4z"/></svg></a>
<style>.wa{position:fixed;right:18px;bottom:18px;z-index:65;display:flex;align-items:center;gap:10px;text-decoration:none}.wa svg{width:58px;height:58px;padding:12px;border-radius:50%;background:#25d366;box-shadow:0 10px 24px rgba(37,211,102,.4);flex:0 0 auto;transition:transform .2s}.wa:hover svg{transform:scale(1.08)}.wa-b{background:#fff;color:#0b1a3f;font:600 13.5px/1.25 Figtree,sans-serif;padding:9px 13px;border-radius:14px;box-shadow:0 8px 22px rgba(11,26,63,.16);opacity:0;transform:translateX(10px);transition:opacity .25s,transform .25s;pointer-events:none;white-space:nowrap}.wa-b b{display:block;font-weight:800}.wa:hover .wa-b{opacity:1;transform:none}@media (max-width:700px){.wa{right:12px;bottom:12px}.wa svg{width:52px;height:52px;padding:11px}.wa-b{display:none}}@media (max-width:900px){body:has(.nx-bar) .wa{bottom:84px;right:auto;left:12px}}</style></body></html>`;
}

const ORG = (origine) => ({ "@context": "https://schema.org", "@type": "ProfessionalService", "@id": origine + "/#agence", name: "Kokoricool", alternateName: "Kokoricool, la boîte de kom française atypique", url: origine + "/", logo: origine + "/img/pin.webp", image: origine + "/visuel/photo/partage.jpg", priceRange: "€€", address: { "@type": "PostalAddress", streetAddress: "55 faubourg Chartrain", postalCode: "41100", addressLocality: "Vendôme", addressRegion: "Centre-Val de Loire", addressCountry: "FR" }, areaServed: [{ "@type": "City", name: "Vendôme" }, { "@type": "AdministrativeArea", name: "Loir-et-Cher" }, { "@type": "AdministrativeArea", name: "Eure-et-Loir" }, { "@type": "Country", name: "France" }], founder: { "@type": "Person", name: "Karl Jannequin" }, parentOrganization: { "@type": "Organization", name: "Meddley" }, knowsAbout: ["Création de site internet", "Site avec commande en ligne", "Référencement naturel SEO", "Référencement local Google", "Fiche Google et avis clients", "Jeux-concours par QR code", "Fidélisation client", "Création de marque et charte graphique", "Communication atypique"], description: "Kokoricool, agence de communication 100 % française basée à Vendôme : création de sites internet dès 490 € HT, référencement Google et IA, e-réputation, jeux-concours par QR code, fidélisation et campagnes atypiques." });
const SITEWEB = (origine) => ({ "@context": "https://schema.org", "@type": "WebSite", "@id": origine + "/#site", name: "Kokoricool", url: origine + "/", inLanguage: "fr-FR", publisher: { "@id": origine + "/#agence" } });
const carteArt = (a) => `<a class="art" href="/blog/${a.slug}">${visuel(a)}<h3>${esc(a.titre)}</h3><p>${esc(a.chapo || "")}</p></a>`;
export const visuel = () => ""; // Karl, 29/11/2026 : « ça dégage les visuels des blog actu » : plus aucune image sur le blog
export const CAT_NOM = { site: "Sites internet", seo: "Référencement", visuel: "Visuels", reseaux: "Réseaux sociaux", pub: "Publicité", emailing: "E-mailing", sms: "SMS", auto: "Automatisation", actu: "Actu marketing", conseils: "Conseils", ville: "Ma ville" };

const LOOPING = `<section class="lp"><div class="lp-in"><div class="lp-img"><img src="/visuel/photo/chien-debout.webp?v=1" alt="Looping, la mascotte des bureaux Kokoricool" width="716" height="690" loading="lazy"></div><div class="lp-tx"><p class="lp-sur">La mascotte de la maison</p><h2>Salut, moi c'est <em>Looping</em>&nbsp;!</h2><p>La mascotte des bureaux Kokoricool. L'équipe adore me déguiser. Moi, ça me gonfle… Mais bon, je ne vais pas me plaindre : friandises à volonté, salon privé sous le bureau et 13<sup>e</sup> mois en croquettes. Alors je les laisse faire&nbsp;!</p><p class="lp-fin">Au plaisir de vous gueuler dessus quand vous passerez nous voir, et bienvenue d'avance&nbsp;!!</p></div></div></section>
<style>.lp{padding:60px 16px 10px}.lp-in{max-width:980px;margin:0 auto;display:grid;grid-template-columns:300px 1fr;gap:40px;align-items:center;background:#f5f6fa;border-radius:28px;padding:30px 40px}
.lp-img img{width:100%;height:auto;display:block;mix-blend-mode:multiply;clip-path:inset(1.5%)}.lp-sur{font:800 12.5px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d7141a;margin:0 0 8px}
.lp h2{font:900 clamp(26px,3vw,36px)/1.1 Figtree,sans-serif;color:#0b1a3f;margin:0 0 12px}.lp h2 em{color:#d7141a}.lp p{font:500 17px/1.6 Figtree,sans-serif;color:#2b3550;margin:0 0 10px}.lp .lp-fin{font:italic 800 18px/1.4 Figtree,sans-serif;color:#0b1a3f}
@media (max-width:760px){.lp-in{grid-template-columns:1fr;gap:10px;padding:24px 20px;text-align:center}.lp-img{max-width:220px;margin:0 auto}}</style>`;
export async function pageAccueil(env, origine, variante = false) {
  const arts = (await env.DB.prepare("SELECT * FROM articles WHERE ville = 'blog' AND statut = 'publie' ORDER BY publie_le DESC LIMIT 3").all()).results;
  const cpt = Number((await env.DB.prepare("SELECT valeur FROM cache WHERE cle = 'cocorico'").first())?.valeur || 0);
  const MEGA = LOGO_DETAILS.hautparleur;
  const corps = `<div id="intro" aria-hidden="true"><div class="i2"><div class="i2-chien" role="button" tabindex="0" aria-label="Le chien Kokoricool : touchez-le !"><img src="/visuel/photo/chien-danse.webp?v=1" alt=""><span class="i2-bul" hidden></span><svg class="i2-pipi" viewBox="0 0 200 120" aria-hidden="true"><defs><linearGradient id="pj" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe46b"/><stop offset=".6" stop-color="#f7c400"/><stop offset="1" stop-color="#e8ad00"/></linearGradient></defs><path class="jet-o" d="M8 30 C60 2 118 8 148 96" fill="none" stroke="rgba(232,173,0,.35)" stroke-width="9" stroke-linecap="round"/><path class="jet" d="M8 30 C60 2 118 8 148 96" fill="none" stroke="url(#pj)" stroke-width="5" stroke-linecap="round"/><path class="jet-r" d="M14 26 C60 2 112 8 140 80" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="6 14"/><g class="gouttes" fill="#f7c400"><circle cx="150" cy="100" r="4"/><circle cx="160" cy="95" r="3"/><circle cx="141" cy="97" r="2.6"/><circle cx="168" cy="102" r="2"/><circle cx="146" cy="92" r="2"/></g></svg></div><div class="i2-sol"></div>
<div class="i2-logo">${LOGO}</div><p class="i2-base">La boîte de <b>kom</b> française <span>atypique</span>&nbsp;!</p><button id="intro-passer" type="button">Accéder au site <i>→</i></button><p class="i2-aide">Psst… touchez le chien !</p></div></div>
<style>
#intro{position:fixed;inset:0;z-index:100;background:#fff;overflow:hidden;transition:opacity .7s,visibility .7s}
#intro.fini{visibility:hidden;transition:visibility 0s 1.1s}
#intro:after{content:"";position:absolute;inset:0;background:#d7141a;transform:translateX(-101%);z-index:8;pointer-events:none}
#intro.sort:after{animation:i2-rideau 1.1s cubic-bezier(.7,0,.25,1) forwards}
@keyframes i2-rideau{0%{transform:translateX(-101%)}45%,55%{transform:translateX(0)}100%{transform:translateX(101%)}}
#intro.sort .i2-chien{animation:i2-saut .6s cubic-bezier(.5,-0.4,.8,.6) forwards}
@keyframes i2-saut{to{transform:translate(60vw,-40vh) rotate(25deg) scale(.6)}}
#intro.sort .i2{animation:i2-cache .1s .5s forwards}@keyframes i2-cache{to{opacity:0}}
#intro.sort{background:transparent;transition:background 0s .55s}
#intro-passer{margin-top:3vh;border:0;background:linear-gradient(180deg,#f0222a,#c90e15);color:#fff;font:800 clamp(17px,2vw,22px) Figtree,sans-serif;padding:15px 34px;border-radius:999px;cursor:pointer;box-shadow:0 12px 26px rgba(215,20,26,.35);opacity:0;animation:i2-fade .7s 3s both;transition:transform .2s}
#intro-passer:hover{transform:translateY(-3px)}#intro-passer i{font-style:normal}
.i2-aide{margin:1.4vh 0 0;font:italic 700 14px Figtree,sans-serif;color:#9aa3b5;animation:i2-fade .7s 3.6s both}
.i2-chien{cursor:pointer;position:relative;-webkit-tap-highlight-color:transparent}
.i2-chien img{transition:transform .6s cubic-bezier(.3,1.4,.5,1)}
.i2-chien.arrete img{animation:none}
.i2-bul{position:absolute;left:84%;top:4%;z-index:3;width:max-content;max-width:min(260px,38vw);background:#fff;color:#0b1a3f;font:italic 900 clamp(16px,2.4vh,24px)/1.1 Figtree,sans-serif;text-transform:uppercase;letter-spacing:-.01em;padding:14px 18px;border:3.5px solid #0b1a3f;border-radius:26px 30px 24px 28px/30px 24px 30px 26px;box-shadow:6px 6px 0 #0b1a3f;transform:rotate(-3deg);pointer-events:none;text-align:center}
.i2-bul:before,.i2-bul:after{content:"";position:absolute;left:-22px;bottom:16px;width:0;height:0;border-style:solid}
.i2-bul:before{border-width:12px 26px 12px 0;border-color:transparent #0b1a3f transparent transparent;left:-27px}
.i2-bul:after{border-width:8px 20px 8px 0;border-color:transparent #fff transparent transparent;bottom:20px;left:-18px}
.i2-bul.on{animation:i2-bul .45s cubic-bezier(.2,1.8,.4,1)}@keyframes i2-bul{from{transform:scale(0) rotate(-14deg);opacity:0}}

@media (max-width:700px){.i2-chien{margin-top:9vh}.i2-bul{left:auto;right:-2%;top:-15%;max-width:62vw;font-size:15px;padding:10px 14px}.i2-bul:before{left:18%;bottom:-24px;border-width:26px 10px 0 10px;border-color:#0b1a3f transparent transparent transparent}.i2-bul:after{left:calc(18% + 4px);bottom:-17px;border-width:19px 6px 0 6px;border-color:#fff transparent transparent transparent}}
.i2-chien.dos img{transform:scaleX(-1);animation:i2-frit .25s ease-in-out infinite alternate}
@keyframes i2-frit{from{transform:scaleX(-1) rotate(-5deg)}to{transform:scaleX(-1) rotate(5deg)}}
.i2-pipi{position:absolute;left:48.6%;top:80%;width:36%;opacity:0;pointer-events:none;z-index:2}
.i2-chien.pipi .i2-pipi{opacity:1;transition:opacity .2s .35s}
.i2-pipi .jet,.i2-pipi .jet-o{transform-origin:4% 25%;animation:i2-ondule .18s ease-in-out infinite alternate}
.i2-pipi .jet-r{animation:i2-jet .25s linear infinite}@keyframes i2-jet{to{stroke-dashoffset:-20}}
@keyframes i2-ondule{from{transform:rotate(-1.2deg) scaleY(.98)}to{transform:rotate(1.2deg) scaleY(1.02)}}
.i2-pipi .gouttes circle{animation:i2-goutte .5s ease-out infinite}.i2-pipi .gouttes circle:nth-child(2){animation-delay:.1s}.i2-pipi .gouttes circle:nth-child(3){animation-delay:.2s}.i2-pipi .gouttes circle:nth-child(4){animation-delay:.3s}.i2-pipi .gouttes circle:nth-child(5){animation-delay:.4s}
@keyframes i2-goutte{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--gx,6px),-16px);opacity:0}}
.i2-ecran{position:absolute;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.9) 0 18%,rgba(255,226,90,.55) 30%,rgba(232,173,0,.35) 70%,rgba(232,173,0,.15));box-shadow:inset -2px -3px 4px rgba(180,130,0,.35),0 2px 4px rgba(0,0,0,.08);pointer-events:none;z-index:7;animation:i2-ploc .35s cubic-bezier(.2,1.6,.4,1) both,i2-coule 2.8s .6s ease-in forwards}
@keyframes i2-ploc{from{transform:scale(0)}}
@keyframes i2-coule{to{transform:translateY(60px) scaleY(1.25);opacity:0}}
.i2-chien.pipi img{transform:none}
.i2-chien.grrr img{animation:i2-grrr .12s linear 6;transform:scale(1.12)}
@keyframes i2-grrr{0%,100%{transform:scale(1.12) translateX(0)}50%{transform:scale(1.12) translateX(6px)}}
.i2-chien.pop img{animation:i2-tada .5s cubic-bezier(.2,1.6,.4,1)}@keyframes i2-tada{0%{transform:scale(.9)}60%{transform:scale(1.06) rotate(-2deg)}100%{transform:none}}
.i2-z{position:absolute;right:14%;top:22%;font:700 clamp(26px,4vh,44px) Caveat,cursive;color:#0b2a8a;opacity:0;transition:opacity .3s}
.i2-chien.couche .i2-z{opacity:1;animation:i2-zz 1.6s ease-in-out infinite}
@keyframes i2-zz{50%{transform:translate(8px,-12px) rotate(-8deg)}}
.i2{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:20px;text-align:center}
.i2-chien{width:min(58vh,92vw);aspect-ratio:716/690;animation:i2-arrive 1.3s cubic-bezier(.2,1.3,.4,1) both}
.i2-chien img{width:100%;height:100%;display:block;mix-blend-mode:multiply;-webkit-mask:radial-gradient(closest-side,#000 82%,transparent 100%);mask:radial-gradient(closest-side,#000 82%,transparent 100%);animation:i2-hop .8s 1.3s ease-in-out infinite}
@keyframes i2-arrive{0%{transform:translateX(-80vw) rotate(-25deg)}55%{transform:translateX(4vw) rotate(8deg)}75%{transform:translateX(-1.5vw) rotate(-3deg)}100%{transform:none}}
@keyframes i2-hop{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-14px) rotate(-4deg)}50%{transform:translateY(0) rotate(0)}75%{transform:translateY(-10px) rotate(4deg)}}
.i2-sol{width:min(40vh,64vw);height:14px;margin-top:-10px;border-radius:50%;background:radial-gradient(closest-side,rgba(11,26,63,.18),transparent);animation:i2-ombre .8s 1.3s ease-in-out infinite,i2-fade .6s .8s both}
@keyframes i2-ombre{25%,75%{transform:scaleX(.8);opacity:.7}}
.i2-logo{margin-top:.5vh;opacity:0;animation:i2-pop .8s 1.4s cubic-bezier(.2,1.6,.4,1) both}
.i2-logo .lk{font-size:clamp(48px,min(8vw,11vh),120px)}
@keyframes i2-pop{0%{opacity:0;transform:scale(.4) rotate(-6deg)}100%{opacity:1;transform:none}}
.i2-base{margin:1.4vh 0 0;font:800 clamp(18px,2.4vw,34px)/1.2 Figtree,sans-serif;color:#0b1a3f;animation:i2-fade .7s 2.1s both}
.i2-base b{color:#d7141a}.i2-base span{position:relative;font:700 1.25em Caveat,cursive;color:#d7141a;display:inline-block;transform:rotate(-4deg)}
.i2-base span:after{content:"";position:absolute;left:-4%;right:-4%;bottom:-.05em;height:.16em;border-radius:99px;background:#d7141a;transform:scaleX(0);transform-origin:left;animation:i2-trait .6s 2.7s cubic-bezier(.6,0,.2,1) forwards}
@keyframes i2-trait{to{transform:scaleX(1) rotate(-2deg)}}
@keyframes i2-fade{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
body.entree .mz,body.entree .k8n{animation:i2-fade .8s both}
@media (prefers-reduced-motion:reduce){#intro{display:none}}
</style>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" rel="stylesheet">
<script>(function(){var i=document.getElementById('intro');var vu=false;try{vu=sessionStorage.getItem('kk_intro')}catch(e){}
var T=[];function fin(){T.forEach(clearTimeout);if(i.classList.contains('sort'))return;i.classList.add('sort');setTimeout(function(){i.classList.add('fini')},50);document.documentElement.style.overflow='';document.body.classList.add('entree');try{sessionStorage.setItem('kk_intro','1')}catch(e){}setTimeout(function(){i.remove()},1200)}
if(vu){i.remove();return}document.documentElement.style.overflow='hidden';document.getElementById('intro-passer').onclick=fin;
var C=i.querySelector('.i2-chien'),IM=C.querySelector('img');function arrete(){if(et)return;C.classList.add('arrete');IM.src='/visuel/photo/chien-debout.webp?v=1'}
T.push(setTimeout(arrete,4300));T.push(setTimeout(function(){if(!et)bulle('Tape ici !')},1400));
var et=0,B=C.querySelector('.i2-bul'),ETATS=[
['chien-debout','arrete','Tape ici !'],['chien-danse','','Encore ?'],['chien-debout','arrete','Encore ?'],['chien-doigts','arrete pose','Tadaaa !'],
['chien-debout','arrete dos','Ma queue qui frétille !'],['chien-debout','arrete pipi','Hé ouais, fallait pas me chercher\u00a0!']];
var BT;function bulle(t,suite){clearTimeout(BT);if(suite)BT=setTimeout(function(){bulle(suite===true?'Encore ?':suite)},suite===true?1600:2200);if(!t){B.hidden=true;return}B.textContent=t;B.hidden=false;B.classList.remove('on');void B.offsetWidth;B.classList.add('on')}
function gouttes(){for(var k=0;k<9;k++)(function(k){setTimeout(function(){var d=document.createElement('span');d.className='i2-ecran';var t=10+Math.random()*26;d.style.width=t+'px';d.style.height=t*1.15+'px';d.style.left=(5+Math.random()*90)+'vw';d.style.top=(5+Math.random()*80)+'vh';i.appendChild(d);setTimeout(function(){d.remove()},3600)},250+k*140)})(k)}
function tape(){et=et+1>=ETATS.length?1:et+1;var e=ETATS[et];IM.src='/visuel/photo/'+e[0]+'.webp?v=1';C.className='i2-chien '+e[1];bulle(e[2],e[1].indexOf('pipi')>-1?'Allez stop, faut aller voir le site maintenant\u00a0^^':e[2]!=='Encore ?');C.classList.add('pop')}
C.onclick=tape;C.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tape()}};})();</script>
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
${variante >= 2 ? accueil4Corps(variante === 3) + `<div id="contact">${contactForm(new URLSearchParams(), "h2")}</div>` : variante ? karl8Corps(true, "grille2").replace(/<h1 style="position:absolute[\s\S]*?<\/h1>/, "") + `` + LOOPING + `` : karl8Corps(true, "liste")}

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
${variante >= 2 ? "" : variante ? realis3Corps() : visiteCorps(true)}
${variante < 2 && arts.length ? `<section class="bl-acc"><div class="wrap"><h2 class="bl-h">Actu &amp; Blog<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 C80 4 200 2 296 8" fill="none" stroke="#e8141c" stroke-width="7" stroke-linecap="round"/></svg></h2><p class="bl-s">Des conseils de com concrets, tous les jours. Gratuits, évidemment.</p><div class="blog-grille">${arts.map(carteArt).join("")}</div><p class="bl-t"><a href="/blog">Tout le blog →</a></p></div></section><style>.bl-acc{padding:110px 0 60px;background:#fff}.bl-h{position:relative;width:fit-content;margin:0;font:italic 900 clamp(28px,3vw,44px)/1 Figtree,sans-serif;color:#0b1a3f}.bl-h svg{position:absolute;left:28%;bottom:-.2em;width:70%;height:.2em}.bl-s{margin:16px 0 26px;font:600 17px Figtree,sans-serif;color:#5b6478}.bl-t a{display:inline-block;margin-top:22px;font:800 16px Figtree,sans-serif;color:#e8141c;text-decoration:none}@media (max-width:700px){.bl-acc{padding:70px 0 40px}}</style>` : ""}

`;
  return gabarit({ titre: "Kokoricool · Agence de communication à Vendôme et partout en France", description: "Boîte de kom à Vendôme : sites internet, référencement Google, fidélisation. Découvrez aussi Kokoricool Vendôme : commerçants, artisans, assos et infos pratiques.", chemin: "/", corps, origine, ld: [ORG(origine), SITEWEB(origine)] });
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

// Contenu local renforcé pour nos deux villes (Karl, 30/11/2026 : passer devant à Vendôme et Châteaudun). Faits vérifiables seulement.
const LOCAL = {
  vendome: { court: "Kokoricool est une agence de communication installée à Vendôme (55 faubourg Chartrain). On crée des sites internet dès 490 € HT, on soigne votre fiche Google et vos avis, et on installe des jeux-concours par QR code pour faire revenir vos clients. Prix annoncés avant, et on peut se voir en vrai.",
    txt: ["Être une agence de com à Vendôme, c'est connaître les commerçants, artisans et restaurateurs du Vendômois, et leurs clients. Notre premier terrain d'essai, ce sont nos propres entreprises : les Hébergements insolites à Vendôme et notre pizzeria utilisent tous les jours les sites et outils que nous vendons.", "Nous travaillons avec les entreprises de Vendôme et de tout le Vendômois : Montoire-sur-le-Loir, Savigny-sur-Braye, Fréteval, Morée, Selommes, Saint-Amand-Longpré, Naveil, Villiers-sur-Loir, Saint-Ouen, Areines, Lunay, Mazangé, et plus loin Blois, Châteaudun, Saint-Calais et Vendôme Agglomération. Et avec des clients partout en France, à distance."],
    faq: [["Y a-t-il une agence de communication à Vendôme ?", "Oui, Kokoricool est une agence de communication basée à Vendôme, 55 faubourg Chartrain. Elle crée des sites internet, gère le référencement Google, les avis clients et les jeux-concours pour les entreprises du Vendômois."], ["Combien coûte un site internet à Vendôme ?", "Chez Kokoricool, un site classique coûte 490 € HT puis 29 € HT par mois ; avec commande en ligne, 990 € HT puis 49 € HT par mois, sans commission sur vos ventes."], ["Peut-on vous rencontrer ?", "Oui, nous sommes à Vendôme : on peut se voir pour parler de votre projet."], ["Cherchez-vous une boîte de com, une agence marketing ou une agence web à Vendôme ?", "Kokoricool fait les trois : boîte de com pour votre image (logo, charte, campagnes), agence marketing pour attirer des clients (Google, avis, jeux-concours, fidélisation) et agence web pour votre site internet, avec un seul interlocuteur à Vendôme."], ["Intervenez-vous autour de Vendôme ?", "Oui : Montoire-sur-le-Loir, Saint-Ouen, Naveil, Savigny-sur-Braye, Fréteval, Morée, Selommes, Saint-Amand-Longpré, Saint-Calais et tout le Vendômois, sur place ou à distance."]] },
  chateaudun: { court: "Kokoricool accompagne les entreprises de Châteaudun et du Dunois : sites internet dès 490 € HT, fiche Google et avis clients, jeux-concours par QR code. Notre agence est à Vendôme, à 36 km : on peut se voir, et les prix sont annoncés avant.",
    txt: ["Commerçants, artisans, restaurateurs de Châteaudun : vos clients vous cherchent d'abord sur Google et sur leur téléphone. Nous faisons en sorte qu'ils vous trouvent, qu'ils vous fassent confiance (avis, site soigné) et qu'ils reviennent (jeux, fidélité).", "Nous travaillons avec les entreprises de Châteaudun, Cloyes-les-Trois-Rivières, Bonneval et des alentours, et avec des clients partout en France à distance."],
    faq: [["Quelle agence de communication pour une entreprise de Châteaudun ?", "Kokoricool, agence de communication basée à Vendôme à 36 km, accompagne les entreprises de Châteaudun : site internet, référencement Google local, avis clients et jeux-concours."], ["Combien coûte un site internet à Châteaudun ?", "Un site classique coûte 490 € HT puis 29 € HT par mois ; avec commande en ligne, 990 € HT puis 49 € HT par mois, sans commission sur vos ventes."], ["Faut-il se déplacer ?", "Non, tout peut se faire à distance. Et si vous préférez, on peut se rencontrer : Vendôme n'est qu'à 36 km."], ["Une boîte de com ou une agence marketing pour Châteaudun ?", "Kokoricool est à la fois boîte de com, agence marketing et agence web : site internet, référencement Google, avis clients, jeux-concours et campagnes originales pour les entreprises de Châteaudun et du Dunois."], ["Intervenez-vous autour de Châteaudun ?", "Oui : Cloyes-les-Trois-Rivières, Bonneval, Brou, Illiers-Combray, Marboué et tout le Dunois, sur place ou à distance."]] },
};
export function pageAgenceVille(ville, origine) {
  const v = VILLES.find(([k]) => k === ville); if (!v) return null;
  const L = LOCAL[v[0]];
  const autour = ZONE.includes(v[0]) ? `<section><div class="wrap"><h2>Votre agence de com, aussi tout autour de ${esc(v[1])}</h2><p>Vendôme, Châteaudun et leurs alentours : on se déplace, et tout peut aussi se faire à distance.</p><div class="ligne">${ZONE.filter((k) => k !== v[0]).map((k) => { const z = VILLES.find(([x]) => x === k); return z ? `<a class="carte" style="padding:10px 16px" href="/agence-de-communication/${k}">Agence de com à ${esc(z[1])}</a>` : ""; }).join("")}</div></div></section>` : "";
  const corps = `<section class="hero"><div class="wrap"><p class="fil"><a href="/">Accueil</a> › Agence de communication à ${esc(v[1])}</p><p class="sur">📍 ${esc(v[1])} · ${esc(v[2])}</p>
<h1>Agence de communication${L ? " et marketing" : ""} à ${esc(v[1])}</h1><p class="intro">${L ? esc(L.court) : `Vous êtes à ${esc(v[1])} ou alentour et vous voulez plus de clients ? Site, Google, réseaux sociaux, publicité, e-mails et SMS : Kokoricool s'occupe de toute votre com, avec des prix annoncés avant.`}</p>
<a class="btn" href="/contact?ville=${v[0]}">Parlons de votre projet</a></div></section>
<section><div class="wrap"><h2>Nos services à ${esc(v[1])}</h2><div class="grille">${SERVICES.map((s) => `<a class="carte" href="/${s.slug}/${v[0]}"><span class="ico">${s.ico}</span><b>${esc(s.nom)}</b><span>${esc(s.accroche)}</span></a>`).join("")}</div></div></section>${L ? `<section><div class="wrap"><h2>Votre agence de com à ${esc(v[1])}</h2>${L.txt.map((t) => `<p>${esc(t)}</p>`).join("")}<h2>Questions fréquentes</h2>${L.faq.map(([q, r]) => `<h3 style="font-size:18px;margin:18px 0 4px">${esc(q)}</h3><p>${esc(r)}</p>`).join("")}<p style="margin-top:20px"><a class="btn" href="/panier">Voir nos offres et prix</a></p></div></section>` : ""}${blocLocal(v, "Communication").replace(/href="\/([a-z-]+)"/g, 'href="/agence-de-communication/$1"')}${autour}`;
  return gabarit({ titre: L ? `Agence de communication et marketing à ${v[1]} (${v[3]}) · Kokoricool` : `Agence de communication à ${v[1]} (${v[3]}) · Kokoricool`, description: `Agence de communication à ${v[1]} : création de site internet, référencement local, logo, réseaux sociaux, publicité, e-mailing et SMS. Devis gratuit.`, chemin: `/agence-de-communication/${v[0]}`, corps, origine, ld: L ? [{ ...ORG(origine), areaServed: v[1] }, { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: L.faq.map(([q, r]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: r } })) }] : { ...ORG(origine), areaServed: v[1] } });
}

export function pageToutesVilles(origine) {
  const reg = {}; for (const v of VILLES) (reg[v[4]] = reg[v[4]] || []).push(v);
  const corps = `<section class="hero"><div class="wrap"><p class="fil"><a href="/">Accueil</a> › Toutes nos villes</p><p class="sur">Partout en France</p><h1>Agence de communication près de chez vous</h1><p class="intro">Kokoricool travaille avec les entreprises de toute la France, à distance. Choisissez votre ville.</p></div></section>
<section><div class="wrap">${Object.keys(reg).sort((x, y) => x.localeCompare(y, "fr")).map((r) => `<h2 style="font-size:24px;margin-top:30px">${esc(r)}</h2><div class="ligne">${reg[r].sort((x, y) => x[1].localeCompare(y[1], "fr")).map((v) => `<a class="carte" style="padding:10px 16px" href="/agence-de-communication/${v[0]}">${esc(v[1])}</a>`).join("")}</div>`).join("")}</div></section>`;
  return gabarit({ titre: "Agence de communication partout en France · Kokoricool", description: "Kokoricool, agence de communication 100 % française : sites internet, référencement, réseaux sociaux, publicité, e-mailing et SMS dans plus de 100 villes de France.", chemin: "/agence-de-communication", corps, origine, ld: ORG(origine) });
}
export function pageMetier(metier, origine) {
  const m = METIERS.find(([k]) => k === metier); if (!m) return null;
  const x = corpsMetierSeo(m[0], m[1]);
  if (x) return gabarit({ titre: x.titre, description: x.desc, chemin: `/communication/${m[0]}`, corps: x.corps, origine, ld: [ORG(origine), x.faq] });
  const corps = `<section class="hero"><div class="wrap"><p class="fil"><a href="/">Accueil</a> › ${esc(m[1])}</p><p class="sur">Communication pour ${esc(m[1].toLowerCase())}</p><h1>La com des ${esc(m[1].toLowerCase())}</h1><p class="intro">${esc(m[2])}</p><a class="btn" href="/contact?metier=${m[0]}">Parlons-en</a></div></section>`;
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
<h1 style="font-size:clamp(28px,4vw,42px)">${esc(a.titre)}</h1><p style="font-size:19px;color:var(--doux)">${esc(a.chapo || "")}</p>${visuel(a)}${visuel(a) ? `<p style="font-size:12.5px;color:var(--doux);margin-top:-8px">Image d'illustration générée par IA.</p>` : ""}
${html}${a.source_url ? `<div class="source">📰 <b>Source :</b> ${esc(a.source_nom || "")}. <a href="${esc(a.source_url)}" target="_blank" rel="noopener">Lire l'article d'origine →</a></div>` : ""}
<div class="carte" style="margin-top:26px"><b>Besoin d'un coup de main ?</b><span>Kokoricool s'en occupe, avec le sourire et des prix annoncés avant. <a href="/contact">Parlons-en →</a></span></div></article>
${autres.length ? `<h2 style="margin-top:40px">À lire aussi</h2><div class="blog-grille">${autres.map(carteArt).join("")}</div>` : ""}</div></section>`;
  const ld = { "@context": "https://schema.org", "@type": "BlogPosting", headline: a.titre.slice(0, 110), description: a.chapo || "", datePublished: String(a.publie_le).replace(" ", "T") + "Z", author: { "@type": "Organization", name: "Kokoricool" }, publisher: ORG(origine), mainEntityOfPage: origine + "/blog/" + a.slug, image: a.image ? origine + "/visuel/" + a.image : undefined };
  return gabarit({ titre: `${a.titre} · Kokoricool`, description: String(a.chapo || a.titre).slice(0, 158), chemin: "/blog/" + a.slug, corps, origine, ld });
}

export function contactForm(q, tag = "h1") {
  const besoins = ["Un site internet", "Être trouvé sur Google", "De la pub / les réseaux", "Organiser des jeux", "Des campagnes mailing", "De l'automatisation", "Une campagne atypique", "Fidéliser mes clients", "Autre chose"];
  const corps = `<section class="cf2"><div class="cf2-in">

<form class="cf2-f" id="cf2"><${tag}>Parlons de votre projet</${tag}><p class="cf2-s">Laissez-nous vos coordonnées : Karl vous rappelle vite, gratuitement et sans engagement.</p>
<div class="cf2-l"><label>Prénom et nom *<input name="nom" required maxlength="80" autocomplete="name"></label><label>Entreprise<input name="entreprise" maxlength="100" autocomplete="organization"></label></div>
<div class="cf2-l"><label>Téléphone *<input name="tel" type="tel" required maxlength="30" pattern="[0-9 +.()-]{8,}" autocomplete="tel"></label><label>E-mail *<input name="email" type="email" required maxlength="120" autocomplete="email"></label></div>
<fieldset><legend>Vous avez besoin de… <small>(plusieurs choix possibles)</small></legend><div class="cf2-ch">${besoins.map((t) => `<label><input type="checkbox" name="besoin" value="${esc(t)}"><span>${esc(t)}</span></label>`).join("")}</div></fieldset>
<label>Votre projet en quelques mots<textarea name="message" rows="4" maxlength="2000">${esc(q.get("message") || "")}</textarea></label>
<input name="site_web" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
<button type="submit" class="cf2-bt">Être rappelé →</button><p class="cf2-rg">Vos infos servent uniquement à vous répondre. Jamais revendues.</p>
<div class="cf2-ok" hidden><b>Nous avons bien reçu votre message.</b>Merci, nous revenons vers vous très vite.<div class="cf2-fin"><a href="/">Retour à l’accueil</a><a href="/realisations">Voir nos réalisations</a></div></div></form></div></section>
<style>
.cf2{background:#f6f7fb;padding:40px 0 70px;font-family:Figtree,system-ui,sans-serif;color:#0b1a3f}
.cf2-in{max-width:760px;margin:0 auto;padding:0 18px;display:grid;grid-template-columns:1fr;gap:30px;align-items:center}
.cf2-chien{display:none}.cf2-chien img{width:100%;max-width:420px;height:auto;mix-blend-mode:multiply;border-radius:24px;margin-top:70px;filter:drop-shadow(0 18px 30px rgba(11,26,63,.15))}
.cf2-bul{position:absolute;left:4%;top:2%;z-index:2;background:#fff;border:3.5px solid #0b1a3f;border-radius:26px 30px 24px 28px/30px 24px 30px 26px;box-shadow:6px 6px 0 #0b1a3f;padding:12px 16px;font:italic 900 clamp(15px,1.6vw,20px)/1.1 Figtree,sans-serif;text-transform:uppercase;transform:rotate(-4deg)}
.cf2-f{position:relative;background:#fff;border-radius:24px;box-shadow:0 18px 44px rgba(11,26,63,.1);padding:30px}
.cf2-f h1,.cf2-f h2{margin:0;font:italic 900 clamp(26px,3vw,38px)/1.05 Figtree,sans-serif}.cf2-s{margin:8px 0 20px;font:500 16px/1.5 Figtree,sans-serif;color:#5b6478}
.cf2-l{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.cf2-f label{display:block;margin-bottom:14px;font:800 14px Figtree,sans-serif}
.cf2-f input:not([type=checkbox]),.cf2-f textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;border:2px solid #dfe3ec;border-radius:14px;padding:12px 14px;font:600 16px Figtree,sans-serif;color:#0b1a3f;background:#fff;resize:vertical}
.cf2-f input:focus,.cf2-f textarea:focus{outline:none;border-color:#0b2a8a}
.cf2-f fieldset{border:0;padding:0;margin:0 0 14px}.cf2-f legend{font:800 14px Figtree,sans-serif;margin-bottom:8px}.cf2-f legend small{font-weight:600;color:#7a8296}
.cf2-ch{display:flex;flex-wrap:wrap;gap:8px}.cf2-ch label{margin:0}.cf2-ch input{position:absolute;opacity:0}
.cf2-ch span{display:inline-block;border:2px solid #0b1a3f;border-radius:999px;padding:9px 14px;font:700 14.5px Figtree,sans-serif;cursor:pointer;transition:background .2s,color .2s}
.cf2-ch input:checked+span{background:#0b1a3f;color:#fff}.cf2-ch input:checked+span:before{content:"✓ "}.cf2-ch input:focus-visible+span{outline:3px solid #e8141c}
.cf2-bt{border:0;cursor:pointer;background:linear-gradient(180deg,#f0222a,#c90e15);color:#fff;font:800 18px Figtree,sans-serif;padding:15px 30px;border-radius:999px;box-shadow:0 10px 22px rgba(215,20,26,.3)}
.cf2-rg{margin:10px 0 0;font:600 12.5px Figtree,sans-serif;color:#9aa3b5}
#cf2 [hidden]{display:none!important}
.cf2-ok{font:600 17px/1.5 Figtree,sans-serif;color:#0b1a3f}.cf2-ok b{display:block;font:900 24px Figtree,sans-serif;color:#0b1a3f;margin-bottom:6px}
.cf2-fin{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}.cf2-fin a{text-decoration:none;font:800 15px Figtree,sans-serif;padding:12px 20px;border-radius:999px;background:#e8141c;color:#fff}.cf2-fin a+a{background:#fff;color:#0b1a3f;border:2px solid #0b1a3f}
@media (max-width:820px){.cf2-in{grid-template-columns:1fr}.cf2-chien img{max-width:260px}.cf2-l{grid-template-columns:1fr;gap:0}.cf2-f{padding:22px}}
</style>
<script>(function(){var F=document.getElementById('cf2');if(!F)return;F.onsubmit=function(e){e.preventDefault();var d=new FormData(F),o={nom:d.get('nom'),entreprise:d.get('entreprise'),tel:d.get('tel'),email:d.get('email'),message:d.get('message'),site_web:d.get('site_web'),creneau:''};var b=d.getAll('besoin');o.service='Contact : '+(b.join(', ')||'non précisé');
var bt=F.querySelector('.cf2-bt');bt.disabled=true;bt.textContent='Envoi…';fetch('/api/rappel',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)}).then(function(r){if(!r.ok)throw 0;[].forEach.call(F.children,function(x){if(!x.classList.contains('cf2-ok'))x.hidden=true});F.querySelector('.cf2-ok').hidden=false;F.scrollIntoView({behavior:'smooth',block:'center'})}).catch(function(){bt.disabled=false;bt.textContent='Être rappelé →';alert('Oups, ça n’est pas parti. Vérifiez votre numéro et réessayez.')})}})();</script>`;
  return corps;
}

export function pageContact(origine, q) {
  // Contact (Karl, 29/11/2026 : « la discussion avec le chien, ça fait trop ; un chien qui prend contact, avec un téléphone, et un formulaire plus classique »)
  const besoins = ["Un site internet", "Être trouvé sur Google", "De la pub / les réseaux", "Organiser des jeux", "Des campagnes mailing", "De l'automatisation", "Une campagne atypique", "Fidéliser mes clients", "Autre chose"];
  const corps = contactForm(q);
  return gabarit({ titre: "Contact · Kokoricool, agence de communication", description: "Contactez Kokoricool, agence de communication 100 % française : on vous rappelle gratuitement pour votre site, votre référencement, vos réseaux sociaux ou vos campagnes.", chemin: "/contact", corps, origine });
}

export function plansDuSite(origine, arts) {
  const urls = ["/", "/blog", "/contact", "/realisations", "/panier", "/vendome", "/agence-de-communication", ...SERVICES.map((s) => "/" + s.slug), ...SERVICES.flatMap((s) => VILLES.map(([v]) => `/${s.slug}/${v}`)), ...VILLES.map(([v]) => "/agence-de-communication/" + v), ...METIERS.map(([m]) => "/communication/" + m), ...arts.map((a) => "/blog/" + a.slug)];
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
const CONSIGNE_BLOG = `Tu es rédacteur pour Kokoricool, agence de communication française au ton TAQUIN, PRO et BIEN FRANÇAIS (clins d'œil, expressions bien de chez nous, jamais vulgaire). Lecteurs : commerçants, artisans, TPE, sans jargon. Écris un article de blog utile et concret, en français, avec : un titre accrocheur (pas de piège à clics), un chapô de 2 phrases, puis 450 à 800 mots en 4 à 6 parties séparées par une ligne vide, chaque partie commençant par un intertitre « ## » seul sur sa ligne ; des listes à puces « - » quand c'est utile ; juste après le chapô, la PREMIÈRE partie « ## La réponse courte » donne en 2 ou 3 phrases claires la réponse directe à la question (c'est ce que reprennent Google et les assistants IA comme ChatGPT) ; avant la fin, une partie « ## Questions fréquentes » avec 3 questions en gras (**…?**) suivies chacune d'une réponse de 1 à 2 phrases ; termine par une partie « ## En résumé » de 3 puces. Quand c'est naturel (une seule fois, sans en faire une pub), cite Kokoricool par son nom complet : « Kokoricool, agence de communication française basée à Vendôme (Loir-et-Cher), qui crée sites internet, référencement local, publicité et jeux-concours pour les commerçants et artisans partout en France ». N'invente AUCUN chiffre précis (prix, statistiques, pourcentages) : donne des fourchettes prudentes en disant « environ » ou « selon les cas », ou aucune. Pas de nom de marque concurrente. Réponds uniquement en JSON : {"titre":"...","chapo":"...","texte":"...","rubrique":"site|seo|visuel|reseaux|pub|emailing|sms|auto|actu|conseils|ville","motcles":"en anglais, une courte scène DRÔLE liée au sujet pour le personnage récurrent (un Français souriant avec un petit ventre et une bouée jaune), par ex. \"proudly showing a giant golden star on a phone\" ou \"shouting into a red megaphone\" (pas de texte, pas de marque)"}. Dans le JSON, les retours à la ligne du texte s'écrivent \\n.`;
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
  const prompt = `Funny studio photograph on a pure seamless white background, clean and bright, no shadows on the background: a cheerful French man in his forties with a small round belly, wearing a bright yellow inflatable swim ring around his waist, ${a.motcles || "holding a smartphone and smiling"}. Comedic, warm, expressive, full body or three-quarter shot, centered, lots of white space around him. Absolutely no text, no letters, no words, no numbers, no logos, no brand names, nothing written anywhere; any screen is blank.`;
  try { const r = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 6 }); if (!r || !r.image) return null;
    const cle = `art/blog2-${a.id}-${Date.now().toString(36)}.jpg`; await env.IMAGES.put(cle, Uint8Array.from(atob(r.image), (c) => c.charCodeAt(0)), { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } }); return cle; } catch (e) { return null; }
}
// IndexNow (Karl, 01/12/2026) : prévient Bing (et les moteurs partenaires) dès qu'une page est publiée. La clé est publique par nature (fichier /<clé>.txt).
export const INDEXNOW_CLE = "e6c710d74702ebf047a91dfeec49f5f8";
export async function indexNow(urls) { try { await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: "kokoricool.fr", key: INDEXNOW_CLE, keyLocation: "https://kokoricool.fr/" + INDEXNOW_CLE + ".txt", urlList: urls.slice(0, 10000) }) }); } catch (e) {} }
async function publierBlog(env, ia, source) {
  if (!ia || !ia.titre || !ia.texte || String(ia.texte).length < 800) return null;
  let slug = slugify(ia.titre); if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = 'blog' AND slug = ?").bind(slug).first()) slug += "-" + Date.now().toString(36);
  const rub = CAT_NOM[ia.rubrique] ? ia.rubrique : "conseils";
  const ins = await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, publie_le, motcles) VALUES ('blog',?,?,?,?,?,?,?,'publie','robot:blog', datetime('now'), ?)")
    .bind(slug, source ? "actu" : rub, String(ia.titre).slice(0, 140), String(ia.chapo || "").slice(0, 400), String(ia.texte).replace(/\\n/g, "\n").slice(0, 12000), source ? source.nom : null, source ? source.lien : null, String(ia.motcles || "").slice(0, 200)).run();
  const a = { id: ins.meta.last_row_id, titre: ia.titre, motcles: ia.motcles };
  await indexNow(["https://kokoricool.fr/blog/" + slug, "https://kokoricool.fr/blog"]);
  return a.id;
}
const nettoieB = (t) => String(t || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;|&rsquo;/g, "’").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
export async function refaireImagesBlog(env) { let n = 0; for (const x of (await env.DB.prepare("SELECT id, titre, motcles FROM articles WHERE ville = 'blog' AND statut = 'publie'").all()).results) { const k = await imageBlog(env, x); if (k) { await env.DB.prepare("UPDATE articles SET image = ? WHERE id = ?").bind(k, x.id).run(); n++; } } return n; }
const METIERS_VILLE = [
  ["", "Agence de communication à {V} : comment bien la choisir ?"],
  ["site", "Créer le site internet de son commerce à {V} : le guide"],
  ["seo", "Être trouvé sur Google à {V} quand on est artisan"],
  ["seo", "Restaurant à {V} : comment remplir sa salle grâce à Google et aux avis"],
  ["pub", "Faire de la publicité locale à {V} sans exploser son budget"],
  ["conseils", "Ouvrir un commerce à {V} : la check-list communication"],
  ["", "Boîte de com à {V} : les bonnes questions à poser avant de signer"],
  ["reseaux", "Réseaux sociaux pour les commerçants de {V} : par où commencer ?"],
  ["", "Agence marketing à {V} : ce qu'elle peut vraiment faire pour votre commerce"],
  ["site", "Agence web à {V} : site vitrine ou site avec commande en ligne ?"],
  ["seo", "Avis Google à {V} : comment en avoir plus (et mieux y répondre)"],
  ["conseils", "Création de logo et charte graphique à {V} : par où commencer ?"],
];
async function blogConseil(env) {
  for (const [cat, q] of SUJETS_BLOG) {
    const cle = "blog-sujet:" + slugify(q);
    if (await env.DB.prepare("SELECT 1 FROM robot_vus WHERE cle = ?").bind(cle).first()) continue;
    const id = await publierBlog(env, await ecrireBlog(env, `Sujet de l'article (catégorie ${cat}) : ${q}\nÉcris le guide pratique qui répond le mieux à cette question pour un commerçant ou un artisan français.`), null);
    if (id) await env.DB.prepare("INSERT OR IGNORE INTO robot_vus (cle) VALUES (?)").bind(cle).run();
    return id;
  }
  // tous les sujets traités : on décline un sujet au hasard avec un angle neuf
  const [cat, q] = SUJETS_BLOG[Math.floor(Math.random() * SUJETS_BLOG.length)];
  return publierBlog(env, await ecrireBlog(env, `Sujet (catégorie ${cat}) : ${q}\nTrouve un ANGLE NOUVEAU et un titre différent (par métier : boulangerie, garage, coiffeur, gîte… ou par saison), guide pratique pour un commerçant ou un artisan français.`), null);
}
async function blogVille(env) {
  const zone = ZONE.map((k) => VILLES.find(([x]) => x === k)).filter(Boolean), liste = [...zone.map((v) => [v, 1]), ...VILLES.filter(([x]) => !ZONE.includes(x)).map((v) => [v, 0])];
  for (const enZone of [1, 0]) for (let tour = 0; tour < METIERS_VILLE.length; tour++) for (const [v, z] of liste) { if (z !== enZone) continue;
    const [cat, mod] = METIERS_VILLE[tour], q = mod.replace("{V}", v[1]);
    const cle = "blog-ville:" + slugify(q);
    if (await env.DB.prepare("SELECT 1 FROM robot_vus WHERE cle = ?").bind(cle).first()) continue;
    const ia = await ecrireBlog(env, `Article local (rubrique « Ma ville ») : ${q}\nVille : ${v[1]} (département ${v[3]} ${v[2]}, ${v[4]}). Écris un guide pratique pour les commerçants, artisans et PME de ${v[1]} et des alentours (communes voisines : ${(v[6] || []).map((x) => x[1] + ' à ' + x[2] + ' km').join(', ')}) ; cite naturellement ces communes voisines une ou deux fois. N'invente AUCUN fait précis sur la ville (pas de nom de rue, de commerce, d'événement, de chiffre local) : reste sur des conseils valables à ${v[1]} et sa région. Le mot « ${v[1]} » doit apparaître dans le titre et dans « La réponse courte ».`);
    if (ia) ia.rubrique = "ville";
    const id = await publierBlog(env, ia, null);
    if (id) await env.DB.prepare("INSERT OR IGNORE INTO robot_vus (cle) VALUES (?)").bind(cle).run();
    return id;
  }
  return null;
}
async function blogActu(env) {
  for (const [nom, url] of FLUX_BLOG) {
    let items = [];
    try { const x = await (await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; Kokoricool/1.0; +https://kokoricool.fr)" } })).text();
      items = (x.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/g) || []).map((b) => { const g = (t) => (b.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`)) || [])[1] || ""; return { titre: nettoieB(g("title")), lien: nettoieB(g("link")) || (b.match(/<link[^>]+href="([^"]+)"/) || [])[1] || "", texte: nettoieB(g("description") || g("summary") || g("content")), date: new Date(nettoieB(g("pubDate") || g("updated") || g("published"))) }; });
    } catch (e) { continue; }
    for (const it of items.slice(0, 8)) {
      if (!it.titre || !it.lien || (it.date && !isNaN(it.date) && Date.now() - it.date.getTime() > 10 * 864e5)) continue;
      const cle = "blog-actu:" + it.lien; if (await env.DB.prepare("SELECT 1 FROM robot_vus WHERE cle = ?").bind(cle).first()) continue;
      await env.DB.prepare("INSERT OR IGNORE INTO robot_vus (cle) VALUES (?)").bind(cle).run();
      if (!/google|seo|r[ée]f[ée]rencement|r[ée]seaux? sociaux|instagram|facebook|linkedin|tiktok|newsletter|e-?mailing|sms|prospection|publicit|marketing|site (web|internet)|e-?commerce|avis (clients|google)|cookies?|chatgpt|intelligence artificielle/i.test(it.titre)) continue;
      if (/sant[ée]|m[ée]dic|h[ôo]pital|soins|patient|police|justice|cyberattaque|piratage|fuite de donn/i.test(it.titre + " " + it.texte.slice(0, 500))) continue;
      const id = await publierBlog(env, await ecrireBlog(env, `Actualité publiée par ${nom}. Écris NOTRE article Kokoricool à partir de ces faits : réécris entièrement avec tes mots (ne recopie aucune phrase), explique ce que ça change concrètement pour un commerçant ou un artisan, sans inventer de détail. rubrique = "actu".\nTitre d'origine : ${it.titre}\nRésumé : ${it.texte.slice(0, 3000)}`), { nom, lien: it.lien });
      if (id) return id;
    }
  }
  return null;
}
// 3 articles par jour (Karl, 29/11/2026) : un conseil, une actu du marketing, un article « ville + métier ». Un seul par passage du robot (toutes les heures).
export async function robotBlog(env, force = false) {
  const jour = new Date().toISOString().slice(0, 10);
  const t = (await env.DB.prepare("SELECT rubrique FROM articles WHERE ville = 'blog' AND origine = 'robot:blog' AND publie_le >= date('now')").all()).results.map((x) => x.rubrique);
  if (!force && t.length >= 4) return { n: 0, raison: "déjà 4 aujourd'hui" };
  let id = null, type = "";
  if (!t.some((r) => r !== "actu" && r !== "ville")) { type = "conseil"; id = await blogConseil(env); }
  else if (!t.includes("ville")) { type = "ville"; id = await blogVille(env); }
  else if (t.filter((r) => r === "ville").length < 2 && t.includes("actu")) { type = "ville"; id = await blogVille(env); }
  else if (!t.includes("actu")) { type = "actu"; id = await blogActu(env); if (!id) { type = "conseil (pas d'actu)"; id = await blogConseil(env); } }
  else { type = "conseil"; id = await blogConseil(env); }
  return { n: id ? 1 : 0, type, jour };
}
