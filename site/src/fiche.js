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
  for (const c of ["offre_type TEXT", "offre_txt TEXT", "offre_img TEXT", "offre_fin TEXT"]) { try { await env.DB.prepare("ALTER TABLE fiches ADD COLUMN " + c).run(); } catch (e) {} } // Mon offre du moment (Karl, 10/12/2026)
  try { await env.DB.prepare("ALTER TABLE fiches ADD COLUMN epingle INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {} // épinglée en haut par Karl (07/12/2026)
  try { await env.DB.prepare("ALTER TABLE fiches ADD COLUMN texte TEXT").run();
    await env.DB.prepare("UPDATE fiches SET texte = (SELECT p.texte FROM propositions p WHERE p.fiche = fiches.jeton ORDER BY p.id DESC LIMIT 1) WHERE texte IS NULL").run().catch(() => {}); } catch (e) {}
}
export const OFFRES = { promo: ["🔥", "Promo"], remise: ["💸", "Remise"], bon: ["🎟️", "Bon d'achat"], flyer: ["📄", "Flyer du moment"], nouveau: ["✨", "Nouveauté"] };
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
// Chaque nouvelle offre du moment publie automatiquement un article (Karl, 10/12/2026 : « il modifie sa page avec une nouvelle offre et ça publie l'article »)
export async function articleOffre(env, f, ty, tx, img, fin) {
  if ((f.ville || 'vendome') !== 'vendome') return ""; // fiches de test : jamais d'article public
  try {
    const sig = ty + "|" + (tx || "") + "|" + (img || "");
    const c = await env.DB.prepare("SELECT valeur FROM cache WHERE cle = ?").bind("artoffre:" + f.jeton).first().catch(() => null);
    let prev = null; try { prev = c ? JSON.parse(c.valeur) : null; } catch (e) {}
    let com = "Vendôme"; try { const cx = await env.DB.prepare("SELECT commune FROM commerces WHERE siret = ?").bind(f.siret).first(); if (cx && cx.commune) com = cx.commune; } catch (e) {}
    const nom = f.enseigne || f.nom || "Un commerçant";
    const d = new Date(fin + "T12:00:00"), finTxt = `${d.getDate() === 1 ? "1er" : d.getDate()} ${MOIS[d.getMonth()]}`;
    const lib = OFFRES[ty][1];
    const titre = tx ? `${lib} chez « ${nom} » à ${com} : ${tx.replace(/[.!\s]+$/, "")} !` : `${lib} chez « ${nom} » à ${com} !`;
    const chapo = `« ${nom} » à ${com} vous propose ${ty === "nouveau" ? "une nouveauté" : ty === "flyer" ? "son flyer du moment" : "une offre"}, jusqu'au ${finTxt}.`;
    const texte = `## L'offre du moment\n\n${tx ? "« " + tx + " »" : "Toutes les infos sont sur le flyer ci-dessus."}\n\nValable jusqu'au ${finTxt} inclus.\n\n## En pratique\n\n${f.adresse ? "- Adresse : " + f.adresse + ", " + com + "\n" : ""}${f.horaires ? "- Horaires : " + String(f.horaires).replace(/\s*\n\s*/g, " · ") + "\n" : ""}- [Entrer dans sa boutique sur Kokoricool Vendôme](/vendome?c=${encodeURIComponent(f.siret)}#commercants)`;
    let ph = img; if (!ph) { try { ph = JSON.parse(f.photos || "[]")[0] || ""; } catch (e) { ph = ""; } }
    const phU = ph ? "/visuel/" + String(ph).replace(/^\/?visuel\//, "") : null, phC = ph ? "Photo : " + nom : null;
    // Même offre déjà annoncée : on met juste l'article à jour (pas de doublon)
    if (prev && prev.sig === sig) { await env.DB.prepare("UPDATE articles SET titre = ?, chapo = ?, texte = ?, photo = ?, photo_credit = ? WHERE ville = 'vendome' AND slug = ?").bind(titre, chapo, texte, phU, phC, prev.slug).run(); return prev.slug; }
    const base = ("offre-" + nom.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).slice(0, 60);
    const slug = base + "-" + f.jeton.slice(0, 4) + "-" + Date.now().toString(36);
    await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, emoji, statut, origine, publie_le, photo, photo_credit) VALUES ('vendome', ?, 'actu', ?, ?, ?, ?, ?, 'publie', 'offre', datetime('now'), ?, ?)")
      .bind(slug, titre, chapo, texte, `« ${nom} »`, OFFRES[ty][0], phU, phC).run();
    // L'ancienne annonce d'offre de ce commerçant est retirée (gardée en archives)
    if (prev && prev.slug) await env.DB.prepare("UPDATE articles SET statut = 'retire-offre' WHERE ville = 'vendome' AND slug = ? AND origine = 'offre'").bind(prev.slug).run().catch(() => {});
    await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur) VALUES (?, ?)").bind("artoffre:" + f.jeton, JSON.stringify({ slug, sig })).run();
    return slug;
  } catch (e) { return ""; }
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
    // Mon offre du moment (Karl, 10/12/2026) : visible seulement jusqu'à sa date de fin
    if (OFFRES[f.offre_type] && (f.offre_txt || f.offre_img) && f.offre_fin && f.offre_fin >= j) r.offre = { ty: f.offre_type, tx: f.offre_txt || "", img: f.offre_img ? "/visuel/" + f.offre_img : "", fin: f.offre_fin };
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
  // 📣 Mon offre du moment (Karl, 10/12/2026 : très explicite, la carte s'anime tant que l'offre court)
  const ofOn = OFFRES[f.offre_type] && (f.offre_txt || f.offre_img) && f.offre_fin && f.offre_fin >= isoJ(auj());
  const dMax = new Date(auj().getTime() + 90 * 864e5);
  const frD = (d) => d ? d.slice(8, 10) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4) : "";
  const blocOffre = `<section class="of" id="offre"><div class="of-h"><span class="of-k">${ofOn ? "● En ligne" : "Gratuit"}</span><h2>📣 Mon offre du moment</h2>
<p>Une promo, une remise, un bon d'achat, un flyer ? Publiez-la ici : <b>votre carte s'anime</b> sur Kokoricool Vendôme et votre offre s'affiche en premier dans votre vitrine. Elle s'arrête toute seule à la date de fin.</p></div>
${ofOn ? `<p class="of-on">✓ Votre offre est en ligne jusqu'au <b>${frD(f.offre_fin)}</b>.</p>` : f.offre_fin && f.offre_fin < isoJ(auj()) && f.offre_type ? `<p class="of-fini">Votre dernière offre est terminée depuis le ${frD(f.offre_fin)}. Publiez-en une nouvelle quand vous voulez.</p>` : ""}
<form id="mof" class="of-f"><div class="of-ty" role="radiogroup" aria-label="Type d'offre">${Object.entries(OFFRES).map(([k, [e, t]]) => `<label><input type="radio" name="ty" value="${k}"${(f.offre_type || "promo") === k ? " checked" : ""}><span>${e} ${t}</span></label>`).join("")}</div>
<label>Votre offre en une phrase <small>(120 caractères maximum)</small><input name="tx" maxlength="120" value="${v("offre_txt")}" placeholder="ex. -20 % sur toutes les galettes jusqu'à dimanche"></label>
<div class="of-g"><label>Jusqu'au *<input type="date" name="fin" required min="${isoJ(auj())}" max="${isoJ(dMax)}" value="${f.offre_fin && f.offre_fin >= isoJ(auj()) ? esc(f.offre_fin) : ""}"></label>
<label>Image <small>(facultatif : votre flyer, votre affiche… tous formats, il s'adapte tout seul)</small><input type="file" name="img" accept="image/jpeg,image/png,image/webp"></label></div>
<input type="hidden" name="garde" value="${f.offre_img ? "1" : "0"}">
<div class="of-ap"><small>Aperçu de votre carte</small><div class="of-c"><div class="of-ci"${f.offre_img ? ` style="background-image:url('/visuel/${esc(f.offre_img)}');--u:url('/visuel/${esc(f.offre_img)}')"` : ""}></div><span class="of-r"></span><b class="of-tx"></b><em class="of-fn"></em></div>${f.offre_img ? `<button type="button" class="of-xi">Retirer l'image</button>` : `<button type="button" class="of-xi" hidden>Retirer l'image</button>`}</div>
<div class="of-bt"><button class="of-go" type="submit">${ofOn ? "Mettre à jour mon offre" : "Publier mon offre"}</button>${ofOn ? `<button type="button" class="of-off">Arrêter mon offre</button>` : ""}</div></form></section>
<style>.of{border-radius:20px;padding:20px;margin:0 0 22px;background:linear-gradient(135deg,#fff 0%,#fff6f6 100%);border:2px solid #d7141a;box-shadow:0 10px 26px rgba(215,20,26,.12)}
.of-h h2{font:900 23px Figtree,sans-serif;color:#0b1a3f;margin:6px 0 6px}.of-h p{margin:0;color:#444;font-size:15px;line-height:1.5}.of-k{display:inline-block;background:#d7141a;color:#fff;border-radius:99px;padding:3px 11px;font:800 12px Figtree;letter-spacing:.04em;text-transform:uppercase}
.of-on{background:#e8f6ee;color:#17693a;border-radius:12px;padding:10px 14px;margin:14px 0 0;font:600 15px Figtree}.of-fini{background:#f3f4f7;color:#555;border-radius:12px;padding:10px 14px;margin:14px 0 0;font:600 14.5px Figtree}
.of-f{display:grid;gap:14px;margin-top:16px}.of-f label{display:grid;gap:6px;font:700 14.5px Figtree,sans-serif;color:#0b1a3f}.of-f small{font-weight:500;color:#667}.of-f input[type=text],.of-f input:not([type]),.of-f input[type=date]{border:1.5px solid #cfd5e2;border-radius:10px;padding:11px 12px;font:16px Figtree,sans-serif}
.of-ty{display:flex;flex-wrap:wrap;gap:8px}.of-ty label{display:block}.of-ty input{position:absolute;opacity:0;pointer-events:none}.of-ty span{display:inline-block;border:1.5px solid #cfd5e2;background:#fff;border-radius:99px;padding:9px 15px;font:700 14.5px Figtree;color:#0b1a3f;cursor:pointer;transition:all .15s}.of-ty input:checked+span{background:#d7141a;border-color:#d7141a;color:#fff;box-shadow:0 4px 12px rgba(215,20,26,.3)}.of-ty input:focus-visible+span{outline:2px solid #0b1a3f;outline-offset:2px}
.of-g{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:640px){.of-g{grid-template-columns:1fr}}
.of-ap>small{display:block;font:700 12.5px Figtree;color:#667;margin-bottom:6px;text-transform:uppercase;letter-spacing:.06em}
.of-c{position:relative;max-width:340px;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:linear-gradient(135deg,#e21a20,#a30e13);color:#fff;box-shadow:0 10px 24px rgba(11,26,63,.18)}
.of-c::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(-45deg,rgba(255,255,255,.06) 0 12px,transparent 12px 24px)}
.of-ci{position:absolute;inset:0;background:center/contain no-repeat;overflow:hidden}.of-ci[style]{background-color:#0b1a3f}.of-ci[style]::before{content:"";position:absolute;inset:-24px;z-index:-1;background:var(--u) center/cover no-repeat;filter:blur(16px) brightness(.55)}.of-ci{z-index:0;isolation:isolate}.of-ci[style]{background-size:0 0!important}.of-ci[style]::after{content:"";position:absolute;inset:0;z-index:-1;background:var(--u) center/contain no-repeat}.of-ci[style]+.of-r~.of-tx{background:rgba(11,26,63,.82);padding:6px 9px;border-radius:8px}
.of-r{position:absolute;top:10px;left:10px;background:#fff;color:#d7141a;border-radius:99px;padding:4px 10px;font:900 11.5px Figtree;letter-spacing:.05em;text-transform:uppercase;box-shadow:0 3px 10px rgba(0,0,0,.2)}
.of-tx{position:absolute;left:12px;right:12px;bottom:30px;font:800 19px/1.15 'Roboto Condensed',Figtree,sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.25);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.of-fn{position:absolute;left:12px;bottom:9px;font:700 12px Figtree;font-style:normal;opacity:.95}
.of-xi{margin-top:8px;border:1.5px solid #d7141a;color:#d7141a;background:#fff;border-radius:99px;padding:5px 12px;font:700 13px Figtree;cursor:pointer}
.of-bt{display:flex;gap:10px;flex-wrap:wrap}.of-go{background:#d7141a;color:#fff;border:0;border-radius:99px;padding:13px 24px;font:800 16px Figtree;cursor:pointer;box-shadow:0 6px 16px rgba(215,20,26,.3)}.of-go:disabled{opacity:.6}.of-off{background:#fff;color:#0b1a3f;border:1.5px solid #0b1a3f;border-radius:99px;padding:12px 20px;font:700 15px Figtree;cursor:pointer}</style>
<script>(function(){var F=document.getElementById("mof");if(!F)return;var U="/api/gazette/fiche/${esc(jeton)}",T=${JSON.stringify(Object.fromEntries(Object.entries(OFFRES).map(([k, [e, t]]) => [k, e + " " + t])))},tm=0,nouv=null;
function msg(t,ko){var S=document.getElementById("mfs");if(!S){alert(t);return}S.textContent=t;S.style.background=ko?"#d7141a":"#0b1a3f";S.style.display="block";clearTimeout(tm);tm=setTimeout(function(){S.style.display="none"},ko?6000:2600)}
var c=F.querySelector(".of-c"),ci=c.querySelector(".of-ci"),xi=F.querySelector(".of-xi"),g=F.querySelector("[name=garde]");
function ap(){var ty=(F.querySelector("[name=ty]:checked")||{}).value||"promo",tx=F.querySelector("[name=tx]").value.trim(),fn=F.querySelector("[name=fin]").value;c.querySelector(".of-r").textContent=T[ty];c.querySelector(".of-tx").textContent=tx||(ci.style.backgroundImage?"":"Votre offre ici");c.querySelector(".of-fn").textContent=fn?"Jusqu'au "+fn.slice(8,10)+"/"+fn.slice(5,7):"Jusqu'au …"}
F.addEventListener("input",ap);F.addEventListener("change",ap);ap();
function reduire(f){return new Promise(function(ok){var im=new Image(),u=URL.createObjectURL(f);im.onload=function(){var m=1600,w=im.naturalWidth,h=im.naturalHeight,r=Math.min(1,m/Math.max(w,h)),cv=document.createElement("canvas");cv.width=Math.round(w*r);cv.height=Math.round(h*r);cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);cv.toBlob(function(b){URL.revokeObjectURL(u);ok(b||f)},"image/jpeg",.86)};im.onerror=function(){ok(f)};im.src=u})}
var fi=F.querySelector("[name=img]");fi.addEventListener("change",async function(){if(!fi.files[0])return;nouv=await reduire(fi.files[0]);ci.style.backgroundImage="url('"+URL.createObjectURL(nouv)+"')";ci.style.setProperty("--u",ci.style.backgroundImage);xi.hidden=false;ap()});
xi.addEventListener("click",function(){nouv=null;fi.value="";g.value="0";ci.style.backgroundImage="";ci.style.removeProperty("--u");ci.removeAttribute("style");xi.hidden=true;ap()});
F.addEventListener("submit",function(e){e.preventDefault();var b=F.querySelector(".of-go"),fd=new FormData();fd.append("x","1");fd.append("action","offre");["ty","tx","fin","garde"].forEach(function(k){var el=k==="ty"?F.querySelector("[name=ty]:checked"):F.querySelector("[name="+k+"]");fd.append(k,el?el.value:"")});if(nouv)fd.append("img",nouv,"offre.jpg");
b.disabled=true;msg("Publication…");fetch(U,{method:"POST",body:fd}).then(function(r){return r.json()}).then(function(j){b.disabled=false;if(j.ok){msg("✓ Offre en ligne ! Elle apparaît sur le guide d'ici quelques minutes.");setTimeout(function(){location.hash="offre";location.reload()},1600)}else msg("⚠️ "+j.m,1)}).catch(function(){b.disabled=false;msg("⚠️ Pas de connexion : réessayez",1)})});
var off=F.querySelector(".of-off");if(off)off.addEventListener("click",function(){if(!confirm("Arrêter votre offre maintenant ?"))return;var fd=new FormData();fd.append("x","1");fd.append("action","offre_off");fetch(U,{method:"POST",body:fd}).then(function(r){return r.json()}).then(function(j){if(j.ok){msg("✓ Offre arrêtée");setTimeout(function(){location.reload()},1200)}})})})()</script>`;
  return page(`<h1>${esc(nomC)}</h1><p class="sous">Votre fiche sur Kokoricool Vendôme, gratuite. Gardez ce lien pour vous : il permet de modifier votre fiche.</p>${info}
${blocOffre}
<form method="post" action="/api/gazette/fiche/${esc(jeton)}" enctype="multipart/form-data" id="mff">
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
<script>(function(){var F=document.getElementById("mff"),U=F.getAttribute("action"),S=document.getElementById("mfs"),tm=0;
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
  if (action === "champ" || action === "photo" || action === "suppr1" || action === "offre" || action === "offre_off") {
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
    if (action === "offre_off") {
      if (f.offre_img) { try { await env.IMAGES.delete(f.offre_img); } catch (e) {} }
      await env.DB.prepare("UPDATE fiches SET offre_type = NULL, offre_txt = NULL, offre_img = NULL, offre_fin = NULL, maj = datetime('now') WHERE jeton = ?").bind(jeton).run();
      await prevenir("offre arrêtée");
      return J({ ok: true });
    }
    if (action === "offre") {
      const ty = String(fd.get("ty") || ""), tx = net(fd.get("tx"), 120), fin = net(fd.get("fin"), 10);
      if (!OFFRES[ty]) return J({ ok: false, m: "Choisissez le type de votre offre." });
      const aj = isoJ(auj()), mx = isoJ(new Date(auj().getTime() + 90 * 864e5));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fin)) return J({ ok: false, m: "Indiquez la date de fin de votre offre." });
      if (fin < aj) return J({ ok: false, m: "La date de fin est déjà passée." });
      if (fin > mx) return J({ ok: false, m: "Une offre dure 3 mois maximum : choisissez une date plus proche." });
      let img = fd.get("garde") === "1" ? f.offre_img : null;
      const ph = fd.get("img");
      if (ph && typeof ph !== "string" && ph.size) {
        const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[ph.type];
        if (!ext) return J({ ok: false, m: "L'image doit être en jpg, png ou webp." });
        if (ph.size > 8e6) return J({ ok: false, m: "Image trop lourde (8 Mo maximum)." });
        img = `photo/offre-${jeton.slice(0, 12)}-${Date.now().toString(36)}.${ext}`;
        await env.IMAGES.put(img, await ph.arrayBuffer(), { httpMetadata: { contentType: ph.type } });
      }
      if (!tx && !img) return J({ ok: false, m: "Écrivez votre offre en une phrase (ou ajoutez l'image de votre flyer)." });
      if (f.offre_img && f.offre_img !== img) { try { await env.IMAGES.delete(f.offre_img); } catch (e) {} }
      await env.DB.prepare("UPDATE fiches SET offre_type = ?, offre_txt = ?, offre_img = ?, offre_fin = ?, maj = datetime('now') WHERE jeton = ?").bind(ty, tx || null, img, fin, jeton).run();
      await articleOffre(env, f, ty, tx, img, fin);
      await prevenir("offre : " + OFFRES[ty][1] + " · " + (tx || "image") + " · jusqu'au " + fin);
      return J({ ok: true });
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
