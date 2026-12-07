// La Gazette : chaque commerçant gère sa fiche (Karl, 04/12/2026) : photos, lien avis Google, Instagram, Facebook, promo du moment,
// commande en ligne oui / non, et suppression de sa fiche. Accès par un lien privé, créé quand Karl valide « C'est mon commerce ».
import { tete, ENTETE, PIED, esc, JOURS, MOIS } from "./une.js";

const BASE = "/vendome";
const DDL = `CREATE TABLE IF NOT EXISTS fiches (siret TEXT PRIMARY KEY, jeton TEXT UNIQUE NOT NULL, ville TEXT NOT NULL DEFAULT 'vendome', nom TEXT, email TEXT, tel TEXT,
  photos TEXT, avis TEXT, insta TEXT, fb TEXT, site TEXT, tel_pub TEXT, horaires TEXT, promo TEXT, promo_fin TEXT, commande TEXT, commande_lien TEXT,
  masque INTEGER NOT NULL DEFAULT 0, cree_le TEXT NOT NULL DEFAULT (datetime('now')), maj TEXT)`;
export async function schemaFiche(env) {
  await env.DB.prepare(DDL).run();
  // Présentation du commerce (Karl, 07/12/2026 : popup avec le texte proposé) ; au premier passage, reprise des textes déjà envoyés
  // Nom affiché choisi par le commerçant (Karl, 07/12/2026) ; au premier passage, repris du nom qu'il a donné dans sa proposition
  try { await env.DB.prepare("ALTER TABLE fiches ADD COLUMN enseigne TEXT").run();
    await env.DB.prepare("UPDATE fiches SET enseigne = (SELECT p.titre FROM propositions p WHERE p.fiche = fiches.jeton ORDER BY p.id DESC LIMIT 1) WHERE enseigne IS NULL").run().catch(() => {}); } catch (e) {}
  try { await env.DB.prepare("ALTER TABLE fiches ADD COLUMN adresse TEXT").run();
    await env.DB.prepare("UPDATE fiches SET adresse = (SELECT p.lieu FROM propositions p WHERE p.fiche = fiches.jeton ORDER BY p.id DESC LIMIT 1) WHERE adresse IS NULL").run().catch(() => {}); } catch (e) {}
  try { await env.DB.prepare("ALTER TABLE fiches ADD COLUMN texte TEXT").run();
    await env.DB.prepare("UPDATE fiches SET texte = (SELECT p.texte FROM propositions p WHERE p.fiche = fiches.jeton ORDER BY p.id DESC LIMIT 1) WHERE texte IS NULL").run().catch(() => {}); } catch (e) {}
}
const texteNet = (t) => String(t || "").replace(/\n*\[[^\]]*(envoyé|Mail)[^\]]*\]/g, "").trim();
const jetonNeuf = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
const net = (v, n = 300) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const lien = (v) => { v = net(v, 400); if (!v) return ""; if (!/^https?:\/\//i.test(v)) v = "https://" + v; try { return new URL(v).href; } catch (e) { return ""; } };
const auj = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
const isoJ = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const photosDe = (f) => { try { return JSON.parse(f.photos || "[]"); } catch (e) { return []; } };

// Crée (ou retrouve) la fiche d'un commerce et renvoie son jeton
export async function creerFiche(env, siret, p) {
  await schemaFiche(env);
  const x = await env.DB.prepare("SELECT jeton FROM fiches WHERE siret = ?").bind(siret).first();
  if (x) { await env.DB.prepare("UPDATE fiches SET nom=?, email=?, tel=?, texte=COALESCE(?, texte), enseigne=COALESCE(?, enseigne), adresse=COALESCE(?, adresse), masque=0 WHERE siret=?").bind(p.nom || "", p.email || "", p.tel || "", texteNet(p.texte) || null, net(p.enseigne, 120) || null, net(p.adresse, 200) || null, siret).run(); return x.jeton; }
  const j = jetonNeuf();
  await env.DB.prepare("INSERT INTO fiches (siret, jeton, nom, email, tel, photos, site, horaires, texte, enseigne, adresse, maj) VALUES (?,?,?,?,?,?,?,?,?,?,?,datetime('now'))")
    .bind(siret, j, p.nom || "", p.email || "", p.tel || "", JSON.stringify(p.photo ? [p.photo] : []), p.site || null, p.horaires || null, texteNet(p.texte) || null, net(p.enseigne, 120) || null, net(p.adresse, 200) || null).run();
  return j;
}

// Les réglages des commerçants, appliqués aux fiches publiées (et les fiches retirées par leur commerçant)
export async function fichesAppliquer(env, rows) {
  let fs = [];
  try { await schemaFiche(env); fs = (await env.DB.prepare("SELECT * FROM fiches WHERE ville = 'vendome'").all()).results; } catch (e) { return rows; }
  if (!fs.length) return rows;
  const m = new Map(fs.map((f) => [f.siret, f])), j = isoJ(auj());
  return rows.filter((r) => {
    const f = m.get(r.siret);
    if (!f) return true;
    if (f.masque) return false;
    const ph = photosDe(f).map((k) => "/visuel/" + k);
    if (ph.length) { r.photos = ph; r.photo = ph[0]; }
    for (const k of ["insta", "fb", "site", "horaires"]) if (f[k]) r[k] = f[k];
    if (f.tel_pub) r.tel = f.tel_pub;
    if (f.texte) r.texte = texteNet(f.texte);
    if (f.enseigne) r.nomA = f.enseigne;
    if (f.adresse) r.rue = f.adresse;
    r.avis = f.avis || ""; r.commande = f.commande || ""; r.commande_lien = f.commande_lien || "";
    if (f.promo && (!f.promo_fin || f.promo_fin >= j)) { r.promo = f.promo; r.promo_fin = f.promo_fin || ""; }
    r.gere = f.cree_le || "1"; // date de la fiche : la plus récente passe en premier (Karl, 07/12/2026)
    return true;
  });
}

// ---------- La page privée du commerçant ----------
const CSS = `.mf{max-width:720px;margin:20px auto 40px}.mf h1{font:800 30px/1.1 "Playfair Display";color:#0b1a3f;margin:6px 0}.mf .sous{color:#555;margin:0 0 18px;font-size:15.5px}
.mf form{display:grid;gap:14px}.mf fieldset{border:1.5px solid #dde1ea;border-radius:16px;padding:14px 16px;margin:0;display:grid;gap:12px}.mf legend{font:800 16px Figtree;color:#0b1a3f;padding:0 6px}
.mf label{display:grid;gap:5px;font:700 14px Figtree;color:#0b1a3f}.mf label small{font-weight:500;color:#777}
.mf input,.mf textarea,.mf select{font:500 16px Figtree;border:1.5px solid #cfd5e2;border-radius:12px;padding:11px 12px;width:100%;box-sizing:border-box;background:#fff}.mf textarea{min-height:80px;resize:vertical}
.mf .g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.mf .phs{display:flex;gap:10px;flex-wrap:wrap}.mf .ph{position:relative;width:110px}.mf .ph img{width:110px;height:110px;object-fit:cover;border-radius:12px;display:block}
.mf .ph label{display:flex;gap:6px;align-items:center;font-weight:600;font-size:13px;margin-top:4px}.mf .ph input{width:auto}
.mf .rad{display:flex;gap:16px;flex-wrap:wrap}.mf .rad label{display:flex;gap:8px;align-items:center;font-weight:600}.mf .rad input{width:auto}
.mf .go{background:#0b1a3f;color:#fff;border:0;border-radius:99px;padding:14px 22px;font:800 17px Figtree;cursor:pointer;justify-self:start}
.mf .ok{background:#e9f7ee;border:1.5px solid #1f9d55;border-radius:12px;padding:12px 14px;color:#1f6d3e;font-weight:700}
.mf .err{background:#fdecec;border:1.5px solid #d7141a;border-radius:12px;padding:12px 14px;color:#a10f14;font-weight:700}
.mf .sup{margin-top:26px;border-top:1px solid #e3e6ee;padding-top:16px}.mf .sup button{background:#fff;border:1.5px solid #d7141a;color:#d7141a;border-radius:99px;padding:10px 18px;font:700 15px Figtree;cursor:pointer}
@media(max-width:640px){.mf .g2{grid-template-columns:1fr}.mf h1{font-size:25px}}`;

export async function pageMaFiche(env, jeton, msg) {
  await schemaFiche(env);
  const f = await env.DB.prepare("SELECT * FROM fiches WHERE jeton = ?").bind(jeton).first();
  const d = auj(), date = `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`;
  const page = (corps) => tete("Ma fiche · La Gazette vendômoise") + `<meta name="robots" content="noindex">` + ENTETE + `<style>${CSS}</style><div class="mf">${corps}</div>` + PIED(date) + `</body></html>`;
  if (!f) return page(`<h1>Lien inconnu</h1><p class="sous">Ce lien ne correspond à aucune fiche. Pour gérer votre commerce, cliquez sur « C'est mon commerce » sur sa fiche dans la Gazette.</p>`);
  const c = await env.DB.prepare("SELECT * FROM commerces WHERE siret = ?").bind(f.siret).first().catch(() => null);
  const nomC = (c && (c.osm_nom || c.fcv_nom || c.enseigne || c.nom)) || "votre commerce";
  const v = (k) => esc(f[k] || "");
  const phs = photosDe(f);
  const info = msg === "ok" ? `<p class="ok">✓ C'est enregistré. Votre fiche est à jour dans la Gazette (quelques minutes pour tout le monde).</p>` : msg === "retire" ? `<p class="ok">Votre fiche est retirée de la Gazette. Vous pouvez la remettre quand vous voulez.</p>` : msg ? `<p class="err">${esc(msg)}</p>` : "";
  if (f.masque) return page(`<h1>${esc(nomC)}</h1>${info}<p class="sous">Votre fiche n'apparaît plus dans la Gazette.</p><form method="post" action="/api/gazette/fiche/${esc(jeton)}"><input type="hidden" name="action" value="remettre"><button class="go">Remettre ma fiche dans la Gazette</button></form>`);
  return page(`<h1>${esc(nomC)}</h1><p class="sous">Votre fiche dans la Gazette vendômoise, gratuite. Gardez ce lien pour vous : il permet de modifier votre fiche.</p>${info}
<form method="post" action="/api/gazette/fiche/${esc(jeton)}" enctype="multipart/form-data">
<fieldset><legend>📷 Vos photos</legend>${phs.length ? `<div class="phs">${phs.map((k, i) => `<div class="ph"><img src="/visuel/${esc(k)}" alt=""><label><input type="checkbox" name="suppr" value="${i}"> Supprimer</label></div>`).join("")}</div>` : ""}
<label>Ajouter des photos <small>(6 photos maximum en tout, jpg / png / webp, 6 Mo chacune ; la première sert de vitrine ; vous devez en avoir les droits)</small><input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple></label></fieldset>
<fieldset><legend>🏷️ Nom de votre commerce</legend><label>Le nom affiché dans la Gazette<input name="enseigne" maxlength="120" value="${v("enseigne")}" placeholder="ex. Bijouterie Gelin Ag'Or"></label><label>Adresse<input name="adresse" maxlength="200" value="${v("adresse")}" placeholder="ex. 21 place de la République"></label></fieldset>
<fieldset><legend>✍️ Présentation de votre commerce</legend><label>Votre texte <small>(il s'affiche quand on touche votre carte dans la Gazette)</small><textarea name="texte" maxlength="1500" rows="5" style="width:100%;border:1.5px solid #cfd5e2;border-radius:10px;padding:10px;font:15px Figtree,sans-serif">${esc(texteNet(f.texte))}</textarea></label></fieldset>
<fieldset><legend>🔥 Votre promo du moment</legend><label>La promo <small>(ex. « -20 % sur les galettes jusqu'à dimanche »)</small><input name="promo" maxlength="140" value="${v("promo")}"></label>
<label>Jusqu'au <small>(elle disparaît toute seule après cette date)</small><input type="date" name="promo_fin" value="${v("promo_fin")}"></label></fieldset>
<fieldset><legend>🛒 Commande en ligne</legend><div class="rad"><label><input type="radio" name="commande" value="oui"${f.commande === "oui" ? " checked" : ""}> Oui, on peut commander en ligne</label><label><input type="radio" name="commande" value="non"${f.commande === "non" ? " checked" : ""}> Non, sur place uniquement</label></div>
<label>Lien de commande <small>(si oui)</small><input name="commande_lien" maxlength="300" placeholder="https://…" value="${v("commande_lien")}"></label></fieldset>
<fieldset><legend>🔗 Vos liens</legend><label>Lien de vos avis Google <small>(sur votre fiche Google : « Partager » ou « Demander des avis », puis copiez le lien)</small><input name="avis" maxlength="300" placeholder="https://g.page/… ou https://maps.app.goo.gl/…" value="${v("avis")}"></label>
<div class="g2"><label>Instagram<input name="insta" maxlength="300" placeholder="https://instagram.com/…" value="${v("insta")}"></label><label>Facebook<input name="fb" maxlength="300" placeholder="https://facebook.com/…" value="${v("fb")}"></label></div>
<div class="g2"><label>Site internet<input name="site" maxlength="300" placeholder="https://…" value="${v("site")}"></label><label>Téléphone affiché<input name="tel_pub" maxlength="20" value="${v("tel_pub")}"></label></div>
<label>Horaires<input name="horaires" maxlength="200" placeholder="ex. du mardi au samedi, 9 h - 19 h" value="${v("horaires")}"></label></fieldset>
<button class="go">Enregistrer ma fiche</button></form>
<form method="post" action="/api/gazette/fiche/${esc(jeton)}" class="sup" onsubmit="return confirm('Retirer votre fiche de la Gazette ?') && confirm('Vraiment ? Elle ne sera plus visible (vous pourrez la remettre avec ce lien).')"><input type="hidden" name="action" value="retirer"><button>Supprimer ma fiche de la Gazette</button></form>`);
}

export async function apiMaFiche(env, request, jeton, o, alerter) {
  await schemaFiche(env);
  const f = await env.DB.prepare("SELECT * FROM fiches WHERE jeton = ?").bind(jeton).first();
  const retour = (m) => Response.redirect(`${o}${BASE}/ma-fiche/${jeton}?m=${encodeURIComponent(m)}`, 303);
  if (!f) return Response.redirect(`${o}${BASE}/ma-fiche/${jeton}`, 303);
  const fd = await request.formData().catch(() => null);
  if (!fd) return retour("Formulaire illisible, réessayez.");
  const action = fd.get("action");
  if (action === "retirer" || action === "remettre") {
    await env.DB.prepare("UPDATE fiches SET masque = ?, maj = datetime('now') WHERE jeton = ?").bind(action === "retirer" ? 1 : 0, jeton).run();
    await alerter(env, `Gazette : fiche ${action === "retirer" ? "retirée" : "remise"} par son commerçant`, [["Commerce", f.siret], ["Gérant", `${f.nom} · ${f.tel} · ${f.email}`]]);
    return retour(action === "retirer" ? "retire" : "ok");
  }
  let phs = photosDe(f);
  const suppr = new Set(fd.getAll("suppr").map(Number));
  for (const i of suppr) if (phs[i]) { try { await env.IMAGES.delete(phs[i]); } catch (e) {} }
  phs = phs.filter((_, i) => !suppr.has(i));
  for (const p of fd.getAll("photos")) {
    if (!p || typeof p === "string" || !p.size) continue;
    if (phs.length >= 6) return retour("6 photos maximum : supprimez-en une avant d'en ajouter.");
    const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[p.type];
    if (!ext) return retour("Les photos doivent être en jpg, png ou webp.");
    if (p.size > 6e6) return retour("Une photo dépasse 6 Mo.");
    const k = `photo/fiche-${jeton.slice(0, 12)}-${Date.now().toString(36)}${phs.length}.${ext}`;
    await env.IMAGES.put(k, await p.arrayBuffer(), { httpMetadata: { contentType: p.type } });
    phs.push(k);
  }
  const avis = lien(fd.get("avis")), insta = lien(fd.get("insta")), fb = lien(fd.get("fb"));
  const hote = (u) => { try { return new URL(u).hostname; } catch (e) { return ""; } };
  if (avis && !/(^|\.)(google\.[a-z.]+|g\.page|goo\.gl)$/i.test(hote(avis))) return retour("Le lien des avis doit venir de Google (g.page, maps.app.goo.gl, google.com…).");
  if (insta && !/instagram\.com|instagr\.am/i.test(insta)) return retour("Le lien Instagram doit commencer par instagram.com.");
  if (fb && !/facebook\.com|fb\.com|fb\.me/i.test(fb)) return retour("Le lien Facebook doit commencer par facebook.com.");
  const pf = net(fd.get("promo_fin"), 10);
  const commande = ["oui", "non"].includes(fd.get("commande")) ? fd.get("commande") : "";
  const tel = net(fd.get("tel_pub"), 20);
  await env.DB.prepare("UPDATE fiches SET enseigne=COALESCE(?, enseigne), adresse=COALESCE(?, adresse), texte=?, photos=?, avis=?, insta=?, fb=?, site=?, tel_pub=?, horaires=?, promo=?, promo_fin=?, commande=?, commande_lien=?, maj=datetime('now') WHERE jeton=?")
    .bind(net(fd.get("enseigne"), 120) || null, net(fd.get("adresse"), 200) || null, String(fd.get("texte") || "").trim().slice(0, 1500) || null, JSON.stringify(phs), avis || null, insta || null, fb || null, lien(fd.get("site")) || null, tel && tel.replace(/\D/g, "").length >= 9 ? tel : null, net(fd.get("horaires"), 200) || null,
      net(fd.get("promo"), 140) || null, /^\d{4}-\d{2}-\d{2}$/.test(pf) ? pf : null, commande || null, commande === "oui" ? lien(fd.get("commande_lien")) || null : null, jeton).run();
  await alerter(env, "Gazette : un commerçant a modifié sa fiche", [["Commerce", f.siret], ["Promo", net(fd.get("promo"), 140)], ["Photos", String(phs.length)], ["Voir la fiche", `${o}${BASE}#commercants`]]);
  return retour("ok");
}
