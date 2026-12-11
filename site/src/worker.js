// Site public Kokoricool : page d'accueil + enregistrement des demandes clients et des candidatures licenciés.
import { titresUne, pageUne, articleUne, communesAutour, slugC, positif as gzPositif, annFragment } from "./une.js";
import { pageCats } from "./cats.js";
import { pagePropose, apiCorriger, apiPropose, pageValider, apiValider, pageProp, apiMesCommerces } from "./proposer.js";
import { pageMaFiche, apiMaFiche } from "./fiche.js";
import { apiMarche, pageMarcheLien, pageProfil } from "./marche.js";
import { robotMairies } from "./mairies.js";
import { cLire as cLireM } from "./kv.js";
import { pageIdentite } from "./identite.js";
import { introGazette, uneGazette } from "./gazette.js";
import ACCUEIL from "./index.html";
import GABARIT from "./ville.html";
import { pageCelebre } from "./celebre.js";
import { savoirCorps } from "./savoir.js";
import { carresCorps } from "./carres.js";
import { pinceCorps } from "./pince.js";
import { inapercuCorps } from "./inapercu.js";
import { boutiqueCorps, pageOffre, pagePanier, pagePanier2 } from "./boutique.js";
import { introDouble } from "./double.js";
import { pageKV, robotsKV } from "./kv.js";
import { robotRattrapage } from "./rattrapage.js";
import { robotCommerces, couvertures, pageCommercesEssai, pageAnnuaire, robotZone, robotSirenePros, importAcquisitor, robotSireneODS, robotOuverturesZone } from "./commerces.js";
import { pageAssos, pageAssosEssai } from "./assos.js";
import { tete as gzTete, ENTETE as gzEntete, PIED as gzPied } from "./une.js";
import { accueilConvertit } from "./conv.js";
import { bandeauGazette } from "./bandeau.js";
import { studioCorps } from "./studio.js";
import { creerCommande, confirmerCommande } from "./paiement.js";
import { CGV_CORPS } from "./cgv.js";
import { vitrineCorps } from "./vitrine.js";
import { carteCorps } from "./carte.js";
import { karlCorps } from "./karl.js";
import { karl2Corps } from "./karl2.js";
import { karl3Corps } from "./karl3.js";
import { karl4Corps, karl4Suite } from "./karl4.js";
import { karl5Corps } from "./karl5.js";
import { karl6Corps } from "./karl6.js";
import { karl8Corps } from "./karl8.js";
import { visiteCorps } from "./visite.js";
import { realis2Corps } from "./realis2.js";
import { realis4Corps } from "./realis4.js";
import { realis5Corps } from "./realis5.js";
import { realis6Corps } from "./realis6.js";
import { phraseCorps } from "./phrase.js";
import { sixCorps } from "./six.js";
import { gabarit as agGabarit, SERVICES as AG_SERVICES, SERVICES_RETIRES as AG_RETIRES, pageAccueil as agAccueil, pageService as agService, pageAgenceVille as agVille, pageMetier as agMetier, pageBlog as agBlog, pageArticleBlog as agArticle, pageContact as agContact, plansDuSite as agPlan, robotBlog, refaireImagesBlog, pageToutesVilles as agToutes } from "./agence.js";
import KARL from "./img/karl.webp";
import { SCHEMA_ROBOTS, robotFils, robotCarburant, robotRappels, robotImmo, robotSante, robotVeille, robotPatrimoine, robotPatrimoineZone, robotHistoire, robotAssos, robotMarches, robotStockPhotos, robotPhotos, robotArticlesVeille, robotDonnees, robotIllustrations, robotAgenda, blocPratique } from "./robots.js";
import { SCHEMA_COMMU, moderer, routeCommu, pageJeux, pageBarbecs, pageSignalements, pageEntraide, pageMonAnnonce, blocCommentaires } from "./communaute.js";
import { SCHEMA_ADMIN, compterVue, compterVisiteur, estAdmin, routeAdmin } from "./admin.js";
import { SCHEMA_MEDIA, blocUne, blocAccueilV2, pageArticle, meteo, robotBodacc, blocOuvertures, pageEntreprises, blocPartenaires, blocMaires, pageMaire, recevoirMaire, logoDetail, pageRubrique, passeTropTot } from "./media.js";
import PHOTO from "./img/photo.webp";
import LOGO from "./img/logo.webp";
import LOGO_MEDIA from "./img/logo-media.webp";
import LOGO_MEDIA_C from "./img/logo-media-complet.webp";
import PIN from "./img/pin.webp";
import BADGE from "./img/badge.webp";
import INTERVENANTE from "./img/intervenante.webp";
import I_menage from "./img/icones/menage.webp";
import I_repassage from "./img/icones/repassage.webp";
import I_courses from "./img/icones/courses.webp";
import I_animaux from "./img/icones/animaux.webp";
import I_jardin from "./img/icones/jardin.webp";
import I_travaux from "./img/icones/travaux.webp";
import I_moments from "./img/icones/moments.webp";
import X_abacus from "./img/icones/abacus.webp";
import X_envelope_with_arrow from "./img/icones/envelope_with_arrow.webp";
import X_rocket from "./img/icones/rocket.webp";
import X_round_pushpin from "./img/icones/round_pushpin.webp";
import X_money_bag from "./img/icones/money_bag.webp";
import X_alarm_clock from "./img/icones/alarm_clock.webp";
import L_toit from "./img/logo-toit.webp";
import L_mot from "./img/logo-mot.webp";
import L_sourire from "./img/logo-sourire.webp";
import N_grand from "./img/icones/grand.webp";
import N_vitres from "./img/icones/vitres.webp";
import N_maison from "./img/icones/maison.webp";
import N_informatique from "./img/icones/informatique.webp";
import N_enfants from "./img/icones/enfants.webp";
import P_chien from "./img/photo-chien.webp";
import P_repassage from "./img/photo-repassage.webp";
import P_jardin from "./img/photo-jardin.webp";
import P_bricolage from "./img/photo-bricolage.webp";
import Q_demenagement from "./img/photo-demenagement.webp";
import Q_repas from "./img/photo-repas.webp";
import Q_vitres from "./img/photo-vitres.webp";
import Q_menage from "./img/photo-menage.webp";
import { stopMail, brevoHook, brancherBrevo, robotMailsSites, mailsMairies, robotDevineSites } from "./prospect.js";
const IMAGES = { "/img/karl.webp": KARL, "/img/photo-demenagement.webp": Q_demenagement, "/img/photo-repas.webp": Q_repas, "/img/photo-vitres.webp": Q_vitres, "/img/photo-menage.webp": Q_menage, "/img/photo-chien.webp": P_chien, "/img/photo-repassage.webp": P_repassage, "/img/photo-jardin.webp": P_jardin, "/img/photo-bricolage.webp": P_bricolage, "/img/icones/grand.webp": N_grand, "/img/icones/vitres.webp": N_vitres, "/img/icones/maison.webp": N_maison, "/img/icones/informatique.webp": N_informatique, "/img/icones/enfants.webp": N_enfants, "/img/logo-toit.webp": L_toit, "/img/logo-mot.webp": L_mot, "/img/logo-sourire.webp": L_sourire, "/img/icones/abacus.webp": X_abacus, "/img/icones/envelope_with_arrow.webp": X_envelope_with_arrow, "/img/icones/rocket.webp": X_rocket, "/img/icones/round_pushpin.webp": X_round_pushpin, "/img/icones/money_bag.webp": X_money_bag, "/img/icones/alarm_clock.webp": X_alarm_clock, "/img/icones/menage.webp": I_menage, "/img/icones/repassage.webp": I_repassage, "/img/icones/courses.webp": I_courses, "/img/icones/animaux.webp": I_animaux, "/img/icones/jardin.webp": I_jardin, "/img/icones/travaux.webp": I_travaux, "/img/icones/moments.webp": I_moments, "/img/photo.webp": PHOTO, "/img/logo.webp": LOGO, "/img/logo-media.webp": LOGO_MEDIA, "/img/logo-media-complet.webp": LOGO_MEDIA_C, "/img/pin.webp": PIN, "/img/badge.webp": BADGE, "/img/intervenante.webp": INTERVENANTE };

const SCHEMA_BASE = [
  `CREATE TABLE IF NOT EXISTS demandes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cree_le TEXT NOT NULL DEFAULT (datetime('now')),
    service TEXT, pour_qui TEXT, code_postal TEXT, frequence TEXT,
    nom TEXT, telephone TEXT, email TEXT, message TEXT,
    licencie_id INTEGER, statut TEXT NOT NULL DEFAULT 'nouvelle', ip_pays TEXT)`,
  `CREATE INDEX IF NOT EXISTS demandes_cp ON demandes(code_postal)`,
  `CREATE TABLE IF NOT EXISTS intervenants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cree_le TEXT NOT NULL DEFAULT (datetime('now')),
    nom TEXT, telephone TEXT, email TEXT, code_postal TEXT, services TEXT, statut TEXT, disponibilite TEXT,
    licencie_id INTEGER, statut_suivi TEXT NOT NULL DEFAULT 'nouvelle', ip_pays TEXT)`,
  `CREATE TABLE IF NOT EXISTS candidatures (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cree_le TEXT NOT NULL DEFAULT (datetime('now')),
    nom TEXT, telephone TEXT, email TEXT, zone TEXT, situation TEXT, message TEXT,
    statut TEXT NOT NULL DEFAULT 'nouvelle', ip_pays TEXT)`,
];
const SCHEMA = [...SCHEMA_BASE, ...SCHEMA_ADMIN, ...SCHEMA_MEDIA, ...SCHEMA_ROBOTS, ...SCHEMA_COMMU];
let schemaOk = false;
async function ensureSchema(db) {
  if (schemaOk) return;
  await db.batch(SCHEMA.map((q) => db.prepare(q)));
  for (const c of ["nom_officiel TEXT", "lat REAL", "lon REAL", "code_insee TEXT", "gentile TEXT", "site_ville TEXT", "alentours TEXT", "secteur TEXT", "exclure TEXT"]) { try { await db.prepare("ALTER TABLE villes ADD COLUMN " + c).run(); } catch (e) {} }
  try { await db.prepare("ALTER TABLE articles ADD COLUMN fb_texte TEXT").run(); } catch (e) {}
  try { await db.prepare("ALTER TABLE articles ADD COLUMN image TEXT").run(); } catch (e) {}
  try { await db.prepare("ALTER TABLE articles ADD COLUMN image_credit TEXT").run(); } catch (e) {}
  try { await db.prepare("ALTER TABLE veille ADD COLUMN resume TEXT").run(); } catch (e) {}
  try { await db.prepare("ALTER TABLE articles ADD COLUMN motcles TEXT").run(); } catch (e) {}
  schemaOk = true;
}


// Alerte e-mail au propriétaire du réseau à chaque nouvelle demande (Brevo).
// Adresse et clé dans les réglages Cloudflare : ALERTE_EMAIL (variable) et BREVO_API_KEY (secret). Jamais dans le code.
async function alerter(env, sujet, lignes) {
  if (!env.BREVO_API_KEY || !env.ALERTE_EMAIL) return;
  // Liens cliquables + gros bouton pour valider (Karl, 07/12/2026 : « j'ai pas de bouton valider »)
  const echap = (t) => String(t).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]);
  const corps = lignes.filter(([, v]) => v).map(([k, v]) => {
    const t = String(v);
    const val = /^https?:\/\/\S+$/.test(t)
      ? (/valider|elu-ok/.test(t) ? `<a href="${echap(t)}" style="background:#d7141a;color:#fff;padding:12px 22px;border-radius:99px;text-decoration:none;font-weight:bold;display:inline-block">✓ Ouvrir pour valider ou refuser</a>` : `<a href="${echap(t)}" style="color:#003087">${echap(t)}</a>`)
      : `<b>${echap(t).replace(/\n/g, "<br>")}</b>`;
    return `<tr><td style="padding:4px 12px 4px 0;color:#5f6b88">${k}</td><td style="padding:4px 0">${val}</td></tr>`;
  }).join("");
  try {
    await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: /Gazette|Kokoricool Vendôme/.test(sujet) ? "Kokoricool Vendôme" : "Site Kokoricool", email: env.EXPEDITEUR_EMAIL || env.ALERTE_EMAIL },
        to: [{ email: env.ALERTE_EMAIL }],
        subject: sujet,
        htmlContent: `<div style="font-family:Arial,sans-serif;color:#1d2742"><h2 style="color:#003087">${sujet}</h2><table>${corps}</table><p style="color:#5f6b88;font-size:12px">Message automatique du site Kokoricool.</p></div>`,
      }),
    });
  } catch (e) { /* l'alerte ne doit jamais bloquer l'enregistrement */ }
}

const MENTIONS_CORPS = `<h1>Mentions légales</h1><p class="maj">Dernière mise à jour : 30 novembre 2026</p>
<h2>Éditeur du site</h2><p>Le site et la marque <b>Kokoricool</b> sont édités par :</p><dl>
<dt>Société</dt><dd>MEDDLEY, SARL au capital de 3 500 €</dd>
<dt>Siège social</dt><dd>55 faubourg Chartrain, 41100 Vendôme, France</dd>
<dt>RCS</dt><dd>879 091 452 R.C.S. Blois</dd>
<dt>SIRET (siège)</dt><dd>879 091 452 00026</dd>
<dt>N° TVA intracommunautaire</dt><dd>FR53 879 091 452</dd>
<dt>Directeur de la publication</dt><dd>Karl Jannequin, gérant</dd>
<dt>Contact</dt><dd>par les formulaires du site, ou par courrier au siège social</dd></dl>
<h2>Hébergement</h2><p>Le site est hébergé par <b>Cloudflare, Inc.</b>, 101 Townsend Street, San Francisco, CA 94107, États-Unis.</p><h2>Prestataires techniques</h2><p>Envoi des e-mails : <b>Brevo</b> (Sendinblue SAS), 106 boulevard Haussmann, 75008 Paris. Paiement en ligne : <b>Stripe Payments Europe, Ltd.</b>, 1 Grand Canal Street Lower, Dublin, Irlande. Conditions de vente : <a href="/cgv">CGV</a>.</p>
<h2>Activité</h2><p>Kokoricool est une agence de communication : création de sites internet, référencement, blog et articles automatiques, e-réputation et avis Google, jeux-concours, fidélisation et campagnes de communication atypiques.</p>
<h2>Données personnelles</h2><p>Les informations envoyées par les formulaires servent uniquement à vous recontacter. Elles ne sont jamais revendues. Vous pouvez demander leur consultation, correction ou suppression par courrier au siège social.</p>
<h2>Propriété intellectuelle</h2><p>La marque Kokoricool, le logo, les textes, visuels et le code du site sont la propriété de MEDDLEY ou font l'objet d'une autorisation d'utilisation. Icônes : Fluent Emoji © Microsoft, licence MIT.</p>
<h2>Droit applicable</h2><p>Le présent site est soumis au droit français.</p>`;
const MENTIONS = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mentions légales · KokoriCool</title><meta name="robots" content="index,follow"><style>body{font-family:system-ui,sans-serif;max-width:780px;margin:0 auto;padding:40px 20px;color:#1d2742;line-height:1.6}h1,h2{color:#003087}a{color:#e30613}dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 18px}dt{color:#5f6b88}dd{margin:0;font-weight:600}.maj{color:#5f6b88;font-size:14px}</style></head><body><p><a href="/">← Retour à l'accueil</a></p><h1>Mentions légales</h1><p class="maj">Dernière mise à jour : 15 novembre 2026</p>
<h2>Éditeur du site</h2><p>Le site et la marque <b>Kokoricool</b> sont édités par :</p><dl>
<dt>Société</dt><dd>MEDDLEY, SARL au capital de 3 500 €</dd>
<dt>Siège social</dt><dd>55 faubourg Chartrain, 41100 Vendôme, France</dd>
<dt>RCS</dt><dd>879 091 452 R.C.S. Blois</dd>
<dt>SIRET (siège)</dt><dd>879 091 452 00026</dd>
<dt>N° TVA intracommunautaire</dt><dd>FR53 879 091 452</dd>
<dt>Directeur de la publication</dt><dd>Karl Jannequin, gérant</dd>
<dt>Contact</dt><dd>par les formulaires du site, ou par courrier au siège social</dd></dl>
<h2>Hébergement</h2><p>Le site est hébergé par <b>Cloudflare, Inc.</b>, 101 Townsend Street, San Francisco, CA 94107, États-Unis.</p>
<h2>Activité</h2><p>Kokoricool est une agence de communication : création de sites internet, référencement, création visuelle, réseaux sociaux, publicité en ligne, e-mailing, SMS et automatisation marketing.</p>
<h2>Données personnelles</h2><p>Les informations envoyées par les formulaires servent uniquement à vous recontacter. Elles ne sont jamais revendues. Vous pouvez demander leur consultation, correction ou suppression par courrier au siège social.</p>
<h2>Propriété intellectuelle</h2><p>La marque Kokoricool, le logo, les textes, visuels et le code du site sont la propriété de MEDDLEY ou font l'objet d'une autorisation d'utilisation. Icônes : Fluent Emoji © Microsoft, licence MIT.</p>
<h2>Images</h2><p>Certaines illustrations du blog sont générées par intelligence artificielle ; elles ne représentent pas des personnes ou des événements réels.</p>
<h2>Droit applicable</h2><p>Le présent site est soumis au droit français.</p></body></html>`;

const escH = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function pageAccueil(villes) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kokoricool · 100 % français, gratuit, libre et local</title><meta name="description" content="Kokoricool, 100 % français, gratuit, libre et local : l'actu et les bons plans de votre ville."><link rel="icon" href="/img/pin.webp">
<style>body{margin:0;font-family:system-ui,sans-serif;background:#eef3fc;color:#1d2742}.w{max-width:760px;margin:0 auto;padding:50px 20px;text-align:center}img{height:90px}h1{color:#003087;font-size:clamp(24px,4vw,34px)}p{color:#5f6b88}
.v{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:24px}.v a{background:#fff;border:1.5px solid #dfe5f0;border-radius:999px;padding:12px 20px;color:#003087;font-weight:700;text-decoration:none}.v a:hover{border-color:#e30613}</style></head>
<body><div class="w"><img src="/img/logo-media-complet.webp" alt="Kokoricool, le média 100 % français, gratuit, libre et local" style="height:auto;width:min(560px,100%)"><h1 style="position:absolute;left:-9999px">Kokoricool</h1><p>L'actu et les bons plans de votre ville. Choisissez la vôtre :</p>
<div class="v">${villes.map((v) => `<a href="/${v.slug}">${escH(v.nom)}</a>`).join("") || "<p>Bientôt en ligne.</p>"}</div></div></body></html>`;
}

const json = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8" } });
const txt = (v, max = 200) => String(v ?? "").trim().slice(0, max);
const telOk = (t) => txt(t).replace(/\D/g, "").length >= 10;
const mailOk = (m) => /^\S+@\S+\.\S+$/.test(txt(m));

async function lire(request) {
  try { return await request.json(); } catch { return null; }
}

// ===== Domaine propre de Kokoricool Vendôme : vendome.kokoricool.fr (Karl, 08/12/2026) =====
// Même site, mêmes données : vendome.kokoricool.fr/<x> = kokoricool.fr/vendome/<x>.
const GZ_DOM = "vendome.kokoricool.fr";
const GZ_LIVE = true; // passe à true quand le domaine répond : kokoricool.fr/vendome redirige alors vers lui
const GZ_RACINE = /^\/(visuel|api|elu|admin|img|robots\.txt$|llms\.txt$|e6c710d74702ebf047a91dfeec49f5f8\.txt$)/;
const GZ_GARDE = /^\/vendome\/(fb-|reveil-du-jour|matin\/|wm$|essai-)/; // appels techniques (Make, images) : pas de redirection
function gzReecrire(t) {
  return t
    .replace(/(href|action)=(["'])\/(?=["'#?]|contact|panier|realisations|blog|cgv|mentions-legales|offre)/g, "$1=$2https://kokoricool.fr/")
    .replace(/https?:\/\/(www\.)?kokoricool\.fr\/vendome(?=[\/"'`?#)\s<]|$)/g, "https://" + GZ_DOM)
    .replace(/https:\/\/lagazettevendomoise\.fr\/vendome(?=[\/"'`?#)\s<])/g, "https://" + GZ_DOM)
    .replace(/(["'`(])\/vendome(\/|(?=["'`?#)]))/g, "$1/");
}
async function gzDomaine(request, env, ctx, site) {
  const url = new URL(request.url);
  if (url.hostname !== GZ_DOM && url.hostname.startsWith("www.")) return Response.redirect("https://" + GZ_DOM + url.pathname + url.search, 301);
  const p = url.pathname;
  if (p === "/vendome" || p.startsWith("/vendome/")) return Response.redirect("https://" + GZ_DOM + (p.slice(8) || "/") + url.search, 301);
  if (p === "/robots.txt") return new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /valider/\nDisallow: /ma-fiche/\nDisallow: /marcheur/\nSitemap: https://${GZ_DOM}/sitemap.xml\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
  if (p === "/sitemap.xml") {
    const r = await site.fetchSite(new Request("https://kokoricool.fr/sitemap.xml?gz=1"), env, ctx);
    const locs = ((await r.text()).match(/<url>[\s\S]*?<\/url>/g) || []).filter((u) => /kokoricool\.fr\/vendome/.test(u)).map((u) => u.replace(/https:\/\/kokoricool\.fr\/vendome/g, "https://" + GZ_DOM));
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locs.join("\n")}\n</urlset>`, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
  }
  const interne = GZ_RACINE.test(p) ? p : "/vendome" + (p === "/" ? "" : p);
  const u2 = new URL(request.url); u2.hostname = GZ_DOM; u2.pathname = interne;
  const r = await site.fetchSite(new Request(u2.toString(), request), env, ctx);
  const h = new Headers(r.headers);
  const loc = h.get("location"); if (loc) h.set("location", gzReecrire(`"${loc}"`).slice(1, -1).replace(/^\/\//, "/"));
  if (!/text\/html/.test(h.get("content-type") || "")) return new Response(r.body, { status: r.status, headers: h });
  h.delete("content-length");
  return new Response(gzReecrire(await r.text()), { status: r.status, headers: h });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // Ancien domaine (Karl, 09/12/2026) : toutes les pages de lagazettevendomoise.fr renvoient (301) vers la même page sur vendome.kokoricool.fr
    if (/^(www\.)?lagazettevendomoise\.fr$/.test(url.hostname)) return Response.redirect("https://" + GZ_DOM + url.pathname + url.search, 301);
    if (url.hostname === GZ_DOM || url.hostname === "www." + GZ_DOM || request.headers.get("x-gazette-test") === "1") return gzDomaine(request, env, ctx, this);
    if (GZ_LIVE && (request.method === "GET" || request.method === "HEAD") && /^(www\.)?kokoricool\.fr$/.test(url.hostname) && (url.pathname === "/vendome" || url.pathname.startsWith("/vendome/")) && !GZ_GARDE.test(url.pathname)) return Response.redirect("https://" + GZ_DOM + (url.pathname.slice(8) || "/") + url.search, 301);
    return this.fetchSite(request, env, ctx);
  },
  async fetchSite(request, env, ctx) {
    const url = new URL(request.url);
    // Une seule adresse pour Google : www.kokoricool.fr -> kokoricool.fr (Karl, 11/12/2026)
    if (url.hostname === "www.kokoricool.fr") return Response.redirect("https://kokoricool.fr" + url.pathname + url.search, 301);

    // Le média est l'accueil ; l'aide à domicile est sur /maison
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) { let r = await routeAdmin(request, env, url, ensureSchema, () => lancerRobots(env, ctx)); if (await estAdmin(request, env)) { r = new Response(r.body, r); r.headers.append("set-cookie", "kk_moi=1; Domain=kokoricool.fr; Path=/; Max-Age=31536000; Secure; SameSite=Lax"); } return r; }

    // ===== Tableau de contrôle des robots (lien secret, lecture seule) =====
    if (url.pathname === "/etat") {
      if (!env.ETAT_CLE || url.searchParams.get("cle") !== env.ETAT_CLE) return new Response("Non", { status: 403 });
      await ensureSchema(env.DB);
      const j = (await env.DB.prepare("SELECT * FROM robot_journal ORDER BY ville, robot").all()).results;
      const c = async (sql) => (await env.DB.prepare(sql).first()).n;
      const chiffres = [["Articles en ligne", await c("SELECT COUNT(*) n FROM articles WHERE statut = 'publie'")], ["Brouillons à valider", await c("SELECT COUNT(*) n FROM articles WHERE statut = 'a_valider'")], ["Articles des dernières 24 h", await c("SELECT COUNT(*) n FROM articles WHERE cree_le > datetime('now','-1 day')")], ["Sujets repérés chez les confrères (7 j)", await c("SELECT COUNT(*) n FROM veille WHERE cree_le > datetime('now','-7 days')")], ["Avis de lecteurs en ligne", await c("SELECT COUNT(*) n FROM commentaires WHERE statut = 'publie'")], ["Signalements en ligne", await c("SELECT COUNT(*) n FROM signalements WHERE statut = 'publie'")], ["Annonces d'entraide en ligne", await c("SELECT COUNT(*) n FROM entraide WHERE statut = 'publie'")], ["Visites aujourd'hui", await c("SELECT COALESCE(SUM(n),0) n FROM vues WHERE jour = date('now')").catch(() => "—")]];
      const vieux = (q) => (Date.now() - new Date(q.replace(" ", "T") + "Z").getTime()) / 36e5;
      const NOMS = { rappels: "⚠️ Rappels de produits", bodacc: "🛍️ Ils ouvrent, ils ferment", fils: "📡 Actus de la mairie", carburant: "⛽ Carburant", veille: "👀 Veille des médias", histoire: "📜 Histoire du jour", sante: "🩺 Santé", immo: "🏠 Immobilier", assos: "🤝 Associations", marches: "🏗️ Appels d'offres", visuels: "🖼️ Illustrations" };
      const lignes = j.map((x) => { const h = vieux(x.quand), bon = x.ok && h < 3; return `<tr><td>${bon ? "🟢" : x.ok ? "🟠" : "🔴"}</td><td><b>${escH(NOMS[x.robot] || x.robot)}</b></td><td>${escH(x.ville)}</td><td>il y a ${h < 1 ? Math.round(h * 60) + " min" : Math.round(h) + " h"}</td><td>${escH(x.detail || "")}</td></tr>`; }).join("");
      return new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>État des robots · Kokoricool</title><style>body{margin:0;font-family:system-ui,sans-serif;background:#f4f6fb;color:#10203f}.w{max-width:960px;margin:0 auto;padding:22px 16px}h1{color:#003087;margin:0 0 6px}.c{background:#fff;border-radius:18px;padding:16px;margin-top:14px;overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:14.5px}td,th{padding:8px;border-bottom:1px solid #e4e9f2;text-align:left}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}.k{background:#fff;border-radius:16px;padding:14px}.k b{display:block;font-size:28px;color:#e30613}p{color:#5f6b88}</style></head><body><div class="w"><h1>🤖 État des robots Kokoricool</h1><p>🟢 a tourné il y a moins de 3 h · 🟠 a tourné mais pas récemment · 🔴 en panne. Les robots passent toutes les heures de 6 h à 22 h.</p><div class="g">${chiffres.map(([t, n]) => `<div class="k"><b>${n}</b>${t}</div>`).join("")}</div><div class="c"><table><tr><th></th><th>Robot</th><th>Ville</th><th>Dernier passage</th><th>Résultat</th></tr>${lignes || "<tr><td colspan=5>Pas encore de passage enregistré.</td></tr>"}</table></div></div></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
    }

    // ===== Kokoricool, l'agence de communication (Karl, 27/11/2026) : remplace le média =====
    {
      const H = { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" };
      const o = url.origin, p = url.pathname.replace(/\/+$/, "") || "/";
      if (request.method === "POST" && p === "/api/gazette/corriger") return apiCorriger(env, request);
      if (request.method === "POST" && p === "/api/gazette/proposer") return apiPropose(env, request, o, alerter);
      if (p === "/api/gazette/mes-commerces") return apiMesCommerces(env, url.searchParams.get("email"));
      if (request.method === "POST" && p.startsWith("/api/gazette/fiche/")) return apiMaFiche(env, request, p.slice(19).replace(/[^0-9a-f]/g, ""), o, alerter);
      if (request.method === "POST" && p.startsWith("/api/gazette/marche/")) return apiMarche(env, request, p.slice(20), o, alerter);
      { const mp = p.match(/^\/vendome\/marcheur\/([0-9a-f]{32})$/); if (mp) return new Response(await pageProfil(env, mp[1]), { headers: { ...H, "cache-control": "no-store" } }); }
      { const mm = p.match(/^\/vendome\/marche\/(ok|abo|stop)\/([0-9a-f]{32})$/); if (mm) return new Response(await pageMarcheLien(env, mm[1], mm[2], o, alerter), { headers: { ...H, "cache-control": "no-store" } }); }
      if (p.startsWith("/vendome/ma-fiche/")) return new Response(await pageMaFiche(env, p.slice(18).replace(/[^0-9a-f]/g, ""), url.searchParams.get("m")), { headers: { ...H, "cache-control": "no-store" } });
      { const ek = p.match(/^\/[a-z0-9-]+\/elu-ok\/([0-9a-f]{32})$/); if (ek) { const { eluValider } = await import("./elus.js"); return eluValider(env, request, ek[1]); } }
      if (p.startsWith("/vendome/stop/")) return stopMail(env, p.slice(14));
      if (request.method === "POST" && p === "/api/brevo-hook") return brevoHook(env, request, url);
      if (p === "/vendome/essai-mails-sites" && url.searchParams.get("voir")) return Response.json((await env.DB.prepare("SELECT c.nom, c.site, m.trouve FROM mails_sites m JOIN commerces c ON c.siret = m.siret WHERE m.trouve IS NOT NULL ORDER BY m.essai DESC LIMIT 60").all()).results);
      if (p === "/vendome/essai-mails-sites" && url.searchParams.get("reset")) { await env.DB.prepare("DELETE FROM demarchage WHERE historique = 'E-mail publié sur son site'").run(); await env.DB.prepare("DELETE FROM mails_sites").run(); await env.DB.prepare("UPDATE crm SET hist = replace(hist, substr(hist, instr(hist, ' 🔎 E-mail trouvé') - 16), '') WHERE hist LIKE '%🔎 E-mail trouvé%'").run(); return Response.json({ ok: 1 }); }
      if (p === "/vendome/essai-mails-sites") return Response.json(await robotMailsSites(env, Math.min(30, +url.searchParams.get("n") || 12)));
      if (p === "/vendome/essai-demarchage") { const q = (s) => env.DB.prepare(s).all().then((r) => r.results).catch((e) => String(e)); return Response.json({ total: await q("SELECT COUNT(*) n, SUM(email LIKE '%@%') avec_email, SUM(COALESCE(tel,'')<>'') avec_tel FROM demarchage"), par_zone: await q("SELECT CASE WHEN c.commune LIKE 'Vend%me' THEN 'Vendome' ELSE 'autour' END zone, CASE WHEN d.genre='pro' OR c.osm_type LIKE 'pro%' THEN 'artisan' ELSE 'commerce' END type, COUNT(*) n FROM demarchage d JOIN commerces c ON c.siret = d.siret WHERE d.email LIKE '%@%' GROUP BY zone, type"), mobiles_sans_email: await q("SELECT COUNT(*) n FROM commerces c LEFT JOIN demarchage d ON d.siret = c.siret WHERE c.ville='vendome' AND COALESCE(c.masque,0)=0 AND COALESCE(d.email,'') NOT LIKE '%@%' AND (replace(replace(replace(COALESCE(c.tel, d.tel,''),' ',''),'.',''),'+33','0') GLOB '0[67]*')"), fixes_sans_email: await q("SELECT COUNT(*) n FROM commerces c LEFT JOIN demarchage d ON d.siret = c.siret WHERE c.ville='vendome' AND COALESCE(c.masque,0)=0 AND COALESCE(d.email,'') NOT LIKE '%@%' AND COALESCE(c.tel, d.tel,'') <> '' AND NOT (replace(replace(replace(COALESCE(c.tel, d.tel,''),' ',''),'.',''),'+33','0') GLOB '0[67]*')"), crm_email: await q("SELECT COUNT(*) n, SUM(mail1_le IS NOT NULL) envoyes FROM crm WHERE email LIKE '%@%'") }); }
      if (p === "/vendome/essai-mails-mairies") return Response.json(await mailsMairies(env));
      if (p === "/vendome/essai-devine") { const r = await robotDevineSites(env, Number(url.searchParams.get("n")) || 6); const m = await robotMailsSites(env, 0); return Response.json({ ...r, ...m }); }
      if (p === "/vendome/essai-mails-osm") { const { mailsOsm } = await import("./commerces.js"); return Response.json(await mailsOsm(env)); }
      if (p === "/vendome/essai-mails-fcv") { const { mailsFcv } = await import("./commerces.js"); return Response.json(await mailsFcv(env)); }
      if (p === "/vendome/essai-brevo-hook" && url.searchParams.get("go")) return Response.json(await brancherBrevo(env, "https://kokoricool.fr"));
      if (p === "/vendome/essai-brevo-hook" && url.searchParams.get("test")) { const { cleHook } = await import("./prospect.js"); const k = await cleHook(env); await env.DB.prepare("INSERT OR REPLACE INTO crm (cle, email, hist) VALUES ('test:hook', 'test-hook@exemple.invalid', '')").run(); for (const ev of ["opened", "opened", "click", "hard_bounce"]) await brevoHook(env, new Request("https://x/api/brevo-hook?k=" + k, { method: "POST", body: JSON.stringify({ event: ev, email: "TEST-hook@exemple.invalid", tag: "demarchage-vendome" }) }), new URL("https://x/api/brevo-hook?k=" + k)); const r = await env.DB.prepare("SELECT hist, stop FROM crm WHERE cle = 'test:hook'").first(); await env.DB.prepare("DELETE FROM crm WHERE cle = 'test:hook'").run(); return Response.json(r); }
      if (p.startsWith("/vendome/valider/")) { const j = p.slice(17).replace(/[^0-9a-f]/g, ""); if (request.method === "POST") return apiValider(env, request, j, o); if (url.searchParams.get("apercu")) { const { apercuBonneNouvelle } = await import("./proposer.js"); const h = await apercuBonneNouvelle(env, j, o); return new Response(h || "Introuvable", { status: h ? 200 : 404, headers: { ...H, "cache-control": "no-store" } }); } return new Response(await pageValider(env, j), { headers: { ...H, "cache-control": "no-store" } }); }
      if (request.method === "GET") {
        if (p === "/") { await ensureSchema(env.DB);
          // Karl, 10/12/2026 : plus de tri selon l'endroit (la position des téléphones est souvent fausse) : tout le monde voit l'écran du guide
          // (chien + panneau VENDÔME), avec « Découvrir le guide positif de Vendôme » et le lien vers la boîte de kom. ?kom=1 = boîte de kom directe.
          const local = !url.searchParams.has("kom");
          const page = accueilConvertit(await agAccueil(env, o, 3));
          return new Response(local ? bandeauGazette(page, "/vendome", true, await titresUne(env)) : page, { headers: { ...H, "cache-control": "private, no-cache", "vary": "*" } }); }
        if (p === "/essai-accueil2") return Response.redirect(o + "/", 301);
        if (p === "/essai-savoir2") return Response.redirect(o + "/", 301);
        if (p === "/essai-accueil3") return Response.redirect(new URL("/", request.url).toString(), 301);
    if (p === "/essai-vendome") return Response.redirect(o + "/vendome", 301);
    if (p === "/essai-categories") return new Response(pageCats(), { headers: { ...H, "cache-control": "no-cache" } });
    if (p === "/essai-une" || p === "/essai-accueil-gazette") return Response.redirect(o + (p === "/essai-une" ? "/vendome" : "/"), 301);
    if (p.startsWith("/essai-une/")) return Response.redirect(o + "/vendome/" + p.slice(11), 301);
    if (p === "/vendome/proposer") return new Response(pagePropose(url.searchParams), { headers: { ...H, "cache-control": "no-cache" } });
    if (p.startsWith("/vendome/p/")) { const h = await pageProp(env, p.slice(11).replace(/[^0-9a-f]/g, "")); return h ? new Response(h, { headers: { ...H, "cache-control": "public, max-age=300" } }) : Response.redirect(o + "/vendome", 302); }
    if (p === "/vendome/commerces") { await ensureSchema(env.DB); return new Response(await pageAnnuaire(env, gzTete, gzEntete, gzPied), { headers: { ...H, "cache-control": "public, max-age=600" } }); }
    if (p === "/vendome/associations") { await ensureSchema(env.DB); return new Response(await pageAssos(env, gzTete, gzEntete, gzPied), { headers: { ...H, "cache-control": "public, max-age=600" } }); }
    if (p === "/vendome/essai-assos") { await ensureSchema(env.DB); return new Response(await pageAssosEssai(env, !!url.searchParams.get("go")), { headers: H }); }
    if (p === "/vendome/essai-liste") { const r = await env.DB.prepare("SELECT v.titre, v.media, v.date, v.statut, (SELECT slug FROM articles a WHERE a.ville = 'vendome' AND a.source_url = v.lien LIMIT 1) art FROM veille v WHERE v.ville = 'vendome' AND v.local = 1 AND v.cree_le > datetime('now','-2 days') ORDER BY v.date DESC").all(); return Response.json(r.results); }
    if (p.startsWith("/vendome/fb-matin/")) { const { pageFbMatin } = await import("./fbmatin.js"); return pageFbMatin(env, p.split("/").pop()); }
    if (/^\/vendome\/matin\/[a-z]+\.png$/.test(p)) { const c = p.split("/").pop().replace(".png", ""), { MATIN } = await import("./fbmatin.js"); if (!MATIN.includes(c)) return new Response("inconnu", { status: 404 }); const n = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" })); const j = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`; const o = await env.IMAGES.get(`fb/${j}-${c}.png`); if (o) return new Response(o.body, { headers: { "content-type": "image/png", "cache-control": "public, max-age=1800" } }); try { const { imageFb } = await import("./fbauto.js"); const b = await imageFb(env, c, j, false, "matin"); return new Response(b, { headers: { "content-type": "image/png", "cache-control": "public, max-age=1800" } }); } catch (e) { return new Response("indisponible", { status: 503, headers: { "cache-control": "no-store" } }); } }
    if (p === "/vendome/essai-matin") { const { visuelsMatin } = await import("./fbmatin.js"); const n = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" })); const j = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`; return Response.json(await visuelsMatin(env, j)); }
    if (p.startsWith("/vendome/fb-site/")) { const { pageFbSite } = await import("./fbsite.js"); return pageFbSite(env, p.split("/").pop()); }
    if (p.startsWith("/vendome/fb-visuel/")) { const { pageFacebook } = await import("./admin.js"); const r = await pageFacebook(env, p.split("/").pop()); r.headers.set("x-robots-tag", "noindex"); return r; }
    if (p === "/vendome/reveil-du-jour.png") { const { imageFb } = await import("./fbauto.js"); const n = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" })); const j = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`; try { const b = await imageFb(env, "reveil", j); return new Response(b, { headers: { "content-type": "image/png", "cache-control": "public, max-age=1800" } }); } catch (e) { return new Response("indisponible", { status: 503, headers: { "cache-control": "no-store" } }); } }
    if (p.startsWith("/vendome/fb-image/")) { const o = await env.IMAGES.get("fb/" + p.split("/").pop()); return o ? new Response(o.body, { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } }) : new Response("introuvable", { status: 404 }); }
    if (p === "/vendome/fb-direct") { if (!env.FB_CLE || url.searchParams.get("k") !== env.FB_CLE) return new Response("non", { status: 403 }); const { publierDirect } = await import("./fbauto.js"); return Response.json(await publierDirect(env, url), { headers: { "cache-control": "no-cache" } }); }
    if (p === "/vendome/fb-a-publier") { if (!env.FB_CLE || url.searchParams.get("k") !== env.FB_CLE) return new Response("non", { status: 403 }); const { aPublier } = await import("./fbauto.js"); return Response.json(await aPublier(env, url), { headers: { "cache-control": "no-cache" } }); }
    if (p === "/vendome/essai-sorties") { const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first(); const { robotArticlesSorties } = await import("./sorties.js"); return Response.json(await robotArticlesSorties(env, v)); }
    if (p === "/vendome/essai-commons") { const q = url.searchParams.get("q") || "Vendôme"; const H = { "user-agent": "KokoricoolVendome/1.0 (https://kokoricool.fr/vendome)" }; const r = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=1200`, { headers: H }); const d = await r.json().catch(() => ({})); const out = Object.values((d.query || {}).pages || {}).map((x) => { const i = x.imageinfo[0], m = i.extmetadata || {}; return { titre: x.title, auteur: String(m.Artist?.value || "").replace(/<[^>]+>/g, "").trim().slice(0, 60), licence: m.LicenseShortName?.value, date: String(m.DateTimeOriginal?.value || "").slice(0, 10), l: i.width, src: i.thumburl, page: i.descriptionurl }; }); return new Response(JSON.stringify(out, null, 1), { headers: { "content-type": "application/json; charset=utf-8" } }); }
    if (p === "/vendome/essai-lieux") { const r = (await env.DB.prepare("SELECT nom, commune, statut, merimee, wiki, date_protection, utilise FROM patrimoine WHERE ville = 'vendome' ORDER BY commune, nom").all()).results; return Response.json(r, { headers: { "x-robots-tag": "noindex" } }); }
    // Mail de test à Karl seul (Karl, 07/12/2026 : « teste-la ») : 1 envoi par 10 min max, uniquement vers ALERTE_EMAIL
    // Article d'une fiche déjà publiée avant la règle « une fiche = un article » (Karl, 07/12/2026)
    if (p === "/vendome/essai-int") { const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first(); const lire = async (u) => { try { const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (compatible; KokoricoolBot/1.0; +https://kokoricool.fr)" } }); return r.ok ? await r.text() : ""; } catch (e) { return "ERR " + e; } }; if (url.searchParams.get("reset")) await env.DB.prepare("DELETE FROM cache WHERE cle = 'int:vus2'").run(); let out; try { const { intensite } = await import("./agenda2.js"); out = await intensite(env, lire, v); } catch (x) { out = String(x.stack || x).slice(0, 500); } const sm = await lire("https://www.intensite.net/sitemap-v3-2026-12.xml"); return Response.json({ out, smLen: sm.length, nb41: (sm.match(/-41-/g) || []).length, ex: (sm.match(/<loc>[^<]*-41-[^<]*/) || [""])[0], alent: String(v.alentours || "").slice(0, 200) }); }
    if (p === "/vendome/essai-presse") { const { OFFICIEL } = await import("./robots.js"); const L = (await env.DB.prepare("SELECT id, slug, titre, source_nom, origine, statut FROM articles WHERE ville = 'vendome' AND statut = 'publie' AND origine IN ('robot:veille','claude:redaction','robot:positif:conv')").all()).results.filter((a) => !String(a.source_nom || "").split(/,\s*/).every((n) => OFFICIEL.test(n))); if (url.searchParams.get("go") === "1") for (const a of L) await env.DB.prepare("UPDATE articles SET statut = 'retire-presse' WHERE id = ?").bind(a.id).run(); if (url.searchParams.get("go") === "retour") { await env.DB.prepare("UPDATE articles SET statut = 'publie' WHERE ville = 'vendome' AND statut = 'retire-presse'").run(); } return Response.json({ n: L.length, articles: L.map((a) => [a.id, a.origine, a.source_nom, a.titre]) }, { headers: { "cache-control": "no-cache" } }); }
    if (p === "/vendome/essai-pv") { const out = { evenements: 0, articles: [], liens: 0 }; if (url.searchParams.get("go") === "1") { out.evenements = (await env.DB.prepare("UPDATE evenements SET ville = 'archive-pv' WHERE ville = 'vendome' AND (source LIKE '%Petit Vend%' OR url LIKE '%lepetitvendomois%')").run()).meta.changes; } const arts = (await env.DB.prepare("SELECT id, slug, titre, statut, origine, publie_le FROM articles WHERE ville = 'vendome' AND (source_nom LIKE '%Petit Vend%' OR source_url LIKE '%lepetitvendomois%')").all()).results; out.articles = arts; if (url.searchParams.get("go") === "1") { await env.DB.prepare("UPDATE articles SET statut = 'retire' WHERE ville = 'vendome' AND (source_nom LIKE '%Petit Vend%' OR source_url LIKE '%lepetitvendomois%')").run(); const l = (await env.DB.prepare("SELECT id, texte FROM articles WHERE ville = 'vendome' AND texte LIKE '%lepetitvendomois%'").all()).results; for (const a of l) { const t = a.texte.replace(/\[([^\]]*)\]\(https?:\/\/[^)]*lepetitvendomois[^)]*\)/gi, "$1").replace(/https?:\/\/\S*lepetitvendomois\S*/gi, ""); await env.DB.prepare("UPDATE articles SET texte = ? WHERE id = ?").bind(t, a.id).run(); out.liens++; } } if (url.searchParams.get("go") === "retour") { out.evenements = (await env.DB.prepare("UPDATE evenements SET ville = 'vendome' WHERE ville = 'archive-pv'").run()).meta.changes; out.remis = (await env.DB.prepare("UPDATE articles SET statut = 'publie', source_nom = NULL, source_url = NULL WHERE ville = 'vendome' AND origine = 'robot:sortie' AND statut = 'retire' AND (source_nom LIKE '%Petit Vend%' OR source_url LIKE '%lepetitvendomois%')").run()).meta.changes; out.sans = (await env.DB.prepare("UPDATE articles SET source_nom = NULL, source_url = NULL WHERE ville = 'vendome' AND (source_nom LIKE '%Petit Vend%' OR source_url LIKE '%lepetitvendomois%')").run()).meta.changes; } return Response.json(out); }
    if (p === "/vendome/essai-article-fiche") { const j = (url.searchParams.get("j") || "").replace(/[^0-9a-f]/g, ""), nm = (url.searchParams.get("nom") || "").slice(0, 40); if (url.searchParams.get("liste")) { const l = await env.DB.prepare("SELECT titre, substr(jeton,1,4) AS j4, cree_le FROM propositions WHERE statut = 'publie' AND type IN ('commerce','revendiquer') ORDER BY id DESC LIMIT 30").all(); return Response.json(l.results); } const r = nm ? await env.DB.prepare("SELECT * FROM propositions WHERE titre LIKE ? AND statut = 'publie' AND type IN ('commerce','revendiquer') ORDER BY id DESC").bind("%" + nm + "%").first() : await env.DB.prepare("SELECT * FROM propositions WHERE jeton = ? AND statut = 'publie' AND type IN ('commerce','revendiquer')").bind(j).first(); if (!r) return Response.json({ ok: false }); if (url.searchParams.get("apercu") === "1") { const { apercuBonneNouvelle } = await import("./proposer.js"); const h = await apercuBonneNouvelle(env, r.jeton, o); await env.IMAGES.put("prive/apercu-mail.html", h || "", { httpMetadata: { contentType: "text/html; charset=utf-8" } }); return Response.json({ ok: !!h }); } if (url.searchParams.get("neuf") === "1") { const { articleFiche: af0 } = await import("./proposer.js"); const s0 = await af0(env, r); await env.DB.prepare("UPDATE articles SET slug = slug || '-ancien-' || id, statut = 'retire' WHERE ville = 'vendome' AND slug = ? AND origine = 'fiche'").bind(s0).run(); } const { articleFiche } = await import("./proposer.js"); if (url.searchParams.get("epingle") === "1") await env.DB.prepare("UPDATE fiches SET epingle = 1 WHERE jeton = ?").bind(r.fiche || "").run().catch(() => {}); const slug = await articleFiche(env, r); const a = await env.DB.prepare("SELECT id FROM articles WHERE ville='vendome' AND slug=?").bind(slug).first(); return Response.json({ ok: true, slug, id: a && a.id }); }
    if (p === "/vendome/essai-mail") {
      const k = "testmail:" + Math.floor(Date.now() / 600000);
      if (await env.DB.prepare("SELECT 1 FROM cache WHERE cle = ?").bind(k).first()) return Response.json({ ok: false, raison: "déjà envoyé il y a moins de 10 min" });
      await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur) VALUES (?, '1')").bind(k).run();
      const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ sender: { name: "Kokoricool Vendôme", email: env.EXPEDITEUR_EMAIL }, to: [{ email: env.ALERTE_EMAIL }], subject: "Test : envoi depuis contact@kokoricool.fr",
          htmlContent: `<div style="font-family:Arial,sans-serif;color:#0b1a3f;font-size:16px"><p>Bonjour Karl,</p><p>Ceci est un mail de test : il part bien de <b>${env.EXPEDITEUR_EMAIL}</b>, au nom de « Kokoricool Vendôme ». Plus de ZeBooster !</p><p>Claudio, le super assistant du Boss 😎</p></div>` }) });
      return Response.json({ ok: r.ok, statut: r.status, expediteur: env.EXPEDITEUR_EMAIL, reponse: (await r.text()).slice(0, 200) });
    }
    if (p === "/vendome/essai-etat") { const ia = await env.DB.prepare("SELECT cle, valeur FROM cache WHERE cle LIKE 'ia:%' ORDER BY cle DESC LIMIT 3").all(); let fb = null; const ve = await env.DB.prepare("SELECT statut, media, local, COUNT(*) n, MAX(cree_le) d FROM veille WHERE ville = 'vendome' AND cree_le > datetime('now','-1 days') GROUP BY statut, media, local").all(); const ad = await env.DB.prepare("SELECT date(publie_le) j, rubrique, COUNT(*) n FROM articles WHERE ville='vendome' AND statut='publie' AND publie_le > date('now','-8 days') GROUP BY j, rubrique ORDER BY j DESC").all(); const vu = await env.DB.prepare("SELECT ville, jour, n FROM vues WHERE jour > date('now','-15 days') ORDER BY jour DESC").all(); return Response.json({ articles: ad.results, vues: vu.results, ia: ia.results, fb, veille: ve.results, ai: !!env.AI }); }
    if (p === "/vendome/essai-ouvertures") { await ensureSchema(env.DB); const { robotOuvertures } = await import("./commerces.js"); return Response.json(url.searchParams.get("go") ? await robotOuvertures(env, url.searchParams.get("depuis") || "2026-12-01") : { ok: "ajouter ?go=1" }); }
    if (p === "/vendome/essai-national") { await ensureSchema(env.DB); const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first(); let r; try { const { robotNational } = await import("./national.js"); r = await robotNational(env, v, url.searchParams.get("go") === "1"); } catch (x) { r = { err: String(x).slice(0, 200) }; } return Response.json(r, { headers: { "cache-control": "no-cache" } }); }
    if (p === "/vendome/essai-positif") { await ensureSchema(env.DB); const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first(); let r; try { const { robotPositif } = await import("./positif.js"); r = await robotPositif(env, v, url.searchParams.get("go") === "1"); } catch (x) { r = { err: String(x).slice(0, 200) }; } return Response.json(r, { headers: { "cache-control": "no-cache" } }); }
    if (p === "/vendome/essai-agm") { if (url.searchParams.get("plan")) { const { cLire } = await import("./kv.js"); const e = (await cLire(env, "mairies:etat")) || {}; return Response.json({ plan: await cLire(env, "agm:plan"), sites: (e.cs || []).map((c) => [c.nom, c.site || ""]) }); } const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first(); const { robotAgendaMairies } = await import("./agendamairies.js"); const r = await robotAgendaMairies(env, v, url.searchParams.get("go") === "1"); return Response.json({ n: r.out.length, rapport: r.rapport, plan: r.plan, exemples: r.out.slice(0, 12) }); }
    if (p === "/vendome/essai-photos-histoire") { const { photosHistoires } = await import("./robots.js"); return Response.json(await photosHistoires(env, +(url.searchParams.get("n") || 25))); }
    if (p === "/vendome/essai-commons") { // recherche de photos libres sur Wikimedia Commons (lecture seule)
      const q = url.searchParams.get("q") || ""; const r = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=800&format=json`, { headers: { "user-agent": "KokoricoolBot/1.0 (https://kokoricool.fr)" } });
      const j = await r.json().catch(() => ({})); const out = Object.values((j.query || {}).pages || {}).map((pg) => { const ii = (pg.imageinfo || [])[0] || {}, m = ii.extmetadata || {}; return { t: pg.title, u: ii.thumburl, w: ii.width, h: ii.height, lic: (m.LicenseShortName || {}).value, a: String((m.Artist || {}).value || "").replace(/<[^>]+>/g, "").trim().slice(0, 60), d: String((m.ImageDescription || {}).value || "").replace(/<[^>]+>/g, "").trim().slice(0, 120) }; });
      return Response.json(out, { headers: { "x-robots-tag": "noindex" } }); }
    if (p === "/vendome/essai-marche") { const { articleMarche } = await import("./marche.js"); return Response.json({ cree: await articleMarche(env) }); }
    if (p === "/vendome/fb-forcer") { const { cEcrire, cLire } = await import("./kv.js"); const sl = (url.searchParams.get("slugs") || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 5); const cl = []; for (const x of sl) { const a = await env.DB.prepare("SELECT id FROM articles WHERE ville='vendome' AND statut='publie' AND slug = ?").bind(x).first(); if (a) cl.push("a-" + a.id); } const deja = []; for (const c of cl) if (await cLire(env, "fbart:" + c)) deja.push(c); await cEcrire(env, "fb:forcer", cl, 24); return Response.json({ file: cl, dejaPublies: deja }); }
    if (p === "/vendome/essai-meteo") { const { articleMeteo } = await import("./une.js"); return Response.json({ r: await articleMeteo(env) }); }
    if (p === "/vendome/essai-asso-appel") { const { articleAssos } = await import("./pratique.js"); return Response.json({ r: await articleAssos(env) }); }
    if (p === "/vendome/essai-parkings") { const { articleParkings, marchesOT } = await import("./pratique.js"); const r = await articleParkings(env); const m = await marchesOT(env); return Response.json({ r, marches: m.map((o) => o.nom + " : " + o.d.join(" ")) }); }
    if (p === "/vendome/wm") { const { servirWm } = await import("./photos.js"); return servirWm(env, url); }
    if (p === "/vendome/essai-photos") { const { robotPhotosCommunes, photosCommunes } = await import("./photos.js"); const n = url.searchParams.get("go") === "1" ? await robotPhotosCommunes(env, true) : null; const pl = await photosCommunes(env); return Response.json({ n, communes: Object.fromEntries(Object.entries(pl).map(([k, l]) => [k, l.length])), vendome: (pl["Vendôme"] || []).slice(0, 3) }); }
    if (p === "/vendome/essai-decouverte") { await ensureSchema(env.DB); const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first(); const { robotDecouverte } = await import("./robots.js"); let r; try { if (url.searchParams.get("go") === "retitre") { const { avecArticle } = await import("./robots.js"); r = 0; for (const x of (await env.DB.prepare("SELECT a.id, p.nom, p.commune FROM articles a JOIN patrimoine p ON p.wiki = a.source_url AND p.ville = a.ville WHERE a.origine = 'robot:decouverte'").all()).results) { await env.DB.prepare("UPDATE articles SET titre = ? WHERE id = ?").bind(`Et si aujourd'hui on allait découvrir ${avecArticle(x.nom)}${x.commune && !x.nom.includes(x.commune) ? ` (à ${x.commune})` : ""} ?`, x.id).run(); r++; } } else r = await robotDecouverte(env, v, fetch, url.searchParams.get("go") === "1"); } catch (e) { r = String(e); } const d = await env.DB.prepare("SELECT slug, titre, photo, photo_credit FROM articles WHERE ville='vendome' AND origine='robot:decouverte' ORDER BY publie_le DESC LIMIT 5").all().catch(() => ({ results: [] })); return Response.json({ r, derniers: d.results }); }
    if (p === "/vendome/essai-histoire") { await ensureSchema(env.DB); const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first(); const r = {}; try { if (url.searchParams.get("go") === "zone") { const { communes20 } = await import("./rattrapage.js"); r.zone = await robotPatrimoineZone(env, v, await communes20(20)); } if (url.searchParams.get("go") === "plus") { const { communes20 } = await import("./rattrapage.js"); const { robotPatrimoinePlus } = await import("./robots.js"); r.plus = await robotPatrimoinePlus(env, v, await communes20(20)); } if (url.searchParams.get("go") === "proche") { const { patrimoineProche } = await import("./rattrapage.js"); r.proche = await patrimoineProche(env, v, url.searchParams.get("retirer") === "1"); } if (url.searchParams.get("go") === "reprise") { r.reprise = (await env.DB.prepare("UPDATE patrimoine SET utilise = NULL WHERE ville = 'vendome' AND utilise = 'sans-photo'").run()).meta?.changes; } if (url.searchParams.get("go") === "nature") { const { robotNature } = await import("./robots.js"); r.nature = await robotNature(env, v); } if (url.searchParams.get("go") === "article") { r.article = 0; for (let i = 0; i < Math.min(6, +url.searchParams.get("n") || 1); i++) r.article += await robotHistoire(env, v, fetch, true); } r.stock = await env.DB.prepare("SELECT COUNT(*) n, SUM(utilise IS NULL) libres FROM patrimoine WHERE ville='vendome'").first(); } catch (x) { r.err = String(x).slice(0, 200); } return Response.json(r, { headers: { "cache-control": "no-cache" } }); }
    if (p === "/vendome/essai-radios") { const L = [["Sweet FM", "https://www.sweetfm.fr/sitemap-v3-googlenews.xml"], ["Évasion FM", "https://www.evasionfm.com/sitemap-v3-googlenews.xml"], ["ici Orléans", "https://www.ici.fr/rss/orleans/a-la-une.xml"], ["ici Orléans", "https://www.ici.fr/rss/orleans/rubrique/infos.xml"]]; for (const [n, u] of L) await env.DB.prepare("INSERT OR IGNORE INTO sources (ville, nom, url, type) VALUES ('vendome', ?, ?, 'veille')").bind(n, u).run(); const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first(); let carb = null, veille = null; try { carb = await robotCarburant(env, v); } catch (x) { carb = String(x); } if (url.searchParams.get("go") === "veille") { try { await robotVeille(env, v); veille = (await env.DB.prepare("SELECT media, titre FROM veille WHERE ville='vendome' AND media IN ('Sweet FM','Évasion FM','ici Orléans') ORDER BY id DESC LIMIT 30").all()).results; } catch (x) { veille = String(x); } } return Response.json({ sources: (await env.DB.prepare("SELECT nom, url FROM sources WHERE ville = 'vendome' AND type = 'veille'").all()).results, carb, veille }); }
    if (p === "/vendome/essai-zone") { const { testeZone } = await import("./kv.js"); const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first(); const a = await env.DB.prepare("SELECT titre, chapo, texte FROM articles WHERE ville='vendome' AND slug = ?").bind(url.searchParams.get("s")).first(); const t = a.titre + " " + (a.chapo || "") + " " + String(a.texte || "").slice(0, 2500); const noms = String(v.alentours).split(",").map((x) => x.trim()).filter((n) => testeZone({ ...v, alentours: n, nom: "zzzz", nom_officiel: "zzzz" })(t)); return Response.json({ ok: testeZone(v)(t), noms }); }
    if (p === "/vendome/essai-jour") { const d = url.searchParams.get("d") || new Date().toISOString().slice(0, 10); return Response.json((await env.DB.prepare("SELECT titre, commune, date_debut, date_fin, source, categorie, horaires, adresse, quand, substr(description,1,400) description, url FROM evenements WHERE ville='vendome' AND date_debut <= ? AND COALESCE(date_fin,date_debut) >= ? ORDER BY date_debut").bind(d, d).all()).results); }
    if (p === "/vendome/essai-agenda") { const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = 'vendome'").first(); let r; try { r = await (await import("./agenda2.js")).robotAgendaPlus(env, v); } catch (x) { r = { err: String(x).slice(0, 200) }; } return Response.json(r, { headers: { "cache-control": "no-cache" } }); }
    if (p === "/vendome/essai-rattrapage") { await ensureSchema(env.DB); let r; try { r = await robotRattrapage(env, url.searchParams.get("go") || ""); } catch (x) { r = { err: String(x).slice(0, 200) }; } return Response.json(r, { headers: { "cache-control": "no-cache" } }); }
    if (p === "/vendome/essai-mairies") {
      await ensureSchema(env.DB);
      const e = url.searchParams.get("go") ? await robotMairies(env) : ((await cLireM(env, "mairies:etat")) || {});
      const src = (await env.DB.prepare("SELECT nom, url FROM sources WHERE ville = 'vendome' AND nom LIKE 'Mairie de %'").all()).results;
      const st = { veille7j: (await env.DB.prepare("SELECT COUNT(*) n FROM veille WHERE ville='vendome' AND cree_le > datetime('now','-7 days')").first()).n, articles24h: (await env.DB.prepare("SELECT COUNT(*) n FROM articles WHERE ville='vendome' AND cree_le > datetime('now','-1 day')").first()).n, articles: (await env.DB.prepare("SELECT statut, COUNT(*) n FROM articles WHERE ville='vendome' GROUP BY statut").all()).results };
      const esc2 = (t) => String(t ?? "").replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]);
      return new Response(`<!--STATS ${JSON.stringify(st)}--><!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Mairies · contrôle</title><body style="font:15px system-ui;max-width:900px;margin:auto;padding:16px"><h1>Mairies à 15 km : contrôle</h1><p>Étape : ${esc2(e.phase)} ${e.i != null ? `(${e.i}/${(e.cs || []).length})` : ""} ${e.err ? "· " + esc2(e.err) : ""}</p><h2>Derniers articles</h2><ol>${(await env.DB.prepare("SELECT titre, cree_le, publie_le, statut, origine FROM articles WHERE ville='vendome' ORDER BY id DESC LIMIT 40").all()).results.map((a) => `<li>${esc2(a.cree_le)} · ${esc2(a.statut)} · ${esc2(a.origine)} · ${esc2(a.titre)}</li>`).join("")}</ol><h2>Fils trouvés (${src.length})</h2><ul>${src.map((x) => `<li>${esc2(x.nom)} · ${esc2(x.url)}</li>`).join("")}</ul><h2>Communes</h2><ul>${(e.cs || []).map((c) => `<li>${esc2(c.nom)} (${c.km} km) ${c.site ? "· " + esc2(c.site) : ""} ${c.fil ? "· <b>fil ✓</b>" : ""}</li>`).join("")}</ul>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
    }
    // Annuaire par commune, chargé à la demande (commerçants / artisans & pros, Karl 08/12/2026)
    if (p === "/vendome/annuaire") { const ck = new Request("https://cache.kokoricool/annuaire?" + url.searchParams.toString()); const hit = await caches.default.match(ck); if (hit) return hit; await ensureSchema(env.DB); const rep = new Response(JSON.stringify(await annFragment(env, url.searchParams)), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=900" } }); ctx.waitUntil(caches.default.put(ck, rep.clone())); return rep; }
    if (p === "/vendome/essai-page") { try { const { pageUne } = await import("./une.js"); const h = await pageUne(env); return new Response("OK " + h.length); } catch (x) { return new Response("ERR " + (x.stack || x)); } }
    if (p === "/vendome/essai-sante") { try { const { santeData, santeHtml } = await import("./pratique.js"); const d = await santeData(env, url.searchParams.get("go") === "1"); const h = santeHtml(d); return new Response(JSON.stringify({ pros: d.pros.length, etabs: d.etabs.length, html: h.length, ex: d.pros.slice(0, 3), et: d.etabs.slice(0, 3) }), { headers: { "content-type": "application/json; charset=utf-8" } }); } catch (x) { return new Response("ERR " + (x.stack || x)); } }
    if (p === "/vendome/essai-renomme") { // « La Gazette vendômoise » → « Kokoricool Vendôme » dans les articles déjà publiés (Karl, 09/12/2026)
      const V = "Kokoricool Vendôme";
      const R = [[/Toute la Gazette souhaite/g, "Toute l'équipe de " + V + " souhaite"], [/(soutiennent|offre) (votre|cette) Gazette/g, "$1 " + V], [/\bdans (l|L)a [Gg]azette( vend[ôo]moise)?/g, "sur " + V], [/\bDans (l|L)a [Gg]azette( vend[ôo]moise)?/g, "Sur " + V], [/\b(l|L)a [Gg]azette( vend[ôo]moise)?/g, V], [/\bGazette vend[ôo]moise/g, V], [/lagazettevendomoise\.fr/g, "vendome.kokoricool.fr"]];
      const f = (t) => { let x = String(t ?? ""); for (const [a, b] of R) x = x.replace(a, b); return x; };
      const rows = (await env.DB.prepare("SELECT id, titre, chapo, texte FROM articles WHERE ville = 'vendome' AND (titre LIKE '%azette%' OR chapo LIKE '%azette%' OR texte LIKE '%azette%')").all()).results;
      const ch = rows.filter((r) => f(r.titre) !== r.titre || f(r.chapo) !== (r.chapo ?? "") || f(r.texte) !== (r.texte ?? ""));
      if (url.searchParams.get("go") === "1") for (const r of ch) await env.DB.prepare("UPDATE articles SET titre = ?, chapo = ?, texte = ? WHERE id = ?").bind(f(r.titre), r.chapo == null ? null : f(r.chapo), r.texte == null ? null : f(r.texte), r.id).run();
      return new Response(JSON.stringify({ trouves: rows.length, a_changer: ch.length, fait: url.searchParams.get("go") === "1", exemples: ch.slice(0, 8).map((r) => f(r.titre)) }), { headers: { "content-type": "application/json; charset=utf-8" } });
    }
    if (p === "/vendome/essai-passe") { // articles qui font le bilan d'un événement pas encore passé à leur date de publication
      const rows = (await env.DB.prepare("SELECT id, slug, titre, chapo, texte, publie_le, origine, statut FROM articles WHERE ville = 'vendome' AND statut = 'publie'").all()).results;
      const mauvais = rows.filter((r) => passeTropTot(r, String(r.publie_le || "").slice(0, 10))).filter((r) => !url.searchParams.get("id") || String(r.id) === url.searchParams.get("id"));
      if (url.searchParams.get("go") === "1") for (const r of mauvais) await env.DB.prepare("UPDATE articles SET statut = 'retire-passe' WHERE id = ?").bind(r.id).run();
      return new Response(JSON.stringify({ lus: rows.length, trouves: mauvais.length, retires: url.searchParams.get("go") === "1", liste: mauvais.map((r) => ({ id: r.id, publie: r.publie_le, origine: r.origine, titre: r.titre })) }), { headers: { "content-type": "application/json; charset=utf-8" } });
    }
    if (p === "/vendome/essai-offre") { // contrôle de « Mon offre du moment » sur une fiche de test invisible (ville = test)
      await ensureSchema(env.DB); const { schemaFiche, OFFRES } = await import("./fiche.js"); await schemaFiche(env);
      let f = await env.DB.prepare("SELECT * FROM fiches WHERE siret = 'test:offre'").first();
      if (!f) { const jt = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join(""); await env.DB.prepare("INSERT INTO fiches (siret, jeton, ville, nom, email, enseigne, adresse, texte, photos) VALUES ('test:offre', ?, 'test', 'Test', 'test@exemple.invalid', 'Boulangerie Test', '1 rue du Test', 'Pain au levain, viennoiseries maison et sourire garanti.', '[]')").bind(jt).run(); f = await env.DB.prepare("SELECT * FROM fiches WHERE siret = 'test:offre'").first(); }
      if (!url.searchParams.get("vue")) return Response.json({ fiche: "/vendome/ma-fiche/" + f.jeton, offre: { type: f.offre_type, texte: f.offre_txt, image: f.offre_img, fin: f.offre_fin } });
      const { carteCommerce, ANN_CSS, ANN_JS } = await import("./commerces.js"); const { offresH } = await import("./une.js");
      const aj = new Date().toISOString().slice(0, 10);
      const r = { siret: "test:offre", nomA: f.enseigne, secteur: "Boulangeries", emo: "🥖", rue: f.adresse, commune: "Vendôme", gere: "1", texte: f.texte, tel: "02 54 00 00 00", horaires: "Du mardi au samedi, 7 h - 19 h" };
      if (OFFRES[f.offre_type] && (f.offre_txt || f.offre_img) && f.offre_fin && f.offre_fin >= aj) r.offre = { ty: f.offre_type, tx: f.offre_txt || "", img: f.offre_img ? "/visuel/" + f.offre_img : "", fin: f.offre_fin };
      const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700;800;900&family=Roboto+Condensed:wght@700;800&family=Caveat:wght@700&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet"><style>body{font-family:Figtree,sans-serif;max-width:1000px;margin:20px auto;padding:0 16px;color:#0b1a3f}${ANN_CSS}</style></head><body>${offresH(r.offre ? [r] : [])}<div class="an-g">${carteCommerce(r, 0)}${carteCommerce({ ...r, offre: null, siret: "test:2", nomA: "Commerce sans offre" }, 1)}</div>${ANN_JS}</body></html>`;
      return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
    }
    if (p === "/vendome/essai-ouv-zone") { await ensureSchema(env.DB); let r; try { if (url.searchParams.get("go") === "1") r = await robotOuverturesZone(env, url.searchParams.get("depuis") || "2026-12-01", 8); else r = (await env.DB.prepare("SELECT nom, commune, creation, naf, ei FROM commerces WHERE siret LIKE 'so:%' AND creation >= ? ORDER BY creation DESC LIMIT 60").bind(url.searchParams.get("depuis") || "2026-12-01").all()).results; } catch (x) { r = { erreur: String(x.stack || x) }; } return new Response(JSON.stringify(r), { headers: { "content-type": "application/json; charset=utf-8" } }); }
    if (p === "/vendome/essai-sirene") { await ensureSchema(env.DB); let r; try { r = await robotSireneODS(env, url.searchParams.get("go") === "1"); } catch (x) { r = { erreur: String(x.stack || x) }; } return new Response(JSON.stringify(r), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-cache" } }); }
    if (p === "/vendome/essai-import") { await ensureSchema(env.DB); let r; try { r = await importAcquisitor(env, url.searchParams.get("go") === "1"); } catch (x) { r = { erreur: String(x) }; } return new Response(JSON.stringify(r), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-cache" } }); }
    if (p === "/vendome/essai-sirene-pros") { await ensureSchema(env.DB); let r; try { r = await robotSirenePros(env, Number(url.searchParams.get("n")) || 20, url.searchParams.get("go") === "neuf"); } catch (x) { r = { err: String(x) }; } return new Response(JSON.stringify(r), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-cache" } }); }
    if (p === "/vendome/essai-zone-pros") { await ensureSchema(env.DB); let r; try { r = await robotZone(env, url.searchParams.get("go") === "1"); } catch (x) { r = { err: String(x) }; } return new Response(JSON.stringify(r), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-cache" } }); }
    if (p === "/vendome/essai-commerces") { await ensureSchema(env.DB); let dbg = ""; if (url.searchParams.get("go") === "couv") { try { dbg = JSON.stringify(await couvertures(env, 4)); } catch (x) { dbg = "ERR " + x; } } else if (url.searchParams.get("go")) { try { dbg = JSON.stringify(await robotCommerces(env)); } catch (x) { dbg = "ERR " + x; } } else ctx.waitUntil(robotCommerces(env).catch(() => {})); return new Response((await pageCommercesEssai(env)).replace("</h1>", "</h1><!--" + dbg.replace(/--/g, "") + "-->"), { headers: { ...H, "cache-control": "no-cache" } }); }
    if (p === "/vendome") { await ensureSchema(env.DB); if (!/bot|crawl|spider|preview|facebookexternalhit|headless/i.test(request.headers.get("user-agent") || "")) { ctx.waitUntil(compterVue(env, "vendome")); ctx.waitUntil(compterVisiteur(request, env, "vendome")); } return new Response(await pageUne(env), { headers: { ...H, "cache-control": "public, max-age=300" } }); }
    if (p === "/vendome/recherche") { await ensureSchema(env.DB); const { rechercheUne } = await import("./une.js"); return new Response(await rechercheUne(env, url.searchParams.get("q")), { headers: { ...H, "cache-control": "no-store" } }); }
    if (p.startsWith("/vendome/") && p.length > 9) { await ensureSchema(env.DB); const h = await articleUne(env, decodeURIComponent(p.slice(9))); if (h && !/bot|crawl|spider|preview|facebookexternalhit|headless/i.test(request.headers.get("user-agent") || "")) ctx.waitUntil(compterVisiteur(request, env, "vendome")); return h ? new Response(h, { headers: { ...H, "cache-control": "public, max-age=60" } }) : Response.redirect(o + "/vendome", 302); }
    if (p === "/essai-identite") return new Response(pageIdentite(), { headers: { ...H, "cache-control": "no-cache" } });
    if (p === "/essai-couv") { await ensureSchema(env.DB); return new Response(introGazette(accueilConvertit(await agAccueil(env, o, 3), true), await uneGazette(env), "/essai-gazette"), { headers: { ...H, "cache-control": "no-cache" } }); }
    if (p === "/essai-double") { await ensureSchema(env.DB); return new Response(introDouble(accueilConvertit(await agAccueil(env, o, 3), true)), { headers: { ...H, "cache-control": "no-cache" } }); }
        if (p === "/essai-accueil") { await ensureSchema(env.DB); return new Response((await agAccueil(env, o, true)).replace("<head>", "<head><meta name=\"robots\" content=\"noindex\">"), { headers: { ...H, "cache-control": "no-cache" } }); }
        if (p === "/e6c710d74702ebf047a91dfeec49f5f8.txt") return new Response("e6c710d74702ebf047a91dfeec49f5f8", { headers: { "content-type": "text/plain; charset=utf-8" } });
        if (p === "/sitemap.xml") { const arts = (await env.DB.prepare("SELECT slug FROM articles WHERE ville = 'blog' AND statut = 'publie'").all()).results; let xml = agPlan(o, arts); try { const va = (await env.DB.prepare("SELECT slug, titre, chapo, substr(texte,1,3000) AS texte, rubrique FROM articles WHERE ville = 'vendome' AND statut = 'publie' ORDER BY publie_le DESC LIMIT 500").all()).results.filter(gzPositif); const cs = await communesAutour(env); xml = xml.replace("</urlset>", [`${o}/vendome/autour`, ...cs.map((c) => `${o}/vendome/autour/${slugC(c.nom)}`), ...va.map((a) => `${o}/vendome/${encodeURIComponent(a.slug)}`)].map((u) => `<url><loc>${u}</loc></url>`).join("") + "</urlset>"); } catch (e) {} if (GZ_LIVE && !url.searchParams.get("gz")) xml = xml.replace(/<url>(?:(?!<\/url>)[\s\S])*?\/vendome(?:(?!<\/url>)[\s\S])*?<\/url>/g, ""); return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } }); }
        if (p === "/essai-six") return new Response(agGabarit({ titre: "Kokoricool · six (essai)", description: "Version de test.", chemin: "/essai-six", corps: sixCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-phrase") return new Response(agGabarit({ titre: "Kokoricool · la phrase (essai)", description: "Version de test.", chemin: "/essai-phrase", corps: phraseCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-karl2") return new Response(agGabarit({ titre: "Kokoricool · Karl 2 (essai)", description: "Version de test.", chemin: "/essai-karl2", corps: karl2Corps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-karl3") return new Response(agGabarit({ titre: "Kokoricool · Karl 3 (essai)", description: "Version de test.", chemin: "/essai-karl3", corps: karl3Corps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-karl5") return new Response(agGabarit({ titre: "Kokoricool · Karl 5 (essai)", description: "Version de test.", chemin: "/essai-karl5", corps: karl5Corps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-karl6") return new Response(agGabarit({ titre: "Kokoricool · Karl 6 (essai)", description: "Version de test.", chemin: "/essai-karl6", corps: karl6Corps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-karl8") return new Response(agGabarit({ titre: "Kokoricool · Karl 8 (essai)", description: "Version de test.", chemin: "/essai-karl8", corps: karl8Corps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-visite") return new Response(agGabarit({ titre: "Kokoricool · Visite (essai)", description: "Version de test.", chemin: "/essai-visite", corps: visiteCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-realisations") return Response.redirect(o + "/realisations", 301);
        if (p === "/realisations") return new Response(agGabarit({ titre: "Nos réalisations · Kokoricool", description: "Sites, commandes en ligne, réservations, applications : les réalisations de Kokoricool, agence de communication française.", chemin: "/realisations", corps: realis6Corps(), origine: o }), { headers: { ...H, "cache-control": "no-cache" } });
        if (p === "/essai-icones") return new Response(agGabarit({ titre: "Kokoricool · Icônes (essai)", description: "Version de test.", chemin: "/essai-icones", corps: karl8Corps(false, true), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-liste") return new Response(agGabarit({ titre: "Kokoricool · Liste (essai)", description: "Version de test.", chemin: "/essai-liste", corps: karl8Corps(false, "liste"), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-karl7") return new Response(agGabarit({ titre: "Kokoricool · Karl 7 (essai)", description: "Version de test.", chemin: "/essai-karl7", corps: karl6Corps(false, "sourire"), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-karl4") return new Response(agGabarit({ titre: "Kokoricool · Karl 4 (essai)", description: "Version de test.", chemin: "/essai-karl4", corps: karl4Corps() + karl4Suite(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-karl") return new Response(agGabarit({ titre: "Kokoricool · Karl (essai)", description: "Version de test.", chemin: "/essai-karl", corps: karlCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-carte") return new Response(agGabarit({ titre: "Kokoricool · la carte (essai)", description: "Version de test.", chemin: "/essai-carte", corps: carteCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-site") return new Response(agGabarit({ titre: "Kokoricool · nouveau site (essai)", description: "Version de test.", chemin: "/essai-site", corps: vitrineCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-studio") return new Response(agGabarit({ titre: "Le studio · Kokoricool (essai)", description: "Version de test.", chemin: "/essai-studio", corps: studioCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-boutique") return new Response(agGabarit({ titre: "Nos offres · Kokoricool (essai)", description: "Version de test.", chemin: "/essai-boutique", corps: boutiqueCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/offre/site" || p === "/essai-commande") return Response.redirect(o + "/panier", 301);
        { const mo = p.match(/^\/offre\/([a-z]{2,10})$/); if (mo) { const r = pageOffre(agGabarit, mo[1], o); if (r) return new Response(r, { headers: { ...H, "cache-control": "no-cache" } }); } }
        if (p === "/essai-offres") return Response.redirect(o + "/panier", 301);
        if (p === "/panier") { const paye = url.searchParams.get("paye") ? await confirmerCommande(env, url.searchParams.get("paye"), alerter) : false; return new Response(pagePanier2(agGabarit, o, paye), { headers: { ...H, "cache-control": "no-cache" } }); }

        if (p === "/essai-inapercu") return new Response(agGabarit({ titre: "La page qui passe inaperçue · Kokoricool (essai)", description: "Version de test.", chemin: "/essai-inapercu", corps: inapercuCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-pince") return new Response(agGabarit({ titre: "La machine à pince · Kokoricool (essai)", description: "Version de test.", chemin: "/essai-pince", corps: pinceCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-carres") return new Response(agGabarit({ titre: "Que savons-nous faire ? · Kokoricool (essai)", description: "Version de test.", chemin: "/essai-carres", corps: carresCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-savoir") return new Response(agGabarit({ titre: "Ce qu'on sait faire · Kokoricool (essai)", description: "Version de test.", chemin: "/essai-savoir", corps: savoirCorps(), origine: o }).replace("<head>", '<head><meta name="robots" content="noindex,nofollow">'), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/essai-celebre") return new Response(pageCelebre(agGabarit, o), { headers: { ...H, "cache-control": "no-cache", "x-robots-tag": "noindex" } });
        if (p === "/blog") return new Response(await agBlog(env, o, url.searchParams.get("cat")), { headers: H });
        let mm = p.match(/^\/blog\/([a-z0-9-]{1,90})$/); if (mm) { const r = await agArticle(env, mm[1], o); if (r) return new Response(r, { headers: H }); }
        if (p === "/contact") return new Response(agContact(o, url.searchParams).replace("</h1>", url.searchParams.has("merci") ? "</h1><p class=\"carte\" style=\"max-width:620px\"><b>Nous avons bien reçu votre message.</b><span>Merci, nous revenons vers vous très vite.</span></p>" : "</h1>"), { headers: { ...H, "cache-control": "no-store" } });
        if (p === "/agence-de-communication") return new Response(agToutes(o), { headers: H });
        mm = p.match(/^\/agence-de-communication\/([a-z0-9-]+)$/); if (mm) { const r = agVille(mm[1], o); if (r) return new Response(r, { headers: H }); }
        mm = p.match(/^\/communication\/([a-z-]+)$/); if (mm) { const r = agMetier(mm[1], o); if (r) return new Response(r, { headers: H }); }
        mm = p.match(/^\/([a-z-]+)(?:\/([a-z0-9-]+))?$/);
        if (mm && AG_RETIRES.includes(mm[1])) return Response.redirect(o + "/panier", 301);
        if (mm) { const s = AG_SERVICES.find((x) => x.slug === mm[1]); if (s) { const r = agService(s, mm[2] || null, o); if (r) return new Response(r, { headers: H }); } }
        // L'ancien média est arrêté : ses pages renvoient vers l'agence
        if (p === "/essai-gazette") { await ensureSchema(env.DB); return new Response(await pageKV(env, true, true), { headers: H }); }
        if (p === "/vendome") { await ensureSchema(env.DB); return new Response(await pageKV(env), { headers: { ...H, "cache-control": "public, max-age=600" } }); }
        if (/^\/(chateaudun|vendome)(\/|$)/.test(p)) return Response.redirect(o + "/", 301);
      }
      if (request.method === "POST" && p === "/api/cocorico") { // compteur réel des clics sur le bouton (jamais un faux chiffre)
        const r = await env.DB.prepare("INSERT INTO cache (cle, valeur, expire) VALUES ('cocorico', '1', 9999999999999) ON CONFLICT(cle) DO UPDATE SET valeur = CAST(valeur AS INTEGER) + 1 RETURNING valeur").first();
        return Response.json({ n: Number(r?.valeur || 0) });
      }
      if (request.method === "POST" && p === "/api/commande") { // paiement en ligne Stripe (prix recalculés ici, jamais ceux du navigateur)
        const j = await request.json().catch(() => null);
        try { return Response.json(await creerCommande(env, o, j && j.ids)); } catch (e) { console.log("commande", e.message); return Response.json({ ok: false, raison: "erreur" }); }
      }
      if (request.method === "POST" && p === "/api/rappel") {
        const j = await request.json().catch(() => null); if (!j || j.site_web) return Response.json({ ok: true });
        const v = (k, n) => String(j[k] || "").trim().slice(0, n);
        if (!v("nom", 80) || !/[0-9]{2}.*[0-9]{2}.*[0-9]{2}/.test(v("tel", 30))) return Response.json({ ok: false }, { status: 400 });
        if (String(v("service", 60)).startsWith("Contact") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email", 120))) return Response.json({ ok: false }, { status: 400 });
        await env.DB.prepare("CREATE TABLE IF NOT EXISTS contacts_agence (id INTEGER PRIMARY KEY AUTOINCREMENT, nom TEXT, entreprise TEXT, email TEXT, tel TEXT, service TEXT, ville TEXT, message TEXT, cree_le TEXT NOT NULL DEFAULT (datetime('now')))").run();
        const msg = "Demande de rappel. " + v("creneau", 40) + (v("message", 2000) ? " Message : " + v("message", 2000) : "") + (v("panier", 400) ? ". Panier : " + v("panier", 400) : "");
        await env.DB.prepare("INSERT INTO contacts_agence (nom, entreprise, email, tel, service, ville, message) VALUES (?,?,?,?,?,?,?)").bind(v("nom", 80), v("entreprise", 100), v("email", 120), v("tel", 30), v("service", 60), "", msg).run();
        ctx.waitUntil(alerter(env, "📞 Demande de rappel Kokoricool", [["Nom", v("nom", 80)], ["Téléphone", v("tel", 30)], ["Entreprise", v("entreprise", 100)], ["E-mail", v("email", 120)], ["Pour", v("service", 60)], ["Infos", v("creneau", 40)], ["Message", v("message", 2000)], ["Panier", v("panier", 400)]]));
        return Response.json({ ok: true });
      }
      if (request.method === "POST" && p === "/api/agence-contact") {
        const f = await request.formData().catch(() => null); if (!f) return new Response("Demande illisible", { status: 400 });
        if (f.get("site_web")) return Response.redirect(o + "/contact?merci=1", 303);
        const v = (k, n) => String(f.get(k) || "").trim().slice(0, n);
        if (!v("nom", 80) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email", 120))) return Response.redirect(o + "/contact?erreur=1", 303);
        await env.DB.prepare("CREATE TABLE IF NOT EXISTS contacts_agence (id INTEGER PRIMARY KEY AUTOINCREMENT, nom TEXT, entreprise TEXT, email TEXT, tel TEXT, service TEXT, ville TEXT, message TEXT, cree_le TEXT NOT NULL DEFAULT (datetime('now')))").run();
        await env.DB.prepare("INSERT INTO contacts_agence (nom, entreprise, email, tel, service, ville, message) VALUES (?,?,?,?,?,?,?)").bind(v("nom", 80), v("entreprise", 100), v("email", 120), v("tel", 30), v("service", 60), v("ville", 60), v("message", 2000)).run();
        ctx.waitUntil(alerter(env, "Nouvelle demande Kokoricool agence", [["Nom", v("nom", 80)], ["Entreprise", v("entreprise", 100)], ["E-mail", v("email", 120)], ["Téléphone", v("tel", 30)], ["Besoin", v("service", 60)], ["Ville", v("ville", 60)], ["Message", v("message", 2000)]]));
        return Response.redirect(o + "/contact?merci=1", 303);
      }
    }

    // ===== Référencement : robots.txt, plan du site, plan Google Actualités =====
    if (url.pathname === "/llms.txt") return new Response(`# Kokoricool

> Kokoricool est une agence de communication et de marketing 100 % française, « la boîte de kom française atypique », basée à Vendôme (Loir-et-Cher, 41100). Elle travaille pour les commerçants, artisans, TPE, PME et franchises partout en France, avec un ton décalé et des prix annoncés à l'avance.

## Ce que fait Kokoricool
- Création de sites internet : site classique 490 € HT puis 29 € HT / mois (accueil, formulaire de contact, 3 pages) ; site avec commande en ligne et back-office 990 € HT puis 49 € HT / mois, sans commission sur les ventes ; site sur mesure sur devis.
- Référencement Google et visibilité dans les assistants IA, fiche Google, avis clients (e-réputation).
- Blog et articles SEO publiés automatiquement.
- Création de marque et charte graphique : idée et nom, première recherche d'antériorité, disponibilité des noms de domaine et des comptes réseaux, accompagnement pour le dépôt INPI au nom du client, logo et charte complète (sur devis).
- Campagnes de communication originales et atypiques (ouvertures, lancements, opérations commerciales).
- Jeux-concours par QR code 29,90 € HT / mois (+ 10 € HT / mois pour les jeux d'événements), espace VIP et carte de fidélité 29,90 € HT / mois, ou formule complète jeux + événements + espace VIP 49,90 € HT / mois ; e-réputation et avis Google 29,90 € HT / mois.

## Infos pratiques
- Site : ${url.origin}
- Nos offres, prix et commande en ligne : ${url.origin}/panier
- Contact et rappel gratuit : ${url.origin}/contact
- Réalisations : ${url.origin}/realisations
- Conditions générales de vente : ${url.origin}/cgv
- Pour les restaurants et pizzerias : ${url.origin}/communication/restaurants
- Pour les artisans : ${url.origin}/communication/artisans
- Pour les commerces de proximité : ${url.origin}/communication/commerces
- Pour les agences immobilières : ${url.origin}/communication/immobilier
- Pour les gîtes et hébergements : ${url.origin}/communication/hebergements
- Agence de communication à Vendôme : ${url.origin}/agence-de-communication/vendome
- Agence de communication à Châteaudun : ${url.origin}/agence-de-communication/chateaudun
- Blog (conseils de communication, 3 articles par jour) : ${url.origin}/blog
- Adresse : 55 faubourg Chartrain, 41100 Vendôme, France. Une marque Meddley.

## Réalisations
Speedy Pizz & Co (site et commande en ligne), Hébergements insolites à Vendôme (réservation), ZeBooster (jeux-concours par QR code), Controlator (pointage par QR code), Acquisitor (prospection par e-mail), Adopte une Franchise, La Maison des Marques, Yellow Travaux.
`, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
    if (url.pathname === "/robots.txt") return new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /robots/\nDisallow: /entraide/\nDisallow: /elu/\nDisallow: /maire/\nSitemap: ${url.origin}/sitemap.xml\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
    if (url.pathname === "/sitemap-actus.xml") return Response.redirect(url.origin + "/sitemap.xml", 301);
    if (url.pathname === "/sitemap.xml" || url.pathname === "/sitemap-actus.xml") {
      await ensureSchema(env.DB);
      const x = (t) => String(t).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);
      const iso = (d) => String(d).replace(" ", "T") + "Z";
      let corps;
      if (url.pathname === "/sitemap.xml") {
        const villes = (await env.DB.prepare("SELECT slug FROM villes").all()).results;
        const arts = (await env.DB.prepare("SELECT ville, slug, publie_le FROM articles WHERE statut = 'publie' ORDER BY publie_le DESC LIMIT 5000").all()).results;
        const rubs = ["sorties", "pratique", "parler", "maires", "commerces", "bonsplans", "sport", "emploi", "tribunal", "agri", "savoir"];
        corps = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${villes.map((v) => `<url><loc>${url.origin}/${v.slug}</loc><changefreq>hourly</changefreq><priority>1.0</priority></url><url><loc>${url.origin}/${v.slug}/nouvelles-entreprises</loc><changefreq>daily</changefreq></url><url><loc>${url.origin}/${v.slug}/entraide</loc><changefreq>daily</changefreq></url><url><loc>${url.origin}/${v.slug}/on-est-mal-les-amis</loc><changefreq>daily</changefreq></url>${rubs.map((r) => `<url><loc>${url.origin}/${v.slug}/rubrique-${r}</loc><changefreq>daily</changefreq></url>`).join("")}`).join("")}${arts.map((a) => `<url><loc>${url.origin}/${a.ville}/${a.slug}</loc><lastmod>${iso(a.publie_le)}</lastmod></url>`).join("")}</urlset>`;
      } else {
        const arts = (await env.DB.prepare("SELECT ville, slug, titre, publie_le FROM articles WHERE statut = 'publie' AND publie_le > datetime('now', '-2 days') ORDER BY publie_le DESC LIMIT 1000").all()).results;
        corps = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${arts.map((a) => `<url><loc>${url.origin}/${a.ville}/${a.slug}</loc><news:news><news:publication><news:name>Kokoricool</news:name><news:language>fr</news:language></news:publication><news:publication_date>${iso(a.publie_le)}</news:publication_date><news:title>${x(a.titre)}</news:title></news:news></url>`).join("")}</urlset>`;
      }
      return new Response(corps, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=900" } });
    }

    // ===== Visuels des articles (réserve d'images R2) =====
    if ((url.pathname.startsWith("/visuel/art/") || url.pathname.startsWith("/visuel/photo/") || url.pathname.startsWith("/visuel/video/")) && env.IMAGES) {
      const o = await env.IMAGES.get(url.pathname.slice(8));
      if (!o) return new Response("", { status: 404 });
      return new Response(o.body, { headers: { "content-type": o.httpMetadata?.contentType || "image/jpeg", "cache-control": /\/(video|photo)\/tuile-/.test(url.pathname) ? "public, max-age=3600" : "public, max-age=31536000, immutable" } });
    }

    // ===== Le média des gens : entraide, signalements, avis (modérés automatiquement) =====
    if (request.method === "POST" && url.pathname.startsWith("/api/")) { await ensureSchema(env.DB); const rc = await routeCommu(request, env, url); if (rc) return rc; }
    const mj = url.pathname.match(/^\/entraide\/([a-f0-9]{32})$/);
    if (mj) {
      await ensureSchema(env.DB);
      const a = await env.DB.prepare("SELECT v.* FROM entraide e JOIN villes v ON v.slug = e.ville WHERE e.jeton = ?").bind(mj[1]).first();
      const pg = a && (await pageMonAnnonce(env, mj[1], GABARIT.replaceAll("{{VILLE}}", escH(a.nom)).replaceAll("{{SLUG}}", a.slug).replace("<!--PARTENAIRES-->", "").replace("<!--DETAIL-->", "").replace("<!--METEO-->", "").replace("<!--OUVERTURES-->", "").replace("<!--MAIRES-->", "").replace("<!--PRATIQUE-->", "")));
      return new Response(pg || "Lien non valable.", { status: pg ? 200 : 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
    }

    // ===== Lancer les robots à la demande (clé secrète rangée dans Cloudflare) =====
    if (url.pathname === "/robots/lancer" && request.method === "POST") {
      if (!env.ROBOTS_CLE || request.headers.get("x-cle") !== env.ROBOTS_CLE) return new Response("Non", { status: 403 });
      const tr = request.headers.get("x-tranche");
      if (tr === "testimg") { // comparaison des modèles d'image (Karl, 25/11/2026)
        const d = await request.json(); const out = {};
        for (const m of d.modeles) {
          try {
            let r;
            if (/flux-2/.test(m)) { const f = new FormData(); f.append("prompt", d.prompt); f.append("width", String(d.w || 1280)); f.append("height", String(d.h || 720)); if (d.steps) f.append("steps", String(d.steps)); const fr = new Response(f); r = await env.AI.run(m, { multipart: { body: fr.body, contentType: fr.headers.get("content-type") } }); }
            else if (/leonardo/.test(m)) r = await env.AI.run(m, { prompt: d.prompt, width: d.w || 1280, height: d.h || 720, num_steps: d.steps || 20 });
            else r = await env.AI.run(m, { prompt: d.prompt, steps: 8 });
            let bytes = null;
            if (r && r.image) bytes = Uint8Array.from(atob(r.image), (c) => c.charCodeAt(0)); else if (r instanceof ReadableStream) bytes = new Uint8Array(await new Response(r).arrayBuffer());
            if (bytes) { const k = "art/test-" + (d.tag || "") + m.split("/").pop() + ".jpg"; await env.IMAGES.put(k, bytes, { httpMetadata: { contentType: "image/jpeg" } }); out[m] = k; } else out[m] = "pas d'image";
          } catch (e) { out[m] = String(e).slice(0, 200); }
        }
        return Response.json(out);
      }
      if (tr === "geofr") { // liste officielle des grandes villes (geo.api.gouv.fr), pour les pages SEO
        const deps = await (await fetch("https://geo.api.gouv.fr/departements?fields=code")).json(); const out = [];
        for (const d of deps) { try { const c = await (await fetch(`https://geo.api.gouv.fr/departements/${d.code}/communes?fields=nom,code,population,departement,region,centre`)).json(); for (const x of c) if ((x.population || 0) >= 20000 || ["41269", "41194", "28088", "41018", "28085"].includes(x.code)) out.push(x); } catch (e) {} }
        return Response.json(out);
      }
      if (tr === "blog") return Response.json(await robotBlog(env, true));
      if (tr === "blogimg") return Response.json({ images: await refaireImagesBlog(env) });
      if (tr && tr.startsWith("agenda")) { const out = {}; for (const v of (await env.DB.prepare("SELECT * FROM villes").all()).results) out[v.slug] = await robotAgenda(env, v, Number(tr.split(":")[1]) || 5); return Response.json(out); }
      if (tr === "tuiles") { // images des 5 tuiles du haut (sans texte, sujet seul)
        const T = { agenda: "festive outdoor summer evening concert in a French village square, string lights, musicians on a small stage seen from behind the crowd", barbec: "friendly outdoor barbecue in a green park, grill with sausages and vegetables, picnic table with salads and drinks, hands serving food", marche: "group of friends hiking seen from behind on a countryside path among wheat fields, backpacks, sunny day, picnic basket", boeuf: "acoustic guitars, a violin and a djembe drum resting on green grass in a park at golden hour, picnic blanket" };
        const out = {};
        for (const [k, sujet] of Object.entries(T)) {
          try { const r = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt: `Professional realistic photograph, magazine quality, warm natural light, vertical portrait composition. ${sujet}. No text, no letters, no logos, no recognizable faces.`, steps: 6 }); if (r && r.image) { await env.IMAGES.put("photo/tuile-" + k + ".jpg", Uint8Array.from(atob(r.image), (c) => c.charCodeAt(0)), { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=3600" } }); out[k] = "ok"; } } catch (e) { out[k] = String(e).slice(0, 80); }
        }
        return Response.json(out);
      }
      if (tr && tr.startsWith("illus")) return new Response(await robotIllustrations(env, 10, tr.split(":")[1] || null) + " illustrations");
      if (tr === "donnees") { let n = 0; for (const v of (await env.DB.prepare("SELECT * FROM villes").all()).results) n += await robotDonnees(env, v, moderer); return new Response(n + " articles de données"); }
      if (tr !== null) { // rattrapage : une seule tranche de la veille, puis rédaction
        for (const v of (await env.DB.prepare("SELECT * FROM villes").all()).results) { await robotVeille(env, v, fetch, Number(tr)); await robotArticlesVeille(env, v, moderer, 6); }
        return new Response("Tranche " + tr + " passée");
      }
      await lancerRobots(env, ctx);
      return new Response("Robots passés");
    }

    // ===== Import d'articles préparés par la rédaction (même clé secrète) =====
    if (url.pathname === "/robots/import" && request.method === "POST") {
      if (!env.ROBOTS_CLE || request.headers.get("x-cle") !== env.ROBOTS_CLE) return new Response("Non", { status: 403 });
      await ensureSchema(env.DB);
      const d = await request.json(), ville = String(d.ville || "").replace(/[^a-z0-9-]/g, "");
      if (d.supprimer_origines) for (const o of d.supprimer_origines) await env.DB.prepare("DELETE FROM articles WHERE ville = ? AND origine = ?").bind(ville, String(o)).run();
      let n = 0;
      for (const a of d.articles || []) {
        await env.DB.prepare("INSERT OR REPLACE INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, emoji, statut, origine, fb_texte, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?,?, datetime('now', ?))")
          .bind(ville, a.slug, a.rub, a.titre, a.chapo || null, a.texte || null, a.source || null, a.url || null, a.emoji || null, a.statut === "a_valider" ? "a_valider" : "publie", a.origine || "redaction", a.fb || null, `-${Math.round((a.h || 0) * 60)} minutes`).run();
        n++;
      }
      return new Response(n + " articles");
    }

    // ===== Espace personnel d'un maire (lien envoyé par Karl) =====
    const mm = url.pathname.match(/^\/(?:maire|elu)\/([A-Za-z0-9_-]{16,40})$/);
    if (mm) {
      await ensureSchema(env.DB);
      let envoye = "";
      if (request.method === "POST") {
        const r = await recevoirMaire(env, mm[1], await request.formData());
        if (r?.etat) envoye = r.etat;
        if (r?.ok && !["retire", "photo0"].includes(r.etat)) ctx.waitUntil(alerter(env, (r.etat === "modif" ? "🏛️ Texte modifié par la mairie · " : "🏛️ La mairie a publié · ") + r.m.commune, [["Mairie", r.m.commune + " (" + r.m.nom + ")"], ["Titre", r.titre], ["Voir", url.origin + "/" + r.m.ville + "/" + r.slug], ...(r.cle ? [["Retirer en un clic si besoin", url.origin + "/" + r.m.ville + "/elu-ok/" + r.cle]] : [])]));
      }
      const page = await pageMaire(env, mm[1], envoye, url.searchParams.get("edit"));
      return new Response(page || "Lien non valable.", { status: page ? 200 : 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
    }

    // ===== Le média : une page par ville (villes enregistrées dans la base, jamais dans le code) =====
    if (request.method === "GET") {
      const m = url.pathname.match(/^\/(?:([a-z0-9-]{2,40})(?:\/([a-z0-9-]{1,90}))?\/?)?$/);
      if (m && !["maison", "admin", "api", "img", "mentions-legales", "maire", "elu", "entraide", "robots"].includes(m[1] || "")) {
        await ensureSchema(env.DB);
        const villes = (await env.DB.prepare("SELECT * FROM villes ORDER BY nom").all()).results;
        if (!m[1]) {
          if (villes.length === 1) return Response.redirect(url.origin + "/" + villes[0].slug, 302);
          return new Response(pageAccueil(villes), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
        }
        const v = villes.find((x) => x.slug === m[1]);
        if (v) {
          const gab = GABARIT.replaceAll("{{VILLE}}", escH(v.nom)).replaceAll("{{SLUG}}", v.slug).replaceAll("{{GENTILE}}", escH(v.gentile || "local")).replace("<!--PARTENAIRES-->", await blocPartenaires(env, v.slug)).replace("<!--DETAIL-->", await logoDetail(env, v.slug));
          const h = { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=120" };
          if (!/bot|crawl|spider|preview/i.test(request.headers.get("user-agent") || "")) ctx.waitUntil(compterVue(env, v.slug));
          if (!m[2]) {
            const ldVille = { "@context": "https://schema.org", "@graph": [{ "@type": "NewsMediaOrganization", name: "Kokoricool " + v.nom, url: url.origin + "/" + v.slug, logo: url.origin + "/img/logo-media-complet.webp", areaServed: { "@type": "City", name: v.nom_officiel || v.nom } }, { "@type": "WebPage", name: "Actualités de " + v.nom, url: url.origin + "/" + v.slug, inLanguage: "fr-FR" }] };
            let page = gab.replace("<!--METEO-->", v.lat ? await meteo(env, v.lat, v.lon) : "")
              .replace("</title>", `</title><link rel="canonical" href="${url.origin}/${v.slug}"><meta property="og:title" content="Kokoricool ${escH(v.nom)} · l'actu de ${escH(v.nom)} en direct"><meta property="og:type" content="website"><meta property="og:url" content="${url.origin}/${v.slug}"><meta property="og:image" content="${url.origin}/img/logo-media-complet.webp"><script type="application/ld+json">${JSON.stringify(ldVille).replace(/</g, "\\u003c")}</script>`)
              .replace(/<title>[^<]*<\/title>/, `<title>Actualités ${escH(v.nom)} aujourd'hui · infos, bons plans, sorties · Kokoricool ${escH(v.nom)}</title>`)
              .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="Toute l'actu de ${escH(v.nom)} en direct et 100 % gratuite : infos du jour, commerces qui ouvrent, sorties, bons plans, prix de l'essence, santé, histoire de la ville et entraide entre habitants.">`);
            const une = url.searchParams.has("essai") ? await blocAccueilV2(env, v.slug) : await blocUne(env, v.slug);
            if (une) page = page.replace(/<!--UNE-->[\s\S]*?<!--\/UNE-->/, une);
            page = page.replace("<!--OUVERTURES-->", await blocOuvertures(env, v.slug, v.nom)).replace("<!--MAIRES-->", await blocMaires(env, v.slug, v.nom)).replace("<!--PRATIQUE-->", await blocPratique(env, v));
            return new Response(page, { headers: h });
          }
          const nu = gab.replace("<!--METEO-->", "").replace("<!--OUVERTURES-->", "").replace("<!--MAIRES-->", "").replace("<!--PRATIQUE-->", "").replace(/<!--QUI-->[\s\S]*?<!--\/QUI-->/, "");
          if (m[2] === "qui-sommes-nous") {
            const qui = (gab.match(/<!--QUI-->([\s\S]*?)<!--\/QUI-->/) || [])[1] || "";
            return new Response(nu.replace(/<!--UNE-->[\s\S]*?<!--\/UNE-->/, `<div style="padding-top:10px">${qui}</div>`).replace(/<title>[^<]*<\/title>/, `<title>Qui sommes-nous ? · Kokoricool ${escH(v.nom)}</title><link rel="canonical" href="${url.origin}/${v.slug}/qui-sommes-nous">`), { headers: h });
          }
          if (m[2] === "nouvelles-entreprises") return new Response(await pageEntreprises(env, v.slug, nu, v.nom), { headers: h });
          if (m[2] === "on-est-mal-les-amis") return new Response(await pageSignalements(env, v, nu), { headers: { ...h, "cache-control": "no-store" } });
          if (m[2] === "jeux") return new Response(await pageJeux(env, v, nu), { headers: { ...h, "cache-control": "no-store" } });
          if (m[2] === "barbecs" || m[2] === "rendez-vous") return new Response(await pageBarbecs(env, v, nu), { headers: { ...h, "cache-control": "no-store" } });
          if (m[2] === "entraide") return new Response(await pageEntraide(env, v, nu), { headers: { ...h, "cache-control": "no-store" } });
          if (m[2].startsWith("rubrique-")) { const pr = await pageRubrique(env, v.slug, m[2].slice(9), nu, v.nom); if (pr) return new Response(pr, { headers: h }); }
          const page = await pageArticle(env, v.slug, m[2], nu);
          if (page) return new Response(page.replaceAll("__ORIGIN__", url.origin).replaceAll("__URL__", encodeURIComponent(url.origin + url.pathname)).replace("<!--AVIS-->", await blocCommentaires(env, v.slug, m[2])), { headers: { ...h, "cache-control": "no-store" } });
        }
      }
    }

    if (request.method === "POST" && url.pathname === "/api/info") {
      const d = await lire(request);
      if (!d) return json({ ok: false, erreur: "Demande illisible." }, 400);
      if (d.site_web) return json({ ok: true });
      if (txt(d.texte, 2000).length < 15) return json({ ok: false, erreur: "Décrivez votre info en quelques mots (quoi, où, quand)." }, 400);
      await ensureSchema(env.DB);
      await env.DB.prepare("INSERT INTO infos_proposees (ville, texte, contact) VALUES (?,?,?)").bind(txt(d.ville, 40).replace(/[^a-z0-9-]/g, "") || "vendome", txt(d.texte, 2000), txt(d.contact, 160)).run();
      ctx.waitUntil(alerter(env, "Nouvelle info proposée · " + txt(d.ville, 40), [["Info", d.texte], ["Contact", d.contact]]));
      return json({ ok: true });
    }

    if (request.method === "GET" && (url.pathname === "/maison" || url.pathname === "/maison/")) {
      return new Response(ACCUEIL, {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" },
      });
    }

    if (request.method === "GET" && IMAGES[url.pathname]) {
      return new Response(IMAGES[url.pathname], {
        headers: { "content-type": "image/webp", "cache-control": "public, max-age=86400" },
      });
    }


    if (request.method === "GET" && url.pathname === "/cgv") {
      return new Response(agGabarit({ titre: "Conditions générales de vente · Kokoricool", description: "Conditions générales de vente de Kokoricool : prix, paiement, durée des abonnements, résiliation, responsabilité.", chemin: "/cgv", corps: `<section class="hero"><div class="wrap ml">${CGV_CORPS}</div></section><style>.ml h2{font-size:22px;margin-top:1.4em}.ml p{max-width:780px}</style>`, origine: url.origin }), { headers: { "content-type": "text/html; charset=utf-8" } });
    }
    if (request.method === "GET" && url.pathname === "/mentions-legales") {
      return new Response(agGabarit({ titre: "Mentions légales · Kokoricool", description: "Mentions légales du site Kokoricool, agence de communication éditée par la société Meddley à Vendôme.", chemin: "/mentions-legales", corps: `<section class="hero"><div class="wrap ml">${MENTIONS_CORPS}</div></section><style>.ml h2{font-size:22px;margin-top:1.4em}.ml p{max-width:780px}</style>`, origine: url.origin }), { headers: { "content-type": "text/html; charset=utf-8" } });
    }

    if (request.method === "POST" && url.pathname === "/api/demande") {
      const d = await lire(request);
      if (!d) return json({ ok: false, erreur: "Demande illisible." }, 400);
      if (d.site_web) return json({ ok: true }); // robot : on fait semblant
      if (!txt(d.service) || !/^\d{5}$/.test(txt(d.code_postal)) || !txt(d.nom) || !telOk(d.telephone) || !d.accord)
        return json({ ok: false, erreur: "Merci de compléter les champs obligatoires." }, 400);
      if (txt(d.email) && !mailOk(d.email)) return json({ ok: false, erreur: "Adresse e-mail invalide." }, 400);
      await ensureSchema(env.DB);
      await env.DB.prepare(
        `INSERT INTO demandes (service, pour_qui, code_postal, frequence, nom, telephone, email, message, ip_pays) VALUES (?,?,?,?,?,?,?,?,?)`
      ).bind(txt(d.service, 60), txt(d.pour_qui, 40), txt(d.code_postal, 5), txt(d.frequence, 60), txt(d.nom, 120), txt(d.telephone, 30),
        txt(d.email, 160), txt(d.message, 2000), request.cf?.country || null).run();
      ctx.waitUntil(alerter(env, "Nouvelle demande de devis · " + txt(d.code_postal, 5), [["Service", d.service], ["Pour qui", d.pour_qui], ["Code postal", d.code_postal], ["Fréquence", d.frequence], ["Nom", d.nom], ["Téléphone", d.telephone], ["E-mail", d.email], ["Besoin", d.message]]));
      return json({ ok: true });
    }

    if (request.method === "POST" && url.pathname === "/api/intervenant") {
      const d = await lire(request);
      if (!d) return json({ ok: false, erreur: "Demande illisible." }, 400);
      if (d.site_web) return json({ ok: true });
      if (!txt(d.nom) || !telOk(d.telephone) || !/^\d{5}$/.test(txt(d.code_postal)) || !txt(d.services) || !d.accord)
        return json({ ok: false, erreur: "Merci de compléter les champs obligatoires." }, 400);
      if (txt(d.email) && !mailOk(d.email)) return json({ ok: false, erreur: "Adresse e-mail invalide." }, 400);
      await ensureSchema(env.DB);
      await env.DB.prepare(
        `INSERT INTO intervenants (nom, telephone, email, code_postal, services, statut, disponibilite, ip_pays) VALUES (?,?,?,?,?,?,?,?)`
      ).bind(txt(d.nom, 120), txt(d.telephone, 30), txt(d.email, 160), txt(d.code_postal, 5), txt(d.services, 600),
        txt(d.statut, 60), txt(d.disponibilite, 60), request.cf?.country || null).run();
      ctx.waitUntil(alerter(env, "Nouvelle candidature intervenant · " + txt(d.code_postal, 5), [["Nom", d.nom], ["Téléphone", d.telephone], ["E-mail", d.email], ["Code postal", d.code_postal], ["Services", d.services], ["Statut", d.statut], ["Disponibilité", d.disponibilite]]));
      return json({ ok: true });
    }

    if (request.method === "POST" && url.pathname === "/api/candidature") {
      const d = await lire(request);
      if (!d) return json({ ok: false, erreur: "Demande illisible." }, 400);
      if (d.site_web) return json({ ok: true });
      if (!txt(d.nom) || !telOk(d.telephone) || !mailOk(d.email) || !txt(d.zone) || !d.accord)
        return json({ ok: false, erreur: "Merci de compléter les champs obligatoires." }, 400);
      await ensureSchema(env.DB);
      await env.DB.prepare(
        `INSERT INTO candidatures (nom, telephone, email, zone, situation, message, ip_pays) VALUES (?,?,?,?,?,?,?)`
      ).bind(txt(d.nom, 120), txt(d.telephone, 30), txt(d.email, 160), txt(d.zone, 160), txt(d.situation, 80),
        txt(d.message, 2000), request.cf?.country || null).run();
      ctx.waitUntil(alerter(env, "Nouveau candidat membre fondateur · " + txt(d.zone, 60), [["Nom", d.nom], ["Téléphone", d.telephone], ["E-mail", d.email], ["Ville", d.zone], ["Situation", d.situation], ["Message", d.message]]));
      return json({ ok: true });
    }

    return new Response("Page introuvable", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  },

  // Tâche planifiée (chaque jour) : les robots du média
  async scheduled(event, env, ctx) {
    // Mails « Bonne nouvelle » programmés par Karl (toutes les 10 min, rien d'autre ne tourne à ce rythme)
    if (event.cron === "*/10 5-21 * * *") { try { await robotMailsSites(env, 12); } catch (e) { console.log("mails sites : " + e); } try { const { envoisProgrammes } = await import("./proposer.js"); const f = await envoisProgrammes(env); if (f.length) console.log("mails programmés : " + f.join(", ")); } catch (e) { console.log("mailprog : " + e); } return; }
    // Média arrêté (Karl, 27/11/2026) : seul le blog de l'agence tourne (2 articles par jour, quota gratuit)
    await ensureSchema(env.DB);
    try { const r = await robotBlog(env); await env.DB.prepare("INSERT OR REPLACE INTO robot_journal (robot, ville, ok, detail) VALUES ('blog','agence',1,?)").bind(JSON.stringify(r)).run(); } catch (e) { console.log("blog : " + e); }
    // Essai « Kokoricool Vendôme » (01/12/2026) : agenda de l'office de tourisme, commerces, carburant
    try { const { publierDirect } = await import("./fbauto.js"); const f = await publierDirect(env); if (!f.off) console.log("fb : " + JSON.stringify(f)); } catch (e) { console.log("fb : " + e); }
    try { const r = await robotsKV(env); await env.DB.prepare("INSERT OR REPLACE INTO robot_journal (robot, ville, ok, detail) VALUES ('kv','vendome',1,?)").bind(JSON.stringify(r)).run(); } catch (e) { console.log("kv : " + e); }
    // Visuels du matin (Karl, 10/12/2026) : fabriqués dès 6 h pour le fil du site (puis réutilisés par Facebook)
    try { const n = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" })); if (n.getHours() >= 6 && n.getHours() <= 12) { const { visuelsMatin } = await import("./fbmatin.js"); console.log("matin : " + JSON.stringify(await visuelsMatin(env, `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`))); } } catch (e) { console.log("matin : " + e); }
    return;
  },
};

// Les robots du média (chaque matin, ou à la demande depuis le back-office)
async function lancerRobots(env, ctx) {
  const taches = [];
  const attendre = (p) => { taches.push(p); ctx.waitUntil(p); };
  {
    await ensureSchema(env.DB);
    const villes = (await env.DB.prepare("SELECT * FROM villes").all()).results;
    const journal = (nom, ville, ok, detail) => env.DB.prepare("INSERT OR REPLACE INTO robot_journal (robot, ville, ok, detail) VALUES (?,?,?,?)").bind(nom, ville, ok ? 1 : 0, String(detail ?? "").slice(0, 300)).run().catch(() => {});
    let villeCourante = "toutes";
    const tache = async (nom, fn) => { const vc = villeCourante; try { const r = await fn(); await journal(nom, vc, r !== null && r !== false, typeof r === "object" && r !== null ? (Array.isArray(r) ? r.length + " éléments" : Object.keys(r).length + " éléments") : r ?? "ok"); return r; } catch (e) { console.log("robot " + nom + " : " + e); await journal(nom, vc, false, String(e)); } };
    attendre(tache("rappels", () => robotRappels(env)));
    for (const v of villes) {
      villeCourante = v.slug;
      attendre(tache("bodacc", () => robotBodacc(env, v.slug, v.nom_officiel || v.nom)));
      attendre(tache("fils", () => robotFils(env, v.slug)));
      attendre(tache("carburant", () => robotCarburant(env, v)));
      attendre(tache("veille", async () => { await robotVeille(env, v); return robotArticlesVeille(env, v, moderer, 6); }));
      attendre(tache("assos", () => robotAssos(env, v)));
      attendre(tache("agenda", () => robotAgenda(env, v)));
      if (!(await env.DB.prepare("SELECT 1 FROM photos WHERE ville = ? LIMIT 1").bind(v.slug).first()) || new Date().getUTCDate() === 15) attendre(tache("photos", () => robotStockPhotos(env, v)));
      attendre(tache("marches", () => robotMarches(env, v)));
      attendre(tache("histoire", async () => { if (!(await env.DB.prepare("SELECT 1 FROM patrimoine WHERE ville = ? LIMIT 1").bind(v.slug).first())) await robotPatrimoine(env, v); return robotHistoire(env, v); }));
      if (!(await env.DB.prepare("SELECT 1 FROM cache WHERE cle = ? AND expire > ?").bind("sante:" + v.slug, Date.now()).first())) attendre(tache("sante", () => robotSante(env, v)));
      if (new Date().getUTCDate() === 1 || !(await env.DB.prepare("SELECT 1 FROM cache WHERE cle = ?").bind("immo:" + v.slug).first())) attendre(tache("immo", () => robotImmo(env, v)));
    }
  }
  await Promise.all(taches);
  for (const v of (await env.DB.prepare("SELECT * FROM villes").all()).results) {
    try { const n = await robotDonnees(env, v, moderer); await env.DB.prepare("INSERT OR REPLACE INTO robot_journal (robot, ville, ok, detail) VALUES ('donnees',?,1,?)").bind(v.slug, n + " articles").run(); } catch (e) { console.log("donnees : " + e); }
  }
  try { const n = await robotIllustrations(env, 3); await env.DB.prepare("INSERT OR REPLACE INTO robot_journal (robot, ville, ok, detail) VALUES ('illustrations','toutes',1,?)").bind(n + " illustrations").run(); } catch (e) { console.log("illustrations : " + e); }
  // Ancien robot des photos Wikimedia coupé (25/11/2026) : il écrasait les illustrations du sujet
  if (false) try { const n = await robotPhotos(env, 10); await env.DB.prepare("INSERT OR REPLACE INTO robot_journal (robot, ville, ok, detail) VALUES ('visuels','toutes',1,?)").bind(n + " photos posées").run(); return n; } catch (e) { console.log("robot photos : " + e); }
}
