// Site public Kokoricool : page d'accueil + enregistrement des demandes clients et des candidatures licenciés.
import ACCUEIL from "./index.html";
import GABARIT from "./ville.html";
import KARL from "./img/karl.webp";
import { SCHEMA_ROBOTS, robotFils, robotCarburant, robotRappels, robotImmo, robotSante, robotVeille, robotPatrimoine, robotHistoire, robotAssos, robotMarches, blocPratique } from "./robots.js";
import { SCHEMA_ADMIN, compterVue, routeAdmin } from "./admin.js";
import { SCHEMA_MEDIA, blocUne, pageArticle, meteo, robotBodacc, blocOuvertures, pageEntreprises, blocPartenaires, blocMaires, pageMaire, recevoirMaire, logoDetail, pageRubrique } from "./media.js";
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
const SCHEMA = [...SCHEMA_BASE, ...SCHEMA_ADMIN, ...SCHEMA_MEDIA, ...SCHEMA_ROBOTS];
let schemaOk = false;
async function ensureSchema(db) {
  if (schemaOk) return;
  await db.batch(SCHEMA.map((q) => db.prepare(q)));
  for (const c of ["nom_officiel TEXT", "lat REAL", "lon REAL", "code_insee TEXT", "gentile TEXT", "site_ville TEXT"]) { try { await db.prepare("ALTER TABLE villes ADD COLUMN " + c).run(); } catch (e) {} }
  try { await db.prepare("ALTER TABLE articles ADD COLUMN fb_texte TEXT").run(); } catch (e) {}
  schemaOk = true;
}


// Alerte e-mail au propriétaire du réseau à chaque nouvelle demande (Brevo).
// Adresse et clé dans les réglages Cloudflare : ALERTE_EMAIL (variable) et BREVO_API_KEY (secret). Jamais dans le code.
async function alerter(env, sujet, lignes) {
  if (!env.BREVO_API_KEY || !env.ALERTE_EMAIL) return;
  const corps = lignes.filter(([, v]) => v).map(([k, v]) =>
    `<tr><td style="padding:4px 12px 4px 0;color:#5f6b88">${k}</td><td style="padding:4px 0"><b>${String(v).replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]).replace(/\n/g, "<br>")}</b></td></tr>`).join("");
  try {
    await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "Site KokoriCool", email: env.EXPEDITEUR_EMAIL || env.ALERTE_EMAIL },
        to: [{ email: env.ALERTE_EMAIL }],
        subject: sujet,
        htmlContent: `<div style="font-family:Arial,sans-serif;color:#1d2742"><h2 style="color:#003087">${sujet}</h2><table>${corps}</table><p style="color:#5f6b88;font-size:12px">Message automatique du site KokoriCool.</p></div>`,
      }),
    });
  } catch (e) { /* l'alerte ne doit jamais bloquer l'enregistrement */ }
}

const MENTIONS = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mentions légales · KokoriCool</title><meta name="robots" content="index,follow"><style>body{font-family:system-ui,sans-serif;max-width:780px;margin:0 auto;padding:40px 20px;color:#1d2742;line-height:1.6}h1,h2{color:#003087}a{color:#e30613}dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 18px}dt{color:#5f6b88}dd{margin:0;font-weight:600}.maj{color:#5f6b88;font-size:14px}</style></head><body><p><a href="/">← Retour à l'accueil</a></p><h1>Mentions légales</h1><p class="maj">Dernière mise à jour : 15 novembre 2026</p>
<h2>Éditeur du site</h2><p>Le site et la marque <b>KokoriCool</b> sont édités par :</p><dl>
<dt>Société</dt><dd>MEDDLEY, SARL au capital de 3 500 €</dd>
<dt>Siège social</dt><dd>55 faubourg Chartrain, 41100 Vendôme, France</dd>
<dt>RCS</dt><dd>879 091 452 R.C.S. Blois</dd>
<dt>SIRET (siège)</dt><dd>879 091 452 00026</dd>
<dt>N° TVA intracommunautaire</dt><dd>FR53 879 091 452</dd>
<dt>Directeur de la publication</dt><dd>Karl Jannequin, gérant</dd>
<dt>Contact</dt><dd>par les formulaires du site, ou par courrier au siège social</dd></dl>
<h2>Hébergement</h2><p>Le site est hébergé par <b>Cloudflare, Inc.</b>, 101 Townsend Street, San Francisco, CA 94107, États-Unis.</p>
<h2>Le réseau KokoriCool</h2><p>Chaque agence KokoriCool est une entreprise indépendante, licenciée de la marque. Les prestations sont réalisées et facturées par l'agence de votre secteur.</p>
<h2>Données personnelles</h2><p>Les informations envoyées par les formulaires servent uniquement à vous recontacter. Elles sont transmises à l'agence KokoriCool de votre secteur et ne sont jamais revendues. Vous pouvez demander leur consultation, correction ou suppression par courrier au siège social.</p>
<h2>Propriété intellectuelle</h2><p>La marque KokoriCool, le logo, les textes, visuels et le code du site sont la propriété de MEDDLEY ou font l'objet d'une autorisation d'utilisation. Icônes : Fluent Emoji © Microsoft, licence MIT.</p>
<h2>Crédit d'impôt</h2><p>Article 199 sexdecies du Code général des impôts, pour les services éligibles, dans les conditions et limites en vigueur.</p>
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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Le média est l'accueil ; l'aide à domicile est sur /maison
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) return routeAdmin(request, env, url, ensureSchema, () => lancerRobots(env, ctx));

    // ===== Lancer les robots à la demande (clé secrète rangée dans Cloudflare) =====
    if (url.pathname === "/robots/lancer" && request.method === "POST") {
      if (!env.ROBOTS_CLE || request.headers.get("x-cle") !== env.ROBOTS_CLE) return new Response("Non", { status: 403 });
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
      let envoye = false;
      if (request.method === "POST") {
        const r = await recevoirMaire(env, mm[1], await request.formData());
        if (r?.ok) { envoye = true; ctx.waitUntil(alerter(env, "🎙️ Texte d'un élu à publier · " + r.m.commune, [["Élu", r.m.nom + ", " + r.m.commune], ["Titre", r.titre]])); }
      }
      const page = await pageMaire(env, mm[1], envoye);
      return new Response(page || "Lien non valable.", { status: page ? 200 : 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
    }

    // ===== Le média : une page par ville (villes enregistrées dans la base, jamais dans le code) =====
    if (request.method === "GET") {
      const m = url.pathname.match(/^\/(?:([a-z0-9-]{2,40})(?:\/([a-z0-9-]{1,90}))?\/?)?$/);
      if (m && !["maison", "admin", "api", "img", "mentions-legales", "maire", "elu"].includes(m[1] || "")) {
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
            let page = gab.replace("<!--METEO-->", v.lat ? await meteo(env, v.lat, v.lon) : "");
            const une = await blocUne(env, v.slug);
            if (une) page = page.replace(/<!--UNE-->[\s\S]*?<!--\/UNE-->/, une);
            page = page.replace("<!--OUVERTURES-->", await blocOuvertures(env, v.slug, v.nom)).replace("<!--MAIRES-->", await blocMaires(env, v.slug, v.nom)).replace("<!--PRATIQUE-->", await blocPratique(env, v));
            return new Response(page, { headers: h });
          }
          const nu = gab.replace("<!--METEO-->", "").replace("<!--OUVERTURES-->", "").replace("<!--MAIRES-->", "").replace("<!--PRATIQUE-->", "");
          if (m[2] === "nouvelles-entreprises") return new Response(await pageEntreprises(env, v.slug, nu, v.nom), { headers: h });
          if (m[2].startsWith("rubrique-")) { const pr = await pageRubrique(env, v.slug, m[2].slice(9), nu, v.nom); if (pr) return new Response(pr, { headers: h }); }
          const page = await pageArticle(env, v.slug, m[2], nu);
          if (page) return new Response(page.replaceAll("__URL__", encodeURIComponent(url.origin + url.pathname)), { headers: h });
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


    if (request.method === "GET" && url.pathname === "/mentions-legales") {
      return new Response(MENTIONS, { headers: { "content-type": "text/html; charset=utf-8" } });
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
    await lancerRobots(env, ctx);
  },
};

// Les robots du média (chaque matin, ou à la demande depuis le back-office)
async function lancerRobots(env, ctx) {
  const taches = [];
  const attendre = (p) => { taches.push(p); ctx.waitUntil(p); };
  {
    await ensureSchema(env.DB);
    const villes = (await env.DB.prepare("SELECT * FROM villes").all()).results;
    const tache = async (nom, fn) => { try { return await fn(); } catch (e) { console.log("robot " + nom + " : " + e); } };
    attendre(tache("rappels", () => robotRappels(env)));
    for (const v of villes) {
      attendre(tache("bodacc", () => robotBodacc(env, v.slug, v.nom_officiel || v.nom)));
      attendre(tache("fils", () => robotFils(env, v.slug)));
      attendre(tache("carburant", () => robotCarburant(env, v)));
      attendre(tache("veille", () => robotVeille(env, v)));
      attendre(tache("assos", () => robotAssos(env, v)));
      attendre(tache("marches", () => robotMarches(env, v)));
      attendre(tache("histoire", async () => { if (!(await env.DB.prepare("SELECT 1 FROM patrimoine WHERE ville = ? LIMIT 1").bind(v.slug).first())) await robotPatrimoine(env, v); return robotHistoire(env, v); }));
      if (!(await env.DB.prepare("SELECT 1 FROM cache WHERE cle = ? AND expire > ?").bind("sante:" + v.slug, Date.now()).first())) attendre(tache("sante", () => robotSante(env, v)));
      if (new Date().getUTCDate() === 1 || !(await env.DB.prepare("SELECT 1 FROM cache WHERE cle = ?").bind("immo:" + v.slug).first())) attendre(tache("immo", () => robotImmo(env, v)));
    }
  }
  return Promise.all(taches);
}
