// ===== Kokoricool, l'agence de communication taquine, pro et 100 % française (Karl, 27/11/2026) =====
// Remplace le média local. Pages : accueil, services, service + ville (SEO local), métiers, blog (articles quotidiens automatiques), contact.
import { esc, slugify, LOGO_DETAILS, iaDisponible } from "./media.js";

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
export const VILLES = [
  ["vendome", "Vendôme", "Loir-et-Cher"], ["blois", "Blois", "Loir-et-Cher"], ["romorantin-lanthenay", "Romorantin-Lanthenay", "Loir-et-Cher"],
  ["chateaudun", "Châteaudun", "Eure-et-Loir"], ["chartres", "Chartres", "Eure-et-Loir"], ["tours", "Tours", "Indre-et-Loire"],
  ["orleans", "Orléans", "Loiret"], ["le-mans", "Le Mans", "Sarthe"],
];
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
<div><h4>Agence de communication</h4><ul>${VILLES.map(([v, n]) => `<li><a href="/agence-de-communication/${v}">Agence de communication à ${esc(n)}</a></li>`).join("")}</ul></div>
<div><h4>Création de site internet</h4><ul>${VILLES.map(([v, n]) => `<li><a href="/creation-site-internet/${v}">Création de site à ${esc(n)}</a></li>`).join("")}</ul></div>
<div><h4>Par métier</h4><ul>${METIERS.map(([m, n]) => `<li><a href="/communication/${m}">${esc(n)}</a></li>`).join("")}<li><a href="/blog">Actu &amp; blog</a></li><li><a href="/contact">Contact</a></li><li><a href="/mentions-legales">Mentions légales</a></li></ul></div>
</div>
<nav class="nos-sites" aria-label="Nos autres sites"><span>Nos sites :</span><a href="https://zebooster.fr/">ZeBooster</a><a href="https://controlator.fr/">CONTROLATOR</a><a href="https://www.speedypizz.fr/">Speedy Pizz &amp; Co</a><a href="https://hebergements-insolites-vendome.fr/">Hébergements insolites à Vendôme</a><a href="https://yellowimmo.fr/">Yellow Immo</a><a href="https://www.meddleygroup.fr/">Meddley</a></nav>
<div class="copy">© 2026 Kokoricool · une marque Meddley · Agence de communication 100 % française, basée à Vendôme (Loir-et-Cher).</div></div></footer>`;

export function gabarit({ titre, description, chemin, corps, origine, ld }) {
  const url = origine + chemin;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titre)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(url)}">
<meta property="og:title" content="${esc(titre)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:type" content="website"><meta property="og:locale" content="fr_FR">
<link rel="icon" href="/img/pin.webp"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@700;800;900&family=Inter:wght@400;600;700&family=Roboto+Condensed:wght@700;800&display=swap" rel="stylesheet">
<style>${CSS}</style>${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}</head><body>
<header class="top"><div class="wrap"><a href="/" style="text-decoration:none"><div>${LOGO}</div><div class="base">Agence de com · Sites · Visuels · Réseaux · <b>100 % français</b></div></a>
<nav class="menu"><a href="/creation-site-internet">Sites</a><a href="/referencement-seo">Référencement</a><a href="/community-manager-reseaux-sociaux">Réseaux sociaux</a><a href="/campagne-emailing">E-mails &amp; SMS</a><a href="/blog">Actu &amp; blog</a><a class="cta" href="/contact">Parlons-en</a></nav></div></header>
<main>${corps}</main>${piedDePage()}</body></html>`;
}

const ORG = (origine) => ({ "@context": "https://schema.org", "@type": "ProfessionalService", name: "Kokoricool", url: origine, logo: origine + "/img/pin.webp", address: { "@type": "PostalAddress", streetAddress: "55 faubourg Chartrain", postalCode: "41100", addressLocality: "Vendôme", addressCountry: "FR" }, areaServed: "FR", description: "Agence de communication taquine, pro et 100 % française : sites internet, référencement, visuels, réseaux sociaux, publicité, e-mailing, SMS et automatisation." });
const carteArt = (a) => `<a class="art" href="/blog/${a.slug}">${visuel(a)}<h3>${esc(a.titre)}</h3><p>${esc(a.chapo || "")}</p></a>`;
export const visuel = (a) => `<div class="vis" style="${a.image ? `background-image:url('/visuel/${esc(a.image)}')` : ""}"><span class="g-logo">${LOGO.replace('class="lk"', 'class="lk" style="font-size:inherit;padding:0"')}</span><span class="g-fam">${esc(CAT_NOM[a.rubrique] || "Conseils")}</span><span class="g-titre">${esc(a.titre)}</span><span class="g-ville"><i></i>Kokoricool</span></div>`;
export const CAT_NOM = { site: "Sites internet", seo: "Référencement", visuel: "Visuels", reseaux: "Réseaux sociaux", pub: "Publicité", emailing: "E-mailing", sms: "SMS", auto: "Automatisation", actu: "Actu marketing", conseils: "Conseils" };

export async function pageAccueil(env, origine) {
  const arts = (await env.DB.prepare("SELECT * FROM articles WHERE ville = 'blog' AND statut = 'publie' ORDER BY publie_le DESC LIMIT 3").all()).results;
  const corps = `<section class="hero"><div class="wrap"><p class="sur">Agence de communication · Vendôme et partout en France</p>
<h1>La com qui vous fait chanter<br>vos clients. Cocoricool !</h1>
<p class="intro">Sites internet, référencement, logos, réseaux sociaux, publicité, e-mails, SMS et automatisation : on s'occupe de tout, avec le sourire et sans jargon. Vous, vous faites votre métier.</p>
<div class="ligne"><a class="btn" href="/contact">Parlons de votre projet</a><a class="btn bleu" href="#services">Voir nos services</a></div></div></section>
<section id="services"><div class="wrap"><p class="sur">Ce qu'on fait (et bien)</p><h2>Tout votre marketing, sauf la vidéo</h2>
<div class="grille">${SERVICES.map((s) => `<a class="carte" href="/${s.slug}"><span class="ico">${s.ico}</span><b>${esc(s.nom)}</b><span>${esc(s.accroche)}</span></a>`).join("")}</div></div></section>
<section style="background:var(--fond)"><div class="wrap"><p class="sur">Pourquoi Kokoricool ?</p><h2>Pro sur le fond, taquin sur la forme</h2>
<div class="grille"><div class="carte"><b>100 % français</b><span>Une équipe en France, des réponses claires, pas de sous-traitance à l'autre bout du monde.</span></div><div class="carte"><b>Des prix annoncés avant</b><span>Pas de surprise après. On vous dit ce que ça coûte et ce que ça peut rapporter.</span></div><div class="carte"><b>De l'automatisation partout</b><span>Relances, avis, publications : ce qui peut tourner tout seul tourne tout seul.</span></div></div></div></section>
<section><div class="wrap"><p class="sur">Pour qui ?</p><h2>On parle votre langue</h2><div class="grille">${METIERS.map(([m, n, t]) => `<a class="carte" href="/communication/${m}"><b>${esc(n)}</b><span>${esc(t)}</span></a>`).join("")}</div></div></section>
${arts.length ? `<section><div class="wrap"><p class="sur">Actu &amp; blog</p><h2>Nos derniers conseils</h2><div class="blog-grille">${arts.map(carteArt).join("")}</div><p style="margin-top:18px"><a class="btn bleu" href="/blog">Tout le blog</a></p></div></section>` : ""}`;
  return gabarit({ titre: "Kokoricool · Agence de communication taquine, pro et 100 % française", description: "Agence de communication à Vendôme et partout en France : création de site internet, référencement, logo, réseaux sociaux, publicité, e-mailing, SMS et automatisation marketing.", chemin: "/", corps, origine, ld: ORG(origine) });
}

export function pageService(s, ville, origine) {
  const v = ville ? VILLES.find(([k]) => k === ville) : null;
  if (ville && !v) return null;
  const lieu = v ? ` à ${v[1]}` : "";
  const titre = `${s.nom}${lieu}${v ? ` (${v[2]})` : ""} · Kokoricool`;
  const corps = `<section class="hero"><div class="wrap"><p class="fil"><a href="/">Accueil</a> › <a href="/${s.slug}">${esc(s.court)}</a>${v ? ` › ${esc(v[1])}` : ""}</p><p class="sur">${s.ico} ${esc(s.court)}${lieu}</p>
<h1>${esc(s.nom)}${esc(lieu)}</h1><p class="intro">${esc(s.accroche)}${v ? ` Kokoricool accompagne les entreprises de ${esc(v[1])} et de tout le département ${v[2] === "Loir-et-Cher" || v[2] === "Loiret" ? "du" : "de l'"} ${esc(v[2])}, à distance ou sur rendez-vous.` : ""}</p>
<div class="ligne"><a class="btn" href="/contact?service=${s.slug}${v ? "&ville=" + v[0] : ""}">Demander un devis gratuit</a></div></div></section>
<section><div class="wrap"><h2>Ce qu'on vous apporte</h2><ul class="points">${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
<h2>Comment ça se passe ?</h2><ol class="points"><li>On échange 20 minutes sur votre activité et vos objectifs.</li><li>On vous envoie une proposition claire, prix compris.</li><li>On réalise, vous validez, on met en ligne.</li><li>On mesure et on améliore, chaque mois si vous le souhaitez.</li></ol></div></section>
<section style="background:var(--fond)"><div class="wrap"><h2>Nos autres services${esc(lieu)}</h2><div class="grille">${SERVICES.filter((x) => x.slug !== s.slug).map((x) => `<a class="carte" href="/${x.slug}${v ? "/" + v[0] : ""}"><span class="ico">${x.ico}</span><b>${esc(x.nom)}</b></a>`).join("")}</div>
${v ? "" : `<h2 style="margin-top:34px">${esc(s.nom)} près de chez vous</h2><div class="ligne">${VILLES.map(([k, n]) => `<a class="carte" style="padding:10px 16px" href="/${s.slug}/${k}">${esc(n)}</a>`).join("")}</div>`}</div></section>`;
  const ld = { ...ORG(origine), "@type": "Service", serviceType: s.nom, provider: ORG(origine), areaServed: v ? v[1] : "France" };
  return gabarit({ titre, description: `${s.nom}${lieu} : ${s.accroche} Devis gratuit, prix annoncés avant, équipe 100 % française.`, chemin: `/${s.slug}${v ? "/" + v[0] : ""}`, corps, origine, ld });
}

export function pageAgenceVille(ville, origine) {
  const v = VILLES.find(([k]) => k === ville); if (!v) return null;
  const corps = `<section class="hero"><div class="wrap"><p class="fil"><a href="/">Accueil</a> › Agence de communication à ${esc(v[1])}</p><p class="sur">📍 ${esc(v[1])} · ${esc(v[2])}</p>
<h1>Agence de communication à ${esc(v[1])}</h1><p class="intro">Vous êtes à ${esc(v[1])} ou alentour et vous voulez plus de clients ? Site, Google, réseaux sociaux, publicité, e-mails et SMS : Kokoricool s'occupe de toute votre com, avec des prix annoncés avant.</p>
<a class="btn" href="/contact?ville=${v[0]}">Parlons de votre projet</a></div></section>
<section><div class="wrap"><h2>Nos services à ${esc(v[1])}</h2><div class="grille">${SERVICES.map((s) => `<a class="carte" href="/${s.slug}/${v[0]}"><span class="ico">${s.ico}</span><b>${esc(s.nom)}</b><span>${esc(s.accroche)}</span></a>`).join("")}</div></div></section>`;
  return gabarit({ titre: `Agence de communication à ${v[1]} (${v[2]}) · Kokoricool`, description: `Agence de communication à ${v[1]} : création de site internet, référencement local, logo, réseaux sociaux, publicité, e-mailing et SMS. Devis gratuit.`, chemin: `/agence-de-communication/${v[0]}`, corps, origine, ld: { ...ORG(origine), areaServed: v[1] } });
}

export function pageMetier(metier, origine) {
  const m = METIERS.find(([k]) => k === metier); if (!m) return null;
  const corps = `<section class="hero"><div class="wrap"><p class="fil"><a href="/">Accueil</a> › ${esc(m[1])}</p><p class="sur">Communication pour ${esc(m[1].toLowerCase())}</p><h1>La com des ${esc(m[1].toLowerCase())}</h1><p class="intro">${esc(m[2])}</p><a class="btn" href="/contact?metier=${m[0]}">Parlons-en</a></div></section>
<section><div class="wrap"><h2>Ce qu'on peut faire pour vous</h2><div class="grille">${SERVICES.map((s) => `<a class="carte" href="/${s.slug}"><span class="ico">${s.ico}</span><b>${esc(s.nom)}</b></a>`).join("")}</div></div></section>`;
  return gabarit({ titre: `Communication pour ${m[1].toLowerCase()} · Kokoricool`, description: `${m[2]} Agence de communication 100 % française.`, chemin: `/communication/${m[0]}`, corps, origine, ld: ORG(origine) });
}

export async function pageBlog(env, origine, cat) {
  const arts = (await env.DB.prepare(`SELECT * FROM articles WHERE ville = 'blog' AND statut = 'publie' ${cat ? "AND rubrique = ?" : ""} ORDER BY publie_le DESC LIMIT 60`).bind(...(cat ? [cat] : [])).all()).results;
  const corps = `<section class="hero"><div class="wrap"><p class="sur">Actu &amp; blog</p><h1>Les conseils com de Kokoricool</h1><p class="intro">Sites, Google, réseaux sociaux, e-mails, SMS, automatisation : chaque jour, un conseil concret et l'actu du marketing, sans jargon.</p>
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
  const urls = ["/", "/blog", "/contact", ...SERVICES.map((s) => "/" + s.slug), ...SERVICES.flatMap((s) => VILLES.map(([v]) => `/${s.slug}/${v}`)), ...VILLES.map(([v]) => "/agence-de-communication/" + v), ...METIERS.map(([m]) => "/communication/" + m), ...arts.map((a) => "/blog/" + a.slug)];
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
    await env.DB.prepare("INSERT OR IGNORE INTO robot_vus (cle) VALUES (?)").bind(cle).run();
    const id = await publierBlog(env, await ecrireBlog(env, `Sujet de l'article (catégorie ${cat}) : ${q}\nÉcris le guide pratique qui répond le mieux à cette question pour un commerçant ou un artisan français.`), null);
    if (id) n++;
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
