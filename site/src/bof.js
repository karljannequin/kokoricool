// Back-office de Kokoricool Vendôme, refait à la charte (Karl, 09/12/2026 : « le bof est nul, pas à la charte, pas compréhensible »).
// 4 entrées : Commerçants recensés · Associations · Publier une info · Relances (inviter commerçants et assos à remplir leur page).
// Claude n'envoie jamais de mail : le bouton « Inviter » ouvre la messagerie de Karl avec le message prêt, c'est lui qui l'envoie.
import { LOGO } from "./agence.js";
import { annuaireRows } from "./commerces.js";
import { assosListe, familleAsso } from "./assos.js";
import { esc, slugify } from "./media.js";
import { pageProspect } from "./prospect.js";

const GUIDE = "https://vendome.kokoricool.fr";
const ST = { a_inviter: "À inviter", invite: "Invité", relance: "Relancé", rdv: "Intéressé", refus: "Ne veut pas", tenue: "✓ Page remplie" };
const CRM_DDL = "CREATE TABLE IF NOT EXISTS crm (cle TEXT PRIMARY KEY, statut TEXT NOT NULL DEFAULT 'a_inviter', note TEXT, maj TEXT NOT NULL DEFAULT (datetime('now')), hist TEXT)";

const CSS = `:root{--bleu:#0b2a8a;--rouge:#d7141a}[hidden]{display:none!important}*{box-sizing:border-box;margin:0}.lk{font:900 26px/1 Figtree,sans-serif;letter-spacing:-1px;display:inline-flex;align-items:baseline}.lk-b{color:var(--bleu)}.lk-i,.lk-r{color:var(--rouge)}.lk-i{position:relative}.lk-d{position:absolute;left:50%;bottom:.66em;transform:translateX(-42%);width:.6em;display:block}.filtres label.compte{display:flex;align-items:center;gap:6px}.filtres label input{flex:none;min-width:0}body{font-family:Figtree,system-ui,sans-serif;background:#f6f7fb;color:#0b1a3f;line-height:1.45}
a{color:inherit}.top{background:#fff;border-bottom:1px solid #e3e7f0;position:sticky;top:0;z-index:20}.top>div{max-width:1180px;margin:0 auto;padding:10px 18px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.top .lg{display:flex;align-items:center;gap:8px;text-decoration:none;font-size:26px}.top .lg .lk{font-size:1em;padding-top:4px}.top .v{font:900 15px Figtree;color:#fff;background:#d7141a;padding:3px 9px 4px;border-radius:6px;transform:rotate(-4deg);box-shadow:2px 2px 0 #0b1a3f}
.top nav{display:flex;gap:6px;flex-wrap:wrap;margin-left:auto}.top nav a{text-decoration:none;font:700 14px Figtree;padding:8px 14px;border-radius:99px;color:#0b1a3f}.top nav a.on{background:#0b1a3f;color:#fff}.top nav a:hover:not(.on){background:#eef1f7}
.w{max-width:1180px;margin:0 auto;padding:22px 18px 60px;display:grid;gap:18px}h1{font:900 30px Figtree}h1 small{display:block;font:500 15px Figtree;color:#5b6784;margin-top:4px}
h2{font:800 19px Figtree}.note{color:#5b6784;font-size:14px}
.tuiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}.tu{display:flex;flex-direction:column;gap:6px;background:#fff;border:1px solid #e3e7f0;border-radius:20px;padding:20px;text-decoration:none;transition:.15s}.tu:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(11,26,63,.1);border-color:#0b1a3f}
.tu .e{font-size:34px}.tu b{font:900 20px Figtree}.tu .n{font:900 34px Figtree;color:#d7141a;font-variant-numeric:tabular-nums}.tu span{color:#5b6784;font-size:14px}
.carte{background:#fff;border:1px solid #e3e7f0;border-radius:20px;padding:20px;display:grid;gap:12px}
.alerte{background:#fff4f4;border:1.5px solid #d7141a;border-radius:16px;padding:14px 18px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-weight:700}.alerte a{margin-left:auto}
.btn{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:99px;padding:10px 18px;font:800 14px Figtree;cursor:pointer;background:#0b1a3f;color:#fff;text-decoration:none;white-space:nowrap}.btn.r{background:#d7141a}.btn.c{background:#fff;color:#0b1a3f;box-shadow:inset 0 0 0 1.5px #cfd5e2}.btn.s{padding:6px 12px;font-size:13px}
.filtres{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.filtres input,.filtres select{font:600 14px Figtree;border:1.5px solid #cfd5e2;border-radius:12px;padding:9px 12px;background:#fff;color:#0b1a3f}.filtres input{flex:1;min-width:200px}
table{width:100%;border-collapse:collapse;font-size:14px}th{text-align:left;font:800 12px Figtree;text-transform:uppercase;letter-spacing:.05em;color:#5b6784;padding:8px;border-bottom:2px solid #e3e7f0}td{padding:9px 8px;border-bottom:1px solid #eef1f7;vertical-align:middle}tr:hover td{background:#fafbfe}
.pill{display:inline-block;border-radius:99px;padding:3px 10px;font:800 12px Figtree;background:#eef1f7;color:#0b1a3f;white-space:nowrap}.pill.ok{background:#e3f6e8;color:#17803d}.pill.r{background:#ffe9ea;color:#d7141a}
td select{font:700 13px Figtree;border:1.5px solid #cfd5e2;border-radius:10px;padding:5px 8px;background:#fff}td input.nt{font:500 13px Figtree;border:1.5px solid #e3e7f0;border-radius:10px;padding:5px 8px;width:100%;min-width:120px}
.compte{font:700 14px Figtree;color:#5b6784}.plus{text-align:center}
form.pub{display:grid;gap:12px}form.pub label{font:800 14px Figtree}form.pub input,form.pub textarea,form.pub select{font:500 16px Figtree;border:1.5px solid #cfd5e2;border-radius:12px;padding:12px;width:100%;background:#fff;color:#0b1a3f}form.pub textarea{min-height:220px;line-height:1.5}
.ok-msg{background:#e3f6e8;color:#17803d;border-radius:14px;padding:14px 18px;font-weight:800}
.modele{white-space:pre-wrap;background:#f6f7fb;border-radius:14px;padding:16px;font-size:14.5px;border:1px dashed #cfd5e2}
@media(max-width:900px){.tuiles{grid-template-columns:1fr 1fr}.top nav{margin-left:0}table .hm{display:none}}@media(max-width:520px){.tuiles{grid-template-columns:1fr}h1{font-size:24px}}`;

const shell = (on, titre, corps) => new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${titre} · Back-office Kokoricool Vendôme</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@500;600;700;800;900&display=swap" rel="stylesheet"><style>${CSS}</style></head><body>
<header class="top"><div><a class="lg" href="/admin/gazette">${LOGO}<span class="v">Vendôme</span></a><nav>${[["", "Accueil"], ["commercants", "🏪 Commerçants"], ["assos", "🤝 Assos"], ["publier", "✍️ Publier une info"]].map(([k, l]) => `<a class="${on === k ? "on" : ""}" href="/admin/gazette${k ? "?t=" + k : ""}">${l}</a>`).join("")}<a href="${GUIDE}" target="_blank">Voir le site ↗</a></nav></div></header>
<main class="w">${corps}</main></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });

async function crmLire(env) {
  await env.DB.prepare(CRM_DDL).run();
  return new Map((await env.DB.prepare("SELECT * FROM crm").all()).results.map((x) => [x.cle, x]));
}
async function contacts(env) { // e-mails et téléphones privés (import Acquisitor) : jamais affichés sur le site
  try { return new Map((await env.DB.prepare("SELECT siret, tel, email FROM demarchage").all()).results.map((x) => [x.siret, x])); } catch (e) { return new Map(); }
}
const lienInscr = (r) => r.type === "asso" ? `${GUIDE}/proposer?type=asso&nom=${encodeURIComponent(r.nom)}` : `${GUIDE}/proposer?type=revendiquer&nom=${encodeURIComponent(r.nom)}&adresse=${encodeURIComponent(r.rue || "")}&siret=${encodeURIComponent(r.cle)}`;
// Message d'invitation : brouillon proposé à Karl, modifiable, c'est lui qui l'envoie depuis sa messagerie.
const SUJET = "Votre page sur Kokoricool Vendôme (gratuit)";
const message = (r) => `Bonjour,

${r.type === "asso" ? `L'association « ${r.nom} »` : `« ${r.nom} »`} figure sur Kokoricool Vendôme, le guide positif de Vendôme et alentours (vendome.kokoricool.fr), où l'on met en avant nos commerçants, nos artisans et nos assos.

En 2 minutes, vous pouvez compléter votre page gratuitement : photos, présentation, horaires, ${r.type === "asso" ? "vos prochains événements" : "votre promo du moment"}, liens…

👉 ${lienInscr(r)}

C'est 100 % gratuit et sans engagement.

Belle journée,
Karl, Kokoricool`;

export async function pageBof(request, env, url) {
  const t = url.searchParams.get("t") || "";
  if (url.searchParams.get("act")) return null; // actions de l'ancien écran (retirer, épingler, remettre)
  if (!["", "commercants", "assos", "publier", "relances"].includes(t)) return null;
  if (["commercants", "assos", "relances"].includes(t)) { if (t === "relances") url.searchParams.set("t", "commercants"); return pageProspect(request, env, url, shell); } // nouveau démarchage (10/12/2026) // les autres onglets (marcheurs, propositions, archives…) restent sur l'ancien écran

  // Suivi des relances : enregistrement du statut / de la note (appel du navigateur)
  if (t === "relances" && request.method === "POST") {
    const d = await request.json().catch(() => ({}));
    const cle = String(d.cle || "").slice(0, 120), statut = ST[d.statut] && d.statut !== "tenue" ? d.statut : null, note = d.note == null ? null : String(d.note).slice(0, 500);
    if (!cle) return Response.json({ ok: false });
    await env.DB.prepare(CRM_DDL).run();
    const j = new Date().toISOString().slice(0, 16).replace("T", " ");
    await env.DB.prepare(`INSERT INTO crm (cle, statut, note, hist) VALUES (?, COALESCE(?, 'a_inviter'), ?, ?) ON CONFLICT(cle) DO UPDATE SET statut = COALESCE(?, crm.statut), note = COALESCE(?, crm.note), maj = datetime('now'), hist = COALESCE(crm.hist, '') || ?`)
      .bind(cle, statut, note, statut ? j + " " + ST[statut] + "\n" : "", statut, note, statut ? j + " " + ST[statut] + "\n" : "").run();
    return Response.json({ ok: true });
  }

  // Publier une info (Karl publie directement, sans validation)
  if (t === "publier") {
    let msg = "";
    if (request.method === "POST") {
      const f = await request.formData();
      const titre = String(f.get("titre") || "").trim().slice(0, 160), chapo = String(f.get("chapo") || "").trim().slice(0, 400), texte = String(f.get("texte") || "").trim().slice(0, 12000);
      const rub = ["actu", "sorties", "pratique", "commerces"].includes(f.get("rubrique")) ? f.get("rubrique") : "actu";
      if (titre && texte) {
        let photo = null;
        const ph = f.get("photo");
        if (ph && typeof ph === "object" && ph.size > 0 && ph.size < 8e6 && /^image\//.test(ph.type) && env.IMAGES) {
          photo = `photo/karl-${Date.now().toString(36)}.${(ph.type.split("/")[1] || "jpg").replace("jpeg", "jpg")}`;
          await env.IMAGES.put(photo, await ph.arrayBuffer(), { httpMetadata: { contentType: ph.type } });
        }
        for (const c of ["photo TEXT", "photo_credit TEXT"]) try { await env.DB.prepare("ALTER TABLE articles ADD COLUMN " + c).run(); } catch (e) {}
        const slug = slugify(titre).slice(0, 60) + "-" + Math.random().toString(36).slice(2, 6);
        await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, statut, origine, photo, photo_credit, publie_le) VALUES ('vendome', ?, ?, ?, ?, ?, 'publie', 'karl', ?, ?, datetime('now'))")
          .bind(slug, rub, titre, chapo || null, texte, photo ? "/visuel/" + photo : null, photo ? (String(f.get("credit") || "").trim().slice(0, 120) || "Kokoricool Vendôme") : null).run();
        msg = `<p class="ok-msg">✓ C'est en ligne ! <a href="${GUIDE}/${slug}" target="_blank">Voir l'info</a></p>`;
      } else msg = `<p class="alerte">Il manque le titre ou le texte.</p>`;
    }
    const ret = url.searchParams.get("retirer");
    if (ret) { await env.DB.prepare("UPDATE articles SET statut = 'retire' WHERE id = ? AND ville = 'vendome'").bind(Number(ret)).run(); return Response.redirect(`${url.origin}/admin/gazette?t=publier`, 302); }
    const der = (await env.DB.prepare("SELECT id, slug, titre, rubrique, origine, publie_le FROM articles WHERE ville = 'vendome' AND statut = 'publie' ORDER BY publie_le DESC LIMIT 40").all()).results;
    const ORI = { karl: "Vous", lecteur: "Lecteur", fiche: "Commerçant", "claude:redaction": "Rédaction" };
    return shell("publier", "Publier une info", `<h1>✍️ Publier une info<small>Elle part tout de suite dans « À la une » du site (et sur Facebook au passage suivant).</small></h1>${msg}
<form class="carte pub" method="post" enctype="multipart/form-data">
<label for="ti">Titre</label><input id="ti" name="titre" required maxlength="160" placeholder="Ex. : Le marché de Noël s'installe place Saint-Martin">
<label for="ch">Petite phrase d'accroche (facultatif)</label><input id="ch" name="chapo" maxlength="400" placeholder="Une ou deux lignes qui donnent envie de lire">
<label for="tx">Texte</label><textarea id="tx" name="texte" required placeholder="Le texte de l'info. Pour un intertitre, commencez une ligne par ## (ex. : ## En pratique)."></textarea>
<label for="ru">Rubrique</label><select id="ru" name="rubrique"><option value="actu">À la une</option><option value="sorties">Sorties</option><option value="pratique">Pratique</option><option value="commerces">Commerces</option></select>
<label for="ph">Photo (facultatif)</label><input id="ph" type="file" name="photo" accept="image/*">
<label for="cr">Crédit de la photo (si ce n'est pas la vôtre)</label><input id="cr" name="credit" maxlength="120" placeholder="Ex. : Photo : Mairie de Vendôme">
<button class="btn r" style="justify-self:start;padding:14px 26px;font-size:16px">Publier maintenant</button></form>
<div class="carte"><h2>Dernières infos en ligne</h2><table><tr><th>Date</th><th>Titre</th><th class="hm">Par</th><th></th></tr>${der.map((a) => `<tr><td>${esc((a.publie_le || "").slice(0, 10).split("-").reverse().join("/"))}</td><td><a href="${GUIDE}/${esc(a.slug)}" target="_blank"><b>${esc(a.titre)}</b></a></td><td class="hm"><span class="pill">${esc(ORI[a.origine] || "Robot")}</span></td><td><a href="/admin/gazette?t=publier&retirer=${a.id}" onclick="return confirm('Retirer cette info du site ? (elle reste dans les archives)')" style="color:#d7141a;font-weight:800">Retirer</a></td></tr>`).join("")}</table></div>`);
  }

  const [rows, assos, crm] = await Promise.all([annuaireRows(env).catch(() => []), assosListe(env), crmLire(env)]);

  if (t === "") {
    const att = (await env.DB.prepare("SELECT COUNT(*) n FROM propositions WHERE statut = 'attente'").first().catch(() => null))?.n || 0;
    const tenues = rows.filter((r) => r.gere).length;
    const cm = new Map(); for (const r of rows) if (r.commune) cm.set(r.commune, (cm.get(r.commune) || 0) + 1);
    const communes = [...cm].sort((a, b) => (/^vend[oô]me$/i.test(a[0]) ? -1 : /^vend[oô]me$/i.test(b[0]) ? 1 : a[0].localeCompare(b[0], "fr")));
    const cP = url.searchParams.get("c"), cSel = cP === null ? (communes.find(([c]) => /^vend[oô]me$/i.test(c)) || [""])[0] : cP;
    const ici = rows.filter((r) => !cSel || r.commune === cSel), nPro = ici.filter((r) => r.genre === "pro").length, nCom = ici.length - nPro, tenC = ici.filter((r) => r.gere && r.genre !== "pro").length;
    const invites = [...crm.values()].filter((x) => x.statut !== "a_inviter").length;
    const vis = async (j) => (await env.DB.prepare("SELECT COUNT(*) n FROM visiteurs WHERE ville = 'vendome' AND jour = date('now', ?)").bind(j).first().catch(() => null))?.n || 0;
    const v7 = (await env.DB.prepare("SELECT COUNT(*) n FROM visiteurs WHERE ville = 'vendome' AND jour > date('now','-7 days')").first().catch(() => null))?.n || 0;
    const [vA, vH] = [await vis("+0 days"), await vis("-1 days")];
    return shell("", "Accueil", `<h1>Bonjour Karl 👋<small>Le back-office de Kokoricool Vendôme.</small></h1>
${att ? `<div class="alerte">✉️ ${att} proposition${att > 1 ? "s" : ""} de lecteur à valider <a class="btn r s" href="/admin/gazette?t=propositions">Voir</a></div>` : ""}
<div class="carte" style="display:flex;gap:28px;flex-wrap:wrap;align-items:center"><h2 style="margin-right:auto">👀 Visiteurs du guide</h2><div><b style="font:900 28px Figtree;color:#d7141a">${vA}</b> <span class="note">aujourd'hui</span></div><div><b style="font:900 22px Figtree">${vH}</b> <span class="note">hier</span></div><div><b style="font:900 22px Figtree">${v7}</b> <span class="note">visites sur 7 jours</span></div><p class="note" style="flex-basis:100%">Personnes différentes par jour, sans compter vos propres visites. Compteur lancé le 09/12/2026.</p></div>
<form class="carte" method="get" action="/admin/gazette" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><h2 style="margin:0">📍 Commune</h2><select name="c" onchange="this.form.submit()" style="font:700 15px Figtree;border:1px solid #d9deea;border-radius:10px;padding:9px 12px"><option value="">Toutes les communes (${rows.length})</option>${communes.map(([c, n]) => `<option value="${esc(c)}"${c === cSel ? " selected" : ""}>${esc(c)} (${n})</option>`).join("")}</select></form>
<div class="tuiles">
<a class="tu" href="/admin/gazette?t=commercants&c=${encodeURIComponent(cSel)}&g=commerce"><span class="e">🏪</span><b>Commerçants</b><span class="n">${nCom}</span><span>à ${esc(cSel || "toutes communes")}${tenC ? ` · ${tenC} page${tenC > 1 ? "s" : ""} remplie${tenC > 1 ? "s" : ""}` : ""}</span></a>
<a class="tu" href="/admin/gazette?t=commercants&c=${encodeURIComponent(cSel)}&g=pro"><span class="e">🔧</span><b>Artisans & pros</b><span class="n">${nPro}</span><span>à ${esc(cSel || "toutes communes")}</span></a>
<a class="tu" href="/admin/gazette?t=assos"><span class="e">🤝</span><b>Associations</b><span class="n">${/^vend[oô]me$/i.test(cSel) || !cSel ? assos.length : "—"}</span><span>${/^vend[oô]me$/i.test(cSel) || !cSel ? "associations actives de Vendôme" : "recensées pour Vendôme seulement"}</span></a>
<a class="tu" href="/admin/gazette?t=publier"><span class="e">✍️</span><b>Publier une info</b><span class="n">+</span><span>en ligne tout de suite dans « À la une »</span></a>
<a class="tu" href="/admin/gazette?t=commercants"><span class="e">✉️</span><b>Démarchage</b><span class="n">${invites}</span><span>invités par mail à remplir leur page</span></a>
</div>
<div class="carte"><h2>Aussi</h2><p class="filtres"><a class="btn c s" href="/admin/gazette?t=propositions">✉️ Propositions des lecteurs</a><a class="btn c s" href="/admin/gazette?t=fiches">🔑 Fiches tenues et liens privés</a><a class="btn c s" href="/admin/facebook">📣 Posts Facebook</a><a class="btn c s" href="/admin/agenda-coller">📋 Coller une annonce dans l'agenda</a><a class="btn c s" href="/admin/gazette?t=marcheurs">🚶 Marcheurs</a><a class="btn c s" href="/admin/gazette?t=archives">🗄️ Archives</a><a class="btn c s" href="/admin?ancien=1">⚙️ Ancien tableau de bord</a></p></div>`);
  }

  const ct = await contacts(env);
  const N0 = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const com = rows.map((r) => {
    const c = ct.get(r.siret) || {}, x = crm.get(r.siret) || {};
    return { type: r.genre === "pro" ? "pro" : "commerce", cle: r.siret, nom: r.nomA || r.nom, sect: r.secteur, commune: r.commune, rue: r.rue || "", tel: r.tel || c.tel || "", email: c.email || "", site: r.site || "", fiche: r.gere ? 1 : 0, fcv: r.fcv ? 1 : 0, statut: r.gere ? "tenue" : x.statut || "a_inviter", note: x.note || "" };
  });
  const as = assos.map((a) => { const x = crm.get("asso:" + a.rna) || {}; return { type: "asso", cle: "asso:" + a.rna, nom: a.titre, sect: familleAsso(a)[0], commune: "Vendôme", rue: "", tel: "", email: "", site: a.site || "", fiche: 0, statut: x.statut || "a_inviter", note: x.note || "", cree: (a.creation || "").slice(0, 4) }; });
  const liste = t === "commercants" ? com : t === "assos" ? as : com.concat(as);
  const opts = (arr) => [...new Set(arr)].filter(Boolean).sort((a, b) => a.localeCompare(b, "fr")).map((v) => `<option>${esc(v)}</option>`).join("");
  const titres = {
    commercants: ["🏪 Commerçants recensés", "Tous les commerçants, artisans et pros affichés sur le site, dans les 20 km."],
    assos: ["🤝 Associations", "Les associations actives de Vendôme affichées sur le site."],
    relances: ["📇 Relances", "Invitez commerçants et assos à remplir leur page. « Inviter » ouvre votre messagerie avec le message prêt : c'est vous qui l'envoyez."],
  }[t];
  const data = JSON.stringify(liste).replace(/</g, "\\u003c");
  return shell(t, titres[0].slice(3), `<h1>${titres[0]}<small>${titres[1]}</small></h1>
${t === "relances" ? `<details class="carte"><summary style="cursor:pointer;font-weight:800">✉️ Voir le message d'invitation (modèle)</summary><p class="note">Proposition à relire : dites-moi ce qu'il faut changer.</p><div class="modele">${esc(message({ type: "commerce", nom: "Nom du commerce", cle: "", rue: "" }))}</div></details>` : ""}
<div class="carte"><div class="filtres"><input id="q" placeholder="Rechercher un nom, un métier…">
${t !== "assos" ? `<select id="fc"><option value="">Toutes les communes</option>${opts(liste.map((r) => r.commune))}</select>` : ""}
<select id="fs"><option value="">${t === "assos" ? "Toutes les familles" : "Tous les métiers"}</option>${opts(liste.map((r) => r.sect))}</select>
${t === "relances" ? `<select id="ft"><option value="">Commerçants, artisans et assos</option><option value="commerce">Commerçants</option><option value="pro">Artisans & pros</option><option value="asso">Associations</option></select><select id="fst"><option value="">Tous les statuts</option>${Object.entries(ST).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select><label class="compte"><input type="checkbox" id="fm"> avec e-mail</label>` : ""}
${t === "commercants" ? `<select id="ff"><option value="">Page remplie ou non</option><option value="1">✓ Page remplie</option><option value="0">Pas encore</option></select>` : ""}
<span class="compte" id="nb"></span></div>
<table><thead id="th"></thead><tbody id="tb"></tbody></table><p class="plus"><button class="btn c" id="pl" hidden>Voir plus</button></p></div>
<script>
var D=${data},T=${JSON.stringify(t)},ST=${JSON.stringify(ST)},G=${JSON.stringify(GUIDE)},n=0,F=[];
function e(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function N(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")}
function v(id){var x=document.getElementById(id);return x?(x.type==="checkbox"?x.checked:x.value):""}
function lien(r){return r.type==="asso"?G+"/proposer?type=asso&nom="+encodeURIComponent(r.nom):G+"/proposer?type=revendiquer&nom="+encodeURIComponent(r.nom)+"&adresse="+encodeURIComponent(r.rue||"")+"&siret="+encodeURIComponent(r.cle)}
var M=${JSON.stringify(message({ type: "commerce", nom: "@@NOM@@", cle: "@@CLE@@", rue: "" }))},MA=${JSON.stringify(message({ type: "asso", nom: "@@NOM@@", cle: "", rue: "" }))};
function txt(r){var m=(r.type==="asso"?MA:M).split("@@NOM@@").join(r.nom);return m.replace(/👉 .*/,"👉 "+lien(r))}
var TYPE={commerce:"Commerçant",pro:"Artisan / pro",asso:"Asso"};
function filtre(){var q=N(v("q")).split(/\\s+/).filter(Boolean);F=D.filter(function(r){var h=N(r.nom+" "+r.sect+" "+r.commune+" "+r.rue);return q.every(function(w){return h.indexOf(w)>=0})&&(!v("fc")||r.commune===v("fc"))&&(!v("fs")||r.sect===v("fs"))&&(!v("ft")||r.type===v("ft"))&&(!v("fst")||r.statut===v("fst"))&&(!v("fm")||r.email)&&(v("ff")===""||String(r.fiche)===v("ff"))});
if(T==="relances")F.sort(function(a,b){return (a.statut==="tenue")-(b.statut==="tenue")||(!b.email-!a.email)*-1||(a.commune!=="Vendôme")-(b.commune!=="Vendôme")||a.nom.localeCompare(b.nom,"fr")});
n=0;document.getElementById("tb").innerHTML="";plus();document.getElementById("nb").textContent=F.length+" résultat"+(F.length>1?"s":"")}
function voir(r){return r.type==="asso"?G+"/#assos":G+"/?c="+encodeURIComponent(r.cle)+"#commercants"}
function ligne(r,i){if(T==="relances"){var sel=r.statut==="tenue"?'<span class="pill ok">✓ Page remplie</span>':'<select data-k="'+e(r.cle)+'">'+Object.keys(ST).filter(function(k){return k!=="tenue"}).map(function(k){return '<option value="'+k+'"'+(k===r.statut?" selected":"")+">"+ST[k]+"</option>"}).join("")+"</select>";
var mail=r.email?'<a class="btn r s" data-i="'+i+'" href="mailto:'+e(r.email)+"?subject="+encodeURIComponent(${JSON.stringify(SUJET)})+"&body="+encodeURIComponent(txt(r))+'">✉️ Inviter</a>':"";
return "<tr><td><b>"+e(r.nom)+'</b><br><span class="note">'+e(TYPE[r.type])+" · "+e(r.sect)+" · "+e(r.commune)+'</span></td><td class="hm">'+(r.tel?'<a href="tel:'+e(r.tel.replace(/\\s/g,""))+'">'+e(r.tel)+"</a><br>":"")+(r.email?'<span class="note">'+e(r.email)+"</span>":"")+(r.site?'<br><a class="note" href="'+e(r.site)+'" target="_blank">site ↗</a>':"")+"</td><td>"+sel+'</td><td><input class="nt" data-n="'+e(r.cle)+'" value="'+e(r.note)+'" placeholder="Note…"></td><td style="white-space:nowrap">'+mail+' <button class="btn c s" data-c="'+i+'">📋 Copier le message</button></td></tr>'}
if(T==="assos")return "<tr><td><b>"+e(r.nom)+'</b></td><td>'+e(r.sect)+'</td><td class="hm">'+e(r.cree||"")+"</td><td>"+(r.site?'<a href="'+e(r.site)+'" target="_blank">site ↗</a>':"")+'</td><td><a class="btn c s" href="'+voir(r)+'" target="_blank">Voir sur le site</a></td></tr>';
return "<tr><td><b>"+e(r.nom)+"</b>"+(r.fcv?' <span class="pill">Fédération</span>':"")+'</td><td>'+e(r.sect)+'</td><td class="hm">'+e(r.commune)+'</td><td class="hm">'+(r.tel?'<a href="tel:'+e(r.tel.replace(/\\s/g,""))+'">'+e(r.tel)+"</a>":"")+"</td><td>"+(r.fiche?'<span class="pill ok">✓ Remplie</span>':'<span class="pill">Pas encore</span>')+'</td><td><a class="btn c s" href="'+voir(r)+'" target="_blank">Voir</a></td></tr>'}
var H={commercants:["Nom","Métier",'<span class="hm">Commune</span>','<span class="hm">Téléphone</span>',"Page",""],assos:["Nom","Famille",'<span class="hm">Créée</span>',"Site",""],relances:["Qui",'<span class="hm">Contact</span>',"Suivi","Note",""]}[T];
document.getElementById("th").innerHTML="<tr>"+H.map(function(h){return "<th>"+h+"</th>"}).join("")+"</tr>";
function plus(){var tb=document.getElementById("tb"),h="";for(var k=n;k<Math.min(n+150,F.length);k++)h+=ligne(F[k],k);tb.insertAdjacentHTML("beforeend",h);n=Math.min(n+150,F.length);document.getElementById("pl").hidden=n>=F.length}
function save(cle,o){o.cle=cle;fetch("/admin/gazette?t=relances",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(o)});var r=D.find(function(x){return x.cle===cle});if(r){if(o.statut)r.statut=o.statut;if(o.note!=null)r.note=o.note}}
document.addEventListener("change",function(ev){var s=ev.target;if(s.dataset.k)save(s.dataset.k,{statut:s.value});else if(s.dataset.n!=null)save(s.dataset.n,{note:s.value});else if(s.closest(".filtres"))filtre()});
document.addEventListener("click",function(ev){var b=ev.target.closest("[data-c]");if(b){var r=F[+b.dataset.c];navigator.clipboard.writeText(txt(r)).then(function(){b.textContent="✓ Copié";setTimeout(function(){b.textContent="📋 Copier le message"},1800)})}
var m=ev.target.closest("a[data-i]");if(m){var r2=F[+m.dataset.i];if(r2.statut==="a_inviter"){save(r2.cle,{statut:"invite"});var s2=m.closest("tr").querySelector("select");if(s2)s2.value="invite"}else if(r2.statut==="invite"){save(r2.cle,{statut:"relance"});var s3=m.closest("tr").querySelector("select");if(s3)s3.value="relance"}}});
document.getElementById("q").addEventListener("input",filtre);document.getElementById("pl").onclick=plus;filtre();
</script>`);
}
