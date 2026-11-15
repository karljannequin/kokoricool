// Site public Kokoricool : page d'accueil + enregistrement des demandes clients et des candidatures licenciés.
import ACCUEIL from "./index.html";
import PHOTO from "./img/photo.webp";
import LOGO from "./img/logo.webp";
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
const IMAGES = { "/img/photo-demenagement.webp": Q_demenagement, "/img/photo-repas.webp": Q_repas, "/img/photo-vitres.webp": Q_vitres, "/img/photo-menage.webp": Q_menage, "/img/photo-chien.webp": P_chien, "/img/photo-repassage.webp": P_repassage, "/img/photo-jardin.webp": P_jardin, "/img/photo-bricolage.webp": P_bricolage, "/img/icones/grand.webp": N_grand, "/img/icones/vitres.webp": N_vitres, "/img/icones/maison.webp": N_maison, "/img/icones/informatique.webp": N_informatique, "/img/icones/enfants.webp": N_enfants, "/img/logo-toit.webp": L_toit, "/img/logo-mot.webp": L_mot, "/img/logo-sourire.webp": L_sourire, "/img/icones/abacus.webp": X_abacus, "/img/icones/envelope_with_arrow.webp": X_envelope_with_arrow, "/img/icones/rocket.webp": X_rocket, "/img/icones/round_pushpin.webp": X_round_pushpin, "/img/icones/money_bag.webp": X_money_bag, "/img/icones/alarm_clock.webp": X_alarm_clock, "/img/icones/menage.webp": I_menage, "/img/icones/repassage.webp": I_repassage, "/img/icones/courses.webp": I_courses, "/img/icones/animaux.webp": I_animaux, "/img/icones/jardin.webp": I_jardin, "/img/icones/travaux.webp": I_travaux, "/img/icones/moments.webp": I_moments, "/img/photo.webp": PHOTO, "/img/logo.webp": LOGO, "/img/badge.webp": BADGE, "/img/intervenante.webp": INTERVENANTE };

const SCHEMA = [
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
let schemaOk = false;
async function ensureSchema(db) {
  if (schemaOk) return;
  await db.batch(SCHEMA.map((q) => db.prepare(q)));
  schemaOk = true;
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
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      return new Response(ACCUEIL, {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" },
      });
    }

    if (request.method === "GET" && IMAGES[url.pathname]) {
      return new Response(IMAGES[url.pathname], {
        headers: { "content-type": "image/webp", "cache-control": "public, max-age=86400" },
      });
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
      return json({ ok: true });
    }

    return new Response("Page introuvable", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  },
};
