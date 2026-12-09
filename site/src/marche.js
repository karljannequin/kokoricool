// « On marche ensemble ? » (Karl, 04/12/2026) : quelqu'un propose une marche (quand, où), ceux qui veulent marcher à plusieurs sont prévenus par e-mail.
// Garde-fous : le proposeur confirme son e-mail avant publication (anti-abus), les marcheurs s'inscrivent avec double confirmation (RGPD),
// lien de désinscription dans chaque e-mail, seul le prénom est affiché, jamais l'e-mail ni le téléphone.
import { tete, ENTETE, PIED, esc, JOURS, MOIS } from "./une.js";

const BASE = "/vendome";
const DDL = [
  `CREATE TABLE IF NOT EXISTS marches (id INTEGER PRIMARY KEY AUTOINCREMENT, jeton TEXT UNIQUE NOT NULL, ville TEXT NOT NULL DEFAULT 'vendome', prenom TEXT, email TEXT,
    quand TEXT NOT NULL, lieu TEXT NOT NULL, parcours TEXT, niveau TEXT, message TEXT, statut TEXT NOT NULL DEFAULT 'attente', cree_le TEXT NOT NULL DEFAULT (datetime('now')), envoye INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS marcheurs (email TEXT PRIMARY KEY, ville TEXT NOT NULL DEFAULT 'vendome', prenom TEXT, jeton TEXT UNIQUE NOT NULL, actif INTEGER NOT NULL DEFAULT 0, cree_le TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS marche_inscrits (marche_id INTEGER NOT NULL, email TEXT NOT NULL, prenom TEXT, cree_le TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (marche_id, email))`,
];
let schemaFait = false;
export async function schemaMarche(env) {
  if (schemaFait) return; for (const q of DDL) await env.DB.prepare(q).run();
  // Profils des marcheurs + durée de la marche (Karl, 06/12/2026)
  for (const q of ["ALTER TABLE marches ADD COLUMN duree TEXT", "ALTER TABLE marcheurs ADD COLUMN age INTEGER", "ALTER TABLE marcheurs ADD COLUMN photo TEXT", "ALTER TABLE marcheurs ADD COLUMN traits TEXT", "ALTER TABLE marcheurs ADD COLUMN compte INTEGER NOT NULL DEFAULT 0", "ALTER TABLE marcheurs ADD COLUMN profil_le TEXT"]) { try { await env.DB.prepare(q).run(); } catch (e) {} }
  schemaFait = true;
}
export const TRAITS = ["Bavard(e)", "Plutôt calme", "Rigolo(te)", "Amoureux(se) de la nature", "Curieux(se) d'histoire", "Photographe amateur", "Je viens avec mon chien", "Sportif(ve)", "Bon vivant", "Lève-tôt", "Nouveau / nouvelle dans le coin", "Jeune retraité(e)"];
export const DUREES = ["Environ 30 min", "Environ 1 h", "Environ 1 h 30", "Environ 2 h", "Environ 3 h", "La demi-journée"];
const avatar = (prenom, photo, cl = "mk-a") => photo ? `<img class="${cl}" src="/visuel/${esc(photo)}" alt="${esc(prenom)}" loading="lazy">` : `<i class="${cl}">${esc(String(prenom || "?").trim().charAt(0).toUpperCase())}</i>`;
// Un marcheur = son e-mail : on crée la fiche si besoin, on renvoie son jeton (lien privé de profil)
async function marcheur(env, email, prenom) {
  await env.DB.prepare("INSERT OR IGNORE INTO marcheurs (email, prenom, jeton) VALUES (?,?,?)").bind(email, prenom || null, jetonNeuf()).run();
  return env.DB.prepare("SELECT * FROM marcheurs WHERE email = ?").bind(email).first();
}
const lienProfil = (o, j) => `<p style="font-size:14px">👤 Votre profil de marcheur (photo, âge, caractère) : <a href="${o}${BASE}/marcheur/${j}">le compléter ou le modifier</a>. Gardez ce lien, il est personnel.</p>`;
const jetonNeuf = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
const net = (v, n = 200) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const mailOk = (m) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m);
const pa = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
const isoL = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
export const quandFr = (q) => { const d = new Date(q + ":00"); if (isNaN(d)) return q; const a = pa(), j = Math.round((new Date(d.toDateString()) - new Date(a.toDateString())) / 864e5);
  return `${j === 0 ? "Aujourd'hui" : j === 1 ? "Demain" : `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`} à ${d.getHours()} h ${String(d.getMinutes()).padStart(2, "0")}`.replace(" h 00", " h"); };

async function mail(env, to, sujet, html) {
  if (!env.BREVO_API_KEY) return false;
  const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "Kokoricool Vendôme", email: env.EXPEDITEUR_EMAIL || env.ALERTE_EMAIL }, to: [{ email: to }], subject: sujet,
      htmlContent: `<div style="font-family:Arial,sans-serif;color:#0b1a3f;font-size:16px;line-height:1.5;max-width:560px">${html}<p style="font-size:12px;color:#888;margin-top:24px">Kokoricool Vendôme, le guide positif de votre ville, offert par Kokoricool.</p></div>` }) }).catch(() => null);
  return !!(r && r.ok);
}
const bouton = (u, t) => `<p><a href="${u}" style="display:inline-block;background:#0b1a3f;color:#fff;padding:12px 20px;border-radius:99px;text-decoration:none;font-weight:bold">${t}</a></p>`;

// ---------- Le bloc de Kokoricool Vendôme ----------
export async function marchesProchaines(env) {
  try {
    await schemaMarche(env);
    const { results } = await env.DB.prepare(`SELECT m.id, m.jeton, m.prenom, m.quand, m.lieu, m.parcours, m.niveau, m.duree, m.message, (SELECT COUNT(*) FROM marche_inscrits i WHERE i.marche_id = m.id) n,
      (SELECT GROUP_CONCAT(prenom, '|') FROM (SELECT prenom FROM marche_inscrits i WHERE i.marche_id = m.id ORDER BY cree_le LIMIT 12)) noms,
      (SELECT GROUP_CONCAT(COALESCE(w.prenom, i.prenom) || '~' || COALESCE(w.photo, ''), '|') FROM (SELECT * FROM marche_inscrits i WHERE i.marche_id = m.id ORDER BY cree_le LIMIT 12) i LEFT JOIN marcheurs w ON w.email = i.email) pers,
      o.photo ophoto, o.age oage, o.traits otraits, COALESCE(o.prenom, m.prenom) oprenom
      FROM marches m LEFT JOIN marcheurs o ON o.email = m.email WHERE m.ville = 'vendome' AND m.statut = 'publie' AND m.quand >= ? ORDER BY m.quand LIMIT 12`).bind(isoL(new Date(pa().getTime() - 2 * 3600e3))).all();
    return results;
  } catch (e) { return []; }
}
export function marcheHtml(ms, parcours) {
  const opts = (parcours || []).slice(0, 60).map((p) => `<option value="${esc(p.nom)}">`).join("");
  const cartes = ms.map((m) => { const pers = String(m.pers || "").split("|").filter(Boolean).map((x) => x.split("~"));
  return `<article class="mk-c"><b>${esc(quandFr(m.quand))}</b><div class="mk-o">${avatar(m.oprenom, m.ophoto, "mk-ag")}<div><strong>${esc(m.oprenom)}${m.oage ? `, ${+m.oage} ans` : ""}</strong><small>propose la marche</small>${m.otraits ? `<div class="mk-t">${String(m.otraits).split("|").slice(0, 4).map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}</div></div>
<h4>📍 ${esc(m.lieu)}</h4>${m.duree ? `<p>⏱️ ${esc(m.duree)}</p>` : ""}${m.niveau ? `<p>💪 ${esc(m.niveau)}</p>` : ""}${m.message ? `<p class="mk-m">« ${esc(m.message)} »</p>` : ""}
<p class="mk-q"><b>${m.n + 1} partant${m.n ? "s" : ""}</b> pour l'instant</p><div class="mk-p"><span class="mk-po">${avatar(m.oprenom, m.ophoto)}${esc(m.oprenom)}</span>${pers.map(([n, ph]) => `<span>${avatar(n, ph)}${esc(n)}</span>`).join("")}${m.n > 12 ? `<span>+${m.n - 12}</span>` : ""}</div><form class="mk-j" data-id="${esc(m.jeton)}"><input name="prenom" placeholder="Votre prénom" required maxlength="40"><input name="email" type="email" placeholder="Votre e-mail" required maxlength="120"><button>Je viens ! 🙋</button></form></article>`; }).join("");
  return `<section class="mk" id="marcher"><a class="mk-ban" href="#mkprop" onclick="var d=document.getElementById('mkprop');if(d)d.open=true"><img src="/visuel/photo/mk-banniere3-900.webp?v=1" srcset="/visuel/photo/mk-banniere3-900.webp?v=1 900w, /visuel/photo/mk-banniere3.webp?v=1 1993w" sizes="(max-width:1240px) 100vw, 1200px" width="1993" height="361" alt="On va marcher ? Proposer une balade" loading="lazy"></a><h2 class="mk-h">Les marches Kokoricool : on va marcher, qui vient ?</h2><p class="mk-s">Marcher à plusieurs, papoter, découvrir un coin du Vendômois. Proposez une balade ou dites « Je viens ! » à celle d'un voisin. Gratuit, chacun à son rythme.</p>
${ms.length ? `<div class="sl mk-l">${cartes}</div>` : `<p class="mk-v">Pas encore de marche prévue : lancez la première marche Kokoricool, les voisins n'attendent que ça !</p>`}
<div class="mk-g"><details class="mk-d" id="mkprop"><summary>➕ Je propose une balade</summary><form id="mkp"><div class="mk-2"><label>Quel jour ?<input type="date" name="jour" required></label><label>Heure de départ<input type="time" name="heure" required step="300"></label></div>
<label>Rendez-vous où ?<input name="lieu" required maxlength="120" placeholder="ex. parking du Quartier Rochambeau"></label>
<div class="mk-2"><label>Durée approximative<select name="duree">${DUREES.map((d, i) => `<option${i === 1 ? " selected" : ""}>${d}</option>`).join("")}</select></label><label>Niveau<select name="niveau"><option>Tranquille, tout le monde peut venir</option><option>Bonne marche (8-12 km)</option><option>Sportif</option></select></label></div>
<label>Un petit mot pour donner envie <small>(facultatif)</small><textarea name="message" maxlength="500" rows="5" placeholder="Bonjour à tous ! Je propose une petite marche de quelques kilomètres, tranquille, pour papoter et prendre l'air. Café après pour ceux qui veulent. Qui vient ?"></textarea></label><div class="mk-2"><label>Votre prénom<input name="prenom" required maxlength="40"></label><label>Votre e-mail <small>(jamais affiché)</small><input type="email" name="email" required maxlength="120"></label></div>
<input class="hp" name="site_web" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="mk-b">Proposer ma marche</button><p class="mk-n">On vous envoie un e-mail pour confirmer, puis votre marche paraît sur Kokoricool Vendôme et les marcheurs inscrits sont prévenus. Votre e-mail n'est jamais affiché. Dans l'e-mail, un lien pour ajouter votre photo et quelques mots sur vous, si vous le souhaitez.</p></form></details>
<details class="mk-d"><summary>🔔 Prévenez-moi des prochaines marches</summary><form id="mka"><div class="mk-2"><label>Votre prénom<input name="prenom" required maxlength="40"></label><label>Votre e-mail<input type="email" name="email" required maxlength="120"></label></div><input class="hp" name="site_web" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="mk-b">Je veux être prévenu</button><p class="mk-n">Un e-mail à chaque nouvelle marche près de Vendôme, rien d'autre. Désinscription en un clic dans chaque e-mail.</p></form></details>
<details class="mk-d"><summary>👤 Mon profil de marcheur</summary><form id="mkx"><p class="mk-n" style="font-size:14px">Prénom, âge, photo, votre caractère : les autres marcheurs savent qui ils vont retrouver. Tout est facultatif. Pas de mot de passe : on vous envoie votre lien personnel par e-mail.</p><label>Votre e-mail<input type="email" name="email" required maxlength="120"></label><input class="hp" name="site_web" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="mk-b">Recevoir mon lien</button></form></details></div></section>
<script>(function(){function env(f,u,ok){f.addEventListener("submit",function(e){e.preventDefault();var b=f.querySelector("button");b.disabled=true;fetch(u,{method:"POST",body:new FormData(f)}).then(function(r){return r.json()}).then(function(j){if(j.ok){f.innerHTML='<p class="mk-ok">'+(j.msg||ok)+'</p>'}else{alert(j.erreur||"Oups, réessayez.");b.disabled=false}}).catch(function(){alert("La connexion a coupé, réessayez.");b.disabled=false})})}
var p=document.getElementById("mkp");if(p)env(p,"/api/gazette/marche/proposer","Merci ! Regardez vos e-mails pour confirmer votre marche.");var a=document.getElementById("mka");if(a)env(a,"/api/gazette/marche/alerte","Merci ! Regardez vos e-mails pour confirmer votre inscription.");var x=document.getElementById("mkx");if(x)env(x,"/api/gazette/marche/acces","C'est parti ! Regardez vos e-mails : votre lien personnel vous y attend.");
[].forEach.call(document.querySelectorAll(".mk-j"),function(f){var c=f.parentNode,pp=c.querySelector(".mk-p"),pr=f.querySelector("[name=prenom]");f.addEventListener("submit",function(){var v=pr.value.trim();if(v&&pp)setTimeout(function(){if(f.querySelector(".mk-ok")){var s=document.createElement("span");s.textContent=v;pp.appendChild(s)}},1500)});env(f,"/api/gazette/marche/venir?m="+f.dataset.id,"C'est noté, à bientôt sur le chemin ! 🙌")})})();</script>`;
}
export const MARCHE_CSS = `.mk{background:#f3f8f2;border-radius:18px;padding:12px 12px 14px;margin:18px 0}.mk-ban img{display:block;width:100%;height:auto;border-radius:12px}.mk-h{position:absolute;left:-9999px}.mk-s{margin:10px 4px 12px!important}.mk-v{margin:0 4px}.mk h3{font:800 22px "Playfair Display",serif;color:#0b1a3f;margin:0 0 4px}.mk-s{margin:0 0 12px;color:#3d4a3d}
.sl.mk-l>.mk-c{flex-basis:calc((100% - 32px)/3);background:#fff;border:1.5px solid #d6e6d3!important;border-radius:14px}.mk-c b{font:800 13px Figtree,sans-serif;color:#2e8b57;text-transform:uppercase}.mk-c h4{font:800 17px "Roboto Condensed",Figtree,sans-serif;margin:4px 0;color:#0b1a3f}.mk-c p{margin:2px 0;font-size:14px}.mk-m{font-style:italic;color:#555;white-space:pre-line;display:-webkit-box;-webkit-line-clamp:7;-webkit-box-orient:vertical;overflow:hidden}.mk-p{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 2px}.mk-p span{background:#e6f4ea;color:#1f6d3e;border-radius:99px;padding:3px 10px;font:700 12.5px Figtree,sans-serif}.mk-p span:first-child{background:#2e8b57;color:#fff}.mk-q{color:#555;margin-top:6px!important}
.mk-j{display:grid;gap:6px;margin-top:8px}.mk-j input,.mk-d input,.mk-d select{font:500 15px Figtree,sans-serif;border:1.5px solid #cfd5e2;border-radius:10px;padding:9px 10px;width:100%;box-sizing:border-box;background:#fff}
.mk-j button,.mk-b{background:#2e8b57;color:#fff;border:0;border-radius:99px;padding:10px 16px;font:800 15px Figtree,sans-serif;cursor:pointer;justify-self:start}.mk-v{color:#555}
.mk-g{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}.mk-d{background:#fff;border-radius:14px;padding:12px 14px;border:1.5px solid #d6e6d3;align-self:start}.mk-d summary{font:800 16px Figtree,sans-serif;color:#0b1a3f;cursor:pointer}
.mk-d form{display:grid;gap:10px;margin-top:12px}.mk-d label{display:grid;gap:4px;font:700 13.5px Figtree,sans-serif;color:#0b1a3f}.mk-d small{font-weight:500;color:#777}.mk-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mk-n{font-size:12.5px;color:#666;margin:0}.mk .hp{position:absolute;left:-9999px}.mk-ok{font-weight:700;color:#1f6d3e}
.mk-o{display:flex;gap:10px;align-items:center;margin:8px 0 4px}.mk-o strong{display:block;font:800 16px Figtree,sans-serif;color:#0b1a3f}.mk-o small{color:#6b7a6b;font-size:12.5px}
.mk-ag{width:52px;height:52px;border-radius:50%;object-fit:cover;flex:none;display:grid;place-items:center;background:#2e8b57;color:#fff;font:900 22px Figtree,sans-serif;font-style:normal;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.15)}
.mk-t{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.mk-t span{background:#fff4e0;color:#8a5a00;border-radius:99px;padding:2px 8px;font:700 11.5px Figtree,sans-serif}
.mk-p span{display:inline-flex;align-items:center;gap:5px}.mk-a{width:20px;height:20px;border-radius:50%;object-fit:cover;display:inline-grid;place-items:center;background:#fff;color:#1f6d3e;font:900 11px Figtree,sans-serif;font-style:normal}.mk-p span:first-child .mk-a{color:#2e8b57}
.mk-d textarea{font:500 15px/1.4 Figtree,sans-serif;border:1.5px solid #cfd5e2;border-radius:10px;padding:9px 10px;width:100%;box-sizing:border-box;resize:vertical}.mk-g{grid-template-columns:repeat(3,1fr)}
@media(max-width:980px){.mk-g{grid-template-columns:1fr 1fr}}
@media(max-width:820px){.sl.mk-l>.mk-c{flex-basis:82%}.mk-g,.mk-2{grid-template-columns:1fr}}`;

// ---------- Les API ----------
async function form(request) { try { return await request.formData(); } catch (e) { return null; } }
export async function apiMarche(env, request, action, o, alerter) {
  await schemaMarche(env);
  const fd = await form(request); if (!fd) return Response.json({ erreur: "Formulaire illisible." });
  if (net(fd.get("site_web"))) return Response.json({ ok: true });
  if (action === "profil") return profilEnregistrer(env, fd, new URL(request.url).searchParams.get("j") || "", alerter, o);
  if (action === "acces") {
    const em = net(fd.get("email"), 120).toLowerCase(); if (!mailOk(em)) return Response.json({ erreur: "Indiquez un e-mail valide." });
    // Pas plus d'un e-mail par adresse toutes les 10 minutes (anti-abus)
    const k = `mkacces:${em}`; if (await env.DB.prepare("SELECT 1 FROM cache WHERE cle = ? AND expire > ?").bind(k, Date.now()).first().catch(() => null)) return Response.json({ ok: true });
    await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES (?, '1', ?)").bind(k, Date.now() + 600e3).run().catch(() => {});
    const w = await marcheur(env, em, null);
    const ok = await mail(env, em, "Votre lien personnel : profil de marcheur", `<p>Bonjour${w.prenom ? " " + esc(w.prenom) : ""},</p><p>Voici votre lien personnel pour compléter votre profil de marcheur (prénom, âge, photo, caractère) :</p>${bouton(`${o}${BASE}/marcheur/${w.jeton}`, "Mon profil de marcheur")}<p style="font-size:13px;color:#666">Gardez cet e-mail : ce lien est votre accès, sans mot de passe. Ce n'est pas vous ? Ignorez ce message.</p>`);
    return ok ? Response.json({ ok: true }) : Response.json({ erreur: "L'e-mail n'a pas pu partir. Réessayez plus tard." });
  }
  const prenom = net(fd.get("prenom"), 40), email = net(fd.get("email"), 120).toLowerCase();
  if (!prenom || !mailOk(email)) return Response.json({ erreur: "Indiquez votre prénom et un e-mail valide." });
  if (action === "proposer") {
    const quand = fd.get("jour") ? `${net(fd.get("jour"), 10)}T${net(fd.get("heure"), 5)}` : net(fd.get("quand"), 16), lieu = net(fd.get("lieu"), 120);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(quand) || !lieu) return Response.json({ erreur: "Indiquez le jour, l'heure et le lieu du rendez-vous." });
    if (quand < isoL(pa()) || quand > isoL(new Date(pa().getTime() + 60 * 864e5))) return Response.json({ erreur: "La marche doit avoir lieu dans les 2 mois qui viennent." });
    const n = await env.DB.prepare("SELECT COUNT(*) n FROM marches WHERE email = ? AND cree_le > datetime('now','-1 day')").bind(email).first();
    if (n && n.n >= 3) return Response.json({ erreur: "Trois marches proposées aujourd'hui, c'est déjà bien ! Réessayez demain." });
    const j = jetonNeuf();
    await env.DB.prepare("INSERT INTO marches (jeton, prenom, email, quand, lieu, duree, niveau, message) VALUES (?,?,?,?,?,?,?,?)").bind(j, prenom, email, quand, lieu, DUREES.includes(net(fd.get("duree"), 40)) ? net(fd.get("duree"), 40) : null, net(fd.get("niveau"), 60), String(fd.get("message") || "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, 500)).run();
    const w = await marcheur(env, email, prenom);
    const ok = await mail(env, email, "Confirmez votre marche sur Kokoricool Vendôme", `<p>Bonjour ${esc(prenom)},</p><p>Vous proposez une marche <b>${esc(quandFr(quand))}</b>, rendez-vous <b>${esc(lieu)}</b>.</p><p>Un clic pour la confirmer : elle paraît sur Kokoricool Vendôme et les marcheurs inscrits sont prévenus.</p>${bouton(`${o}${BASE}/marche/ok/${j}`, "Je confirme ma marche")}${lienProfil(o, w.jeton)}<p style="font-size:13px;color:#666">Ce n'est pas vous ? Ignorez ce message, rien ne sera publié.</p>`);
    return ok ? Response.json({ ok: true }) : Response.json({ erreur: "L'e-mail de confirmation n'a pas pu partir. Réessayez plus tard." });
  }
  if (action === "alerte") {
    const x = await env.DB.prepare("SELECT jeton, actif FROM marcheurs WHERE email = ?").bind(email).first();
    if (x && x.actif) return Response.json({ ok: true, msg: "Vous êtes déjà inscrit, à bientôt sur le chemin !" });
    const j = x ? x.jeton : jetonNeuf();
    if (!x) await env.DB.prepare("INSERT INTO marcheurs (email, prenom, jeton) VALUES (?,?,?)").bind(email, prenom, j).run();
    const ok = await mail(env, email, "Confirmez : prévenez-moi des marches près de Vendôme", `<p>Bonjour ${esc(prenom)},</p><p>Un clic pour recevoir un e-mail à chaque nouvelle marche proposée près de Vendôme :</p>${bouton(`${o}${BASE}/marche/abo/${j}`, "Oui, prévenez-moi")}<p style="font-size:13px;color:#666">Ce n'est pas vous ? Ignorez ce message.</p>`);
    return ok ? Response.json({ ok: true }) : Response.json({ erreur: "L'e-mail de confirmation n'a pas pu partir. Réessayez plus tard." });
  }
  if (action === "venir") {
    const m = await env.DB.prepare("SELECT * FROM marches WHERE jeton = ? AND statut = 'publie'").bind(new URL(request.url).searchParams.get("m") || "").first();
    if (!m) return Response.json({ erreur: "Cette marche n'existe plus." });
    const n = await env.DB.prepare("SELECT COUNT(*) n FROM marche_inscrits WHERE email = ? AND cree_le > datetime('now','-1 day')").bind(email).first();
    if (n && n.n >= 6) return Response.json({ erreur: "Beaucoup d'inscriptions aujourd'hui : réessayez demain." });
    await env.DB.prepare("INSERT OR IGNORE INTO marche_inscrits (marche_id, email, prenom) VALUES (?,?,?)").bind(m.id, email, prenom).run();
    const w = await marcheur(env, email, prenom);
    await mail(env, m.email, `${prenom} vient marcher avec vous !`, `<p>Bonne nouvelle : <b>${esc(prenom)}</b> sera de votre marche ${esc(quandFr(m.quand))}, rendez-vous ${esc(m.lieu)}. 🙌</p>`);
    await mail(env, email, `C'est noté : marche ${quandFr(m.quand)}`, `<p>Bonjour ${esc(prenom)},</p><p>Vous êtes inscrit à la marche de ${esc(m.prenom)} : <b>${esc(quandFr(m.quand))}</b>, rendez-vous <b>${esc(m.lieu)}</b>${m.parcours ? ` (${esc(m.parcours)})` : ""}.</p><p>Bonne marche, et le sourire en prime !</p>${lienProfil(o, w.jeton)}`);
    return Response.json({ ok: true });
  }
  return Response.json({ erreur: "Action inconnue." });
}

// Clic dans un e-mail : confirmer une marche (et prévenir les marcheurs), confirmer ou annuler l'inscription aux alertes
export async function pageMarcheLien(env, type, jeton, o, alerter) {
  await schemaMarche(env);
  const d = pa(), date = `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`;
  const page = (t, p) => tete("On marche ensemble ? · Kokoricool Vendôme") + `<meta name="robots" content="noindex">` + ENTETE + `<div style="max-width:640px;margin:30px auto;text-align:center"><h1 style="font:800 30px 'Playfair Display';color:#0b1a3f">${t}</h1><p style="font-size:17px">${p}</p><p><a href="${BASE}#marcher" style="text-decoration:underline">Retour à Kokoricool Vendôme</a></p></div>` + PIED(date) + `</body></html>`;
  if (type === "ok") {
    const m = await env.DB.prepare("SELECT * FROM marches WHERE jeton = ?").bind(jeton).first();
    if (!m) return page("Lien inconnu", "Cette marche n'existe pas.");
    if (m.statut === "attente") {
      await env.DB.prepare("UPDATE marches SET statut = 'publie' WHERE id = ?").bind(m.id).run();
      await alerter(env, "Gazette : nouvelle marche publiée", [["Quand", quandFr(m.quand)], ["Où", m.lieu], ["Durée", m.duree], ["Mot", m.message], ["Par", `${m.prenom} · ${m.email}`]]);
    }
    if (!m.envoye) {
      await env.DB.prepare("UPDATE marches SET envoye = 1 WHERE id = ?").bind(m.id).run();
      const { results } = await env.DB.prepare("SELECT email, prenom, jeton FROM marcheurs WHERE actif = 1 AND ville = 'vendome' AND email <> ? LIMIT 250").bind(m.email).all();
      for (const x of results) await mail(env, x.email, `On marche ensemble ? ${quandFr(m.quand)}, ${m.lieu}`, `<p>Bonjour ${esc(x.prenom)},</p><p><b>${esc(m.prenom)}</b> propose une marche <b>${esc(quandFr(m.quand))}</b>, rendez-vous <b>${esc(m.lieu)}</b>${m.parcours ? ` (${esc(m.parcours)})` : ""}.${m.duree ? ` Durée : ${esc(m.duree.toLowerCase())}.` : ""}${m.niveau ? ` Niveau : ${esc(m.niveau)}.` : ""}</p>${m.message ? `<p><i>« ${esc(m.message)} »</i></p>` : ""}${bouton(`${o}${BASE}#marcher`, "Je viens !")}<p style="font-size:12px;color:#888"><a href="${o}${BASE}/marche/stop/${x.jeton}" style="color:#888">Ne plus recevoir ces e-mails</a></p>`);
    }
    return page("C'est en ligne ! 🎉", `Votre marche ${esc(quandFr(m.quand))} est sur Kokoricool Vendôme. On vous prévient par e-mail à chaque nouveau partant.`);
  }
  const x = await env.DB.prepare("SELECT * FROM marcheurs WHERE jeton = ?").bind(jeton).first();
  if (!x) return page("Lien inconnu", "Cette inscription n'existe pas.");
  await env.DB.prepare("UPDATE marcheurs SET actif = ? WHERE jeton = ?").bind(type === "abo" ? 1 : 0, jeton).run();
  return type === "abo" ? page("C'est noté ! 🙌", "Vous serez prévenu à chaque nouvelle marche près de Vendôme.") : page("C'est fait", "Vous ne recevrez plus d'e-mails pour les marches. Revenez quand vous voulez !");
}

// Article « On va marcher à Vendôme, qui vient ? » (Karl, 06/12/2026 : mettre en avant la « social walk »), sans IA, mis à jour à chaque passage
export async function articleMarche(env) {
  const ms = await marchesProchaines(env);
  const slug = "social-walk-on-va-marcher-a-vendome-qui-vient";
  const titre = "Social walk : on va marcher à Vendôme et alentours, qui vient ?";
  const chapo = "On en entend parler partout : la « social walk », c'est marcher à plusieurs pour bouger, papoter et rencontrer du monde. Avec les marches Kokoricool, on la fait à la vendômoise. Proposez une marche, les voisins disent « Je viens ! ».";
  const liste = ms.length ? ms.slice(0, 8).map((m) => `- ${quandFr(m.quand)} · rendez-vous ${m.lieu}${m.duree ? " · " + m.duree.toLowerCase() : ""} · ${m.n + 1} partant${m.n ? "s" : ""}`).join("\n") : "- Pas encore de marche prévue : la première, c'est peut-être la vôtre !";
  const texte = `La « social walk », c'est tout simple : on se donne rendez-vous, on marche ensemble à son rythme, on discute, et on rentre avec le sourire. Pas de chrono, pas de compétition, pas besoin d'être sportif. Juste l'envie de prendre l'air et de croiser d'autres têtes que celles du bureau.\n\nÀ Vendôme et autour, on a tout ce qu'il faut pour ça : les bords du Loir, les chemins de campagne, les bois et les petits villages du Vendômois. Il ne manquait plus que les marcheurs !\n\n## Les marches Kokoricool, comment ça marche ?\n- Vous proposez une marche en une minute : le jour, l'heure de départ, le lieu du rendez-vous, la durée approximative et un petit mot pour donner envie.\n- Si vous le souhaitez, votre profil de marcheur : prénom, âge, photo et quelques mots sur votre caractère, pour que les autres sachent qui ils vont retrouver.\n- Votre marche paraît sur Kokoricool Vendôme et les marcheurs inscrits sont prévenus par e-mail.\n- Les voisins cliquent sur « Je viens ! » : les prénoms des partants s'affichent sur la marche.\n- Seul le prénom est affiché, jamais l'e-mail ni le téléphone. C'est gratuit.\n\n## Les prochaines marches\n${liste}\n\n## En pratique\n- [Proposer une marche ou dire « Je viens ! »](${BASE}#marcher)\n- Chaque marcheur reste responsable de lui-même : bonnes chaussures, de l'eau, et prudence au bord des routes.\n\nAlors, on y va ? Qui vient ?`;
  if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville='vendome' AND slug = ?").bind(slug).first()) { await env.DB.prepare("UPDATE articles SET titre = ?, chapo = ?, texte = ? WHERE ville='vendome' AND slug = ?").bind(titre, chapo, texte, slug).run(); return 0; }
  await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, emoji, statut, origine, publie_le) VALUES ('vendome',?, 'sorties', ?,?,?, 'Kokoricool Vendôme', NULL, '🚶', 'publie', 'robot:marche', datetime('now'))").bind(slug, titre, chapo, texte).run();
  return 1;
}

// ---------- Profil du marcheur (Karl, 06/12/2026) : lien personnel reçu par e-mail, sans mot de passe ; tout est facultatif ----------
export async function pageProfil(env, jeton) {
  await schemaMarche(env);
  const d = pa(), date = `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`;
  const w = await env.DB.prepare("SELECT * FROM marcheurs WHERE jeton = ?").bind(jeton).first();
  const haut = tete("Mon profil de marcheur · Kokoricool Vendôme") + `<meta name="robots" content="noindex">` + ENTETE;
  if (!w) return haut + `<div style="max-width:640px;margin:30px auto;text-align:center"><h1 style="font:800 30px 'Playfair Display';color:#0b1a3f">Lien inconnu</h1><p><a href="${BASE}#marcher">Retour à Kokoricool Vendôme</a></p></div>` + PIED(date) + `</body></html>`;
  if (!w.compte) await env.DB.prepare("UPDATE marcheurs SET compte = 1 WHERE jeton = ?").bind(jeton).run();
  const tr = String(w.traits || "").split("|").filter(Boolean);
  return haut + `<style>.pf{max-width:620px;margin:24px auto;padding:0 16px}.pf h1{font:800 30px "Playfair Display",serif;color:#0b1a3f;margin:0 0 4px}.pf form{display:grid;gap:14px;background:#f3f8f2;border-radius:18px;padding:18px}.pf label{display:grid;gap:5px;font:700 14px Figtree,sans-serif;color:#0b1a3f}.pf small{font-weight:500;color:#777}
.pf input[type=text],.pf input[type=number]{font:500 16px Figtree,sans-serif;border:1.5px solid #cfd5e2;border-radius:10px;padding:10px;background:#fff}.pf .tr{display:flex;flex-wrap:wrap;gap:6px}.pf .tr label{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1.5px solid #d6e6d3;border-radius:99px;padding:6px 12px;font-weight:600;cursor:pointer}
.pf .ph{display:flex;gap:14px;align-items:center}.pf .ph img,.pf .ph i{width:96px;height:96px;border-radius:50%;object-fit:cover;background:#2e8b57;color:#fff;display:grid;place-items:center;font:900 40px Figtree;font-style:normal}
.pf button{background:#2e8b57;color:#fff;border:0;border-radius:99px;padding:12px 20px;font:800 16px Figtree,sans-serif;cursor:pointer;justify-self:start}.pf .ok{font-weight:700;color:#1f6d3e}.pf .chk{display:flex;gap:8px;align-items:center;font-weight:600}</style>
<div class="pf"><h1>👤 Mon profil de marcheur</h1><p>Les autres marcheurs voient votre prénom, et si vous le souhaitez votre âge, votre photo et quelques mots sur vous. Votre e-mail n'est jamais affiché.</p>
<form id="pf" enctype="multipart/form-data"><div class="ph">${w.photo ? `<img src="/visuel/${esc(w.photo)}" alt="">` : `<i>${esc(String(w.prenom || "?").charAt(0).toUpperCase())}</i>`}<label>Ma photo <small>(facultatif : jpg, png ou webp, 6 Mo max)</small><input type="file" name="photo" accept="image/jpeg,image/png,image/webp">${w.photo ? `<span class="chk"><input type="checkbox" name="sansphoto" value="1"> Retirer ma photo</span>` : ""}</label></div>
<label>Mon prénom<input type="text" name="prenom" required maxlength="40" value="${esc(w.prenom || "")}"></label>
<label>Mon âge <small>(facultatif)</small><input type="number" name="age" min="16" max="99" value="${w.age || ""}"></label>
<div><b style="font:700 14px Figtree">Mon caractère <small>(facultatif, 4 maximum)</small></b><div class="tr">${TRAITS.map((t) => `<label><input type="checkbox" name="traits" value="${esc(t)}"${tr.includes(t) ? " checked" : ""}> ${esc(t)}</label>`).join("")}</div></div>
<span class="chk"><input type="checkbox" name="alertes" value="1"${w.actif ? " checked" : ""}> Prévenez-moi par e-mail à chaque nouvelle marche près de Vendôme</span>
<button>Enregistrer mon profil</button><p class="ok" id="pfm" hidden></p></form><p><a href="${BASE}#marcher">← Retour aux marches</a></p></div>
<script>document.getElementById("pf").addEventListener("submit",function(e){e.preventDefault();var f=this,b=f.querySelector("button"),m=document.getElementById("pfm");if(f.querySelectorAll("[name=traits]:checked").length>4){alert("4 traits maximum, promis c'est assez !");return}b.disabled=true;fetch("/api/gazette/marche/profil?j=${jeton}",{method:"POST",body:new FormData(f)}).then(function(r){return r.json()}).then(function(j){b.disabled=false;if(j.ok){m.hidden=false;m.textContent="C'est enregistré ! 🙌";if(j.photo)setTimeout(function(){location.reload()},800)}else alert(j.erreur||"Oups, réessayez.")}).catch(function(){b.disabled=false;alert("La connexion a coupé, réessayez.")})});</script>` + PIED(date) + `</body></html>`;
}
async function profilEnregistrer(env, fd, jeton, alerter, o) {
  await schemaMarche(env);
  const w = await env.DB.prepare("SELECT * FROM marcheurs WHERE jeton = ?").bind(jeton).first();
  if (!w) return Response.json({ erreur: "Lien inconnu." });
  const prenom = net(fd.get("prenom"), 40); if (!prenom) return Response.json({ erreur: "Indiquez votre prénom." });
  const a = parseInt(fd.get("age"), 10), age = a >= 16 && a <= 99 ? a : null;
  const traits = fd.getAll("traits").map(String).filter((t) => TRAITS.includes(t)).slice(0, 4).join("|") || null;
  let photo = w.photo, nouvelle = false;
  if (fd.get("sansphoto")) { if (w.photo && env.IMAGES) await env.IMAGES.delete(w.photo).catch(() => {}); photo = null; }
  const f = fd.get("photo");
  if (f && typeof f === "object" && f.size > 0 && env.IMAGES) {
    const ct = f.type || "", ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[ct];
    if (!ext) return Response.json({ erreur: "La photo doit être en jpg, png ou webp." });
    if (f.size > 6e6) return Response.json({ erreur: "La photo dépasse 6 Mo." });
    if (w.photo) await env.IMAGES.delete(w.photo).catch(() => {});
    photo = `photo/marcheur-${jetonNeuf().slice(0, 12)}.${ext}`; nouvelle = true;
    await env.IMAGES.put(photo, await f.arrayBuffer(), { httpMetadata: { contentType: ct } });
  }
  await env.DB.prepare("UPDATE marcheurs SET prenom = ?, age = ?, traits = ?, photo = ?, actif = ?, compte = 1, profil_le = datetime('now') WHERE jeton = ?").bind(prenom, age, traits, photo, fd.get("alertes") ? 1 : 0, jeton).run();
  await env.DB.prepare("UPDATE marche_inscrits SET prenom = ? WHERE email = ?").bind(prenom, w.email).run();
  await env.DB.prepare("UPDATE marches SET prenom = ? WHERE email = ?").bind(prenom, w.email).run();
  if (nouvelle && alerter) await alerter(env, "Kokoricool Vendôme : nouvelle photo de marcheur", [["Prénom", prenom], ["Photo", `${o}/visuel/${photo}`], ["À retirer ?", `${o}/admin/gazette?t=marcheurs`]]);
  return Response.json({ ok: true, photo: nouvelle || photo !== w.photo });
}
