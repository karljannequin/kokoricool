// Démarchage des commerçants et des assos (Karl, 10/12/2026 : « je clique sur un bouton, ça envoie le mail, j'ai le suivi, je peux relancer,
// campagne déjà prête, même style que le back-office de La Maison des Marques, en un coup d'œil qui a validé sa fiche, qui est en attente »).
// Le mail part UNIQUEMENT quand Karl clique sur le bouton (jamais automatiquement). Lien de désinscription dans chaque mail.
import { annuaireRows } from "./commerces.js";
import { assosListe, familleAsso } from "./assos.js";
import { esc } from "./media.js";

const GUIDE = "https://vendome.kokoricool.fr";
const DDL = "CREATE TABLE IF NOT EXISTS crm (cle TEXT PRIMARY KEY, statut TEXT NOT NULL DEFAULT 'a_inviter', note TEXT, maj TEXT NOT NULL DEFAULT (datetime('now')), hist TEXT)";
async function schema(env) {
  await env.DB.prepare(DDL).run();
  for (const c of ["email TEXT", "mail1_le TEXT", "relance_le TEXT", "nb INTEGER DEFAULT 0", "jeton TEXT", "stop INTEGER DEFAULT 0"]) try { await env.DB.prepare("ALTER TABLE crm ADD COLUMN " + c).run(); } catch (e) {}
}
const N0 = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const okMail = (m) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(m || "").trim());
const lienInscr = (r) => r.type === "asso" ? `${GUIDE}/proposer?type=asso&nom=${encodeURIComponent(r.nom)}` : `${GUIDE}/proposer?type=revendiquer&nom=${encodeURIComponent(r.nom)}&adresse=${encodeURIComponent(r.rue || "")}&siret=${encodeURIComponent(r.cle)}`;

// ===== La campagne (2 mails) =====
export function leMail(r, quoi, jeton) {
  // Mail tout simple, jamais signé d'un prénom (Karl, 10/12/2026)
  const asso = r.type === "asso", nom = r.nom, qui = asso ? "votre association" : "votre commerce";
  const sujet = quoi === "relance" ? `Petit rappel : un nouveau guide local à Vendôme, gratuit pour « ${nom} »` : `Un nouveau guide local débarque à Vendôme : une belle occasion pour « ${nom} »`;
  // Karl, 19/12/2026 : dire clairement ce qu'on fait pour eux (diffusion régulière, promos, gratuit, simple aide en plus)
  const li = (t) => `<li style="margin:0 0 8px">${t}</li>`;
  const corps = `<p>${quoi === "relance" ? "Petit rappel : un" : "Un"} <b>nouveau guide local</b> débarque sur Vendôme et ses alentours : <b>Kokoricool Vendôme</b>. Il met en avant ${asso ? "les associations" : "les commerçants et artisans"}, les sorties et les infos pratiques de Vendôme.</p>
<p>En vous inscrivant, ${qui} a sa propre page sur le guide :</p><ul style="padding-left:20px;margin:0 0 14px">${asso
    ? li("📸 vos photos, votre présentation, vos coordonnées") + li("📣 vos actus et vos événements publiés en illimité") + li("🔁 nous partageons régulièrement votre page sur le site et sur notre page Facebook")
    : li("📸 vos photos, votre présentation, vos horaires") + li("🔥 vos promos et vos offres du moment, publiées quand vous voulez") + li("🔁 nous diffusons régulièrement votre page sur le site et sur notre page Facebook")}</ul>
<p>C'est <b>100&nbsp;% gratuit</b>, sans engagement, et ça prend 2 minutes. Aucune contrepartie : c'est simplement <b>un coup de pouce en plus pour votre visibilité</b>.</p>`;
  const stop = `${GUIDE}/stop/${jeton}`;
  const html = `<div style="background:#f6f7fb;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#0b1a3f"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:18px;overflow:hidden;border:1px solid #e3e7f0">
<div style="background:#fff;padding:18px 24px;border-bottom:3px solid #d7141a"><span style="font:900 26px Arial;color:#0b2a8a;letter-spacing:-1px">Kokori<span style="color:#d7141a">cool</span></span> <span style="display:inline-block;background:#d7141a;color:#fff;font:900 13px Arial;padding:3px 9px;border-radius:6px;transform:rotate(-4deg)">Vendôme</span><div style="color:#0b1a3f;font-size:12px;font-weight:bold;letter-spacing:.12em;margin-top:6px">LE GUIDE POSITIF DE VOTRE VILLE</div></div>
<div style="padding:24px;font-size:16px;line-height:1.55"><p>Bonjour,</p>${corps}
<p style="text-align:center;margin:22px 0"><a href="${lienInscr(r)}" style="display:inline-block;background:#d7141a;color:#fff;text-decoration:none;font-weight:bold;font-size:17px;padding:14px 26px;border-radius:99px">Je m'inscris →</a></p>
<p style="text-align:center;margin:-8px 0 18px;font-size:14px;color:#5b6784">Lien direct : <a href="${lienInscr(r)}" style="color:#d7141a;font-weight:bold;word-break:break-all">${GUIDE.replace(/^https:\/\//, "")}/proposer</a></p>
<p>Belle journée,<br><b>L'équipe Kokoricool Vendôme</b></p><p style="margin:18px 0 0;font-size:14px;color:#5b6784">Un guide offert par <a href="https://kokoricool.fr/?kom=1" style="color:#d7141a;font-weight:bold">la boîte de kom Kokoricool</a>.</p></div>
<div style="background:#f6f7fb;padding:14px 24px;font-size:12px;color:#5b6784;line-height:1.5">Vous recevez ce message car ${asso ? "votre association" : "votre établissement"} est recensé dans les informations publiques de Vendôme et alentours. <a href="${stop}" style="color:#5b6784">Ne plus recevoir de message</a>.</div></div></div>`;
  return { sujet, html };
}

// ===== Données : une ligne par commerçant / asso, avec où il en est =====
async function donnees(env) {
  await schema(env);
  const q = async (s) => { try { return (await env.DB.prepare(s).all()).results; } catch (e) { return []; } };
  const [rows, assos, crmL, dem, props, fiches] = await Promise.all([
    annuaireRows(env).catch(() => []), assosListe(env), q("SELECT * FROM crm"), q("SELECT siret, nom, commune, tel, email FROM demarchage"),
    q("SELECT jeton, type, statut, titre, ref, email, cree_le, traite_le FROM propositions WHERE type IN ('revendiquer','commerce','entreprise','asso') AND statut IN ('attente','publie')"),
    q("SELECT jeton, siret, cree_le FROM fiches WHERE masque = 0"),
  ]);
  const crm = new Map(crmL.map((x) => [x.cle, x]));
  const demS = new Map(dem.map((x) => [x.siret, x])), demN = new Map(dem.map((x) => [N0(x.nom) + "|" + N0(x.commune), x]));
  const fic = new Map(fiches.map((x) => [x.siret, x.jeton])), ficD = new Map(fiches.map((x) => [x.siret, x.cree_le]));
  const pubS = new Map(), pubN = new Map();
  // Suivi : inscription et validation ajoutées automatiquement, triées par date
  const d16 = (t) => String(t || "").slice(0, 16).replace("T", " ");
  const suivi = (h, ins, val) => { const L = String(h || "").split("\n").filter(Boolean); if (ins) L.push(d16(ins) + " ✅ S'est inscrit (fiche envoyée)"); if (val) L.push(d16(val) + " 🎉 Fiche validée, en ligne sur le guide"); return L.sort().join("\n"); };
  const attS = new Map(), attN = new Map(), pubAsso = new Set();
  for (const p of props) {
    if (p.statut === "attente") { if (p.ref) attS.set(p.ref, p); attN.set((p.type === "asso" ? "a|" : "c|") + N0(p.titre), p); }
    else { if (p.type === "asso") pubAsso.add(N0(p.titre)); if (p.ref) pubS.set(p.ref, p); pubN.set((p.type === "asso" ? "a|" : "c|") + N0(p.titre), p); }
  }
  const etat = (x, fiche, att) => fiche ? "valide" : att ? "attente" : x.stop ? "stop" : x.statut === "refus" ? "refus" : x.relance_le ? "relance" : x.mail1_le ? "invite" : "neuf";
  const com = rows.map((r) => {
    const nom = r.nomA || r.nom, d = demS.get(r.siret) || demN.get(N0(nom) + "|" + N0(r.commune)) || {}, x = crm.get(r.siret) || {};
    const att = attS.get(r.siret) || attN.get("c|" + N0(nom));
    const ins = att || pubS.get(r.siret) || pubN.get("c|" + N0(nom));
    return { type: r.genre === "pro" ? "pro" : "commerce", cle: r.siret, nom, sect: r.secteur || "", commune: r.commune || "", rue: r.rue || "", tel: r.tel || d.tel || "", email: x.email || d.email || "", site: r.site || "",
      etat: etat(x, r.gere, att), att: att ? att.jeton : "", fiche: fic.get(r.siret) || "", mail1: x.mail1_le || "", relance: x.relance_le || "", nb: x.nb || 0, note: x.note || "", hist: suivi(x.hist, ins && ins.cree_le, r.gere ? ficD.get(r.siret) || "" : "") };
  });
  const as = assos.map((a) => {
    const cle = "asso:" + a.rna, x = crm.get(cle) || {}, att = attN.get("a|" + N0(a.titre)); const ins = att || pubN.get("a|" + N0(a.titre));
    const ok = String(a.rna).startsWith("prop:") || pubAsso.has(N0(a.titre));
    return { type: "asso", cle, nom: a.titre, sect: familleAsso(a)[0] || "", commune: a.commune || "Vendôme", rue: "", tel: "", email: x.email || "", site: a.site || "",
      etat: etat(x, ok, att), att: att ? att.jeton : "", fiche: "", mail1: x.mail1_le || "", relance: x.relance_le || "", nb: x.nb || 0, note: x.note || "", hist: suivi(x.hist, ins && ins.cree_le, ok && ins && ins.statut === "publie" ? ins.traite_le || "" : "") };
  });
  return { com, as };
}

// ===== Actions (appels du navigateur) =====
async function action(request, env) {
  const d = await request.json().catch(() => ({}));
  const cle = String(d.cle || "").slice(0, 160); if (!cle) return Response.json({ ok: false, err: "Ligne inconnue" });
  await schema(env);
  const j = new Date().toISOString().slice(0, 16).replace("T", " ");
  const maj = async (set, vals, h) => env.DB.prepare(`INSERT INTO crm (cle, hist) VALUES (?, ?) ON CONFLICT(cle) DO NOTHING`).bind(cle, "").run()
    .then(() => env.DB.prepare(`UPDATE crm SET ${set}, maj = datetime('now'), hist = COALESCE(hist,'') || ? WHERE cle = ?`).bind(...vals, h ? j + " " + h + "\n" : "", cle).run());
  if (d.a === "email") { const m = String(d.email || "").trim().toLowerCase(); if (m && !okMail(m)) return Response.json({ ok: false, err: "Adresse e-mail pas valide" }); const av = await env.DB.prepare("SELECT email FROM crm WHERE cle = ?").bind(cle).first().catch(() => null); const ch = !!m && (!av || av.email !== m); await maj("email = ?", [m || null], ch ? "E-mail ajouté : " + m : ""); return Response.json({ ok: true, ch }); }
  if (d.a === "sms") { await maj("mail1_le = COALESCE(mail1_le, datetime('now')), nb = COALESCE(nb,0) + 1", [], "📱 Invitation par SMS (envoyée depuis ton téléphone)"); return Response.json({ ok: true }); }
  if (d.a === "note") { await maj("note = ?", [String(d.note || "").slice(0, 800)], ""); return Response.json({ ok: true }); }
  if (d.a === "refus") { await maj("statut = 'refus'", [], "Marqué « ne veut pas »"); return Response.json({ ok: true }); }
  if (d.a === "reprendre") { await maj("statut = 'a_inviter', stop = 0", [], "Remis dans la liste"); return Response.json({ ok: true }); }
  if (d.a === "mail1" || d.a === "relance") {
    const { com, as } = await donnees(env);
    const r = com.concat(as).find((x) => x.cle === cle); if (!r) return Response.json({ ok: false, err: "Ligne introuvable" });
    if (["valide", "stop", "refus"].includes(r.etat)) return Response.json({ ok: false, err: "Pas d'envoi : " + ({ valide: "fiche déjà validée", stop: "il s'est désinscrit", refus: "marqué « ne veut pas »" })[r.etat] });
    const email = String(d.email || r.email || "").trim().toLowerCase(); if (!okMail(email)) return Response.json({ ok: false, err: "Il manque l'e-mail" });
    if (!env.BREVO_API_KEY) return Response.json({ ok: false, err: "Envoi des mails pas branché" });
    let x = await env.DB.prepare("SELECT jeton FROM crm WHERE cle = ?").bind(cle).first().catch(() => null);
    let jeton = x && x.jeton; if (!jeton) { jeton = crypto.randomUUID().replace(/-/g, ""); }
    const m = leMail(r, d.a, jeton);
    const rep = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: "Kokoricool Vendôme", email: env.EXPEDITEUR_EMAIL || env.ALERTE_EMAIL }, replyTo: env.ALERTE_EMAIL ? { email: env.ALERTE_EMAIL } : undefined, to: [{ email }], subject: m.sujet, htmlContent: m.html, tags: ["demarchage-vendome"] }) });
    if (!rep.ok) return Response.json({ ok: false, err: "Brevo a refusé l'envoi (" + rep.status + ")" });
    await maj(`email = ?, jeton = ?, nb = COALESCE(nb,0) + 1, statut = ?, ${d.a === "mail1" ? "mail1_le" : "relance_le"} = datetime('now')`, [email, jeton, d.a === "mail1" ? "invite" : "relance"], (d.a === "mail1" ? "1er mail envoyé à " : "Relance envoyée à ") + email);
    return Response.json({ ok: true });
  }
  return Response.json({ ok: false, err: "Action inconnue" });
}

// Lien « Ne plus recevoir de message » (public, sur vendome.kokoricool.fr/stop/<jeton>)
export async function stopMail(env, jeton) {
  jeton = String(jeton || "").replace(/[^0-9a-f]/g, "");
  if (jeton) { await schema(env); await env.DB.prepare("UPDATE crm SET stop = 1, maj = datetime('now'), hist = COALESCE(hist,'') || ? WHERE jeton = ?").bind(new Date().toISOString().slice(0, 16).replace("T", " ") + " S'est désinscrit\n", jeton).run().catch(() => {}); }
  return new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Désinscription · Kokoricool Vendôme</title></head><body style="font-family:Arial,sans-serif;background:#f6f7fb;color:#0b1a3f;display:grid;place-items:center;min-height:90vh;margin:0;padding:16px"><div style="background:#fff;border-radius:18px;padding:28px;max-width:440px;text-align:center;border:1px solid #e3e7f0"><h1 style="font-size:22px">C'est noté ✓</h1><p>Vous ne recevrez plus de message de notre part.</p><p><a href="${GUIDE}" style="color:#d7141a;font-weight:bold">Retour à Kokoricool Vendôme</a></p></div></body></html>`, { headers: { "content-type": "text/html; charset=utf-8" } });
}

// ===== La page =====
const CSS = `.pr-k{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}.pr-k button{all:unset;cursor:pointer;background:#fff;border:1px solid #e6e9f2;border-radius:16px;padding:14px 14px 12px;display:grid;gap:2px;transition:.15s}.pr-k button:hover{border-color:#0b1a3f}.pr-k button.on{border-color:#0b1a3f;box-shadow:inset 0 0 0 1.5px #0b1a3f}.pr-k b{font:900 26px Figtree;font-variant-numeric:tabular-nums}.pr-k span{font:700 13px Figtree;color:#5a6680}
.pr-k .k-ok b{color:#14866d}.pr-k .k-at b{color:#b26a00}.pr-k .k-in b{color:#0b2a8a}.pr-k .k-re b{color:#7a3bd1}.pr-k .k-ne b{color:#0b1a3f}.pr-k .k-no b{color:#9aa3b8}
.pr-t{display:flex;gap:6px}.pr-t a{text-decoration:none;font:800 15px Figtree;padding:10px 18px;border-radius:12px;background:#fff;border:1px solid #e6e9f2;color:#0b1a3f}.pr-t a.on{background:#0b1a3f;color:#fff;border-color:#0b1a3f}
.pr-l{background:#fff;border:1px solid #e6e9f2;border-radius:18px;overflow:hidden}.pr-f{display:flex;gap:8px;flex-wrap:wrap;padding:12px;border-bottom:1px solid #e6e9f2;background:#fbfcfe}.pr-f input,.pr-f select{font:600 14px Figtree;border:1px solid #d9deea;border-radius:10px;padding:9px 12px;background:#fff;color:#0b1a3f}.pr-f input[type=search]{flex:1;min-width:200px}.pr-f label{display:flex;align-items:center;gap:6px;font:700 13.5px Figtree;color:#5a6680}
.pr-r{display:grid;grid-template-columns:1fr 190px auto;gap:12px;align-items:center;padding:12px 14px;border-bottom:1px solid #eef1f6}.pr-r:hover{background:#fafbfd}.pr-r b{font:800 15.5px Figtree;display:block}.pr-r small{color:#5a6680;font-size:13px}.pr-r .ac{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap}
.st{display:inline-flex;align-items:center;gap:5px;font:700 12.5px Figtree;padding:6px 10px;border-radius:99px;background:#f1f3f8;color:#0b1a3f;white-space:nowrap}.st.valide{background:#e5f5f0;color:#14866d}.st.attente{background:#fff3dc;color:#b26a00}.st.invite{background:#e8eefc;color:#0b2a8a}.st.relance{background:#f1e9fd;color:#7a3bd1}.st.refus,.st.stop{background:#f1f3f8;color:#8a93a8}
.b{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:6px;font:800 13.5px Figtree;padding:9px 13px;border-radius:10px;border:1px solid #d9deea;background:#fff;color:#0b1a3f;white-space:nowrap;text-decoration:none}.b:hover{border-color:#0b1a3f}.b.go{background:#d7141a;border-color:#d7141a;color:#fff}.b.go:hover{background:#b80f15}.b.nv{background:#0b1a3f;border-color:#0b1a3f;color:#fff}.b[disabled]{opacity:.5;cursor:default}
.pr-p{display:flex;justify-content:center;gap:8px;padding:14px}
.dr{position:fixed;inset:0;background:rgba(11,26,63,.35);z-index:50;display:flex;justify-content:flex-end}.dr[hidden]{display:none}.dr>div{background:#fff;width:min(480px,100%);height:100%;overflow:auto;padding:22px;display:grid;gap:14px;align-content:start;animation:drIn .2s ease-out}@keyframes drIn{from{transform:translateX(40px);opacity:0}}
.dr h2{font:900 22px Figtree;padding-right:40px}.dr .x{position:absolute;margin-left:auto}.dr dl{display:grid;grid-template-columns:110px 1fr;gap:8px 10px;font-size:14.5px;margin:0}.dr dt{color:#5a6680;font-weight:700}.dr dd{margin:0;word-break:break-word}.dr input,.dr textarea{font:500 15px Figtree;border:1px solid #d9deea;border-radius:10px;padding:10px 12px;width:100%;color:#0b1a3f}.dr textarea{min-height:70px}
.dr .bloc{background:#f6f7fb;border-radius:14px;padding:14px;display:grid;gap:10px}.dr .hist{white-space:pre-wrap;font-size:13px;color:#5a6680}.dr .row{display:flex;gap:8px;flex-wrap:wrap}
.toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#0b1a3f;color:#fff;font:800 14.5px Figtree;padding:12px 20px;border-radius:12px;z-index:60;box-shadow:0 10px 30px rgba(0,0,0,.25)}.toast.err{background:#d7141a}
.apm{position:fixed;inset:0;background:rgba(11,26,63,.5);z-index:70;display:grid;place-items:center;padding:14px}.apm[hidden]{display:none}.apm>div{background:#fff;border-radius:18px;max-width:640px;width:100%;max-height:90vh;overflow:auto;padding:16px}
@media(max-width:900px){.pr-k{grid-template-columns:repeat(3,1fr)}.pr-r{grid-template-columns:1fr auto}.pr-r .stc{grid-column:1}.pr-r .ac{grid-column:1/-1;justify-content:flex-start}}`;

export async function pageProspect(request, env, url, shell) {
  if (request.method === "POST") return action(request, env);
  const t = url.searchParams.get("t") === "assos" ? "assos" : "commercants";
  if (url.searchParams.get("apercu")) { // aperçu du mail, rien n'est envoyé
    const r = { type: url.searchParams.get("type") || "commerce", nom: url.searchParams.get("nom") || "Nom du commerce", cle: url.searchParams.get("cle") || "", rue: "" };
    const m = leMail(r, url.searchParams.get("apercu") === "relance" ? "relance" : "mail1", "apercu");
    return new Response(`<!doctype html><meta charset="utf-8"><title>Aperçu</title><p style="font:700 14px Arial;margin:12px;color:#5a6680">Objet : ${esc(m.sujet)}</p>${m.html}`, { headers: { "content-type": "text/html; charset=utf-8" } });
  }
  const { com, as } = await donnees(env);
  const L = t === "assos" ? as : com;
  const data = JSON.stringify(L.map((r) => [r.cle, r.nom, r.sect, r.commune, r.rue, r.tel, r.email, r.site, r.etat, r.att, r.fiche, r.mail1, r.relance, r.nb, r.note, r.hist, r.type])).replace(/</g, "\\u003c");
  const cSel = url.searchParams.get("c") || "", gSel = url.searchParams.get("g") || "";
  const communes = [...new Set(L.map((r) => r.commune))].filter(Boolean).sort((a, b) => (a === "Vendôme" ? -1 : b === "Vendôme" ? 1 : a.localeCompare(b, "fr")));
  const secteurs = [...new Set(L.map((r) => r.sect))].filter(Boolean).sort((a, b) => a.localeCompare(b, "fr"));
  return shell(t, t === "assos" ? "Associations" : "Commerçants", `<style>${CSS}</style>
<h1>${t === "assos" ? "🤝 Les associations" : "🏪 Les commerçants & artisans"}<small>« Envoyer le 1er mail », puis « Relancer ». Les fiches remplies arrivent en « À valider ».</small></h1>
<div class="pr-t"><a class="${t === "commercants" ? "on" : ""}" href="/admin/gazette?t=commercants">🏪 Commerçants (${com.length})</a><a class="${t === "assos" ? "on" : ""}" href="/admin/gazette?t=assos">🤝 Associations (${as.length})</a></div>
<div class="pr-k" id="kp"></div>
<div class="pr-l"><div class="pr-f"><input type="search" id="q" placeholder="Rechercher un nom, un métier, une rue…">${`<select id="fc"><option value="">Toutes les communes</option>${communes.map((c) => `<option${(cSel ? c === cSel : /^vend[oô]me$/i.test(c)) ? " selected" : ""}>${esc(c)}</option>`).join("")}</select>${t === "commercants" ? `<select id="ft"><option value="">Commerçants + artisans</option><option value="commerce"${gSel === "commerce" ? " selected" : ""}>Commerçants seulement</option><option value="pro"${gSel === "pro" ? " selected" : ""}>Artisans & pros seulement</option></select>` : ""}`}<select id="fs"><option value="">${t === "assos" ? "Toutes les familles" : "Tous les métiers"}</option>${secteurs.map((c) => `<option>${esc(c)}</option>`).join("")}</select><label><input type="checkbox" id="fm"> avec e-mail</label>
<a class="b" href="/admin/gazette?t=${t}&apercu=mail1&type=${t === "assos" ? "asso" : "commerce"}" target="_blank">👁️ Voir le 1er mail</a><a class="b" href="/admin/gazette?t=${t}&apercu=relance&type=${t === "assos" ? "asso" : "commerce"}" target="_blank">👁️ Voir la relance</a></div>
<div id="li"></div><div class="pr-p" id="pg"></div></div>
<div class="dr" id="dr" hidden><div><button class="b x" type="button" id="drx" style="position:absolute;right:22px;top:20px">✕</button><div id="drc"></div></div></div>
<div class="apm" id="apm" hidden><div><div class="row" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font:800 16px Figtree">Aperçu du mail</b><button class="b" type="button" onclick="document.getElementById('apm').hidden=true">Fermer</button></div><iframe id="api" style="width:100%;height:70vh;border:0"></iframe></div></div>
<script>
var D=${data}.map(function(a){return{cle:a[0],nom:a[1],sect:a[2],commune:a[3],rue:a[4],tel:a[5],email:a[6],site:a[7],etat:a[8],att:a[9],fiche:a[10],mail1:a[11],relance:a[12],nb:a[13],note:a[14],hist:a[15],type:a[16]}}),T=${JSON.stringify(t)},G=${JSON.stringify(GUIDE)},F=[],P=1,K="",PER=60;
var LB={valide:"✓ Fiche validée",attente:"⏳ Fiche à valider",invite:"✉️ Mail envoyé",relance:"🔁 Relancé",neuf:"Pas encore contacté",refus:"Ne veut pas",stop:"Désinscrit"};
function e(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function N(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")}
function v(id){var x=document.getElementById(id);return x?(x.type==="checkbox"?x.checked:x.value):""}
function dt(s){if(!s)return"";var d=s.slice(0,10).split("-");return d[2]+"/"+d[1]}
function st(r){var t=LB[r.etat];if(r.etat==="invite")t+=" le "+dt(r.mail1);if(r.etat==="relance")t+=" le "+dt(r.relance);return'<span class="st '+r.etat+'">'+e(t)+"</span>"}
function mob(t){t=String(t||"").replace(/[^0-9+]/g,"").replace(/^\\+33/,"0").replace(/^0033/,"0");return /^0[67][0-9]{8}$/.test(t)?t:""}
function lienI(r){return r.type==="asso"?G+"/proposer?type=asso&nom="+encodeURIComponent(r.nom):G+"/proposer?type=revendiquer&nom="+encodeURIComponent(r.nom)+"&adresse="+encodeURIComponent(r.rue||"")+"&siret="+encodeURIComponent(r.cle)}
function smsTxt(r){return"Bonjour, un nouveau guide local débarque : Kokoricool Vendôme. "+(r.type==="asso"?"Votre asso y a sa page, vos actus et événements publiés en illimité":"Votre commerce y a sa page, vous y publiez vos promos et offres")+", et nous la diffusons régulièrement sur le site et sur Facebook. 100 % gratuit, juste un coup de pouce pour votre visibilité. Inscription en 2 min : "+lienI(r)+" — L'équipe Kokoricool Vendôme"}
function smsA(r,i){var m=mob(r.tel);return m?'<a class="b go" data-sms="'+i+'" href="sms:'+m+'?&body='+encodeURIComponent(smsTxt(r))+'">📱 Inviter par SMS</a>':""}
function voir(r){return r.type==="asso"?G+"/#assos":G+"/?c="+encodeURIComponent(r.cle)+"#commercants"}
function bouton(r,i){if(r.etat==="valide")return'<a class="b" href="'+voir(r)+'" target="_blank">Voir sa page ↗</a>';if(r.etat==="attente")return'<a class="b nv" href="'+G+"/valider/"+r.att+'" target="_blank">Valider la fiche</a>';if(r.etat==="refus"||r.etat==="stop")return"";if(!r.email)return smsA(r,i)||(r.tel?'<a class="b" href="tel:'+e(r.tel.replace(/\\s/g,""))+'">📞 Appeler</a>':'<button class="b" data-o="'+i+'">+ Ajouter l\\'e-mail</button>');if(r.etat==="neuf")return'<button class="b go" data-m="mail1" data-i="'+i+'">✉️ Envoyer le 1er mail</button>';return'<button class="b go" data-m="relance" data-i="'+i+'">🔁 Relancer</button>'}
function kpi(){var c={valide:0,attente:0,invite:0,relance:0,neuf:0,refus:0};D.forEach(function(r){if(v("fc")&&r.commune!==v("fc"))return;if(v("ft")&&r.type!==v("ft"))return;c[r.etat==="stop"?"refus":r.etat]++});var it=[["valide","k-ok","Fiches validées"],["attente","k-at","Fiches à valider"],["invite","k-in","Mail envoyé"],["relance","k-re","Relancés"],["neuf","k-ne","Pas encore contactés"],["refus","k-no","Ne veulent pas"]];document.getElementById("kp").innerHTML=it.map(function(x){return'<button type="button" data-k="'+x[0]+'" class="'+x[1]+(K===x[0]?" on":"")+'"><b>'+c[x[0]]+"</b><span>"+x[2]+"</span></button>"}).join("")}
var ORD={attente:0,neuf:1,invite:2,relance:3,valide:4,refus:5,stop:6};
function filtre(){var q=N(v("q")).split(/\\s+/).filter(Boolean);F=D.map(function(r,i){r.i=i;return r}).filter(function(r){var h=N(r.nom+" "+r.sect+" "+r.commune+" "+r.rue+" "+r.email);return q.every(function(w){return h.indexOf(w)>=0})&&(!v("fc")||r.commune===v("fc"))&&(!v("ft")||r.type===v("ft"))&&(!v("fs")||r.sect===v("fs"))&&(!v("fm")||r.email)&&(!K||r.etat===K||(K==="refus"&&r.etat==="stop"))});F.sort(function(a,b){return(ORD[a.etat]-ORD[b.etat])||((b.email?1:0)-(a.email?1:0))||(a.commune==="Vendôme"?0:1)-(b.commune==="Vendôme"?0:1)||a.nom.localeCompare(b.nom,"fr")});P=1;dessine()}
function dessine(){var pages=Math.max(1,Math.ceil(F.length/PER));if(P>pages)P=pages;var h=F.slice((P-1)*PER,P*PER).map(function(r){return'<div class="pr-r"><div><b>'+e(r.nom)+"</b><small>"+e([r.sect,r.commune].filter(Boolean).join(" · "))+(r.email?" · ✉️ "+e(r.email):"")+'</small></div><div class="stc">'+st(r)+'</div><div class="ac"><button class="b" data-o="'+r.i+'">Ouvrir</button>'+bouton(r,r.i)+"</div></div>"}).join("")||'<p style="padding:24px;text-align:center;color:#5a6680">Aucune ligne.</p>';document.getElementById("li").innerHTML=h;document.getElementById("pg").innerHTML=pages>1?'<button class="b" data-p="'+(P-1)+'"'+(P<=1?" disabled":"")+'>‹ Précédent</button><span style="font:700 14px Figtree;align-self:center">Page '+P+" / "+pages+" · "+F.length+' lignes</span><button class="b" data-p="'+(P+1)+'"'+(P>=pages?" disabled":"")+">Suivant ›</button>":'<span style="font:700 14px Figtree;color:#5a6680">'+F.length+" ligne"+(F.length>1?"s":"")+"</span>"}
function toast(m,err){var t=document.createElement("div");t.className="toast"+(err?" err":"");t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},3200)}
function api(o){return fetch(location.pathname+location.search,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(o)}).then(function(r){return r.json()}).catch(function(){return{ok:false,err:"Pas de connexion"}})}
function envoyer(i,m,btn){var r=D[i];if(!confirm((m==="mail1"?"Envoyer le 1er mail":"Envoyer la relance")+" à « "+r.nom+" » ("+r.email+") ?"))return;if(btn){btn.disabled=true;btn.textContent="Envoi…"}api({a:m,cle:r.cle}).then(function(x){if(!x.ok){toast(x.err||"Erreur",1);if(btn){btn.disabled=false;btn.textContent=m==="mail1"?"✉️ Envoyer le 1er mail":"🔁 Relancer"}return}var n=new Date().toISOString().slice(0,16).replace("T"," ");if(m==="mail1"){r.mail1=n;r.etat="invite"}else{r.relance=n;r.etat="relance"}r.nb++;r.hist+=n+" "+(m==="mail1"?"1er mail envoyé à ":"Relance envoyée à ")+r.email+"\\n";toast("✓ Mail envoyé à "+r.nom);kpi();dessine();if(!document.getElementById("dr").hidden)ouvrir(i)})}
function ouvrir(i){var r=D[i],typ=r.type==="asso"?"asso":"commerce";var h="<h2>"+e(r.nom)+"</h2><div>"+st(r)+"</div><dl>"+(r.sect?"<dt>"+(r.type==="asso"?"Famille":"Métier")+"</dt><dd>"+e(r.sect)+"</dd>":"")+"<dt>Adresse</dt><dd>"+e([r.rue,r.commune].filter(Boolean).join(", ")||"—")+"</dd>"+(r.tel?'<dt>Téléphone</dt><dd><a href="tel:'+e(r.tel.replace(/\\s/g,""))+'">'+e(r.tel)+"</a></dd>":"")+(r.site?'<dt>Site</dt><dd><a href="'+e(r.site)+'" target="_blank">'+e(r.site.replace(/^https?:\\/\\//,""))+"</a></dd>":"")+"</dl>";
h+='<div class="bloc"><b style="font:800 15px Figtree">E-mail</b><div class="row"><input id="dem" type="email" value="'+e(r.email)+'" placeholder="adresse@exemple.fr" style="flex:1"><button class="b" type="button" id="dems">Enregistrer</button></div></div>';
var act="";if(r.etat==="valide")act='<a class="b nv" href="'+voir(r)+'" target="_blank">Voir sa page ↗</a>'+(r.fiche?'<a class="b" href="'+G+"/ma-fiche/"+r.fiche+'" target="_blank">🔑 Sa fiche privée</a>':"");else if(r.etat==="attente")act='<a class="b nv" href="'+G+"/valider/"+r.att+'" target="_blank">Valider la fiche</a>';else if(r.etat==="refus"||r.etat==="stop")act='<button class="b" type="button" data-a="reprendre">Remettre dans la liste</button>';else act=(r.etat==="neuf"?'<button class="b go" type="button" data-dm="mail1">✉️ Envoyer le 1er mail</button>':'<button class="b go" type="button" data-dm="relance">🔁 Relancer</button>')+'<button class="b" type="button" data-a="refus">Ne veut pas</button>';
if(r.etat!=="valide"&&r.etat!=="attente"&&r.etat!=="refus"&&r.etat!=="stop")act+=smsA(r,i);
h+='<div class="bloc"><b style="font:800 15px Figtree">Actions</b><div class="row">'+act+'</div><div class="row"><button class="b" type="button" data-ap="'+(r.etat==="invite"||r.etat==="relance"?"relance":"mail1")+'">👁️ Voir le mail</button><a class="b" href="'+voir(r)+'" target="_blank">Sur le site ↗</a></div></div>';
h+='<div class="bloc"><b style="font:800 15px Figtree">Note</b><textarea id="dno" placeholder="Ex. : rappeler mardi, gérante = Sophie…">'+e(r.note)+'</textarea><div class="row"><button class="b" type="button" id="dnos">Enregistrer la note</button></div></div>';
h+='<div class="bloc"><b style="font:800 15px Figtree">Suivi</b><div class="hist">'+(e(r.hist.trim())||"Aucune action pour l\\'instant.")+"</div></div>";
var c=document.getElementById("drc");c.innerHTML=h;c.dataset.i=i;document.getElementById("dr").hidden=false;
document.getElementById("dems").onclick=function(){var m=v("dem").trim();api({a:"email",cle:r.cle,email:m}).then(function(x){if(!x.ok)return toast(x.err,1);r.email=m.toLowerCase();if(x.ch)r.hist+=new Date().toISOString().slice(0,16).replace("T"," ")+" E-mail ajouté : "+r.email+"\\n";toast("✓ E-mail enregistré");dessine();ouvrir(i)})};
document.getElementById("dnos").onclick=function(){var n=v("dno");api({a:"note",cle:r.cle,note:n}).then(function(x){if(!x.ok)return toast(x.err,1);r.note=n;toast("✓ Note enregistrée")})}}
document.addEventListener("click",function(ev){var b=ev.target.closest("[data-k]");if(b&&b.closest("#kp")){K=K===b.dataset.k?"":b.dataset.k;kpi();filtre();return}
b=ev.target.closest("[data-sms]");if(b){var rs=D[+b.dataset.sms];api({a:"sms",cle:rs.cle}).then(function(x){if(!x.ok)return;var n=new Date().toISOString().slice(0,16).replace("T"," ");if(!rs.mail1){rs.mail1=n;rs.etat="invite"}rs.hist+=n+" 📱 Invitation par SMS (envoyée depuis ton téléphone)\\n";kpi();dessine()});return}
b=ev.target.closest("[data-o]");if(b)return ouvrir(+b.dataset.o);b=ev.target.closest("[data-m]");if(b)return envoyer(+b.dataset.i,b.dataset.m,b);b=ev.target.closest("[data-p]");if(b&&!b.disabled){P=+b.dataset.p;dessine();scrollTo(0,0);return}
var i=+document.getElementById("drc").dataset.i,r=D[i];b=ev.target.closest("[data-dm]");if(b)return envoyer(i,b.dataset.dm,b);
b=ev.target.closest("[data-ap]");if(b){document.getElementById("api").src="/admin/gazette?t="+T+"&apercu="+b.dataset.ap+"&type="+(r.type==="asso"?"asso":"commerce")+"&nom="+encodeURIComponent(r.nom)+"&cle="+encodeURIComponent(r.cle);document.getElementById("apm").hidden=false;return}
b=ev.target.closest("[data-a]");if(b){var a=b.dataset.a;if(a==="refus"&&!confirm("Marquer « "+r.nom+" » comme « ne veut pas » ? Il ne recevra plus de mail."))return;api({a:a,cle:r.cle}).then(function(x){if(!x.ok)return toast(x.err,1);r.etat=a==="refus"?"refus":(r.relance?"relance":r.mail1?"invite":"neuf");kpi();dessine();ouvrir(i)});return}
if(ev.target.id==="drx"||ev.target.id==="dr")document.getElementById("dr").hidden=true});
document.addEventListener("keydown",function(ev){if(ev.key==="Escape"){document.getElementById("dr").hidden=true;document.getElementById("apm").hidden=true}});
["q","fc","ft","fs","fm"].forEach(function(id){var x=document.getElementById(id);if(x)x.addEventListener("input",function(){if(id==="fc"||id==="ft")kpi();filtre()})});
kpi();filtre();
</script>`);
}

// ===== Suivi Brevo (Karl, 10/12/2026 : voir qui ouvre, qui clique) =====
// Brevo envoie chaque événement des mails de démarchage (tag demarchage-vendome) sur /api/brevo-hook?k=<clé>.
// La clé est tirée du secret SESSION_SECRET (jamais écrite dans le code).
export async function cleHook(env) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("brevo-hook|" + (env.SESSION_SECRET || "")));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 24);
}
const EVT = {
  opened: ["👀 A ouvert le mail", 0], unique_opened: ["👀 A ouvert le mail", 0], uniqueOpened: ["👀 A ouvert le mail", 0],
  click: ["👆 A cliqué sur le lien", 0],
  hard_bounce: ["⚠️ Adresse invalide (mail non reçu)", 0], hardBounce: ["⚠️ Adresse invalide (mail non reçu)", 0],
  invalid_email: ["⚠️ Adresse invalide (mail non reçu)", 0], invalid: ["⚠️ Adresse invalide (mail non reçu)", 0],
  blocked: ["⚠️ Mail bloqué (non reçu)", 0],
  soft_bounce: ["⚠️ Boîte pleine ou injoignable pour l'instant", 0], softBounce: ["⚠️ Boîte pleine ou injoignable pour l'instant", 0],
  spam: ["🚫 A classé le mail en indésirable", 1], complaint: ["🚫 A classé le mail en indésirable", 1],
  unsubscribed: ["S'est désinscrit", 1],
};
export async function brevoHook(env, request, url) {
  const ok = new Response("ok");
  if (url.searchParams.get("k") !== await cleHook(env)) return new Response("non", { status: 403 });
  let d; try { d = await request.json(); } catch (e) { return ok; }
  for (const ev of Array.isArray(d) ? d : [d]) {
    const tags = [].concat(ev.tags || [], ev.tag || []).map(String);
    if (!tags.some((t) => t.includes("demarchage-vendome"))) continue;
    const m = EVT[ev.event]; const email = String(ev.email || "").trim().toLowerCase();
    if (!m || !email) continue;
    await schema(env);
    const rows = (await env.DB.prepare("SELECT cle, hist FROM crm WHERE lower(email) = ?").bind(email).all()).results || [];
    const j = new Date().toISOString().slice(0, 16).replace("T", " ");
    for (const r of rows) {
      // Une ouverture / un clic : noté une fois par jour au plus (Apple Mail ouvre parfois tout seul).
      if (/ouvert|cliqué/.test(m[0]) && String(r.hist || "").split("\n").some((l) => l.startsWith(j.slice(0, 10)) && l.includes(m[0]))) continue;
      await env.DB.prepare(`UPDATE crm SET ${m[1] ? "stop = 1, " : ""}maj = datetime('now'), hist = COALESCE(hist,'') || ? WHERE cle = ?`).bind(j + " " + m[0] + "\n", r.cle).run().catch(() => {});
    }
  }
  return ok;
}
// Crée le branchement chez Brevo (une seule fois, sans doublon).
export async function brancherBrevo(env, base) {
  if (!env.BREVO_API_KEY) return { ok: false, err: "BREVO_API_KEY manquante" };
  const H = { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" };
  const urlH = base + "/api/brevo-hook?k=" + await cleHook(env);
  const l = await (await fetch("https://api.brevo.com/v3/webhooks?type=transactional", { headers: H })).json().catch(() => ({}));
  const deja = (l.webhooks || []).find((w) => String(w.url || "").startsWith(base + "/api/brevo-hook"));
  if (deja) return { ok: true, deja: true, id: deja.id, events: deja.events };
  const r = await fetch("https://api.brevo.com/v3/webhooks", { method: "POST", headers: H, body: JSON.stringify({ url: urlH, description: "Kokoricool Vendôme : suivi du démarchage", type: "transactional", events: ["opened", "uniqueOpened", "click", "hardBounce", "softBounce", "invalid", "blocked", "spam", "unsubscribed"] }) });
  return { ok: r.ok, status: r.status, rep: await r.text() };
}

// ===== E-mails publiés sur le site de l'entreprise (Karl, 10/12/2026 : « solutionne ça ») =====
// Pour chaque commerce / artisan qui a un site et pas d'e-mail : on lit sa page d'accueil puis sa page contact ou mentions légales,
// et on garde l'adresse de contact qu'il publie lui-même (de préférence sur son propre nom de domaine). 12 sites par passage.
const MAIL_RE = /[a-z0-9][a-z0-9._%+-]{0,60}@[a-z0-9.-]{2,80}\.[a-z]{2,10}/gi;
const MAIL_NON = /(^adresse@|^prenom|^nom\.|@mail\.fr$|@email\.|@domaine|@votre|@site\.|noreply|no-reply|ne-pas-repondre|example|exemple|domain|votre|email@|nom@|wix|sentry|wordpress|godaddy|squarespace|jimdo|ovh\.|o2switch|ionos|png|jpe?g|gif|webp|svg|\.js$|\.css$|cnil|dpo@|rgpd@|privacy|abuse@|webmaster@(?:ovh|ionos))/i;
async function lirePage(u) {
  try {
    const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (compatible; KokoricoolVendome/1.0; +https://vendome.kokoricool.fr)" }, redirect: "follow", signal: AbortSignal.timeout(8000) });
    if (!r.ok || !/html/.test(r.headers.get("content-type") || "")) return "";
    return (await r.text()).slice(0, 400000);
  } catch (e) { return ""; }
}
function mailsDe(html) {
  const t = html.replace(/&#64;|&#x40;|\[at\]|\(at\)| arobase /gi, "@").replace(/&#46;|\[dot\]|\(dot\)/gi, ".");
  return [...new Set((t.match(MAIL_RE) || []).map((m) => m.toLowerCase().replace(/^mailto:/, "").replace(/\.+$/, "")))].filter((m) => !MAIL_NON.test(m));
}
export async function robotMailsSites(env, n = 12) {
  await schema(env);
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS demarchage (siret TEXT PRIMARY KEY, nom TEXT, genre TEXT, secteur TEXT, commune TEXT, tel TEXT, email TEXT, site TEXT, statut TEXT NOT NULL DEFAULT 'a_inviter', historique TEXT, cree_le TEXT NOT NULL DEFAULT (datetime('now')), maj TEXT NOT NULL DEFAULT (datetime('now')))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS mails_sites (siret TEXT PRIMARY KEY, essai TEXT, trouve TEXT)").run();
  const L = (await env.DB.prepare(`SELECT c.siret, c.nom, c.commune, COALESCE(NULLIF(c.site,''), d.site) site FROM commerces c LEFT JOIN demarchage d ON d.siret = c.siret
    WHERE COALESCE(NULLIF(c.site,''), d.site) LIKE 'http%' AND COALESCE(c.masque,0) = 0 AND c.ville = 'vendome'
      AND c.siret NOT IN (SELECT siret FROM mails_sites WHERE essai > datetime('now','-30 days'))
      AND c.siret NOT IN (SELECT siret FROM demarchage WHERE email LIKE '%@%')
      AND COALESCE(NULLIF(c.site,''), d.site) NOT LIKE '%facebook.%' AND COALESCE(NULLIF(c.site,''), d.site) NOT LIKE '%instagram.%' AND COALESCE(NULLIF(c.site,''), d.site) NOT LIKE '%pagesjaunes%' AND COALESCE(NULLIF(c.site,''), d.site) NOT LIKE '%google.%'
    ORDER BY (c.commune LIKE 'Vend%me') DESC, c.siret LIMIT ?`).bind(n).all()).results || [];
  let trouves = 0;
  for (const c of L) {
    let dom = ""; try { dom = new URL(c.site).hostname.replace(/^www\./, ""); } catch (e) {}
    const acc = await lirePage(c.site);
    let M = mailsDe(acc);
    if (!M.length && acc) {
      const liens = [...acc.matchAll(/href=["']([^"'#]+)["']/gi)].map((m) => m[1]).filter((h) => /contact|mentions|legal|a-propos|qui-sommes/i.test(h)).slice(0, 2);
      for (const h of liens) { let u; try { u = new URL(h, c.site).href; } catch (e) { continue; } M = mailsDe(await lirePage(u)); if (M.length) break; }
    }
    // Seulement l'adresse au nom du site, ou une boîte classique publiée sur le site du commerce (jamais l'adresse d'un autre magasin de la chaîne)
    const lab = (h) => { const p = String(h).split("."); return p.length > 1 ? p[p.length - 2] : h; };
    const GEN = /@(orange|wanadoo|gmail|laposte|free|sfr|neuf|hotmail|outlook|live|yahoo|mailo|icloud|aol|bbox|numericable)\./;
    const chaine = /magasins?[./]|\/(opticien|agence|magasin|store|boutique)s?\//i.test(c.site); // page d'un magasin sur le site national : l'adresse trouvée est souvent celle d'un autre magasin
    const okM = chaine ? [] : M.filter((m) => (dom && lab(m.split("@")[1]) === lab(dom)) || GEN.test(m));
    const best = okM.find((m) => /^(contact|info|bonjour|hello|accueil)@/.test(m)) || okM[0] || "";
    await env.DB.prepare("INSERT INTO mails_sites (siret, essai, trouve) VALUES (?, datetime('now'), ?) ON CONFLICT(siret) DO UPDATE SET essai = excluded.essai, trouve = excluded.trouve").bind(c.siret, best || null).run();
    if (best) {
      trouves++;
      await env.DB.prepare(`INSERT INTO demarchage (siret, nom, commune, email, site, historique) VALUES (?,?,?,?,?,?)
        ON CONFLICT(siret) DO UPDATE SET email = COALESCE(demarchage.email, excluded.email), site = COALESCE(demarchage.site, excluded.site), maj = datetime('now')`)
        .bind(c.siret, c.nom, c.commune, best, c.site, "E-mail publié sur son site").run();
      await env.DB.prepare("INSERT INTO crm (cle, hist) VALUES (?, '') ON CONFLICT(cle) DO NOTHING").bind(c.siret).run();
      await env.DB.prepare("UPDATE crm SET hist = COALESCE(hist,'') || ? WHERE cle = ?").bind(new Date().toISOString().slice(0, 16).replace("T", " ") + " 🔎 E-mail trouvé sur son site : " + best + "\n", c.siret).run();
    }
  }
  const reste = (await env.DB.prepare(`SELECT COUNT(*) n FROM commerces c LEFT JOIN demarchage d ON d.siret = c.siret WHERE COALESCE(NULLIF(c.site,''), d.site) LIKE 'http%' AND COALESCE(c.masque,0)=0 AND c.ville='vendome' AND c.siret NOT IN (SELECT siret FROM mails_sites) AND c.siret NOT IN (SELECT siret FROM demarchage WHERE email LIKE '%@%')`).first()).n;
  return { lus: L.length, trouves, reste };
}

// ===== Encore plus d'e-mails (Karl, 10/12/2026 : « cherche encore ») =====
const GENM = /@(orange|wanadoo|gmail|laposte|free|sfr|neuf|hotmail|outlook|live|yahoo|mailo|icloud|aol|bbox|numericable)\./;
const N1 = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\b(sarl|sas|sasu|eurl|sa|snc|ets|etablissements|entreprise)\b/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const chif = (t) => String(t || "").replace(/\D/g, "").replace(/^33/, "0").slice(-10);
async function ajouterMail(env, siret, nom, commune, email, site, origine) {
  const ex = await env.DB.prepare("SELECT email FROM demarchage WHERE siret = ?").bind(siret).first();
  if (ex && ex.email) return false;
  await env.DB.prepare(`INSERT INTO demarchage (siret, nom, commune, email, site, historique) VALUES (?,?,?,?,?,?)
    ON CONFLICT(siret) DO UPDATE SET email = COALESCE(demarchage.email, excluded.email), site = COALESCE(demarchage.site, excluded.site), maj = datetime('now')`).bind(siret, nom, commune, email, site || null, origine).run();
  await env.DB.prepare("INSERT INTO crm (cle, hist) VALUES (?, '') ON CONFLICT(cle) DO NOTHING").bind(siret).run();
  await env.DB.prepare("UPDATE crm SET hist = COALESCE(hist,'') || ? WHERE cle = ?").bind(new Date().toISOString().slice(0, 16).replace("T", " ") + " 🔎 " + origine + " : " + email + "\n", siret).run();
  return true;
}

// 1) Pages « artisans / commerçants » des mairies qui publient les e-mails : chaque e-mail est rattaché à l'entreprise par son téléphone ou son nom écrits juste avant.
const PAGES_MAIRIES = [
  ["Azé", "https://www.aze-41.fr/artisans-entreprises/"], ["Azé", "https://www.aze-41.fr/commercants/"],
  ["Villiersfaux", "https://villiersfaux.fr/vivre-a-villiersfaux/commerces-et-artisans/"], ["Pezou", "https://pezou.fr/fr/rb/1017122/commercants-artisans-entrepreneurs-2"],
];
export async function mailsMairies(env) {
  await schema(env);
  let lus = 0, ajoutes = 0, sans = 0;
  for (const [commune, u] of PAGES_MAIRIES) {
    const html = await lirePage(u); if (!html) continue;
    const txt = html.replace(/<[^>]+>/g, " ").replace(/&#0?38;/g, "&").replace(/&#8211;/g, "-").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ");
    const C = (await env.DB.prepare("SELECT c.siret, c.nom, c.enseigne, c.tel, d.tel dtel FROM commerces c LEFT JOIN demarchage d ON d.siret = c.siret WHERE c.ville = 'vendome' AND c.commune = ? AND COALESCE(c.masque,0) = 0").bind(commune).all()).results || [];
    for (const m of txt.matchAll(/[a-z0-9][a-z0-9._%+-]{0,60}@[a-z0-9.-]{2,80}\.[a-z]{2,10}/gi)) {
      const mail = m[0].toLowerCase(); if (MAIL_NON.test(mail) || /mairie|commune|aze-41/.test(mail)) continue;
      lus++;
      const avant = txt.slice(Math.max(0, m.index - 260), m.index);
      const bloc = avant.split(/@[a-z0-9.-]+\.[a-z]{2,10}/i).pop(); // seulement depuis l'e-mail précédent
      const tels = (bloc.match(/0\d(?:[\s.]?\d\d){4}/g) || []).map(chif);
      const nb = " " + N1(bloc) + " ";
      const c = C.find((c) => tels.length && [chif(c.tel), chif(c.dtel)].some((t) => t.length === 10 && tels.includes(t)))
        || C.find((c) => { const mots = N1(c.enseigne || c.nom).split(" ").filter((w) => w.length >= 4); return mots.length && mots.every((w) => nb.includes(" " + w + " ")); });
      if (!c) { sans++; continue; }
      if (await ajouterMail(env, c.siret, c.enseigne || c.nom, commune, mail, null, "E-mail publié par la mairie de " + commune)) ajoutes++;
    }
  }
  return { lus, ajoutes, non_rapproches: sans };
}

// 2) Deviner le site d'un commerce dont on ne connaît ni site ni e-mail (nom.fr, nom.com, nom-commune.fr…) :
// le site n'est retenu que s'il cite la commune ET (le téléphone du commerce ou son nom), jamais une page « domaine à vendre ».
export async function robotDevineSites(env, n = 6) {
  await schema(env);
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS sites_devines (siret TEXT PRIMARY KEY, essai TEXT, site TEXT)").run();
  const L = (await env.DB.prepare(`SELECT c.siret, c.nom, c.enseigne, c.commune, COALESCE(NULLIF(c.tel,''), d.tel) tel FROM commerces c LEFT JOIN demarchage d ON d.siret = c.siret
    WHERE c.ville = 'vendome' AND COALESCE(c.masque,0) = 0 AND COALESCE(NULLIF(c.site,''), d.site) IS NULL AND COALESCE(d.email,'') NOT LIKE '%@%'
      AND (c.ei = 0 OR COALESCE(c.enseigne,'') <> '') AND c.siret NOT IN (SELECT siret FROM sites_devines)
    ORDER BY (c.commune LIKE 'Vend%me') DESC, c.siret LIMIT ?`).bind(n).all()).results || [];
  let trouves = 0, mails = 0;
  for (const c of L) {
    const nom = N1(c.enseigne || c.nom), b = nom.replace(/ /g, ""), h = nom.replace(/ /g, "-"), co = N1(c.commune || "vendome").replace(/ /g, "-");
    let site = "";
    if (b.length >= 6 && !/^(boulangerie|restaurant|coiffure|pharmacie|garage|boucherie|tabac|fleuriste|pizzeria|plomberie|electricite|maconnerie|menuiserie|peinture)$/.test(b)) {
      const cand = [...new Set([b + ".fr", h + ".fr", b + ".com", h + "-" + co + ".fr"])].slice(0, 4);
      for (const d of cand) {
        const html = await lirePage("https://" + d + "/"); if (!html) continue;
        const t = N1(html.replace(/<[^>]+>/g, " ")), dig = html.replace(/\D/g, "");
        if (/domaine (est )?a vendre|this domain|parked|sedo|buy this|nom de domaine.*disponible/.test(t)) continue;
        const okCom = t.includes(N1(c.commune || "vendome")), okTel = chif(c.tel).length === 10 && dig.includes(chif(c.tel).slice(1)), okNom = t.includes(nom);
        if (okCom && (okTel || okNom)) { site = "https://" + d + "/"; break; }
      }
    }
    await env.DB.prepare("INSERT OR REPLACE INTO sites_devines (siret, essai, site) VALUES (?, datetime('now'), ?)").bind(c.siret, site || null).run();
    if (!site) continue;
    trouves++;
    await env.DB.prepare(`INSERT INTO demarchage (siret, nom, commune, site, historique) VALUES (?,?,?,?,?) ON CONFLICT(siret) DO UPDATE SET site = COALESCE(demarchage.site, excluded.site), maj = datetime('now')`).bind(c.siret, c.enseigne || c.nom, c.commune, site, "Site retrouvé").run();
  }
  const reste = (await env.DB.prepare(`SELECT COUNT(*) n FROM commerces c LEFT JOIN demarchage d ON d.siret = c.siret WHERE c.ville = 'vendome' AND COALESCE(c.masque,0) = 0 AND COALESCE(NULLIF(c.site,''), d.site) IS NULL AND COALESCE(d.email,'') NOT LIKE '%@%' AND (c.ei = 0 OR COALESCE(c.enseigne,'') <> '') AND c.siret NOT IN (SELECT siret FROM sites_devines)`).first()).n;
  return { essayes: L.length, sites_trouves: trouves, reste };
}
