// Kokoricool Vendôme : chaque commerçant gère sa fiche (Karl, 04/12/2026) : photos, lien avis Google, Instagram, Facebook, promo du moment,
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
  for (const c of ["clignote TEXT", "fcv INTEGER", "cle INTEGER", "cheque INTEGER"]) { try { await env.DB.prepare("ALTER TABLE fiches ADD COLUMN " + c).run(); } catch (e) {} } // 07/12/2026 : clignoter + Fédération déclarée par le commerçant
  try { await env.DB.prepare("ALTER TABLE fiches ADD COLUMN epingle INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {} // épinglée en haut par Karl (07/12/2026)
  try { await env.DB.prepare("ALTER TABLE fiches ADD COLUMN texte TEXT").run();
    await env.DB.prepare("UPDATE fiches SET texte = (SELECT p.texte FROM propositions p WHERE p.fiche = fiches.jeton ORDER BY p.id DESC LIMIT 1) WHERE texte IS NULL").run().catch(() => {}); } catch (e) {}
}
const texteNet = (t) => String(t || "").replace(/\n*\[[^\]]*(envoyé|Mail)[^\]]*\]/g, "").trim();
const jetonNeuf = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
const net = (v, n = 300) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const lien = (v) => { v = net(v, 400); if (!v) return ""; if (!/^https?:\/\//i.test(v)) v = "https://" + v; try { return new URL(v).href; } catch (e) { return ""; } };
const auj = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
const isoJ = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// Garde la photo de l'article « Bienvenue sur Kokoricool Vendôme » identique à la couverture de la fiche (Karl, 07/12/2026)
async function photoArticle(env, f, phs) {
  try {
    const c = await env.DB.prepare("SELECT valeur FROM cache WHERE cle = ?").bind("artfiche:" + f.jeton).first();
    if (!c) return;
    const k = phs[0] || null;
    await env.DB.prepare("UPDATE articles SET photo = ?, photo_credit = ? WHERE ville = 'vendome' AND slug = ? AND origine = 'fiche'").bind(k ? "/visuel/" + k : null, k ? "Photo : " + (f.enseigne || f.nom || "le commerce") : null, c.valeur).run();
  } catch (e) {}
}
const photosDe = (f) => { try { return JSON.parse(f.photos || "[]"); } catch (e) { return []; } };

// Crée (ou retrouve) la fiche d'un commerce et renvoie son jeton
export async function creerFiche(env, siret, p) {
  await schemaFiche(env);
  const x = await env.DB.prepare("SELECT jeton FROM fiches WHERE siret = ?").bind(siret).first();
  if (x) { await env.DB.prepare("UPDATE fiches SET nom=?, email=?, tel=?, texte=COALESCE(?, texte), enseigne=COALESCE(?, enseigne), adresse=COALESCE(?, adresse), fb=COALESCE(?, fb), insta=COALESCE(?, insta), site=COALESCE(?, site), tel_pub=COALESCE(?, tel_pub), photos=CASE WHEN photos IS NULL OR photos = '[]' THEN ? ELSE photos END, masque=0 WHERE siret=?").bind(p.nom || "", p.email || "", p.tel || "", texteNet(p.texte) || null, net(p.enseigne, 120) || null, net(p.adresse, 200) || null, p.fb || null, p.insta || null, p.site || null, p.tel_pub || null, JSON.stringify((p.photos || (p.photo ? [p.photo] : [])).slice(0, 5)), siret).run(); return x.jeton; }
  const j = jetonNeuf();
  await env.DB.prepare("INSERT INTO fiches (siret, jeton, nom, email, tel, photos, site, horaires, texte, enseigne, adresse, fb, insta, tel_pub, maj) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now'))")
    .bind(siret, j, p.nom || "", p.email || "", p.tel || "", JSON.stringify((p.photos || (p.photo ? [p.photo] : [])).slice(0, 5)), p.site || null, p.horaires || null, texteNet(p.texte) || null, net(p.enseigne, 120) || null, net(p.adresse, 200) || null, p.fb || null, p.insta || null, p.tel_pub || null).run();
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
    for (const k of ["insta", "fb", "site", "horaires"]) if (f[k] && !/google\.[a-z.]+\/(goto|url)\b/i.test(f[k])) r[k] = f[k]; // un lien de redirection Google (copié d'une recherche) ne mène nulle part
    if (f.tel_pub) r.tel = f.tel_pub;
    if (f.texte) r.texte = texteNet(f.texte);
    if (f.enseigne) r.nomA = f.enseigne;
    if (f.adresse) r.rue = f.adresse;
    r.avis = f.avis || ""; r.commande = f.commande || ""; r.commande_lien = f.commande_lien || "";
    // Faire clignoter son commerce (Karl, 07/12/2026) : « promo » (offre en cours) ou « autre » (une info du moment) ; « non » = rien
    if (false && f.promo && f.clignote !== "non" && (!f.promo_fin || f.promo_fin >= j)) { r.promo = f.promo; r.promo_fin = f.promo_fin || ""; r.clig = f.clignote === "autre" ? "autre" : "promo"; }
    for (const k of ["fcv", "cle", "cheque"]) if (f[k] === 0 || f[k] === 1) r[k] = f[k]; // ce que déclare le commerçant passe avant la liste de la Fédération
    r.epingle = f.epingle || 0;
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
  const page = (corps) => tete("Ma fiche · Kokoricool Vendôme") + `<meta name="robots" content="noindex">` + ENTETE + `<style>${CSS}</style><div class="mf">${corps}</div>` + PIED(date) + `</body></html>`;
  if (!f) return page(`<h1>Lien inconnu</h1><p class="sous">Ce lien ne correspond à aucune fiche. Pour gérer votre commerce, cliquez sur « C'est mon commerce » sur sa fiche sur Kokoricool Vendôme.</p>`);
  const c = await env.DB.prepare("SELECT * FROM commerces WHERE siret = ?").bind(f.siret).first().catch(() => null);
  const nomC = f.enseigne || (c && (c.osm_nom || c.fcv_nom || c.enseigne || c.nom)) || "votre commerce";
  const v = (k) => esc(f[k] || "");
  const phs = photosDe(f);
  const info = msg === "ok" ? `<p class="ok">✓ C'est enregistré. Votre fiche est à jour sur Kokoricool Vendôme (quelques minutes pour tout le monde).</p>` : msg === "retire" ? `<p class="ok">Votre fiche est retirée de Kokoricool Vendôme. Vous pouvez la remettre quand vous voulez.</p>` : msg ? `<p class="err">${esc(msg)}</p>` : "";
  if (f.masque === 2) return page(`<h1>${esc(nomC)}</h1><p class="sous">Cette fiche a été retirée de Kokoricool Vendôme. Pour la remettre, contactez-nous : <a href="https://wa.me/33610174626">WhatsApp</a>.</p>`);
  if (f.masque) return page(`<h1>${esc(nomC)}</h1>${info}<p class="sous">Votre fiche n'apparaît plus sur Kokoricool Vendôme.</p><form method="post" action="/api/gazette/fiche/${esc(jeton)}"><input type="hidden" name="action" value="remettre"><button class="go">Remettre ma fiche sur Kokoricool Vendôme</button></form>`);
  // Plusieurs enseignes (Karl, 10/12/2026) : les autres fiches tenues avec le même e-mail
  let autres = [];
  if (f.email) { const rs = await env.DB.prepare("SELECT f.jeton, f.enseigne, c.osm_nom, c.fcv_nom, c.enseigne AS ce, c.nom FROM fiches f LEFT JOIN commerces c ON c.siret = f.siret WHERE lower(f.email) = lower(?) AND f.jeton != ? AND COALESCE(f.masque,0) != 2").bind(f.email, jeton).all().catch(() => ({ results: [] })); autres = rs.results || []; }
  const multi = `<fieldset><legend>🏪 Vos autres commerces</legend>${autres.length ? `<p style="margin:0;font-size:14px;color:#555">Avec la même adresse e-mail, vous tenez aussi :</p><ul style="margin:6px 0 0;padding-left:20px">${autres.map((a) => `<li><a href="/vendome/ma-fiche/${esc(a.jeton)}" style="color:#d7141a;font-weight:700">${esc(a.enseigne || a.osm_nom || a.fcv_nom || a.ce || a.nom || "Commerce")}</a></li>`).join("")}</ul>` : `<p style="margin:0;font-size:14px;color:#555">Vous avez plusieurs enseignes ? Inscrivez-les avec la même adresse e-mail : elles apparaîtront ici.</p>`}<p style="margin:10px 0 0"><a href="/vendome/proposer?type=commerce&email=${encodeURIComponent(f.email || "")}" style="display:inline-block;border:1.5px solid #0b1a3f;color:#0b1a3f;border-radius:99px;padding:9px 16px;font:700 14.5px Figtree;text-decoration:none">➕ Inscrire un autre commerce</a></p></fieldset>`;
  return page(`<h1>${esc(nomC)}</h1><p class="sous">Votre fiche sur Kokoricool Vendôme, gratuite. Gardez ce lien pour vous : il permet de modifier votre fiche.</p>${info}
<form method="post" action="/api/gazette/fiche/${esc(jeton)}" enctype="multipart/form-data">
<fieldset><legend>📷 Vos photos</legend>${phs.length ? `<div class="phs">${phs.map((k, i) => `<div class="ph">${i === 0 ? `<b style="display:block;font:800 12px Figtree;color:#d7141a;margin-bottom:4px">📷 Photo de couverture</b>` : ""}<img src="/visuel/${esc(k)}" alt=""><label><input type="checkbox" name="suppr" value="${i}"> Supprimer</label></div>`).join("")}</div>` : ""}
<label>Ajouter des photos <small>(5 photos maximum : votre photo de couverture + 4 supplémentaires ; jpg / png / webp, 6 Mo chacune ; vous devez en avoir les droits)</small><input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple></label></fieldset>
<fieldset><legend>🏷️ Nom de votre commerce</legend><label>Le nom affiché sur Kokoricool Vendôme<input name="enseigne" maxlength="120" value="${v("enseigne")}" placeholder="ex. Bijouterie Gelin Ag'Or"></label><label>Adresse<input name="adresse" maxlength="200" value="${v("adresse")}" placeholder="ex. 21 place de la République"></label></fieldset>
<fieldset><legend>✍️ Présentation de votre commerce</legend><label>Votre texte <small>(320 caractères maximum ; il s'affiche quand on touche votre carte sur Kokoricool Vendôme)</small><textarea name="texte" maxlength="320" rows="5" style="width:100%;border:1.5px solid #cfd5e2;border-radius:10px;padding:10px;font:15px Figtree,sans-serif">${esc(texteNet(f.texte))}</textarea></label></fieldset>
<fieldset><legend>🤝 Fédération du Commerce Vendômois</legend>${[["fcv", "Vous êtes adhérent de la Fédération du Commerce Vendômois ?"], ["cheque", "Vous acceptez les chèques cadeaux de la Fédération ?"], ["cle", "Vous acceptez la Clé vendômoise ?"]].map(([k, t]) => { const val = f[k] === 0 || f[k] === 1 ? f[k] : (c && c[k] ? 1 : 0); return `<div><b style="font:700 14px Figtree;color:#0b1a3f">${t}</b><div class="rad"><label><input type="radio" name="${k}" value="1"${val ? " checked" : ""}> Oui</label><label><input type="radio" name="${k}" value="0"${val ? "" : " checked"}> Non</label></div></div>`; }).join("")}</fieldset>
<fieldset><legend>🛒 Commande en ligne</legend><div class="rad"><label><input type="radio" name="commande" value="oui"${f.commande === "oui" ? " checked" : ""}> Oui, on peut commander en ligne</label><label><input type="radio" name="commande" value="non"${f.commande === "non" ? " checked" : ""}> Non, sur place uniquement</label></div>
<label>Lien de commande <small>(si oui)</small><input name="commande_lien" maxlength="300" placeholder="https://…" value="${v("commande_lien")}"></label></fieldset>
<fieldset><legend>🔗 Vos liens</legend><label>Lien de vos avis Google <small>(sur votre fiche Google : « Partager » ou « Demander des avis », puis copiez le lien)</small><input name="avis" maxlength="300" placeholder="https://g.page/… ou https://maps.app.goo.gl/…" value="${v("avis")}"></label>
<div class="g2"><label>Instagram<input name="insta" maxlength="300" placeholder="https://instagram.com/…" value="${v("insta")}"></label><label>Facebook<input name="fb" maxlength="300" placeholder="https://facebook.com/…" value="${v("fb")}"></label></div>
<div class="g2"><label>Site internet<input name="site" maxlength="300" placeholder="https://…" value="${v("site")}"></label><label>Téléphone de votre commerce <small>(il apparaît sur votre fiche)</small><input name="tel_pub" maxlength="20" value="${v("tel_pub")}"></label></div>
<label>Horaires<input name="horaires" maxlength="200" placeholder="ex. du mardi au samedi, 9 h - 19 h" value="${v("horaires")}"></label></fieldset>
<button class="go">Enregistrer ma fiche</button><p class="note" style="margin:0;color:#555;font-size:14px">💾 Tout s'enregistre automatiquement à chaque modification : vous pouvez fermer la page quand vous voulez.</p></form>${multi}
<div id="mfs" style="position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:50;background:#0b1a3f;color:#fff;border-radius:99px;padding:10px 18px;font:700 14.5px Figtree;box-shadow:0 8px 20px rgba(0,0,0,.25);display:none"></div>
<script>(function(){var F=document.querySelector(".mf form[enctype]"),U=F.getAttribute("action"),S=document.getElementById("mfs"),tm=0;
function msg(t,ko){S.textContent=t;S.style.background=ko?"#d7141a":"#0b1a3f";S.style.display="block";clearTimeout(tm);tm=setTimeout(function(){S.style.display="none"},ko?6000:1800)}
function post(fd){fd.append("x","1");return fetch(U,{method:"POST",body:fd}).then(function(r){return r.json()})}
function champ(el){var fd=new FormData();fd.append("action","champ");fd.append("k",el.name);fd.append("v",el.type==="radio"?(F.querySelector("[name="+el.name+"]:checked")||{}).value||"":el.value);msg("Enregistrement…");
post(fd).then(function(j){if(j.ok){msg("✓ Enregistré");el.style.borderColor="#1f9d55"}else{msg("⚠️ "+j.m,1);el.style.borderColor="#d7141a"}}).catch(function(){msg("⚠️ Pas de connexion : réessayez",1)})}
var att={};F.querySelectorAll("input,textarea").forEach(function(el){if(el.type==="file"||el.name==="suppr"||!el.name)return;el.addEventListener("change",function(){clearTimeout(att[el.name]);champ(el)});
if(el.type!=="radio")el.addEventListener("input",function(){clearTimeout(att[el.name]);att[el.name]=setTimeout(function(){champ(el)},1500)})});
var box=F.querySelector("fieldset");function phs(l){var w=box.querySelector(".phs");if(!w){w=document.createElement("div");w.className="phs";box.insertBefore(w,box.children[1])}w.innerHTML="";l.forEach(function(k,i){var d=document.createElement("div");d.className="ph";d.innerHTML=(i===0?'<b style="display:block;font:800 12px Figtree;color:#d7141a;margin-bottom:4px">📷 Photo de couverture</b>':"")+'<img src="/visuel/'+k+'" alt="">';var b=document.createElement("button");b.type="button";b.textContent="Supprimer";b.style.cssText="margin-top:4px;border:1.5px solid #d7141a;color:#d7141a;background:#fff;border-radius:99px;padding:4px 10px;font:700 12.5px Figtree;cursor:pointer";
b.onclick=function(){if(!confirm("Supprimer cette photo ?"))return;var fd=new FormData();fd.append("action","suppr1");fd.append("i",i);post(fd).then(function(j){if(j.ok){phs(j.photos);msg("✓ Photo supprimée")}})};d.appendChild(b);w.appendChild(d)})}
box.querySelectorAll(".ph label").forEach(function(l){l.remove()});box.querySelectorAll(".ph").forEach(function(d,i){var b=document.createElement("button");b.type="button";b.textContent="Supprimer";b.style.cssText="margin-top:4px;border:1.5px solid #d7141a;color:#d7141a;background:#fff;border-radius:99px;padding:4px 10px;font:700 12.5px Figtree;cursor:pointer";b.onclick=function(){if(!confirm("Supprimer cette photo ?"))return;var fd=new FormData();fd.append("action","suppr1");fd.append("i",i);post(fd).then(function(j){if(j.ok){phs(j.photos);msg("✓ Photo supprimée")}})};d.appendChild(b)});
function reduire(f){return new Promise(function(ok){var im=new Image(),u=URL.createObjectURL(f);im.onload=function(){var m=1600,w=im.naturalWidth,h=im.naturalHeight,r=Math.min(1,m/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.round(w*r);c.height=Math.round(h*r);c.getContext("2d").drawImage(im,0,0,c.width,c.height);c.toBlob(function(b){URL.revokeObjectURL(u);ok(b||f)},"image/jpeg",.86)};im.onerror=function(){ok(f)};im.src=u})}
var fi=F.querySelector("input[type=file]");fi.addEventListener("change",async function(){var l=[].slice.call(fi.files);fi.value="";for(var n=0;n<l.length;n++){msg("Envoi de la photo "+(n+1)+"/"+l.length+"…");var b=await reduire(l[n]),fd=new FormData();fd.append("action","photo");fd.append("photo",b,"photo.jpg");
try{var j=await post(fd);if(!j.ok){msg("⚠️ "+j.m,1);break}phs(j.photos);msg("✓ Photo enregistrée")}catch(e){msg("⚠️ Pas de connexion : réessayez",1);break}}})})()</script>
<form method="post" action="/api/gazette/fiche/${esc(jeton)}" class="sup" onsubmit="return confirm('Retirer votre fiche de Kokoricool Vendôme ?') && confirm('Vraiment ? Elle ne sera plus visible (vous pourrez la remettre avec ce lien).')"><input type="hidden" name="action" value="retirer"><button>Supprimer ma fiche de Kokoricool Vendôme</button></form>`);
}

export async function apiMaFiche(env, request, jeton, o, alerter) {
  await schemaFiche(env);
  const f = await env.DB.prepare("SELECT * FROM fiches WHERE jeton = ?").bind(jeton).first();
  const retour = (m) => Response.redirect(`${o}${BASE}/ma-fiche/${jeton}?m=${encodeURIComponent(m)}`, 303);
  if (!f) return Response.redirect(`${o}${BASE}/ma-fiche/${jeton}`, 303);
  if (f.masque === 2) return retour("Fiche retirée par Kokoricool Vendôme.");
  const fd = await request.formData().catch(() => null);
  if (!fd) return retour("Formulaire illisible, réessayez.");
  const action = fd.get("action");
  if (action === "retirer" || action === "remettre") {
    await env.DB.prepare("UPDATE fiches SET masque = ?, maj = datetime('now') WHERE jeton = ?").bind(action === "retirer" ? 1 : 0, jeton).run();
    await alerter(env, `Gazette : fiche ${action === "retirer" ? "retirée" : "remise"} par son commerçant`, [["Commerce", f.siret], ["Gérant", `${f.nom} · ${f.tel} · ${f.email}`]]);
    return retour(action === "retirer" ? "retire" : "ok");
  }
  // Sauvegarde au fur et à mesure (Karl, 07/12/2026 : « tout a disparu, on sécurise ») : un champ ou une photo à la fois, réponse JSON, jamais de rechargement
  if (action === "champ" || action === "photo" || action === "suppr1") {
    const J = (o2, st = 200) => new Response(JSON.stringify(o2), { status: st, headers: { "content-type": "application/json; charset=utf-8" } });
    const prevenir = async (quoi) => { // une alerte à Karl au plus toutes les 30 minutes par fiche
      const k = "ficheal:" + jeton, x = await env.DB.prepare("SELECT expire FROM cache WHERE cle = ?").bind(k).first().catch(() => null);
      if (x && x.expire > Date.now()) return;
      await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES (?, '1', ?)").bind(k, Date.now() + 30 * 60e3).run().catch(() => {});
      await alerter(env, "Gazette : un commerçant modifie sa fiche", [["Commerce", f.enseigne || f.siret], ["Modifié", quoi], ["Voir la fiche", `${o}${BASE}#commercants`]]).catch(() => {});
    };
    if (action === "photo") {
      const ph = fd.get("photo"); let phs = photosDe(f);
      if (!ph || typeof ph === "string" || !ph.size) return J({ ok: false, m: "Photo vide." });
      if (phs.length >= 5) return J({ ok: false, m: "5 photos maximum (couverture + 4) : supprimez-en une avant d'en ajouter." });
      const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[ph.type];
      if (!ext) return J({ ok: false, m: "Les photos doivent être en jpg, png ou webp." });
      if (ph.size > 8e6) return J({ ok: false, m: "Photo trop lourde (8 Mo maximum)." });
      const k = `photo/fiche-${jeton.slice(0, 12)}-${Date.now().toString(36)}${phs.length}.${ext}`;
      await env.IMAGES.put(k, await ph.arrayBuffer(), { httpMetadata: { contentType: ph.type } });
      phs.push(k);
      await env.DB.prepare("UPDATE fiches SET photos = ?, maj = datetime('now') WHERE jeton = ?").bind(JSON.stringify(phs), jeton).run();
      await photoArticle(env, f, phs);
      await prevenir("photo ajoutée");
      return J({ ok: true, photos: phs });
    }
    if (action === "suppr1") {
      let phs = photosDe(f); const i = Number(fd.get("i"));
      if (phs[i]) { try { await env.IMAGES.delete(phs[i]); } catch (e) {} phs = phs.filter((_, j) => j !== i); }
      await env.DB.prepare("UPDATE fiches SET photos = ?, maj = datetime('now') WHERE jeton = ?").bind(JSON.stringify(phs), jeton).run();
      await photoArticle(env, f, phs);
      return J({ ok: true, photos: phs });
    }
    const k = String(fd.get("k") || ""), val = fd.get("v");
    const hote = (u) => { try { return new URL(u).hostname; } catch (e) { return ""; } };
    let x;
    if (["enseigne", "adresse", "horaires"].includes(k)) x = net(val, k === "enseigne" ? 120 : 200) || null;
    else if (k === "texte") x = String(val || "").trim().slice(0, 320) || null;
    else if (k === "promo") x = net(val, 140) || null;
    else if (k === "promo_fin") { x = net(val, 10); x = /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : null; }
    else if (k === "commande") x = ["oui", "non"].includes(val) ? val : null;
    else if (k === "clignote") x = ["non", "promo", "autre"].includes(val) ? val : null;
    else if (["fcv", "cle", "cheque"].includes(k)) x = val === "1" ? 1 : 0;
    else if (k === "tel_pub") { x = net(val, 20); if (x && x.replace(/\D/g, "").length < 9) return J({ ok: false, m: "Numéro de téléphone incomplet." }); x = x || null; }
    else if (["site", "commande_lien", "avis", "insta", "fb"].includes(k)) {
      x = lien(val) || null;
      if (x && k === "avis" && !/(^|\.)(google\.[a-z.]+|g\.page|goo\.gl)$/i.test(hote(x))) return J({ ok: false, m: "Le lien des avis doit venir de Google (g.page, maps.app.goo.gl, google.com…)." });
      if (x && k === "insta" && !/instagram\.com|instagr\.am/i.test(x)) return J({ ok: false, m: "Le lien Instagram doit commencer par instagram.com." });
      if (x && k === "fb" && !/facebook\.com|fb\.com|fb\.me/i.test(x)) return J({ ok: false, m: "Le lien Facebook doit commencer par facebook.com." });
    } else return J({ ok: false, m: "Champ inconnu." }, 400);
    if ((k === "enseigne" || k === "adresse") && !x) return J({ ok: true }); // on ne vide jamais le nom ni l'adresse
    await env.DB.prepare(`UPDATE fiches SET ${k} = ?, maj = datetime('now') WHERE jeton = ?`).bind(x, jeton).run();
    await prevenir(k === "promo" ? "promo : " + (x || "retirée") : k);
    return J({ ok: true });
  }
  let phs = photosDe(f);
  const suppr = new Set(fd.getAll("suppr").map(Number));
  for (const i of suppr) if (phs[i]) { try { await env.IMAGES.delete(phs[i]); } catch (e) {} }
  phs = phs.filter((_, i) => !suppr.has(i));
  for (const p of fd.getAll("photos")) {
    if (!p || typeof p === "string" || !p.size) continue;
    if (phs.length >= 5) return retour("5 photos maximum (couverture + 4) : supprimez-en une avant d'en ajouter.");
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
    .bind(net(fd.get("enseigne"), 120) || null, net(fd.get("adresse"), 200) || null, String(fd.get("texte") || "").trim().slice(0, 320) || null, JSON.stringify(phs), avis || null, insta || null, fb || null, lien(fd.get("site")) || null, tel && tel.replace(/\D/g, "").length >= 9 ? tel : null, net(fd.get("horaires"), 200) || null,
      net(fd.get("promo"), 140) || null, /^\d{4}-\d{2}-\d{2}$/.test(pf) ? pf : null, commande || null, commande === "oui" ? lien(fd.get("commande_lien")) || null : null, jeton).run();
  { const cg = fd.get("clignote"), b = (k) => fd.get(k) === "1" ? 1 : fd.get(k) === "0" ? 0 : null;
    await env.DB.prepare("UPDATE fiches SET clignote = COALESCE(?, clignote), fcv = COALESCE(?, fcv), cle = COALESCE(?, cle), cheque = COALESCE(?, cheque) WHERE jeton = ?").bind(["non", "promo", "autre"].includes(cg) ? cg : null, b("fcv"), b("cle"), b("cheque"), jeton).run(); }
  await alerter(env, "Gazette : un commerçant a modifié sa fiche", [["Commerce", f.siret], ["Promo", net(fd.get("promo"), 140)], ["Photos", String(phs.length)], ["Voir la fiche", `${o}${BASE}#commercants`]]);
  return retour("ok");
}
