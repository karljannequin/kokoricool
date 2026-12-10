import { RUBRIQUES, esc as escM, slugify, rediger, LOGO_DETAILS } from "./media.js";
import { postsFacebook } from "./une.js";
import { pageBof } from "./bof.js";
// Back-office Kokoricool : connexion par lien envoyé par e-mail, tableau de bord par ville.
// Adresses autorisées : variable Cloudflare ADMIN_EMAILS (séparées par des virgules). Jamais dans le code.
// Signature des sessions : secret Cloudflare SESSION_SECRET.

export const SCHEMA_ADMIN = [
  `CREATE TABLE IF NOT EXISTS villes (
    slug TEXT PRIMARY KEY, nom TEXT NOT NULL, cree_le TEXT NOT NULL DEFAULT (datetime('now')),
    fb_page_url TEXT, fb_groupe_url TEXT, fb_connecte INTEGER NOT NULL DEFAULT 0,
    nom_officiel TEXT, lat REAL, lon REAL, code_insee TEXT, gentile TEXT, site_ville TEXT)`,
  `CREATE TABLE IF NOT EXISTS vues (ville TEXT NOT NULL, jour TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (ville, jour))`,
  `CREATE TABLE IF NOT EXISTS publications (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, canal TEXT NOT NULL, titre TEXT,
    publie_le TEXT NOT NULL DEFAULT (datetime('now')), ok INTEGER NOT NULL DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS jetons (jeton TEXT PRIMARY KEY, email TEXT NOT NULL, expire INTEGER NOT NULL)`,
];

const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function signer(env, texte) {
  const cle = await crypto.subtle.importKey("raw", enc.encode(env.SESSION_SECRET || "dev-local"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", cle, enc.encode(texte)));
}
const html = (corps, statut = 200, entetes = {}) => new Response(corps, { status: statut, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...entetes } });
const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const autorises = (env) => String(env.ADMIN_EMAILS || "").toLowerCase().split(",").map((x) => x.trim()).filter(Boolean);
const estLocal = (url) => ["localhost", "127.0.0.1"].includes(url.hostname);

export async function compterVue(env, ville) {
  try {
    const jour = new Date().toISOString().slice(0, 10);
    await env.DB.prepare("INSERT INTO vues (ville, jour, n) VALUES (?, ?, 1) ON CONFLICT(ville, jour) DO UPDATE SET n = n + 1").bind(ville, jour).run();
  } catch (e) { /* le compteur ne doit jamais bloquer la page */ }
}

// Visiteurs différents par jour (Karl, 09/12/2026) : empreinte anonyme du jour (adresse + navigateur + secret, changée chaque jour),
// rien de personnel n'est gardé ; les visites de Karl (cookie kk_moi posé quand il est connecté à l'admin) ne comptent pas.
export async function compterVisiteur(request, env, ville) {
  try {
    if (/(?:^|;\s*)kk_moi=1/.test(request.headers.get("cookie") || "")) return;
    const jour = new Date().toISOString().slice(0, 10);
    const brut = jour + "|" + (env.SESSION_SECRET || "") + "|" + (request.headers.get("cf-connecting-ip") || "") + "|" + (request.headers.get("user-agent") || "");
    const id = b64(await crypto.subtle.digest("SHA-256", enc.encode(brut))).slice(0, 18);
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS visiteurs (ville TEXT NOT NULL, jour TEXT NOT NULL, id TEXT NOT NULL, PRIMARY KEY (ville, jour, id))").run();
    await env.DB.prepare("INSERT OR IGNORE INTO visiteurs (ville, jour, id) VALUES (?, ?, ?)").bind(ville, jour, id).run();
    if (Math.random() < 0.01) await env.DB.prepare("DELETE FROM visiteurs WHERE jour < date('now','-40 days')").run();
  } catch (e) { /* jamais bloquant */ }
}
export async function estAdmin(request, env) { return !!(await session(request, env)); }

async function session(request, env) {
  const c = (request.headers.get("cookie") || "").match(/(?:^|;\s*)kk_admin=([^;]+)/);
  if (!c) return null;
  const [email64, exp, sig] = decodeURIComponent(c[1]).split(".");
  if (!email64 || !exp || !sig || Date.now() > Number(exp)) return null;
  const email = atob(email64);
  if ((await signer(env, email + "." + exp)) !== sig) return null;
  return autorises(env).includes(email) ? email : null;
}

const PAGE = (titre, corps) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${titre} · Kokoricool admin</title>
<link rel="icon" href="/img/logo-toit.webp"><style>
:root{--bleu:#003087;--rouge:#e30613;--gris:#f3f5fa;--trait:#dfe5f0;--texte:#1d2742;--doux:#5f6b88;--vert:#3f9a45;--orange:#d98200}
*{box-sizing:border-box;margin:0}body{font-family:system-ui,-apple-system,sans-serif;background:var(--gris);color:var(--texte);line-height:1.5}
.top{background:#fff;border-bottom:1px solid var(--trait)}.top div{max-width:1100px;margin:0 auto;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.top img{height:40px}.wrap{max-width:1100px;margin:0 auto;padding:24px 20px;display:grid;gap:18px}
h1{color:var(--bleu);font-size:24px}h2{color:var(--bleu);font-size:17px}
.carte{background:#fff;border:1px solid var(--trait);border-radius:20px;padding:20px;display:grid;gap:12px}
.chiffres{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.chiffres div{background:#fff;border:1px solid var(--trait);border-radius:18px;padding:16px}
.chiffres b{display:block;font-size:30px;color:var(--bleu);font-variant-numeric:tabular-nums}.chiffres span{color:var(--doux);font-size:13px}
.btn{display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:999px;padding:10px 18px;font:600 14px system-ui;cursor:pointer;background:var(--bleu);color:#fff;text-decoration:none}
.btn.rouge{background:var(--rouge)}.btn.clair{background:#fff;color:var(--bleu);box-shadow:inset 0 0 0 1.5px var(--trait)}
input,select{font:500 15px system-ui;border:1.5px solid var(--trait);border-radius:12px;padding:10px 12px;background:#fff;width:100%}
form.ligne{display:flex;gap:8px;flex-wrap:wrap}form.ligne input{flex:1;min-width:160px}
.pastille{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:4px 12px;font-weight:600;font-size:13px}
.ok{background:#e3f4e4;color:var(--vert)}.attente{background:#fff2dc;color:var(--orange)}.non{background:#fde4e5;color:var(--rouge)}
.graph{overflow-x:auto}.graph svg{display:block;min-width:600px;width:100%;height:auto}
.villes{display:flex;gap:8px;flex-wrap:wrap}.villes a{padding:8px 14px;border-radius:999px;background:#fff;border:1.5px solid var(--trait);color:var(--bleu);font-weight:600;text-decoration:none}
.villes a.on{background:var(--bleu);color:#fff;border-color:var(--bleu)}
.note{color:var(--doux);font-size:13px}.msg{background:#e9f0ff;border-radius:14px;padding:12px 14px}
table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;padding:8px;border-bottom:1px solid var(--trait)}
@media (max-width:700px){.chiffres{grid-template-columns:1fr 1fr}}
</style></head><body><div class="top"><div><a href="/admin"><img src="/img/logo.webp" alt="KokoriCool"></a><span class="note">Espace admin · Kokoricool Média</span></div></div><main class="wrap">${corps}</main></body></html>`;

async function envoyerLien(env, email, lien) {
  if (!env.BREVO_API_KEY) return false;
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: "Kokoricool", email: env.EXPEDITEUR_EMAIL || email },
      to: [{ email }],
      subject: "Votre lien de connexion Kokoricool",
      htmlContent: `<div style="font-family:Arial,sans-serif"><p>Bonjour,</p><p>Voici votre lien pour entrer dans l'espace admin Kokoricool (valable 15 minutes) :</p><p><a href="${lien}" style="background:#e30613;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Me connecter</a></p><p style="color:#5f6b88;font-size:12px">Si vous n'avez rien demandé, ignorez ce message.</p></div>`,
    }),
  });
  return r.ok;
}

function graphe(jours) {
  const W = 760, H = 220, g = 40, max = Math.max(5, ...jours.map((j) => j.n));
  const pas = (W - g - 10) / jours.length, bw = Math.max(4, pas * 0.7);
  const echelle = (v) => H - 30 - (v / max) * (H - 50);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Vues par jour sur 30 jours">`;
  for (const v of [0, Math.round(max / 2), max]) s += `<line x1="${g}" x2="${W - 10}" y1="${echelle(v)}" y2="${echelle(v)}" stroke="#dfe5f0"/><text x="${g - 6}" y="${echelle(v) + 4}" text-anchor="end" font-size="11" fill="#5f6b88">${v}</text>`;
  jours.forEach((j, i) => {
    const x = g + i * pas + (pas - bw) / 2, y = echelle(j.n);
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${(H - 30 - y).toFixed(1)}" rx="3" fill="${i === jours.length - 1 ? "#e30613" : "#003087"}"><title>${j.jour} : ${j.n} vue(s)</title></rect>`;
    if (i % 5 === 0 || i === jours.length - 1) s += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#5f6b88">${j.jour.slice(8, 10)}/${j.jour.slice(5, 7)}</text>`;
  });
  return s + "</svg>";
}

export async function routeAdmin(request, env, url, ensureSchema, lancer) {
  await ensureSchema(env.DB);
  const p = url.pathname;

  // Connexion : demande du lien
  if (p === "/admin/connexion" && request.method === "POST") {
    const f = await request.formData();
    const email = String(f.get("email") || "").trim().toLowerCase();
    let msg = "Si cette adresse est autorisée, un lien de connexion vient de lui être envoyé. Pensez aux indésirables.";
    if (autorises(env).includes(email)) {
      const jeton = b64(crypto.getRandomValues(new Uint8Array(24)));
      await env.DB.prepare("INSERT INTO jetons (jeton, email, expire) VALUES (?,?,?)").bind(jeton, email, Date.now() + 15 * 60 * 1000).run();
      const lien = `${url.origin}/admin/entrer?j=${jeton}`;
      const envoye = await envoyerLien(env, email, lien);
      if (!envoye && estLocal(url)) msg = `Mode test (pas de clé Brevo) : <a href="${lien}">cliquez ici pour entrer</a>.`;
    }
    return html(PAGE("Connexion", `<div class="carte" style="max-width:460px;margin:40px auto"><h1>Vérifiez vos e-mails</h1><p class="msg">${msg}</p><a class="btn clair" href="/admin">Retour</a></div>`));
  }
  // Connexion : clic sur le lien
  if (p === "/admin/entrer") {
    const j = url.searchParams.get("j") || "";
    const row = await env.DB.prepare("SELECT email, expire FROM jetons WHERE jeton = ?").bind(j).first();
    await env.DB.prepare("DELETE FROM jetons WHERE jeton = ? OR expire < ?").bind(j, Date.now()).run();
    if (!row || row.expire < Date.now() || !autorises(env).includes(row.email)) return html(PAGE("Lien expiré", `<div class="carte" style="max-width:460px;margin:40px auto"><h1>Lien expiré</h1><p>Ce lien n'est plus valable. Demandez-en un nouveau.</p><a class="btn" href="/admin">Recevoir un nouveau lien</a></div>`), 403);
    const exp = Date.now() + 30 * 24 * 3600 * 1000;
    const val = btoa(row.email) + "." + exp + "." + (await signer(env, row.email + "." + exp));
    return new Response(null, { status: 302, headers: { location: "/admin", "set-cookie": `kk_admin=${encodeURIComponent(val)}; Path=/admin; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000` } });
  }
  if (p === "/admin/sortir") return new Response(null, { status: 302, headers: { location: "/admin", "set-cookie": "kk_admin=; Path=/admin; Max-Age=0" } });

  const email = await session(request, env);
  if (!email) {
    return html(PAGE("Connexion", `<div class="carte" style="max-width:460px;margin:40px auto"><h1>Espace admin</h1><p class="note">Entrez votre adresse : vous recevez un lien de connexion par e-mail. Pas de mot de passe.</p>
      <form method="post" action="/admin/connexion" style="display:grid;gap:10px"><label for="em" class="note">Votre e-mail</label><input id="em" name="email" type="email" required autocomplete="email"><button class="btn rouge">Recevoir mon lien</button></form></div>`));
  }


  // Le back-office, c'est /admin/gazette (Karl, 10/12/2026 : « j'ai ça comme bof ») ; l'ancien tableau de bord reste sur /admin?ancien=1
  if ((p === "/admin" || p === "/admin/") && !url.searchParams.has("ancien")) return new Response(null, { status: 302, headers: { location: "/admin/gazette" } });

  // ===== Coller une annonce (Facebook d'une asso, affiche, message…) : on lit, on ne garde que les faits, on met dans l'agenda (Karl, 07/12/2026) =====
  if (p === "/admin/agenda-coller") {
    const e2 = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    let res = "";
    if (request.method === "POST") {
      const f = await request.formData();
      if (f.get("action") === "ajouter") {
        let evs = []; try { evs = JSON.parse(f.get("evs") || "[]"); } catch (x) {}
        const garder = new Set(f.getAll("k").map(Number)); let n = 0;
        for (const [i, e] of evs.entries()) {
          if (!garder.has(i) || !e.titre || !/^\d{4}-\d\d-\d\d$/.test(e.debut || "")) continue;
          const u = "https://kokoricool.fr/vendome#ajout-" + Date.now().toString(36) + i;
          const r = await env.DB.prepare("INSERT OR IGNORE INTO evenements (url, ville, titre, date_debut, date_fin, commune, horaires, source, detail, organisateur) VALUES (?,?,?,?,?,?,?,?,1,?)")
            .bind(u, "vendome", String(e.titre).slice(0, 200), e.debut, e.fin || e.debut, e.commune || "Vendôme", e.lieu || null, "Ajout Kokoricool Vendôme", f.get("org") ? String(f.get("org")).slice(0, 90) : null).run();
          if (r.meta && r.meta.changes) n++;
        }
        res = `<p class="carte" style="background:#e9f8ee">✅ ${n} sortie(s) ajoutée(s) à l'agenda.</p>`;
      } else {
        const { extraireIA } = await import("./agendamairies.js");
        const texte = String(f.get("texte") || "").slice(0, 7000), org = String(f.get("org") || "").trim();
        const evs = texte.length > 20 ? (await extraireIA(env, texte, String(f.get("commune") || "Vendôme"), "", org ? "de « " + org + " » (annonce copiée)" : "d'une association du Vendômois (annonce copiée)")) || [] : [];
        res = evs.length ? `<form method="post" class="carte"><input type="hidden" name="action" value="ajouter"><input type="hidden" name="org" value="${e2(org)}"><input type="hidden" name="evs" value="${e2(JSON.stringify(evs))}"><h2>Ce que j'ai trouvé</h2>${evs.map((e, i) => `<label style="display:block;margin:8px 0"><input type="checkbox" name="k" value="${i}" checked> <b>${e2(e.titre)}</b> · ${e2(e.commune)} · ${e2(e.debut)}${e.fin && e.fin !== e.debut ? " → " + e2(e.fin) : ""}${e.lieu ? " · " + e2(e.lieu) : ""}${org ? " · organisé par " + e2(org) : ""}</label>`).join("")}<button class="btn rouge">Ajouter à l'agenda</button></form>`
          : request.method === "POST" ? `<p class="carte" style="background:#fdeaea">Je n'ai trouvé aucune sortie avec un jour et un mois écrits dans le texte (ou l'IA gratuite du jour est épuisée). Vérifiez que la date est bien dans le texte collé.</p>` : "";
      }
    }
    return html(PAGE("Coller une annonce", `<p><a href="/admin/gazette">← Back-office</a></p><h1>📋 Coller une annonce dans l'agenda</h1><p class="note">Vous voyez une sortie sur la page Facebook d'une asso, une affiche, un message ? Copiez le texte, collez-le ici : on garde seulement les faits (quoi, où, quand, qui). Rien n'est recopié ni lié.</p>${res}
      <form method="post" class="carte" style="display:grid;gap:10px"><label class="note" for="tx">Texte de l'annonce</label><textarea id="tx" name="texte" rows="9" required placeholder="Ex. : Grand loto du comité des fêtes samedi 20 décembre à 20 h, salle des fêtes de Naveil…"></textarea>
      <label class="note" for="og">Qui organise ? (facultatif)</label><input id="og" name="org" placeholder="Ex. : Comité des fêtes de Naveil">
      <label class="note" for="cm">Commune (si elle n'est pas écrite)</label><input id="cm" name="commune" value="Vendôme"><button class="btn rouge">Lire l'annonce</button></form>`));
  }

  // ===== Posts Facebook prêts à copier (Karl, 04/12/2026) =====
  if (p === "/admin/facebook") return pageFacebook(env);

  // ===== Kokoricool Vendôme : listes pour Karl (commerçants, assos, marcheurs, propositions, archives) =====
  if (p === "/admin/gazette") {
    { const r = await pageBof(request, env, url); if (r) return r; }
    const t0 = url.searchParams.get("t") || "commercants", t = t0 === "fiches" ? "commercants" : t0;
    const q = async (sql) => { try { return (await env.DB.prepare(sql).all()).results; } catch (e) { return []; } };
    const tab = (k, l) => `<a class="btn ${t === k ? "rouge" : "clair"}" href="/admin/gazette?t=${k}">${l}</a>`;
    const T = (cols, rows) => rows.length ? `<table><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((v) => `<td>${v ?? ""}</td>`).join("")}</tr>`).join("")}</table>` : `<p class="note">Rien pour l'instant.</p>`;
    const e = (v) => escM(v ?? "");
    const lienF = (j) => `<input readonly value="${url.origin}/vendome/ma-fiche/${e(j)}" onclick="this.select()" style="width:100%">`;
    let c = "";
    // Supprimer / remettre / épingler (Karl, 07/12/2026 : double validation, rien n'est effacé, tout va dans les archives)
    const act = url.searchParams.get("act"), cle = url.searchParams.get("id") || "";
    if (act && cle) {
      try { await env.DB.prepare("ALTER TABLE commerces ADD COLUMN masque INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {}
      try { await env.DB.prepare("ALTER TABLE fiches ADD COLUMN epingle INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {}
      const sql = { supprF: "UPDATE fiches SET masque = 2, maj = datetime('now') WHERE jeton = ?", remettreF: "UPDATE fiches SET masque = 0, maj = datetime('now') WHERE jeton = ?",
        epingle: "UPDATE fiches SET epingle = CASE WHEN epingle = 1 THEN 0 ELSE 1 END WHERE jeton = ?",
        supprC: "UPDATE commerces SET masque = 1, maj = datetime('now') WHERE siret = ?", remettreC: "UPDATE commerces SET masque = 0, maj = datetime('now') WHERE siret = ?" }[act];
      if (sql) await env.DB.prepare(sql).bind(cle).run();
      return Response.redirect(`${url.origin}/admin/gazette?t=${act.startsWith("remettre") ? "archives" : "fiches"}`, 302);
    }
    const dbl = (a, id, l, m) => `<a href="/admin/gazette?act=${a}&id=${encodeURIComponent(id)}" onclick="return confirm('${m}') && confirm('Vraiment ? (rien n’est effacé : elle part dans les archives)')" style="color:#d7141a;font-weight:700">${l}</a>`;
    if (t === "commercants") {
      const f = await q("SELECT f.*, COALESCE(c.osm_nom, c.fcv_nom, c.enseigne, c.nom) n FROM fiches f LEFT JOIN commerces c ON c.siret = f.siret WHERE f.masque = 0 ORDER BY f.epingle DESC, f.maj DESC");
      const tous = await q("SELECT COALESCE(NULLIF(osm_nom,''), NULLIF(fcv_nom,''), NULLIF(enseigne,''), nom) n, activite, rue, tel, site, (logo IS NOT NULL) lg, siret FROM commerces WHERE ville = 'vendome' AND COALESCE(masque, 0) = 0 AND (osm_id IS NOT NULL OR fcv = 1 OR (COALESCE(enseigne,'') <> '' AND lat IS NOT NULL) OR siret LIKE 'prop:%') ORDER BY n");
      c = `<div class="carte"><h2>Fiches tenues par leur commerçant (${f.length})</h2>${T(["Commerce", "Gérant", "Contact", "Promo", "Commande", "Photos", "Son lien privé", ""], f.map((x) => [`<b>${x.epingle ? "📌 " : ""}${e(x.enseigne || x.n || x.siret)}</b>`, e(x.nom), `${e(x.tel)}<br>${e(x.email)}`, x.promo ? `${e(x.promo)}<br><span class="note">jusqu'au ${e(x.promo_fin || "—")}</span>` : "", e(x.commande), String((JSON.parse(x.photos || "[]")).length), lienF(x.jeton), `<a href="/admin/gazette?act=epingle&id=${encodeURIComponent(x.jeton)}">${x.epingle ? "Désépingler" : "📌 Épingler en haut"}</a><br>${dbl("supprF", x.jeton, "🗑️ Supprimer", "Supprimer la fiche de " + e(x.enseigne || x.n || "").replace(/'/g, " ") + " ?")}`]))}</div>
<div class="carte"><h2>Tous les commerces publiés (${tous.length})</h2>${T(["Nom", "Activité", "Rue", "Téléphone", "Logo", ""], tous.map((x) => [e(x.n), e(x.activite), e(x.rue), e(x.tel), x.lg ? "✓" : "", dbl("supprC", x.siret, "🗑️ Supprimer", "Retirer " + e(x.n || "").replace(/'/g, " ") + " de Kokoricool Vendôme ?")]))}</div>`;
    } else if (t === "demarcher") {
      // Liste à démarcher (Karl, 09/12/2026) : entreprises recensées par Acquisitor, avec e-mail privé et suivi
      const st = url.searchParams.get("s") || "";
      const ST = { a_inviter: "Pas encore invité", invite: "Invité", relance: "Relancé", fiche: "Fiche remplie, à valider", valide: "Validée", refus: "Ne veut pas" };
      const L = await q("SELECT d.*, (SELECT 1 FROM fiches f WHERE f.siret = d.siret AND f.masque = 0) tenue FROM demarchage d ORDER BY d.genre, d.commune <> 'Vendôme', d.commune, d.nom");
      const cpt = {}; for (const x of L) { const k = x.tenue ? "valide" : x.statut; cpt[k] = (cpt[k] || 0) + 1; }
      const V = L.filter((x) => !st || (x.tenue ? "valide" : x.statut) === st);
      const filt = `<p>${[["", "Tous (" + L.length + ")"]].concat(Object.entries(ST).map(([k, l]) => [k, l + " (" + (cpt[k] || 0) + ")"])).map(([k, l]) => `<a class="btn ${st === k ? "rouge" : "clair"}" href="/admin/gazette?t=demarcher&s=${k}">${l}</a>`).join(" ")}</p>`;
      c = `<div class="carte"><h2>À démarcher : commerçants et artisans recensés (${L.length})</h2><p class="note">Importés une fois par jour depuis Acquisitor. L'e-mail n'est jamais affiché sur le site. Les boutons « Inviter » et « Relancer » arrivent dès que tu as validé le texte du mail (rien n'est envoyé automatiquement).</p>${filt}${T(["Nom", "Type", "Secteur", "Commune", "Téléphone", "E-mail", "Site", "Suivi"], V.slice(0, 1500).map((x) => [`<b>${e(x.nom)}</b>`, x.genre === "pro" ? "Artisan / pro" : "Commerçant", e(x.secteur), e(x.commune), e(x.tel), e(x.email), x.site ? `<a href="${e(x.site)}" target="_blank" rel="noopener">site</a>` : "", x.tenue ? "✓ Fiche tenue" : e(ST[x.statut] || x.statut)]))}</div>`;
    } else if (t === "assos") {
      const a = await q("SELECT titre, domaine, creation, derniere, site, (logo IS NOT NULL) lg FROM assos WHERE ville = 'vendome' AND (derniere >= date('now','-10 years') OR site IS NOT NULL) ORDER BY titre");
      c = `<div class="carte"><h2>Associations actives (${a.length})</h2>${T(["Nom", "Domaine", "Créée", "Dernière déclaration", "Site", "Logo"], a.map((x) => [`<b>${e(x.titre)}</b>`, e(x.domaine), e((x.creation || "").slice(0, 4)), e(x.derniere), x.site ? `<a href="${e(x.site)}" target="_blank" rel="noopener">site</a>` : "", x.lg ? "✓" : ""]))}</div>`;
    } else if (t === "marcheurs") {
      const rp = url.searchParams.get("retirer"); // retirer la photo d'un marcheur (Karl)
      if (rp) { const w = await env.DB.prepare("SELECT photo FROM marcheurs WHERE email = ?").bind(rp).first().catch(() => null); if (w && w.photo) { if (env.IMAGES) await env.IMAGES.delete(w.photo).catch(() => {}); await env.DB.prepare("UPDATE marcheurs SET photo = NULL WHERE email = ?").bind(rp).run(); } return Response.redirect(`${url.origin}/admin/gazette?t=marcheurs`, 302); }
      const ab = await q("SELECT prenom, email, actif, cree_le, age, photo, traits, compte, profil_le FROM marcheurs ORDER BY cree_le DESC");
      const ms = await q("SELECT m.*, (SELECT group_concat(prenom || ' (' || email || ')', ', ') FROM marche_inscrits i WHERE i.marche_id = m.id) ins FROM marches m ORDER BY m.quand DESC LIMIT 100");
      c = `<div class="carte"><h2>Les marches proposées (${ms.length})</h2>${T(["Quand", "Où", "Par", "Statut", "Partants"], ms.map((x) => [e(x.quand.replace("T", " à ")), `${e(x.lieu)}${x.duree ? `<br><span class="note">⏱️ ${e(x.duree)}</span>` : ""}${x.message ? `<br><span class="note">« ${e(x.message)} »</span>` : ""}`, `${e(x.prenom)}<br><span class="note">${e(x.email)}</span>`, x.statut === "publie" ? "En ligne" : "Pas confirmée", e(x.ins)]))}</div>
<div class="carte"><h2>Les marcheurs (${ab.length} · ${ab.filter((x) => x.actif).length} inscrits aux alertes)</h2>${T(["Photo", "Prénom", "Âge", "Caractère", "E-mail", "Profil", "Alertes", "Depuis"], ab.map((x) => [x.photo ? `<a href="/visuel/${e(x.photo)}" target="_blank"><img src="/visuel/${e(x.photo)}" style="width:48px;height:48px;border-radius:50%;object-fit:cover"></a><br><a href="/admin/gazette?t=marcheurs&retirer=${encodeURIComponent(x.email)}" onclick="return confirm('Retirer cette photo ?')">retirer</a>` : "", `<b>${e(x.prenom)}</b>`, e(x.age), e(String(x.traits || "").split("|").join(", ")), e(x.email), x.compte ? `✓ ouvert${x.profil_le ? `<br><span class="note">${e(x.profil_le.slice(0, 10))}</span>` : ""}` : "jamais ouvert", x.actif ? "✓" : "", e(x.cree_le.slice(0, 10))]))}</div>
<p class="note">Les joueurs du jeu du jour : pas encore de liste (le jeu ne demande rien aux joueurs tant que les lots ne sont pas en place).</p>`;
    } else if (t === "propositions") {
      const pr = await q("SELECT * FROM propositions ORDER BY cree_le DESC LIMIT 200");
      c = `<div class="carte"><h2>Propositions des lecteurs (${pr.length})</h2>${T(["Reçue", "Type", "Titre", "De", "Statut", ""], pr.map((x) => [e(x.cree_le.slice(0, 16)), e(x.type), `<b>${e(x.titre)}</b>`, `${e(x.nom)}<br><span class="note">${e(x.tel)} · ${e(x.email)}</span>`, x.statut === "attente" ? "<b>À valider</b>" : x.statut === "publie" ? "Publiée" : "Refusée", `<a href="/vendome/valider/${e(x.jeton)}">Ouvrir</a>`]))}</div>`;
    } else if (t === "archives") {
      const f = await q("SELECT f.*, COALESCE(c.osm_nom, c.fcv_nom, c.enseigne, c.nom) n FROM fiches f LEFT JOIN commerces c ON c.siret = f.siret WHERE f.masque = 1 ORDER BY f.maj DESC");
      const fk = await q("SELECT f.*, COALESCE(c.osm_nom, c.fcv_nom, c.enseigne, c.nom) n FROM fiches f LEFT JOIN commerces c ON c.siret = f.siret WHERE f.masque = 2 ORDER BY f.maj DESC");
      const ck = await q("SELECT siret, COALESCE(NULLIF(osm_nom,''), NULLIF(fcv_nom,''), NULLIF(enseigne,''), nom) n, activite, rue, maj FROM commerces WHERE COALESCE(masque, 0) = 1 ORDER BY maj DESC");
      c = `<div class="carte"><h2>Fiches supprimées par Kokoricool (${fk.length})</h2><p class="note">Rien n'est effacé. Le commerçant ne peut pas la remettre lui-même.</p>${T(["Commerce", "Gérant", "Contact", "Supprimée le", ""], fk.map((x) => [`<b>${e(x.enseigne || x.n || x.siret)}</b>`, e(x.nom), `${e(x.tel)}<br>${e(x.email)}`, e((x.maj || "").slice(0, 16)), `<a href="/admin/gazette?act=remettreF&id=${encodeURIComponent(x.jeton)}" onclick="return confirm('Remettre cette fiche sur Kokoricool Vendôme ?')">↩️ Remettre</a>`]))}</div>
<div class="carte"><h2>Commerces retirés par Kokoricool (${ck.length})</h2>${T(["Nom", "Activité", "Rue", "Retiré le", ""], ck.map((x) => [`<b>${e(x.n)}</b>`, e(x.activite), e(x.rue), e((x.maj || "").slice(0, 16)), `<a href="/admin/gazette?act=remettreC&id=${encodeURIComponent(x.siret)}" onclick="return confirm('Remettre ce commerce sur Kokoricool Vendôme ?')">↩️ Remettre</a>`]))}</div>`;
      const pr = await q("SELECT * FROM propositions WHERE statut = 'refuse' ORDER BY traite_le DESC LIMIT 200");
      c += `<div class="carte"><h2>Fiches retirées par leur commerçant (${f.length})</h2><p class="note">Rien n'est effacé : le commerçant peut la remettre avec son lien.</p>${T(["Commerce", "Gérant", "Contact", "Retirée le", "Son lien"], f.map((x) => [`<b>${e(x.n || x.siret)}</b>`, e(x.nom), `${e(x.tel)}<br>${e(x.email)}`, e((x.maj || "").slice(0, 16)), lienF(x.jeton)]))}</div>
<div class="carte"><h2>Propositions refusées (${pr.length})</h2>${T(["Refusée le", "Type", "Titre", "De"], pr.map((x) => [e((x.traite_le || "").slice(0, 16)), e(x.type), e(x.titre), `${e(x.nom)} · ${e(x.email)}`]))}</div>`;
    }
    return html(PAGE("Gazette", `<p><a href="/admin/gazette">← Back-office</a></p><h1>📰 Kokoricool Vendôme</h1><p>${tab("commercants", "🏪 Commerçants")} ${tab("demarcher", "📇 À démarcher")} ${tab("assos", "🤝 Assos")} ${tab("marcheurs", "🚶 Marcheurs")} ${tab("propositions", "✉️ Propositions")} ${tab("archives", "🗄️ Archives")}</p>${c}`));
  }

  // ===== Les élus ont la parole : un lien personnel par maire (Karl l'envoie lui-même) =====
  if (p === "/admin/maires") {
    const villes = (await env.DB.prepare("SELECT slug, nom FROM villes ORDER BY nom").all()).results;
    const ville = (url.searchParams.get("ville") || villes[0]?.slug || "").replace(/[^a-z0-9-]/g, "");
    const r = (await env.DB.prepare("SELECT * FROM maires WHERE ville = ? ORDER BY actif DESC, commune").bind(ville).all()).results;
    return html(PAGE("La mairie a la parole", `<p><a href="/admin?ancien=1&ville=${ville}">← Tableau de bord</a></p><h1>🏛️ La mairie a la parole</h1>
      <p class="note">Chaque élu (maire, adjoint, opposition, conseiller départemental, député…) reçoit un lien personnel (à lui envoyer vous-même). Il écrit quand il veut ; son texte arrive dans « Articles » en brouillon, vous le publiez d'un clic.</p>
      <p>${villes.map((v) => `<a class="btn ${v.slug === ville ? "rouge" : "clair"}" href="/admin/maires?ville=${v.slug}">${escM(v.nom)}</a>`).join(" ")}</p>
      <div class="carte"><h2>Les mairies de ce secteur</h2>${r.length ? `<table><tr><th>Commune</th><th>Élu</th><th>Son lien personnel</th><th></th></tr>${r.map((m) => `<tr><td><b>${escM(m.commune)}</b></td><td>${escM(m.nom)}<br><span class="note">${escM(m.fonction)}</span></td><td>${m.actif ? `<input readonly value="${url.origin}/elu/${m.jeton}" onclick="this.select()" style="width:100%">` : '<span class="pastille attente">Désactivé</span>'}</td><td><form method="post" action="/admin/maires/etat"><input type="hidden" name="id" value="${m.id}"><input type="hidden" name="ville" value="${ville}"><button class="btn clair" name="actif" value="${m.actif ? 0 : 1}">${m.actif ? "Désactiver" : "Réactiver"}</button></form></td></tr>`).join("")}</table>` : `<p class="note">Aucun élu pour l'instant.</p>`}</div>
      <div class="carte"><h2>Ajouter une mairie</h2><form method="post" action="/admin/maires/ajouter" style="display:grid;gap:8px;grid-template-columns:1fr 1fr"><input type="hidden" name="ville" value="${ville}">
        <div><label class="note" for="m-c">Commune ou territoire</label><input id="m-c" name="commune" required></div>
        <div><label class="note" for="m-n">Prénom et nom</label><input id="m-n" name="nom" required></div>
        <div><label class="note" for="m-f">Fonction</label><input id="m-f" name="fonction" value="Maire" placeholder="Maire, adjoint(e), chargé(e) de communication…"></div>
        <div style="align-self:end"><button class="btn rouge">Créer le lien de la mairie</button></div></form></div>`));
  }
  if (p === "/admin/maires/ajouter" && request.method === "POST") {
    const f = await request.formData(), g = (k, n) => String(f.get(k) || "").trim().slice(0, n);
    const ville = g("ville", 40).replace(/[^a-z0-9-]/g, "");
    if (ville && g("commune", 80) && g("nom", 80)) await env.DB.prepare("INSERT INTO maires (ville, commune, nom, fonction, jeton) VALUES (?,?,?,?,?)")
      .bind(ville, g("commune", 80), g("nom", 80), g("fonction", 40) || "Maire", b64(crypto.getRandomValues(new Uint8Array(18)))).run();
    return Response.redirect(url.origin + "/admin/maires?ville=" + ville, 303);
  }
  if (p === "/admin/maires/etat" && request.method === "POST") {
    const f = await request.formData(), ville = String(f.get("ville") || "").replace(/[^a-z0-9-]/g, "");
    await env.DB.prepare("UPDATE maires SET actif = ? WHERE id = ?").bind(f.get("actif") === "1" ? 1 : 0, Number(f.get("id"))).run();
    return Response.redirect(url.origin + "/admin/maires?ville=" + ville, 303);
  }

  if (p === "/admin/robots" && request.method === "POST") {
    if (lancer) await lancer();
    return html(PAGE("Robots", `<div class="carte" style="max-width:520px;margin:40px auto"><h1>🤖 Robots lancés</h1><p>Les robots passent maintenant (1 à 2 minutes). Les nouveaux brouillons arrivent dans « Articles ».</p><a class="btn" href="/admin">Retour</a></div>`));
  }
  if (p === "/admin/veille/vu" && request.method === "POST") {
    const f = await request.formData(), ville = String(f.get("ville") || "").replace(/[^a-z0-9-]/g, "");
    await env.DB.prepare("UPDATE veille SET statut = 'vu' WHERE id = ?").bind(Number(f.get("id"))).run();
    return Response.redirect(url.origin + "/admin/articles?ville=" + ville, 303);
  }
  // ===== Le média des gens : tout ce que les habitants publient (déjà modéré par l'IA), avec un bouton Retirer =====
  if (p === "/admin/communaute") {
    const q = (sql) => env.DB.prepare(sql).all().then((r) => r.results);
    const [sig, ent, com] = await Promise.all([q("SELECT id, ville, lieu, texte, statut, raison, cree_le FROM signalements ORDER BY id DESC LIMIT 40"), q("SELECT id, ville, type, texte, statut, raison, cree_le FROM entraide ORDER BY id DESC LIMIT 40"), q("SELECT id, ville, article, pseudo, texte, statut, raison, alertes, cree_le FROM commentaires ORDER BY id DESC LIMIT 60")]);
    const ligne = (t, x, txt) => `<tr><td>${escM(x.cree_le)}<br><span class="note">${escM(x.ville)}</span></td><td>${txt}${x.raison && x.statut !== "publie" ? `<br><span class="note">IA : ${escM(x.raison)}</span>` : ""}</td><td>${x.statut === "publie" ? '<span class="pastille ok">En ligne</span>' : `<span class="pastille attente">${escM(x.statut)}</span>`}</td><td><form method="post" action="/admin/communaute/etat"><input type="hidden" name="t" value="${t}"><input type="hidden" name="id" value="${x.id}"><button class="btn clair" name="statut" value="${x.statut === "publie" ? "retire" : "publie"}">${x.statut === "publie" ? "Retirer" : "Remettre"}</button></form></td></tr>`;
    return html(PAGE("Le média des gens", `<p><a href="/admin/gazette">← Back-office</a></p><h1>🗣️ Le média des gens</h1><p class="note">Tout est vérifié par l'IA avant publication. Vous pouvez retirer ou remettre n'importe quoi en un clic. Un avis signalé 3 fois est masqué automatiquement.</p>
      <div class="carte"><h2>💬 Avis des lecteurs</h2><table>${com.map((x) => ligne("commentaires", x, `<b>${escM(x.pseudo)}</b> sur ${escM(x.article)} ${x.alertes ? `(⚠️ ${x.alertes} signalement(s))` : ""}<br>${escM(x.texte)}`)).join("") || "<tr><td>Aucun avis.</td></tr>"}</table></div>
      <div class="carte"><h2>📣 Signalements</h2><table>${sig.map((x) => ligne("signalements", x, `<b>${escM(x.lieu || "")}</b><br>${escM(x.texte)}`)).join("") || "<tr><td>Aucun signalement.</td></tr>"}</table></div>
      <div class="carte"><h2>🤝 Entraide</h2><table>${ent.map((x) => ligne("entraide", x, `<b>${x.type === "besoin" ? "Cherche" : "Propose"}</b><br>${escM(x.texte)}`)).join("") || "<tr><td>Aucune annonce.</td></tr>"}</table></div>`));
  }
  if (p === "/admin/communaute/etat" && request.method === "POST") {
    const f = await request.formData(), t = String(f.get("t"));
    if (["signalements", "entraide", "commentaires"].includes(t)) await env.DB.prepare(`UPDATE ${t} SET statut = ? WHERE id = ?`).bind(f.get("statut") === "publie" ? "publie" : "retire", Number(f.get("id"))).run();
    return Response.redirect(url.origin + "/admin/communaute", 303);
  }
  // ===== Sources lues par les robots (fils RSS des mairies, intercommunalités, préfectures…) =====
  if (p === "/admin/sources") {
    const villes = (await env.DB.prepare("SELECT slug, nom FROM villes ORDER BY nom").all()).results;
    const ville = (url.searchParams.get("ville") || villes[0]?.slug || "").replace(/[^a-z0-9-]/g, "");
    const r = (await env.DB.prepare("SELECT * FROM sources WHERE ville = ? ORDER BY actif DESC, nom").bind(ville).all()).results;
    return html(PAGE("Sources", `<p><a href="/admin?ancien=1&ville=${ville}">← Tableau de bord</a></p><h1>📡 Les sources lues chaque matin</h1>
      <p class="note">Chaque nouvel article de ces sites officiels devient un brouillon rédigé par l'IA, à publier d'un clic dans « Articles ». Les journaux (NR, Écho…) ne s'ajoutent jamais ici.</p>
      <p>${villes.map((v) => `<a class="btn ${v.slug === ville ? "rouge" : "clair"}" href="/admin/sources?ville=${v.slug}">${escM(v.nom)}</a>`).join(" ")}</p>
      <div class="carte">${r.length ? `<table><tr><th>Source</th><th>Adresse du fil</th><th></th></tr>${r.map((x) => `<tr><td><b>${escM(x.nom)}</b><br><span class="note">${x.type === "veille" ? "👀 veille confrère" : "📡 source officielle"}</span></td><td class="note">${escM(x.url)}</td><td><form method="post" action="/admin/sources/etat"><input type="hidden" name="id" value="${x.id}"><input type="hidden" name="ville" value="${ville}"><button class="btn clair" name="actif" value="${x.actif ? 0 : 1}">${x.actif ? "Couper" : "Remettre"}</button></form></td></tr>`).join("")}</table>` : `<p class="note">Aucune source.</p>`}</div>
      <div class="carte"><h2>Ajouter une source</h2><form method="post" action="/admin/sources/ajouter" style="display:grid;gap:8px;grid-template-columns:1fr 2fr auto"><input type="hidden" name="ville" value="${ville}">
        <input name="nom" required placeholder="Ville de Châteaudun"><input name="url" required placeholder="https://…/feed/"><button class="btn rouge">Ajouter</button><select name="type" style="grid-column:1/-1"><option value="rss">Source officielle (mairie, préfecture…) : devient un brouillon d'article</option><option value="veille">Média confrère (France 3…) : titres seulement, pour la veille</option></select></form></div>`));
  }
  if (p === "/admin/sources/ajouter" && request.method === "POST") {
    const f = await request.formData(), g = (k, n) => String(f.get(k) || "").trim().slice(0, n);
    const ville = g("ville", 40).replace(/[^a-z0-9-]/g, "");
    if (ville && g("nom", 80) && /^https?:\/\//.test(g("url", 400))) await env.DB.prepare("INSERT OR IGNORE INTO sources (ville, nom, url, type) VALUES (?,?,?,?)").bind(ville, g("nom", 80), g("url", 400), g("type", 10) === "veille" ? "veille" : "rss").run();
    return Response.redirect(url.origin + "/admin/sources?ville=" + ville, 303);
  }
  if (p === "/admin/sources/etat" && request.method === "POST") {
    const f = await request.formData(), ville = String(f.get("ville") || "").replace(/[^a-z0-9-]/g, "");
    await env.DB.prepare("UPDATE sources SET actif = ? WHERE id = ?").bind(f.get("actif") === "1" ? 1 : 0, Number(f.get("id"))).run();
    return Response.redirect(url.origin + "/admin/sources?ville=" + ville, 303);
  }

  // ===== Articles =====
  if (p === "/admin/articles") {
    const ville = (url.searchParams.get("ville") || "vendome").replace(/[^a-z0-9-]/g, "");
    const brut = url.searchParams.get("brut") || "";
    let pre = { titre: "", chapo: "", texte: "", rubrique: "actu" };
    if (url.searchParams.get("ia") && brut) pre = (await rediger(env, brut)) || { ...pre, texte: brut };
    else if (brut) pre.texte = brut;
    const infos = (await env.DB.prepare("SELECT * FROM infos_proposees WHERE ville = ? AND statut = 'nouvelle' ORDER BY cree_le DESC LIMIT 30").bind(ville).all()).results;
    const arts = (await env.DB.prepare("SELECT id, titre, statut, rubrique, cree_le, publie_le, slug FROM articles WHERE ville = ? ORDER BY COALESCE(publie_le, cree_le) DESC LIMIT 40").bind(ville).all()).results;
    const veille = (await env.DB.prepare("SELECT * FROM veille WHERE ville = ? AND statut = 'nouveau' ORDER BY local DESC, COALESCE(date, cree_le) DESC LIMIT 15").bind(ville).all()).results;
    const opts = Object.entries(RUBRIQUES).map(([k, v]) => `<option value="${k}"${pre.rubrique === k ? " selected" : ""}>${v}</option>`).join("");
    let c = `<p><a href="/admin?ancien=1&ville=${ville}">← Tableau de bord</a></p><h1>Articles · ${escM(ville)}</h1>`;
    c += `<div class="carte"><h2>Écrire une brève</h2>
      <form method="get" action="/admin/articles" style="display:grid;gap:8px"><input type="hidden" name="ville" value="${ville}"><input type="hidden" name="ia" value="1">
      <label class="note" for="a-brut">Collez l'info brute (communiqué de la mairie, message d'une asso…) : l'IA gratuite propose une brève, vous corrigez avant de publier.</label>
      <textarea id="a-brut" name="brut" rows="3" style="font:500 15px system-ui;border:1.5px solid var(--trait);border-radius:12px;padding:10px">${escM(brut)}</textarea>
      <button class="btn clair" style="justify-self:start">✨ Proposer une brève avec l'IA</button></form>
      ${url.searchParams.get("ia") && !env.AI ? `<p class="msg">L'IA n'est pas disponible ici (elle fonctionnera une fois en ligne). Le texte brut a été recopié ci-dessous.</p>` : ""}
      <form method="post" action="/admin/articles/enregistrer" style="display:grid;gap:8px;margin-top:10px"><input type="hidden" name="ville" value="${ville}">
      <label class="note" for="a-t">Titre</label><input id="a-t" name="titre" required maxlength="140" value="${escM(pre.titre)}">
      <label class="note" for="a-c">Chapô (une phrase)</label><input id="a-c" name="chapo" maxlength="300" value="${escM(pre.chapo)}">
      <label class="note" for="a-x">Texte</label><textarea id="a-x" name="texte" rows="6" style="font:500 15px system-ui;border:1.5px solid var(--trait);border-radius:12px;padding:10px">${escM(pre.texte)}</textarea>
      <label class="note" for="a-fb">Message Facebook (ton franc-parler, à copier sur la Page)</label><textarea id="a-fb" name="fb_texte" rows="3" style="font:500 15px system-ui;border:1.5px solid var(--trait);border-radius:12px;padding:10px">${escM(pre.facebook || "")}</textarea>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px"><div><label class="note" for="a-r">Rubrique</label><select id="a-r" name="rubrique">${opts}</select></div>
      <div><label class="note" for="a-sn">Source (nom)</label><input id="a-sn" name="source_nom" placeholder="Mairie"></div>
      <div><label class="note" for="a-su">Source (lien)</label><input id="a-su" name="source_url" type="url" placeholder="https://…"></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn rouge" name="statut" value="publie">Publier</button><button class="btn clair" name="statut" value="a_valider">Garder en brouillon</button></div></form></div>`;
    c += `<div class="carte"><h2>Infos proposées par les lecteurs (${infos.length})</h2>${infos.length ? `<table>${infos.map((i) => `<tr><td>${escM(i.texte)}<br><span class="note">${escM(i.contact || "sans contact")} · ${escM(i.cree_le)}</span></td><td style="white-space:nowrap"><a class="btn clair" href="/admin/articles?ville=${ville}&ia=1&brut=${encodeURIComponent(i.texte)}">Rédiger</a> <form method="post" action="/admin/info/ignorer" style="display:inline"><input type="hidden" name="id" value="${i.id}"><input type="hidden" name="ville" value="${ville}"><button class="btn clair">Ignorer</button></form></td></tr>`).join("")}</table>` : `<p class="note">Aucune pour l'instant.</p>`}</div>`;
    if (veille.length) c += `<div class="carte"><h2>👀 Ce dont parlent les confrères</h2><p class="note">Pour savoir de quoi on parle. <b>On ne recopie jamais</b> : on va à la source officielle (mairie, préfecture, organisateur) et on écrit notre article.</p><table>${veille.map((x) => `<tr><td>${x.local ? "📍 " : ""}<a href="${escM(x.lien)}" target="_blank" rel="noopener">${escM(x.titre)}</a><br><span class="note">${escM(x.media)}</span></td><td><form method="post" action="/admin/veille/vu"><input type="hidden" name="id" value="${x.id}"><input type="hidden" name="ville" value="${ville}"><button class="btn clair">Vu</button></form></td></tr>`).join("")}</table></div>`;
    c += `<div class="carte"><h2>Articles</h2>${arts.length ? `<table><tr><th>Titre</th><th>Rubrique</th><th>État</th><th></th></tr>${arts.map((a) => `<tr><td>${a.statut === "publie" ? `<a href="/${ville}/${a.slug}" target="_blank">${escM(a.titre)}</a>` : escM(a.titre)}</td><td>${escM(RUBRIQUES[a.rubrique] || "")}</td><td>${a.statut === "publie" ? `<span class="pastille ok">En ligne</span>` : `<span class="pastille attente">Brouillon</span>`}</td><td><form method="post" action="/admin/articles/etat"><input type="hidden" name="id" value="${a.id}"><input type="hidden" name="ville" value="${ville}"><button class="btn clair" name="statut" value="${a.statut === "publie" ? "a_valider" : "publie"}">${a.statut === "publie" ? "Retirer" : "Publier"}</button></form></td></tr>`).join("")}</table>` : `<p class="note">Aucun article. La page de la ville affiche la maquette tant qu'il n'y a pas d'article publié.</p>`}</div>`;
    return html(PAGE("Articles", c));
  }
  if (p === "/admin/partenaires") {
    const ville = (url.searchParams.get("ville") || "vendome").replace(/[^a-z0-9-]/g, "");
    const r = (await env.DB.prepare("SELECT * FROM partenaires WHERE ville = ? ORDER BY actif DESC, ordre, id").bind(ville).all()).results;
    let c = `<p><a href="/admin?ancien=1&ville=${ville}">← Tableau de bord</a></p><h1>Bandeau « Ils nous aident à vous informer » · ${escM(ville)}</h1>
      <div class="carte"><p class="note">6 places par ville, en haut de la page. Plus tard : paiement en ligne par Stripe et retrait automatique à la fin de la période.</p>
      ${r.length ? `<table><tr><th>Partenaire</th><th>Jusqu'au</th><th>État</th><th></th></tr>${r.map((x) => `<tr><td>${escM(x.emoji || "🏪")} <b>${escM(x.nom)}</b><br><span class="note">${escM(x.activite || "")} ${x.url ? "· " + escM(x.url) : ""}</span></td><td>${escM(x.jusqu_au || "—")}</td><td>${x.actif ? '<span class="pastille ok">Affiché</span>' : '<span class="pastille attente">Masqué</span>'}</td><td><form method="post" action="/admin/partenaires/etat"><input type="hidden" name="id" value="${x.id}"><input type="hidden" name="ville" value="${ville}"><button class="btn clair" name="actif" value="${x.actif ? 0 : 1}">${x.actif ? "Masquer" : "Afficher"}</button></form></td></tr>`).join("")}</table>` : `<p class="note">Aucun partenaire : le bandeau affiche « Votre commerce ici ».</p>`}</div>
      <div class="carte"><h2>Ajouter un partenaire</h2><form method="post" action="/admin/partenaires/ajouter" style="display:grid;gap:8px;grid-template-columns:1fr 1fr"><input type="hidden" name="ville" value="${ville}">
      <div><label class="note" for="pa-n">Nom</label><input id="pa-n" name="nom" required maxlength="60"></div>
      <div><label class="note" for="pa-a">Activité (courte)</label><input id="pa-a" name="activite" maxlength="40" placeholder="Pizzeria"></div>
      <div><label class="note" for="pa-e">Émoji</label><input id="pa-e" name="emoji" maxlength="4" placeholder="🍕"></div>
      <div><label class="note" for="pa-u">Lien</label><input id="pa-u" name="url" type="url" placeholder="https://…"></div>
      <div><label class="note" for="pa-i">Image (lien, facultatif)</label><input id="pa-i" name="image" type="url" placeholder="https://… logo ou photo"></div>
      <div><label class="note" for="pa-j">Affiché jusqu'au</label><input id="pa-j" name="jusqu_au" type="date"></div>
      <div style="align-self:end"><button class="btn">Ajouter</button></div></form></div>`;
    return html(PAGE("Partenaires", c));
  }
  if (p === "/admin/partenaires/ajouter" && request.method === "POST") {
    const f = await request.formData(), g = (k, n) => String(f.get(k) || "").trim().slice(0, n), ville = g("ville", 40).replace(/[^a-z0-9-]/g, "");
    try { await env.DB.prepare("ALTER TABLE partenaires ADD COLUMN image TEXT").run(); } catch (e) {}
    if (g("nom", 60)) await env.DB.prepare("INSERT INTO partenaires (ville, nom, activite, emoji, url, jusqu_au, image) VALUES (?,?,?,?,?,?,?)").bind(ville, g("nom", 60), g("activite", 40), g("emoji", 4), g("url", 300), g("jusqu_au", 10) || null, g("image", 400) || null).run();
    return new Response(null, { status: 303, headers: { location: "/admin/partenaires?ville=" + ville } });
  }
  if (p === "/admin/partenaires/etat" && request.method === "POST") {
    const f = await request.formData(), ville = String(f.get("ville") || "").replace(/[^a-z0-9-]/g, "");
    await env.DB.prepare("UPDATE partenaires SET actif = ? WHERE id = ?").bind(f.get("actif") === "1" ? 1 : 0, Number(f.get("id"))).run();
    return new Response(null, { status: 303, headers: { location: "/admin/partenaires?ville=" + ville } });
  }
  if (p === "/admin/articles/enregistrer" && request.method === "POST") {
    const f = await request.formData(), g = (k, n) => String(f.get(k) || "").trim().slice(0, n);
    const ville = g("ville", 40).replace(/[^a-z0-9-]/g, ""), titre = g("titre", 140), statut = g("statut", 10) === "publie" ? "publie" : "a_valider";
    if (!titre) return new Response(null, { status: 303, headers: { location: "/admin/articles?ville=" + ville } });
    let slug = slugify(titre); const ex = await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(ville, slug).first();
    if (ex) slug += "-" + Date.now().toString(36).slice(-4);
    const rub = Object.keys(RUBRIQUES).includes(g("rubrique", 20)) ? g("rubrique", 20) : "actu";
    await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, fb_texte, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(ville, slug, rub, titre, g("chapo", 300), g("texte", 6000), g("source_nom", 120), g("source_url", 400), statut, "saisie", g("fb_texte", 1000) || null, statut === "publie" ? new Date().toISOString().slice(0, 19).replace("T", " ") : null).run();
    return new Response(null, { status: 303, headers: { location: "/admin/articles?ville=" + ville } });
  }
  if (p === "/admin/articles/etat" && request.method === "POST") {
    const f = await request.formData(), ville = String(f.get("ville") || "").replace(/[^a-z0-9-]/g, ""), st = f.get("statut") === "publie" ? "publie" : "a_valider";
    await env.DB.prepare("UPDATE articles SET statut = ?, publie_le = CASE WHEN ? = 'publie' THEN COALESCE(publie_le, datetime('now')) ELSE publie_le END WHERE id = ?").bind(st, st, Number(f.get("id"))).run();
    return new Response(null, { status: 303, headers: { location: "/admin/articles?ville=" + ville } });
  }
  if (p === "/admin/info/ignorer" && request.method === "POST") {
    const f = await request.formData();
    await env.DB.prepare("UPDATE infos_proposees SET statut = 'ignoree' WHERE id = ?").bind(Number(f.get("id"))).run();
    return new Response(null, { status: 303, headers: { location: "/admin/articles?ville=" + String(f.get("ville") || "").replace(/[^a-z0-9-]/g, "") } });
  }
  // Ajouter / régler une ville
  if (p === "/admin/ville" && request.method === "POST") {
    const f = await request.formData();
    const nom = String(f.get("nom") || "").trim().slice(0, 80);
    const slug = (String(f.get("slug") || "") || nom).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
    let off = String(f.get("nom_officiel") || "").trim().slice(0, 80) || nom, lat = null, lon = null, insee = null;
    const geo = String(f.get("geo") || "").match(/(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)/);
    if (geo) { lat = Number(geo[1]); lon = Number(geo[2]); }
    else {
      // Coordonnées et code INSEE trouvés automatiquement (API Géo de l'État, gratuite)
      try {
        const r = await fetch(`https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(off)}&fields=nom,code,centre,population&boost=population&limit=1`);
        const c = (await r.json())[0];
        if (c) { lat = c.centre.coordinates[1]; lon = c.centre.coordinates[0]; insee = c.code; off = c.nom; }
      } catch (e) {}
    }
    if (nom && slug) await env.DB.prepare(`INSERT INTO villes (slug, nom, fb_page_url, fb_groupe_url, nom_officiel, lat, lon, code_insee, gentile, site_ville) VALUES (?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(slug) DO UPDATE SET nom=excluded.nom, fb_page_url=excluded.fb_page_url, fb_groupe_url=excluded.fb_groupe_url, nom_officiel=excluded.nom_officiel, gentile=excluded.gentile, site_ville=excluded.site_ville,
      lat=COALESCE(excluded.lat, villes.lat), lon=COALESCE(excluded.lon, villes.lon), code_insee=COALESCE(excluded.code_insee, villes.code_insee)`)
      .bind(slug, nom, String(f.get("fb_page_url") || "").trim().slice(0, 300) || null, String(f.get("fb_groupe_url") || "").trim().slice(0, 300) || null, off, lat, lon, insee, String(f.get("gentile") || "").trim().slice(0, 40).toLowerCase() || null, /^https?:\/\//.test(String(f.get("site_ville") || "")) ? String(f.get("site_ville")).trim().slice(0, 300) : null).run();
    return new Response(null, { status: 303, headers: { location: "/admin?ville=" + slug } });
  }

  // Tableau de bord
  const villes = (await env.DB.prepare("SELECT * FROM villes ORDER BY nom").all()).results;
  const choix = villes.find((v) => v.slug === url.searchParams.get("ville")) || villes[0];
  let corps = `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><h1>Tableau de bord</h1><span class="note">${esc(email)} · <a href="/admin/sortir">Se déconnecter</a></span></div>`;
  corps += `<p><a class="btn rouge" href="/admin/agenda-coller">📋 Coller une annonce dans l'agenda (Facebook d'une asso, affiche…)</a></p>`;
  corps += `<p><a class="btn rouge" href="/admin/facebook">📣 Facebook : les posts du jour, prêts à copier</a></p>`;
  corps += `<p><a class="btn rouge" href="/admin/gazette">📰 Kokoricool Vendôme : commerçants, assos, marcheurs, archives</a></p>`;
  corps += `<p><a class="btn rouge" href="/admin/articles?ville=${(villes.find((v) => v.slug === url.searchParams.get("ville")) || villes[0] || {}).slug || "vendome"}">📝 Articles et infos à valider</a> <a class="btn clair" href="/admin/partenaires?ville=${(villes.find((v) => v.slug === url.searchParams.get("ville")) || villes[0] || {}).slug || "vendome"}">🤝 Partenaires du bandeau</a> <a class="btn clair" href="/admin/maires?ville=${(villes.find((v) => v.slug === url.searchParams.get("ville")) || villes[0] || {}).slug || ""}">🏛️ La mairie a la parole</a> <a class="btn clair" href="/admin/sources?ville=${(villes.find((v) => v.slug === url.searchParams.get("ville")) || villes[0] || {}).slug || ""}">📡 Sources des robots</a> <a class="btn clair" href="/admin/communaute">🗣️ Le média des gens</a></p><form method="post" action="/admin/robots"><button class="btn clair">🤖 Lancer les robots maintenant</button></form>`;
  corps += `<div class="villes">${villes.map((v) => `<a class="${choix && v.slug === choix.slug ? "on" : ""}" href="/admin?ancien=1&ville=${v.slug}">${esc(v.nom)}</a>`).join("")}</div>`;

  if (!choix) {
    corps += `<div class="carte"><h2>Aucune ville pour l'instant</h2><p class="note">Ajoutez votre première ville ci-dessous (par exemple Vendôme, adresse « vendome »).</p></div>`;
  } else {
    const auj = new Date();
    const jours = [];
    for (let i = 29; i >= 0; i--) jours.push({ jour: new Date(auj.getTime() - i * 864e5).toISOString().slice(0, 10), n: 0 });
    const vues = (await env.DB.prepare("SELECT jour, n FROM vues WHERE ville = ? AND jour >= ?").bind(choix.slug, jours[0].jour).all()).results;
    for (const v of vues) { const j = jours.find((x) => x.jour === v.jour); if (j) j.n = v.n; }
    const total = jours.reduce((a, j) => a + j.n, 0), aujN = jours[29].n, hier = jours[28].n;
    const semaine = jours.slice(23).reduce((a, j) => a + j.n, 0);
    const derFb = await env.DB.prepare("SELECT publie_le, titre, ok FROM publications WHERE ville = ? AND canal LIKE 'facebook%' ORDER BY publie_le DESC LIMIT 1").bind(choix.slug).first();
    const nbFb7 = (await env.DB.prepare("SELECT COUNT(*) n FROM publications WHERE ville = ? AND canal LIKE 'facebook%' AND publie_le >= datetime('now','-7 days')").bind(choix.slug).first()).n;
    const tokenOk = !!(env.FB_PAGE_TOKEN || choix.fb_connecte);
    let etatFb, detailFb;
    if (!choix.fb_page_url) { etatFb = `<span class="pastille non">● Non relié</span>`; detailFb = "Ajoutez l'adresse de la Page Facebook de la ville ci-dessous."; }
    else if (!tokenOk) { etatFb = `<span class="pastille attente">● Page renseignée, publication automatique pas encore branchée</span>`; detailFb = "La publication automatique sera branchée à la mise en ligne (autorisation de la Page)."; }
    else if (!derFb) { etatFb = `<span class="pastille attente">● Branché, aucune publication encore</span>`; detailFb = "Rien n'a encore été publié."; }
    else {
      const h = (Date.now() - new Date(derFb.publie_le + "Z").getTime()) / 36e5;
      etatFb = h < 48 && derFb.ok ? `<span class="pastille ok">● Branché et alimenté</span>` : `<span class="pastille non">● Pas de publication depuis ${Math.round(h / 24)} jour(s)</span>`;
      detailFb = `Dernière publication : « ${esc(derFb.titre || "")} » le ${esc(derFb.publie_le)} (UTC).`;
    }
    corps += `<div class="chiffres"><div><b>${aujN}</b><span>vues aujourd'hui</span></div><div><b>${hier}</b><span>vues hier</span></div><div><b>${semaine}</b><span>vues sur 7 jours</span></div><div><b>${total}</b><span>vues sur 30 jours</span></div></div>`;
    corps += `<div class="carte"><h2>Vues par jour · page ${esc(choix.nom)} <a class="note" href="/${choix.slug}" target="_blank">(voir la page)</a></h2><div class="graph">${graphe(jours)}</div><p class="note">Une vue = un affichage de la page de la ville (robots exclus quand ils se déclarent).</p></div>`;
    corps += `<div class="carte"><h2>Facebook</h2><p>${etatFb}</p><p class="note">${detailFb}</p>
      <table><tr><th>Page</th><td>${choix.fb_page_url ? `<a href="${esc(choix.fb_page_url)}" target="_blank" rel="noopener">${esc(choix.fb_page_url)}</a>` : "—"}</td></tr>
      <tr><th>Groupe</th><td>${choix.fb_groupe_url ? `<a href="${esc(choix.fb_groupe_url)}" target="_blank" rel="noopener">${esc(choix.fb_groupe_url)}</a>` : "—"}</td></tr>
      <tr><th>Publications Facebook (7 jours)</th><td>${nbFb7}</td></tr></table>
      <p class="note">Le groupe ne peut pas être alimenté automatiquement (Meta l'interdit) : on y partage les articles à la main.</p></div>`;
  }
  corps += `<div class="carte"><h2>${choix ? "Régler cette ville ou en ajouter une" : "Ajouter une ville"}</h2>
    <form method="post" action="/admin/ville" style="display:grid;gap:10px;grid-template-columns:1fr 1fr">
      <div><label class="note" for="v-nom">Nom de la ville</label><input id="v-nom" name="nom" required value="${esc(choix?.nom || "")}" placeholder="Vendôme"></div>
      <div><label class="note" for="v-slug">Adresse de la page</label><input id="v-slug" name="slug" value="${esc(choix?.slug || "")}" placeholder="vendome"></div>
      <div><label class="note" for="v-page">Page Facebook (adresse)</label><input id="v-page" name="fb_page_url" type="url" value="${esc(choix?.fb_page_url || "")}" placeholder="https://www.facebook.com/…"></div>
      <div><label class="note" for="v-grp">Groupe Facebook (adresse)</label><input id="v-grp" name="fb_groupe_url" type="url" value="${esc(choix?.fb_groupe_url || "")}" placeholder="https://www.facebook.com/groups/…"></div>
      <div><label class="note" for="v-site">Site officiel de la mairie</label><input id="v-site" name="site_ville" value="${esc(choix?.site_ville || "")}" placeholder="https://…"></div>
      <div><label class="note" for="v-off">Nom officiel (annonces légales)</label><input id="v-off" name="nom_officiel" value="${esc(choix?.nom_officiel || "")}" placeholder="Châteaudun"></div>
      <div><label class="note" for="v-geo">Latitude, longitude (météo)</label><input id="v-geo" name="geo" value="${choix?.lat ? esc(choix.lat + ", " + choix.lon) : ""}" placeholder="trouvé automatiquement"></div>
      <div style="grid-column:1/-1"><button class="btn">Enregistrer</button> <span class="note">Changer le nom crée une nouvelle ville si l'adresse change.</span></div>
    </form></div>`;
  return html(PAGE("Tableau de bord", corps));
}

// Page des posts Facebook prêts à copier (Karl, 04/12/2026)
export async function pageFacebook(env, seul = "") {
    let { posts, duJ, date } = await postsFacebook(env);
    // Visuel seul (fabrication automatique de l'image pour la publication Facebook, Karl 05/12/2026)
    if (seul) posts = seul.endsWith("-") ? posts.filter((p) => p.cle.startsWith(seul)).slice(0, 1) : posts.filter((p) => p.cle === seul);
    const J = JSON.stringify(posts).replace(/</g, "\\u003c");
    return html(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Facebook · Kokoricool admin</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@600;800;900&family=Playfair+Display:ital,wght@0,800;0,900;1,400;1,800&family=Roboto+Condensed:wght@700;800&display=swap">
<style>body{margin:0;background:#f3f5fa;font-family:Figtree,system-ui,sans-serif;color:#0b1a3f}.w{max-width:1100px;margin:0 auto;padding:20px 16px 60px}h1{font:900 26px Figtree;margin:6px 0}.n{color:#5f6b88;font-size:14px}a.r{color:#0b1a3f}
.c{display:grid;grid-template-columns:300px 1fr;gap:18px;background:#fff;border:1.5px solid #e1e6f0;border-radius:18px;padding:16px;margin:16px 0}.c.auj{border-color:#d7141a;box-shadow:0 0 0 3px #fde3e4}
.c canvas{width:100%;border-radius:12px;display:block}.k{font:800 12px Figtree;color:#d7141a;text-transform:uppercase;letter-spacing:.5px}.c h2{margin:2px 0 8px;font:900 19px Figtree}
textarea{width:100%;box-sizing:border-box;min-height:230px;font:15px/1.45 system-ui;border:1.5px solid #dfe5f0;border-radius:12px;padding:10px}.b{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
button,.bt{border:0;border-radius:999px;padding:10px 16px;font:800 14px Figtree;cursor:pointer;background:#0b1a3f;color:#fff;text-decoration:none}.bt.cl,button.cl{background:#eef1f7;color:#0b1a3f}.ok{background:#1f8a4c!important}
@media(max-width:760px){.c{grid-template-columns:1fr}}${seul ? "body{background:#fff}.w>a,.w>h1,.w>p,.c>div:last-child,.c .b{display:none!important}.w{max-width:none;padding:0}.c{display:block;border:0;padding:0;margin:0}.c canvas{width:auto;border-radius:0}" : ""}</style></head><body><div class="w"><a class="r" href="/admin">← Tableau de bord</a>
<h1>📣 Facebook : les posts du jour</h1><p class="n">${date}. Tout vient des vraies données de Kokoricool Vendôme. Pour publier : <b>Copier le texte</b>, <b>Télécharger l'image</b>, puis colle les deux sur la Page « Kokoricool Vendôme ». Le cadre rouge = à publier aujourd'hui. Plusieurs posts par jour : en gros 3 à 4 (matin, midi, fin d'après-midi, soir).</p>
<div id="L"></div></div>
<script>const P=${J},DUJ=${JSON.stringify(duJ)},HP=${JSON.stringify(LOGO_DETAILS.hautparleur.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')).replace(/</g, "\\u003c")};
const L=document.getElementById("L");
function wrap(x,t,max){const w=String(t).split(" "),l=[];let c="";for(const m of w){const e=c?c+" "+m:m;if(x.measureText(e).width>max&&c){l.push(c);c=m}else c=e}if(c)l.push(c);return l}
function dessine(cv,p){const W=1080,H=1350,N="#0b1a3f",R="#c8141a",PF="'Playfair Display'";cv.style.fontVariantNumeric="lining-nums";cv.width=W;cv.height=H;const x=cv.getContext("2d");
const sE=(t)=>String(t||"").replace(/[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{FE0F}\\u{200D}]/gu,"").replace(/\\s+/g," ").trim();
x.fillStyle="#f1ebdf";x.fillRect(0,0,W,H);
const feuille=(px,py,pw,ph,rot)=>{x.save();x.translate(px+pw/2,py+ph/2);x.rotate(rot);x.shadowColor="rgba(60,40,10,.28)";x.shadowBlur=26;x.shadowOffsetY=10;x.fillStyle="#efe6d3";x.fillRect(-pw/2-6,-ph/2+6,pw,ph);x.fillStyle="#f7f0e1";x.fillRect(-pw/2,-ph/2,pw,ph);x.shadowColor="transparent";for(let k=0;k<5000;k++){x.fillStyle="rgba(110,85,40,"+(Math.random()*.05)+")";x.fillRect(-pw/2+Math.random()*pw,-ph/2+Math.random()*ph,1.5,1.5)}x.restore()};
const X0=70,Y0=60,PW=940,PH=1240,cx=X0+PW/2,L=X0+48,Rr=X0+PW-48,st=p.style||"",HL=st?X0+250:L,hcx=(HL+Rr)/2;feuille(X0-18,Y0+16,PW,PH,-.02);feuille(X0-8,Y0+7,PW,PH,-.008);x.save();x.translate(cx,Y0+PH/2);x.rotate(-.006);x.translate(-cx,-(Y0+PH/2));feuille(X0,Y0,PW,PH,0);
const ligne=(y,a,b)=>{x.fillStyle="#3a4258";x.fillRect(a,y,b-a,1.6)},rouge=(a,y,w)=>{if(w>0){x.fillStyle=R;x.fillRect(a,y,w,3)}};
const fit=(t,st,max,fs)=>{x.font=st.replace("#",fs);while(x.measureText(t).width>max&&fs>12){fs-=1;x.font=st.replace("#",fs)}return fs};
const wr=(t,max)=>{const w=String(t).split(" "),l=[];let c="";for(const m of w){const e=c?c+" "+m:m;if(x.measureText(e).width>max&&c){l.push(c);c=m}else c=e}if(c)l.push(c);return l};
/* En-tête */
x.textAlign="center";x.fillStyle=N;fit("Kokoricool Vendôme","900 #px "+PF,Rr-HL,84);x.fillText("Kokoricool Vendôme",hcx,Y0+108);
fit("100 % positif · 100 % gratuit","italic 400 #px "+PF,Rr-HL-60,36);const s1="100 % positif · 100 % gratuit",w1=x.measureText(s1).width;x.fillText(s1,hcx,Y0+160);rouge(HL,Y0+150,hcx-w1/2-24-HL);rouge(hcx+w1/2+24,Y0+150,Rr-(hcx+w1/2+24));
x.font="italic 400 28px "+PF;const o="Offert par la boîte de kom",wo=x.measureText(o).width;x.font="900 42px Figtree";const wk=x.measureText("Kokor").width,wi=x.measureText("ı").width,wc=x.measureText("cool").width,gx=hcx-(wo+20+wk+wi+wc)/2;
x.textAlign="left";x.fillStyle=N;x.font="italic 400 28px "+PF;x.fillText(o,gx,Y0+214);let lx=gx+wo+20;x.font="900 42px Figtree";x.fillStyle="#0b2a8a";x.fillText("Kokor",lx,Y0+216);lx+=wk;x.fillStyle=R;x.fillText("ı",lx,Y0+216);const ix=lx+wi/2;lx+=wi;x.fillText("cool",lx,Y0+216);
const hp=new Image();hp.onload=()=>{x.save();x.translate(cx,Y0+PH/2);x.rotate(-.006);x.translate(-cx,-(Y0+PH/2));x.drawImage(hp,ix-12,Y0+164,31,28);x.restore()};hp.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(HP);
ligne(Y0+246,L,Rr);ligne(Y0+252,L,Rr);
/* Rubrique */
let y=Y0+318;x.textAlign="center";x.fillStyle=R;const kk=sE(p.kicker).toUpperCase();fit(kk,"800 #px "+PF,PW-260,34);const wkk=x.measureText(kk).width;x.fillText(kk,cx,y);rouge(L,y-11,cx-wkk/2-26-L);rouge(cx+wkk/2+26,y-11,Rr-(cx+wkk/2+26));
/* Titre */
const ti=sE(p.titre),mxL=p.photo?3:ti.length>80?8:3;let fs=78,tl;do{x.font="900 "+fs+"px "+PF;tl=wr(ti,PW-110);fs-=2}while((tl.length>mxL||tl.length*fs*1.12>(p.photo?300:520))&&fs>36);fs+=2;if(tl.length>mxL){tl=tl.slice(0,mxL);tl[mxL-1]+="…"}
y+=26;x.fillStyle=N;for(const t of tl){y+=fs*1.12;x.fillText(t,cx,y)}
y+=34;ligne(y,L+160,Rr-160);y+=22;
/* Vraie photo du sujet (Karl, 05/12/2026) */
if(p.photo){const ph=new Image();ph.onload=()=>{x.save();x.translate(cx,Y0+PH/2);x.rotate(-.006);x.translate(-cx,-(Y0+PH/2));const bx=L+10,bw=Rr-L-20,by=y+6,bh=1080-by,r=Math.max(bw/ph.width,bh/ph.height),sw=bw/r,sh=bh/r;x.shadowColor="rgba(60,40,10,.3)";x.shadowBlur=14;x.shadowOffsetY=5;x.fillStyle="#fff";x.fillRect(bx-10,by-10,bw+20,bh+20);x.shadowColor="transparent";x.drawImage(ph,(ph.width-sw)/2,(ph.height-sh)/2,sw,sh,bx,by,bw,bh);if(p.credit){x.font="600 19px Figtree";const t=/^Photo/i.test(p.credit)?p.credit:"Photo : "+p.credit,tw=x.measureText(t).width;x.fillStyle="rgba(11,26,63,.72)";x.fillRect(bx+bw-tw-24,by+bh-34,tw+24,34);x.fillStyle="#fff";x.textAlign="left";x.fillText(t,bx+bw-tw-12,by+bh-11)}x.restore();window.__img=1};ph.onerror=()=>{window.__img=1};window.__img=0;ph.src=p.photo}
/* Contenu */
const it0=p.photo?[]:(p.lignes||[]).map(sE).filter(Boolean),srcL=it0.find(l=>/^Source/.test(l)),it=it0.filter(l=>!/^Source/.test(l)),bas=srcL?1050:1090;x.textAlign="left";
if(it.length===1){let f=46,ls;do{x.font="italic 400 "+f+"px "+PF;ls=wr(it[0],PW-130);f-=2}while(ls.length*f*1.45>bas-y-40&&f>30);f+=2;const lh=f*1.45,mx=Math.max(1,Math.floor((bas-y-30)/lh));if(ls.length>mx){ls=ls.slice(0,mx);ls[mx-1]+="…"}x.fillStyle="#2a3350";x.textAlign="center";y+=Math.max(0,(bas-y-ls.length*lh)/2-20);for(const t of ls){y+=lh;x.fillText(t,cx,y)}}
else{let fz=36;const haut=(f)=>{x.font="600 "+f+"px Figtree";let h=0;for(const t of it.slice(0,6))h+=Math.min(2,wr(t,PW-170).length)*f*1.3+18;return h};while(haut(fz)>bas-y-20&&fz>24)fz-=2;x.font="600 "+fz+"px Figtree";
for(const t of it.slice(0,6)){const ls=wr(t,PW-170).slice(0,2);if(y+ls.length*fz*1.3>bas)break;y+=fz*1.25;x.fillStyle=R;x.save();x.translate(L+28,y-fz*.32);x.rotate(.785);x.fillRect(-6,-6,12,12);x.restore();x.fillStyle=N;ls.forEach((l,k)=>{if(k)y+=fz*1.3;x.fillText(l,L+60,y)});y+=18}}
if(srcL){x.textAlign="center";x.fillStyle="#5f6b88";x.font="italic 400 26px "+PF;x.fillText(srcL,cx,1086)}
/* Pied */
x.textAlign="center";ligne(1110,L,Rr);x.fillStyle=N;fit("Il fait bon vivre dans le Vendômois","900 #px "+PF,PW-110,54);x.fillText("Il fait bon vivre dans le Vendômois",cx,1180);
x.fillStyle=R;x.font="italic 800 44px "+PF;const bj="Tout est sur Kokoricool Vendôme !",wb=x.measureText(bj).width;x.fillText(bj,cx,1240);rouge(L+30,1226,cx-wb/2-28-L-30);rouge(cx+wb/2+28,1226,Rr-30-(cx+wb/2+28));
x.fillStyle=N;x.font="800 26px Figtree";const u="vendome.kokoricool.fr",wu=x.measureText(u).width;x.fillText(u,cx,1286);ligne(1277,L+30,cx-wu/2-20);ligne(1277,cx+wu/2+20,Rr-30);
/* Gros symbole en haut à gauche (Karl, 05/12/2026) */
if(st){x.save();x.translate(X0+118,Y0+128);x.rotate(-.1);const RB=st==="P"?"#1d5fbf":R;
x.fillStyle="rgba(11,26,63,.22)";x.beginPath();x.arc(7,9,112,0,7);x.fill();x.fillStyle=RB;x.beginPath();x.arc(0,0,112,0,7);x.fill();x.strokeStyle="#f7f0e1";x.lineWidth=6;x.beginPath();x.arc(0,0,96,0,7);x.stroke();x.lineWidth=2;x.beginPath();x.arc(0,0,87,0,7);x.stroke();
x.fillStyle="#fff";x.strokeStyle="#fff";x.textAlign="center";x.lineCap="round";x.lineJoin="round";
if(st==="question"){x.font="900 170px "+PF;x.fillText("?",4,58)}
else if(st==="info"){x.font="italic 900 170px "+PF;x.fillText("i",0,58)}
else if(st==="P"){x.font="900 150px Figtree";x.fillText("P",4,54)}
else if(st==="ici"){x.font="900 26px Figtree";x.fillText("ACHETEZ",0,-36);x.font="900 82px Figtree";x.fillText("ICI",0,40);x.font="800 17px Figtree";x.fillText("★ VENDÔME ★",0,68)}
else if(st==="coeur"){x.beginPath();x.moveTo(0,52);x.bezierCurveTo(-90,-6,-58,-82,0,-34);x.bezierCurveTo(58,-82,90,-6,0,52);x.fill()}
else if(st==="ampoule"){x.lineWidth=9;x.beginPath();x.arc(0,-18,44,Math.PI*.78,Math.PI*2.22);x.lineTo(18,38);x.lineTo(-18,38);x.closePath();x.stroke();x.beginPath();x.moveTo(-17,52);x.lineTo(17,52);x.moveTo(-11,64);x.lineTo(11,64);x.stroke();x.lineWidth=7;for(const a of[-2.5,-1.57,-.64]){x.beginPath();x.moveTo(Math.cos(a)*58,-18+Math.sin(a)*58);x.lineTo(Math.cos(a)*72,-18+Math.sin(a)*72);x.stroke()}}
else if(st==="soleil"){x.lineWidth=8;for(let k=0;k<12;k++){const a=k*Math.PI/6;x.beginPath();x.moveTo(Math.cos(a)*44,Math.sin(a)*44);x.lineTo(Math.cos(a)*(k%2?60:70),Math.sin(a)*(k%2?60:70));x.stroke()}x.beginPath();x.arc(0,0,34,0,7);x.fill()}
else if(st==="pompe"){x.fillRect(-38,-52,60,100);x.fillStyle=RB;x.fillRect(-28,-40,40,28);x.fillStyle="#fff";x.fillRect(-48,46,80,10);x.lineWidth=8;x.beginPath();x.moveTo(22,-26);x.bezierCurveTo(56,-26,52,20,50,34);x.stroke()}
else if(st==="agenda"){x.lineWidth=7;x.strokeRect(-50,-40,100,90);x.fillRect(-50,-40,100,24);x.beginPath();x.moveTo(-26,-56);x.lineTo(-26,-34);x.moveTo(26,-56);x.lineTo(26,-34);x.stroke();x.font="900 50px Figtree";x.fillText("★",0,38)}
x.restore()}
x.restore()}
function dessineCouleur(cv,p){const W=1080,H=1350,N="#0b1a3f",R="#c8141a",PF="'Playfair Display'",st=p.style;cv.style.fontVariantNumeric="lining-nums";cv.width=W;cv.height=H;const x=cv.getContext("2d");
const sE=(t)=>[...String(t||"")].filter(c=>{const k=c.codePointAt(0);return (k<0x2600||(k>0x27BF&&k<0x1F000))&&k!==0xFE0F&&k!==0x200D}).join("").split(" ").filter(Boolean).join(" ");
const C={question:["#fff1b8","#ffe27a"],ampoule:["#dff5e3","#b9e8c3"],coeur:["#ffe1e6","#ffc2cd"],ici:["#fff4e8","#ffd9b3"],P:["#e2efff","#bcd8ff"],pompe:["#ffe8d6","#ffcba4"],soleil:["#fff3c2","#ffdf73"]}[st]||["#eef2fb","#d6def2"];
const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,C[0]);g.addColorStop(1,C[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="rgba(255,255,255,.35)";for(let i=0;i<14;i++)for(let k=0;k<18;k++){x.beginPath();x.arc(40+i*78,40+k*76,3,0,7);x.fill()}
const wr=(t,max)=>{const w=String(t).split(" "),l=[];let c="";for(const m of w){const e=c?c+" "+m:m;if(x.measureText(e).width>max&&c){l.push(c);c=m}else c=e}if(c)l.push(c);return l};
const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
/* Carte blanche */
x.save();x.shadowColor="rgba(11,26,63,.18)";x.shadowBlur=40;x.shadowOffsetY=14;x.fillStyle="#fffdf8";rr(70,70,W-140,H-140,48);x.fill();x.restore();
const cx=W/2,L=130,Rr=W-130;
/* En-tête */
x.textAlign="left";x.fillStyle=N;x.font="900 46px "+PF;x.fillText("Kokoricool Vendôme",L,170);x.font="italic 400 26px "+PF;x.fillStyle="#3a4258";x.fillText("Le guide positif de votre ville",L,208);x.fillStyle=R;x.fillRect(L,228,90,5);
/* Gros symbole */
const sy=st==="ici"?0:400;
const sym={
question:()=>{x.save();x.textAlign="center";x.fillStyle="rgba(200,20,26,.15)";x.font="900 400px "+PF;x.fillText("?",cx+12,sy+150);x.fillStyle=R;x.fillText("?",cx,sy+138);x.restore()},
ampoule:()=>{x.save();x.translate(cx,sy);x.strokeStyle=R;x.fillStyle="#fff6c9";x.lineWidth=14;x.lineCap="round";x.lineJoin="round";x.beginPath();x.arc(0,-30,105,Math.PI*.78,Math.PI*2.22);x.lineTo(42,95);x.lineTo(-42,95);x.closePath();x.fill();x.stroke();
for(const yy of[120,145])x.beginPath(),x.moveTo(-40,yy),x.lineTo(40,yy),x.stroke();x.beginPath();x.moveTo(-22,170);x.lineTo(22,170);x.stroke();
x.lineWidth=8;x.beginPath();x.moveTo(-22,92);x.lineTo(-22,20);x.moveTo(22,92);x.lineTo(22,20);x.stroke();x.beginPath();x.arc(0,20,22,Math.PI,0,true);x.stroke();
x.lineWidth=12;for(const a of[-2.6,-2.1,-1.57,-1.04,-.54]){x.beginPath();x.moveTo(Math.cos(a)*140,-30+Math.sin(a)*140);x.lineTo(Math.cos(a)*180,-30+Math.sin(a)*180);x.stroke()}x.restore()},
coeur:()=>{x.save();x.translate(cx,sy-30);x.scale(1.5,1.5);x.fillStyle="rgba(200,20,26,.15)";const h=()=>{x.beginPath();x.moveTo(0,40);x.bezierCurveTo(-120,-30,-70,-120,0,-60);x.bezierCurveTo(70,-120,120,-30,0,40);x.lineTo(0,95);x.closePath()};
x.beginPath();x.moveTo(0,100);x.bezierCurveTo(-160,0,-110,-130,0,-60);x.bezierCurveTo(110,-130,160,0,0,100);x.translate(8,8);x.fill();x.translate(-8,-8);x.fillStyle=R;x.beginPath();x.moveTo(0,100);x.bezierCurveTo(-160,0,-110,-130,0,-60);x.bezierCurveTo(110,-130,160,0,0,100);x.fill();
x.fillStyle="rgba(255,255,255,.45)";x.beginPath();x.ellipse(-55,-40,22,12,-.7,0,7);x.fill();x.restore()},
P:()=>{x.save();x.translate(cx,sy);x.fillStyle="rgba(11,26,63,.18)";rr(-150,-158,316,316,46);x.fill();x.fillStyle="#1d5fbf";rr(-158,-166,316,316,46);x.fill();x.strokeStyle="#fff";x.lineWidth=12;rr(-138,-146,276,276,34);x.stroke();
x.fillStyle="#fff";x.textAlign="center";x.font="900 250px Figtree";x.fillText("P",0,82);x.restore()},
pompe:()=>{x.save();x.translate(cx-30,sy);x.fillStyle=R;rr(-95,-150,190,300,26);x.fill();x.fillStyle="#fffdf8";rr(-62,-118,124,86,12);x.fill();x.fillStyle=N;x.font="900 44px Figtree";x.textAlign="center";x.fillText("€",0,-58);
x.fillStyle=R;rr(-125,140,250,34,10);x.fill();x.strokeStyle=R;x.lineWidth=18;x.lineCap="round";x.beginPath();x.moveTo(95,-60);x.bezierCurveTo(190,-60,180,60,175,90);x.stroke();x.lineWidth=14;x.beginPath();x.moveTo(175,90);x.lineTo(175,30);x.lineTo(145,10);x.stroke();x.restore()},
soleil:()=>{x.save();x.translate(cx,sy);x.fillStyle="#f5a623";x.strokeStyle="#f08c00";x.lineWidth=16;x.lineCap="round";for(let k=0;k<14;k++){const a=k*Math.PI/7;x.beginPath();x.moveTo(Math.cos(a)*130,Math.sin(a)*130);x.lineTo(Math.cos(a)*(k%2?175:200),Math.sin(a)*(k%2?175:200));x.stroke()}
x.beginPath();x.arc(0,0,108,0,7);x.fill();x.strokeStyle=N;x.lineWidth=9;x.beginPath();x.arc(-36,-16,14,Math.PI,0);x.stroke();x.beginPath();x.arc(36,-16,14,Math.PI,0);x.stroke();x.beginPath();x.arc(0,18,48,.2,Math.PI-.2);x.stroke();x.restore()},
ici:()=>{x.save();x.translate(W-250,300);x.rotate(.18);x.fillStyle="rgba(11,26,63,.18)";x.beginPath();x.arc(10,12,150,0,7);x.fill();x.fillStyle=R;x.beginPath();x.arc(0,0,150,0,7);x.fill();x.strokeStyle="#fff";x.lineWidth=7;x.beginPath();x.arc(0,0,128,0,7);x.stroke();x.lineWidth=3;x.beginPath();x.arc(0,0,116,0,7);x.stroke();
x.fillStyle="#fff";x.textAlign="center";x.font="900 34px Figtree";x.fillText("ACHETEZ",0,-52);x.font="900 120px Figtree";x.fillText("ICI",0,52);x.font="800 24px Figtree";x.fillText("★ VENDÔME ★",0,94);x.restore()}};
(sym[st]||(()=>{}))();
/* Rubrique en pastille */
let y=st==="ici"?360:sy+235;x.textAlign="center";const kk=sE(p.kicker).toUpperCase();x.font="900 34px Figtree";const kw=x.measureText(kk).width+64;x.save();x.translate(st==="ici"?L+kw/2:cx,y);x.rotate(-.03);x.fillStyle=R;rr(-kw/2,-36,kw,60,30);x.fill();x.fillStyle="#fff";x.fillText(kk,0,8);x.restore();
/* Texte principal */
const src=(p.lignes||[]).map(sE).find(l=>/^Source/.test(l)),autres=(p.lignes||[]).map(sE).filter(l=>l&&!/^Source/.test(l));
const ti=sE(p.titre),bas=src?1080:1150,dispo=bas-(y+50)-(autres.length?Math.min(autres.length,4)*58+30:0);
let fs=st==="ici"?80:70,tl;do{x.font="900 "+fs+"px "+PF;tl=wr(ti,Rr-L-20);fs-=2}while(tl.length*fs*1.18>dispo&&fs>(autres.length?56:34));fs+=2;
x.textAlign=st==="ici"?"left":"center";x.fillStyle=N;y+=40;const tx=st==="ici"?L:cx;for(const t of tl){y+=fs*1.18;x.fillText(t,tx,y)}
if(autres.length){y+=26;x.textAlign="left";x.font="700 36px Figtree";for(const a of autres.slice(0,4)){const ls=wr(a,Rr-L-70);y+=56;x.fillStyle=R;x.beginPath();x.arc(L+16,y-12,9,0,7);x.fill();x.fillStyle=N;x.fillText(ls[0]+(ls.length>1?"…":""),L+46,y)}}
if(src){x.textAlign="center";x.fillStyle="#5f6b88";x.font="italic 400 26px "+PF;x.fillText(src,cx,1150)}
/* Pied */
x.fillStyle=R;x.fillRect(cx-60,1192,120,4);x.textAlign="center";x.fillStyle=R;x.font="italic 800 40px "+PF;x.fillText("Tout est sur Kokoricool Vendôme !",cx,1244);x.fillStyle=N;x.font="800 28px Figtree";x.fillText("vendome.kokoricool.fr",cx,1286)}
function ellip(x,t,max){t=String(t);if(x.measureText(t).width<=max)return t;while(t.length>3&&x.measureText(t+"…").width>max)t=t.slice(0,-1);return t.trim()+"…"}
function tick(x,cx,cy,s){x.save();x.translate(cx,cy);x.scale(s,1);x.strokeStyle="#d7141a";x.lineWidth=4;x.lineCap="round";x.beginPath();x.moveTo(-8,-12);x.lineTo(0,-4);x.moveTo(-12,4);x.lineTo(0,4);x.moveTo(-8,20);x.lineTo(0,12);x.stroke();x.restore()}
function kick(x,t,cx,y){x.font="800 22px Figtree";x.fillStyle="#0b1a3f";x.textAlign="center";const s=t.toUpperCase().split("").join(String.fromCharCode(8202,8202));x.fillText(s,cx,y);const w=x.measureText(s).width;tick(x,cx-w/2-22,y-8,1);tick(x,cx+w/2+22,y-8,-1)}
function swoosh(x,cx,y,w){x.save();x.strokeStyle="#d7141a";x.lineWidth=5;x.lineCap="round";x.beginPath();x.moveTo(cx-w/2,y+4);x.quadraticCurveTo(cx,y-8,cx+w/2,y+2);x.stroke();x.restore()}
function fitF(x,t,st,max,fs){x.font=st.replace("#",fs);while(x.measureText(t).width>max&&fs>12){fs-=2;x.font=st.replace("#",fs)}return fs}
function encre(x){x.strokeStyle="#1a2440";x.lineCap="round";x.lineJoin="round"}
function hach(x,clip,x0,y0,x1,y1,pas,ang,lw){x.save();clip();x.clip();x.lineWidth=lw||1.2;x.beginPath();const d=(y1-y0)*Math.tan(ang||0.6);for(let k=x0-Math.abs(d)-10;k<x1+10;k+=pas){x.moveTo(k,y1);x.lineTo(k+d,y0)}x.stroke();x.restore()}
function nuage(x,cx,cy,s,fond){const C=[[-.55,.12,.32],[-.22,-.12,.42],[.18,-.2,.38],[.5,.05,.3],[0,.15,.36]].map(c=>[cx+c[0]*s,cy+c[1]*s,c[2]*s]);const P=()=>{x.beginPath();for(const c of C){x.moveTo(c[0]+c[2],c[1]);x.arc(c[0],c[1],c[2],0,7)}x.rect(cx-.62*s,cy+.1*s,1.18*s,.32*s)};
x.save();encre(x);x.lineWidth=5;P();x.stroke();x.fillStyle=fond;P();x.fill();hach(x,P,cx-s,cy+.12*s,cx+s,cy+.5*s,8,.5,1.1);x.lineWidth=1.4;x.beginPath();x.moveTo(cx-.3*s,cy-.05*s);x.quadraticCurveTo(cx-.1*s,cy-.25*s,cx+.1*s,cy-.12*s);x.moveTo(cx+.25*s,cy-.1*s);x.quadraticCurveTo(cx+.42*s,cy-.25*s,cx+.55*s,cy-.05*s);x.stroke();x.restore()}
function soleilEncre(x,cx,cy,r){x.save();encre(x);x.lineWidth=2.6;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();hach(x,()=>{x.beginPath();x.arc(cx,cy,r,0,7)},cx-r,cy-r,cx+r,cy+r,6,.5,1.1);for(let k=0;k<12;k++){const a=k*Math.PI/6;x.beginPath();x.moveTo(cx+Math.cos(a)*(r+8),cy+Math.sin(a)*(r+8));x.lineTo(cx+Math.cos(a)*(r+(k%2?18:26)),cy+Math.sin(a)*(r+(k%2?18:26)));x.stroke()}x.restore()}
function meteoEncre(x,e,cx,cy,fond){x.save();encre(x);x.lineWidth=2.4;const sous=(f)=>{for(let k=0;k<5;k++)f(cx-46+k*24,cy+44+(k%2)*10)};
if(/☀/.test(e)&&!/[⛅🌤]/.test(e)){soleilEncre(x,cx,cy,30)}
else if(/[⛅🌤]/.test(e)){soleilEncre(x,cx+34,cy-22,22);nuage(x,cx-8,cy+8,92,fond)}
else if(/🌫/.test(e)){nuage(x,cx,cy-14,90,fond);x.lineWidth=2.4;for(let k=0;k<3;k++){x.beginPath();x.moveTo(cx-60,cy+36+k*13);x.bezierCurveTo(cx-20,cy+28+k*13,cx+20,cy+44+k*13,cx+60,cy+36+k*13);x.stroke()}}
else{nuage(x,cx+26,cy-14,52,fond);nuage(x,cx-14,cy+6,78,fond);
if(/[🌧🌦]/.test(e))sous((a,b)=>{x.beginPath();x.moveTo(a,b);x.lineTo(a-8,b+18);x.stroke()});
if(/[🌨❄]/.test(e))sous((a,b)=>{for(let k=0;k<3;k++){const g=k*Math.PI/3;x.beginPath();x.moveTo(a-Math.cos(g)*6,b+8-Math.sin(g)*6);x.lineTo(a+Math.cos(g)*6,b+8+Math.sin(g)*6);x.stroke()}});
if(/⛈/.test(e)){x.fillStyle="#c8141a";x.beginPath();x.moveTo(cx+4,cy+34);x.lineTo(cx-14,cy+64);x.lineTo(cx-2,cy+64);x.lineTo(cx-12,cy+90);x.lineTo(cx+16,cy+56);x.lineTo(cx+4,cy+56);x.closePath();x.fill()}}x.restore()}
function cafeEncre(x,cx,cy,fond){x.save();encre(x);
/* soucoupe */x.lineWidth=2.6;x.fillStyle=fond;x.beginPath();x.ellipse(cx,cy+46,104,24,0,0,7);x.fill();x.stroke();x.lineWidth=1.4;x.beginPath();x.ellipse(cx,cy+42,66,13,0,0,7);x.stroke();hach(x,()=>{x.beginPath();x.ellipse(cx,cy+46,104,24,0,0,7)},cx-104,cy+50,cx+104,cy+72,6,.9,1);
/* anse */x.lineWidth=3;x.beginPath();x.ellipse(cx+66,cy-8,24,19,0,-1.7,1.9);x.stroke();x.lineWidth=2;x.beginPath();x.ellipse(cx+64,cy-8,14,10,0,-1.6,1.8);x.stroke();
/* tasse */const T=()=>{x.beginPath();x.moveTo(cx-64,cy-30);x.bezierCurveTo(cx-62,cy+20,cx-40,cy+42,cx,cy+42);x.bezierCurveTo(cx+40,cy+42,cx+62,cy+20,cx+64,cy-30);x.closePath()};x.fillStyle=fond;T();x.fill();x.lineWidth=2.8;T();x.stroke();
hach(x,T,cx+18,cy-24,cx+66,cy+44,6,.15,1.2);hach(x,T,cx-66,cy-24,cx-44,cy+44,7,-.15,1);
x.lineWidth=2.8;x.fillStyle=fond;x.beginPath();x.ellipse(cx,cy-30,64,15,0,0,7);x.fill();x.stroke();x.fillStyle="#1a2440";x.beginPath();x.ellipse(cx,cy-28,54,10,0,0,7);x.fill();x.strokeStyle=fond;x.lineWidth=1.5;x.beginPath();x.ellipse(cx-8,cy-29,24,4,0,3.4,5.6);x.stroke();encre(x);
/* vapeur */x.lineWidth=2.2;for(const d of[-14,8]){x.beginPath();x.moveTo(cx+d,cy-48);x.bezierCurveTo(cx+d-14,cy-66,cx+d+14,cy-80,cx+d,cy-98);x.bezierCurveTo(cx+d-12,cy-112,cx+d+8,cy-122,cx+d+2,cy-132);x.stroke()}x.restore()}
function croissantEncre(x,cx,cy,fond){x.save();encre(x);const K=[0,6,1,5,2,4,3];
for(const k of K){const d=Math.abs(k-3),a=(k-3)*.27,px=cx+Math.sin(a)*96,py=cy+96-Math.cos(a)*96,ry=34*(1-d*.18),rx=19*(1-d*.13);x.save();x.translate(px,py);x.rotate(a);
const E=()=>{x.beginPath();x.ellipse(0,0,rx,ry,0,0,7)};x.fillStyle=fond;E();x.fill();x.lineWidth=2.5;E();x.stroke();x.save();E();x.clip();x.lineWidth=1.1;
const sg=k<3?-1:1;for(let j=1;j<=3;j++){const u=sg*rx*(.25+j*.2);x.beginPath();x.moveTo(u,-ry);x.quadraticCurveTo(u-sg*rx*.35,0,u,ry);x.stroke()}x.restore();x.restore()}
x.restore()}
function dessineReveil(cv,p){const D=p.data,W=1080,H=1350,N="#0b1a3f",B="#0b2a8a",R="#d7141a",F="Figtree";cv.width=W;cv.height=H;const x=cv.getContext("2d");
const z=(t)=>String(t||"").replace(/^0(\\d)/,"$1");
const fit=(t,st,max,fs)=>{x.font=st.replace("#",fs);while(x.measureText(t).width>max&&fs>12){fs-=1;x.font=st.replace("#",fs)}return x.measureText(t).width};
const rr=(px,py,pw,ph,r,c,ombre)=>{x.save();if(ombre){x.shadowColor="rgba(11,26,63,.13)";x.shadowBlur=30;x.shadowOffsetY=10}x.fillStyle=c;x.beginPath();x.roundRect(px,py,pw,ph,r);x.fill();x.restore()};
/* Fond : lever de soleil doux */
const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ffe9d6");g.addColorStop(.45,"#fff6ee");g.addColorStop(1,"#ffffff");x.fillStyle=g;x.fillRect(0,0,W,H);
const so=x.createRadialGradient(880,250,20,880,250,330);so.addColorStop(0,"rgba(255,196,92,.95)");so.addColorStop(.35,"rgba(255,170,90,.45)");so.addColorStop(1,"rgba(255,170,90,0)");x.fillStyle=so;x.fillRect(0,0,W,700);
x.fillStyle="#ffc65c";x.beginPath();x.arc(880,250,92,0,7);x.fill();
x.strokeStyle="rgba(255,176,60,.8)";x.lineWidth=8;x.lineCap="round";for(let k=0;k<12;k++){const a=k*Math.PI/6;x.beginPath();x.moveTo(880+Math.cos(a)*118,250+Math.sin(a)*118);x.lineTo(880+Math.cos(a)*150,250+Math.sin(a)*150);x.stroke()}
/* Logo Kokoricool + étiquette Vendôme */
x.textAlign="left";x.font="900 66px "+F;const wk=x.measureText("Kokor").width,wi=x.measureText("ı").width,wc=x.measureText("cool").width;let lx=70;const ly=140;
x.fillStyle=B;x.fillText("Kokor",lx,ly);lx+=wk;x.fillStyle=R;x.fillText("ı",lx,ly);const ix=lx+wi/2;lx+=wi;x.fillText("cool",lx,ly);lx+=wc;
const hp=new Image();hp.onload=()=>x.drawImage(hp,ix-16,64,46,40);hp.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(HP);
x.save();x.translate(lx+20,ly-50);x.rotate(-.06);x.font="900 40px "+F;const wv=x.measureText("Vendôme").width;x.fillStyle=B;x.beginPath();x.roundRect(6,6,wv+36,60,10);x.fill();x.fillStyle=R;x.beginPath();x.roundRect(0,0,wv+36,60,10);x.fill();x.fillStyle="#fff";x.fillText("Vendôme",18,44);x.restore();
x.fillStyle=N;x.font="800 25px "+F;x.fillText("LE GUIDE POSITIF DE VOTRE VILLE",72,190);
/* Bonjour */
x.fillStyle=N;fit("Bonjour Vendôme !","900 #px "+F,700,104);x.fillText("Bonjour Vendôme !",68,330);
x.fillStyle="#4a556e";x.font="500 34px "+F;x.fillText("Votre rendez-vous du matin",72,384);
/* Carte date */
rr(60,430,960,300,34,"#fff",true);
x.textAlign="center";x.fillStyle=R;x.font="900 230px "+F;const nb=String(D.num),wn=x.measureText(nb).width;const nx=110+wn/2;x.fillText(nb,nx,660);
const dx=110+wn+44,dw=1000-dx-30;x.textAlign="left";x.fillStyle=N;fit(D.jour.toUpperCase(),"900 #px "+F,dw,96);x.fillText(D.jour.toUpperCase(),dx,570);
x.fillStyle="#4a556e";fit(D.mois+" "+D.an,"700 #px "+F,dw,58);x.fillText(D.mois+" "+D.an,dx,646);
x.fillStyle=R;x.fillRect(dx,672,90,7);
/* 3 cartes */
const cw=296,ch=250,cy=770,cs=[60,392,724];
const titreC=(t,cx0)=>{x.textAlign="center";x.fillStyle=R;x.font="900 24px "+F;x.fillText(t,cx0+cw/2,cy+52)};
cs.forEach(c=>rr(c,cy,cw,ch,28,"#fff",true));
/* Fête */
titreC(D.fete&&D.fete.length?"ON FÊTE LES":"BONNE JOURNÉE",cs[0]);x.fillStyle=N;
const nm=D.fete&&D.fete.length?D.fete.slice(0,2):["à tous !"];nm.forEach((t,i)=>{fit(t,"900 #px "+F,cw-36,nm.length>1?46:54);x.fillText(t,cs[0]+cw/2,cy+(nm.length>1?135+i*58:160))});
/* Météo */
titreC("LA MÉTÉO",cs[1]);
if(D.meteo){meteoEncre(x,D.meteo.e,cs[1]+cw/2,cy+108,"#fff");x.textAlign="center";x.fillStyle=N;x.font="900 44px "+F;x.fillText(D.meteo.min+"° / "+D.meteo.max+"°",cs[1]+cw/2,cy+222);}
else{x.fillStyle=N;x.font="800 34px "+F;x.fillText("Belle journée",cs[1]+cw/2,cy+150)}
/* Soleil */
titreC("LE SOLEIL",cs[2]);x.fillStyle=N;x.textAlign="center";
if(D.lever){x.font="600 26px "+F;x.fillStyle="#4a556e";x.fillText("Lever",cs[2]+cw/2,cy+100);x.fillStyle=N;x.font="900 46px "+F;x.fillText(z(D.lever),cs[2]+cw/2,cy+148);x.font="600 26px "+F;x.fillStyle="#4a556e";x.fillText("Coucher",cs[2]+cw/2,cy+188);x.fillStyle=N;x.font="900 46px "+F;x.fillText(z(D.coucher),cs[2]+cw/2,cy+234)}
else{x.font="900 44px "+F;x.fillText(D.nj+(D.nj===1?"er":"ᵉ")+" jour",cs[2]+cw/2,cy+150)}
/* Petit mot */
const mt=D.mot||"Il fait bon vivre dans le Vendômois";rr(60,1060,960,140,28,"#eaf0ff",false);x.fillStyle=B;x.fillRect(60,1060,10,140);
x.textAlign="left";x.fillStyle=N;x.font="700 31px "+F;const mots=mt.split(" "),ls=[""];for(const w of mots){const t=(ls[ls.length-1]+" "+w).trim();if(x.measureText(t).width>880&&ls[ls.length-1])ls.push(w);else ls[ls.length-1]=t}const L2=ls.slice(0,2);if(ls.length>2)L2[1]+="…";L2.forEach((t,i)=>x.fillText(t,100,L2.length===1?1142:1120+i*44));
/* Bas rouge */
x.fillStyle=R;x.fillRect(0,1236,W,114);x.textAlign="center";x.fillStyle="#fff";x.font="900 46px "+F;x.fillText("Belle journée à tous !",W/2,1295);x.font="700 25px "+F;x.fillText("vendome.kokoricool.fr",W/2,1332)}
document.fonts.load("italic 800 64px 'Playfair Display'").then(()=>document.fonts.load("italic 400 30px 'Playfair Display'")).then(()=>document.fonts.load("900 64px 'Playfair Display'")).then(()=>document.fonts.load("900 50px Figtree")).then(()=>document.fonts.load("900 64px 'Playfair Display'")).then(()=>document.fonts.load("800 58px 'Roboto Condensed'")).then(()=>document.fonts.load("600 34px Figtree")).finally(()=>{
P.forEach((p,i)=>{const d=document.createElement("div");d.className="c"+(p.cle===DUJ||p.cle==="marchejour"||p.cle==="reveil"?" auj":"");d.innerHTML='<div><canvas></canvas><div class="b"><button class="cl" data-a="img">⬇️ Télécharger l\\'image</button></div></div><div><span class="k">'+p.jour+(p.cle===DUJ?" · aujourd\\'hui":"")+'</span><h2>'+p.emoji+" "+p.kicker+'</h2><textarea></textarea><div class="b"><button data-a="txt">📋 Copier le texte</button><a class="bt cl" target="_blank" href="https://www.facebook.com/">Ouvrir Facebook ↗</a></div></div>';
d.querySelector("textarea").value=p.texte;L.appendChild(d);const cv=d.querySelector("canvas");(p.data?dessineReveil:dessine)(cv,p);
d.querySelector('[data-a="txt"]').onclick=async function(){const t=d.querySelector("textarea");try{await navigator.clipboard.writeText(t.value)}catch(e){t.select();document.execCommand("copy")}this.textContent="✓ Copié";this.classList.add("ok")};
d.querySelector('[data-a="img"]').onclick=function(){const a=document.createElement("a");a.download="gazette-"+p.cle+".png";a.href=cv.toDataURL("image/png");a.click()};});const fin=()=>{if(window.__img===0)return setTimeout(fin,150);document.title="PRET"};setTimeout(fin,50)});</script></body></html>`);
}
