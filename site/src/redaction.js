// ===== La rédaction Claude de Kokoricool Vendôme (Karl, 05/12/2026 : « pourquoi on fait pas tout par toi pour koko ? ») =====
// 3 fois par jour, une tâche planifiée Claude lit R2 gazette/a-rediger.json (les infos locales en attente),
// rédige les actus et les dépose en JSON dans R2 gazette/inbox/. À chaque passage horaire, le site publie
// ce qui a été déposé (contrôles : zone 15 km, sujets interdits, homonymes, doublons) et range le fichier
// dans gazette/publie/ ou gazette/refus/ (avec la raison). L'IA gratuite de Cloudflare ne prend plus que
// les infos restées en attente plus de 12 h (relais). Aucune clé secrète : tout passe par R2.
import { NEGATIF, exclureVille, CLICHES, CLICHE_DOUX, OFFICIEL } from "./robots.js";
import { testeZone } from "./kv.js";
import { slugify, passeTropTot } from "./media.js";

const RUBS = ["actu", "sorties", "commerces", "assos", "sport", "pratique", "emploi", "culture", "savoir", "positif"];

export async function exporterVeille(env, v) {
  if (!env.IMAGES) return 0;
  const ex = exclureVille(v);
  const items = (await env.DB.prepare("SELECT id, media, titre, lien, date, resume FROM veille WHERE ville = ? AND local = 1 AND statut = 'nouveau' AND media <> 'Le Petit Vendômois' AND date > datetime('now','-15 days') ORDER BY date DESC LIMIT 400").bind(v.slug).all()).results.filter((x) => OFFICIEL.test(x.media || "")).slice(0, 80)
    .filter((it) => !NEGATIF.test(it.titre + " " + (it.resume || "")) && !(ex && ex.test(it.titre + " " + (it.resume || ""))));
  const recents = (await env.DB.prepare("SELECT titre, publie_le FROM articles WHERE ville = ? AND statut = 'publie' AND cree_le > datetime('now','-10 days') ORDER BY id DESC LIMIT 200").bind(v.slug).all()).results;
  await env.IMAGES.put("gazette/a-rediger.json", JSON.stringify({ genere: new Date().toISOString(), ville: v.nom, communes: String(v.alentours || "").split(",").map((x) => x.trim()).filter(Boolean), infos: items, deja_publies: recents.map((a) => a.titre) }), { httpMetadata: { contentType: "application/json; charset=utf-8", cacheControl: "no-store" } });
  return items.length;
}

async function ranger(env, cle, dossier, d, raison) {
  await env.IMAGES.put(cle.replace("gazette/inbox/", `gazette/${dossier}/`), JSON.stringify(raison ? { raison, ...d } : d), { httpMetadata: { contentType: "application/json; charset=utf-8" } });
  await env.IMAGES.delete(cle);
}

export async function importerRedaction(env, v) {
  if (!env.IMAGES) return { publies: 0, refus: 0 };
  const liste = await env.IMAGES.list({ prefix: "gazette/inbox/", limit: 40 });
  let publies = 0, refus = 0;
  const zone = testeZone(v), ex = exclureVille(v);
  for (const o of liste.objects) {
    let d = null;
    try { d = JSON.parse(await (await env.IMAGES.get(o.key)).text()); } catch (e) { await ranger(env, o.key, "refus", { brut: "illisible" }, "JSON illisible"); refus++; continue; }
    const titre = String(d.titre || "").trim(), texte = String(d.texte || "").replace(/\\n/g, "\n").trim(), chapo = String(d.chapo || "").trim();
    const sources = (Array.isArray(d.sources) ? d.sources : []).filter((s) => s && s.nom);
    const tout = titre + " " + chapo + " " + texte;
    let raison = "";
    if (!titre || texte.length < 600) raison = "titre manquant ou texte trop court (600 caractères minimum)";
    else if (!sources.length) raison = "aucune source citée";
    else if (!sources.every((s) => OFFICIEL.test(String(s.nom || "")))) raison = "source non officielle (journaux et radios : on ne reprend plus leurs articles)";
    else if (sources.some((s) => /petit vend[ôo]mois/i.test(s.nom + " " + (s.url || "")))) raison = "Le Petit Vendômois : leurs articles ne sont pas repris";
    else if (NEGATIF.test(tout)) raison = "sujet interdit (drame, fait divers, justice, politique partisane, décès…)";
    else if (ex && ex.test(tout)) raison = "homonyme (pas Vendôme du Loir-et-Cher)";
    else if (!zone(titre + " " + chapo + " " + texte.slice(0, 2500))) raison = "hors zone (Vendôme et 20 km)";
    else if (passeTropTot(tout)) raison = "bilan au passé d'un événement pas encore passé (avant la date : toujours au futur)";
    else if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND titre = ?").bind(v.slug, titre).first()) raison = "doublon (même titre déjà publié)";
    if (raison) { await ranger(env, o.key, "refus", d, raison); refus++; continue; }
    const ids = (Array.isArray(d.veille_ids) ? d.veille_ids : []).map(Number).filter((x) => x > 0);
    // date de l'info : celle de la veille (ou donnée par la rédaction), jamais dans le futur ni plus de 15 jours
    let date = null;
    if (ids.length) { const r = await env.DB.prepare(`SELECT MAX(date) d FROM veille WHERE ville = ? AND id IN (${ids.map(() => "?").join(",")})`).bind(v.slug, ...ids).first(); date = r && r.d; }
    if (!date && d.date) date = String(d.date);
    const t = date ? new Date(date).getTime() : NaN;
    date = isNaN(t) || t > Date.now() || Date.now() - t > 15 * 864e5 ? null : new Date(t).toISOString().replace("T", " ").slice(0, 19);
    const tt = CLICHES.test(titre) ? titre.replace(CLICHES, (w) => CLICHE_DOUX[w.toLowerCase()] || w) : titre;
    // photo libre (Wikimedia Commons) ou photo fournie par Karl (R2 photo/), crédit obligatoire : pour les lieux mis en avant
    const photo = /^(https:\/\/upload\.wikimedia\.org\/|\/visuel\/photo\/)/.test(String(d.photo || "")) && d.photo_credit ? String(d.photo) : null;
    if (photo) for (const c of ["photo TEXT", "photo_credit TEXT"]) try { await env.DB.prepare("ALTER TABLE articles ADD COLUMN " + c).run(); } catch (e) {}
    let slug = slugify(tt); if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(v.slug, slug).first()) slug += "-" + Date.now().toString(36);
    await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, fb_texte, photo, photo_credit, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?, COALESCE(?, datetime('now')))")
      .bind(v.slug, slug, RUBS.includes(d.rubrique) ? d.rubrique : "actu", tt.slice(0, 140), chapo.slice(0, 400), texte.slice(0, 9000), [...new Set(sources.map((s) => String(s.nom).trim()))].join(", ").slice(0, 300), sources[0].url || null, "publie", "claude:redaction", d.facebook ? String(d.facebook).slice(0, 1000) : null, photo, photo ? String(d.photo_credit || "").slice(0, 200) : null, date).run();
    for (const id of ids) await env.DB.prepare("UPDATE veille SET statut = 'traite' WHERE ville = ? AND id = ?").bind(v.slug, id).run();
    await ranger(env, o.key, "publie", { ...d, slug }); publies++;
  }
  // infos écartées par la rédaction (pas dans la promesse) : on ne les repropose plus
  try {
    const ec = await env.IMAGES.get("gazette/ecartes.json");
    if (ec) { const ids = (JSON.parse(await ec.text()) || []).map(Number).filter((x) => x > 0); for (const id of ids) await env.DB.prepare("UPDATE veille SET statut = 'ecarte' WHERE ville = ? AND id = ? AND statut = 'nouveau'").bind(v.slug, id).run(); await env.IMAGES.delete("gazette/ecartes.json"); }
  } catch (e) {}
  return { publies, refus };
}

// ===== Alerte à Karl par mail si un problème (Karl, 05/12/2026 : « si problème tu m'alertes par mail ») =====
// Envoi automatique du site (Brevo) à l'adresse ALERTE_EMAIL réglée dans Cloudflare. Jamais de mail « tout va bien ».
export async function alerteKarl(env, sujet, lignes) {
  if (!env.BREVO_API_KEY || !env.ALERTE_EMAIL) return;
  const e = (s) => String(s).replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]);
  const corps = lignes.map((l) => `<li style="margin:4px 0">${e(l)}</li>`).join("");
  try {
    await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: "Kokoricool Vendôme", email: env.EXPEDITEUR_EMAIL || env.ALERTE_EMAIL }, to: [{ email: env.ALERTE_EMAIL }], subject: "🚨 " + sujet,
        htmlContent: `<div style="font-family:Arial,sans-serif;color:#1d2742"><h2 style="color:#d7141a">🚨 ${e(sujet)}</h2><ul>${corps}</ul><p>Claudio, le super assistant du Boss 😎</p><p style="color:#5f6b88;font-size:12px">Message automatique de Kokoricool Vendôme (vendome.kokoricool.fr), envoyé seulement en cas de problème.</p></div>` }) });
  } catch (x) {}
}

// Bilan du soir (une fois par jour, après 20 h) : on n'écrit à Karl que si quelque chose cloche
export async function surveillerGazette(env, v, r) {
  const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const jour = `${p.getFullYear()}-${String(p.getMonth() + 1).padStart(2, "0")}-${String(p.getDate()).padStart(2, "0")}`;
  const pb = [];
  if (r && r.redaction && r.redaction.refus) pb.push(`${r.redaction.refus} article(s) de la rédaction refusé(s) par le site (raison dans R2 gazette/refus/).`);
  if (r && typeof r.redaction === "string") pb.push("La publication des articles de la rédaction a planté : " + r.redaction);
  if (p.getHours() >= 20 && !(await env.DB.prepare("SELECT 1 FROM cache WHERE cle = ?").bind("surv:" + jour).first())) {
    await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES (?, '1', ?)").bind("surv:" + jour, Date.now() + 3 * 864e5).run();
    const n = (await env.DB.prepare("SELECT COUNT(*) n FROM articles WHERE ville = ? AND statut = 'publie' AND cree_le > datetime('now','-24 hours')").bind(v.slug).first()).n;
    const c = (await env.DB.prepare("SELECT COUNT(*) n FROM articles WHERE ville = ? AND origine = 'claude:redaction' AND cree_le > datetime('now','-24 hours')").bind(v.slug).first()).n;
    const rv = await env.DB.prepare("SELECT 1 FROM cache WHERE cle = ?").bind(`fbpub:${jour}:reveil`).first();
    const fb = (await env.DB.prepare("SELECT COUNT(*) n FROM cache WHERE cle LIKE ?").bind(`fbpub:${jour}:%`).first()).n;
    if (!n) pb.push("Aucun article publié sur Kokoricool Vendôme depuis 24 h.");
    // (07/12/2026) sources officielles seulement : un jour sans actu de la rédaction est normal, pas d alerte
    if (!rv) pb.push("Le réveil du matin n'est pas parti sur Facebook aujourd'hui (scénario Make 8994186 à vérifier).");
    if (fb < 5) pb.push(`Seulement ${fb} publication(s) Facebook préparée(s) aujourd'hui (une douzaine attendues).`);
  }
  if (pb.length) await alerteKarl(env, "Kokoricool Vendôme : problème", pb);
  return pb.length;
}
