// Site public Kokoricool : page d'accueil + enregistrement des demandes clients et des candidatures licenciés.
import ACCUEIL from "./index.html";
import PHOTO from "./img/photo.webp";
import LOGO from "./img/logo.webp";
import BADGE from "./img/badge.webp";
import M_menage from "./img/metiers/menage.webp";
import M_bricolage from "./img/metiers/bricolage.webp";
import M_jardin from "./img/metiers/jardin.webp";
import M_demenagement from "./img/metiers/demenagement.webp";
import M_animaux from "./img/metiers/animaux.webp";
import M_courses from "./img/metiers/courses.webp";
import M_accompagnement from "./img/metiers/accompagnement.webp";
import M_personne from "./img/metiers/personne.webp";
import M_repassage from "./img/metiers/repassage.webp";
const IMAGES = { "/img/metiers/menage.webp": M_menage, "/img/metiers/bricolage.webp": M_bricolage, "/img/metiers/jardin.webp": M_jardin, "/img/metiers/demenagement.webp": M_demenagement, "/img/metiers/animaux.webp": M_animaux, "/img/metiers/courses.webp": M_courses, "/img/metiers/accompagnement.webp": M_accompagnement, "/img/metiers/personne.webp": M_personne, "/img/metiers/repassage.webp": M_repassage, "/img/photo.webp": PHOTO, "/img/logo.webp": LOGO, "/img/badge.webp": BADGE };

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS demandes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cree_le TEXT NOT NULL DEFAULT (datetime('now')),
    service TEXT, code_postal TEXT, frequence TEXT,
    nom TEXT, telephone TEXT, email TEXT, message TEXT,
    licencie_id INTEGER, statut TEXT NOT NULL DEFAULT 'nouvelle', ip_pays TEXT)`,
  `CREATE INDEX IF NOT EXISTS demandes_cp ON demandes(code_postal)`,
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
        `INSERT INTO demandes (service, code_postal, frequence, nom, telephone, email, message, ip_pays) VALUES (?,?,?,?,?,?,?,?)`
      ).bind(txt(d.service, 60), txt(d.code_postal, 5), txt(d.frequence, 60), txt(d.nom, 120), txt(d.telephone, 30),
        txt(d.email, 160), txt(d.message, 2000), request.cf?.country || null).run();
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
