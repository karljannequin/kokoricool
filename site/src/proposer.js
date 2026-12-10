// Kokoricool Vendôme : les gens proposent (commerce, revendication, événement, actu), Karl valide avant publication.
import { tete, ENTETE, PIED, esc, JOURS, MOIS } from "./une.js";
import { creerFiche } from "./fiche.js";

const BASE = "/vendome";
const DDL = `CREATE TABLE IF NOT EXISTS propositions (id INTEGER PRIMARY KEY AUTOINCREMENT, jeton TEXT UNIQUE NOT NULL, ville TEXT NOT NULL DEFAULT 'vendome',
  type TEXT NOT NULL, statut TEXT NOT NULL DEFAULT 'attente', nom TEXT, email TEXT, tel TEXT, titre TEXT, categorie TEXT, lieu TEXT, commune TEXT,
  date_debut TEXT, date_fin TEXT, heure TEXT, texte TEXT, horaires TEXT, site TEXT, photo TEXT, slug TEXT,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')), traite_le TEXT)`;
export async function schemaProp(env) { await env.DB.prepare(DDL).run(); try { await env.DB.prepare("ALTER TABLE propositions ADD COLUMN ref TEXT").run(); } catch (e) {} try { await env.DB.prepare("ALTER TABLE propositions ADD COLUMN fiche TEXT").run(); } catch (e) {} for (const c of ["fb", "insta", "photos", "extra"]) { try { await env.DB.prepare(`ALTER TABLE propositions ADD COLUMN ${c} TEXT`).run(); } catch (e) {} } }

const TXT_MAX = 320; // texte de présentation d'un commerce : la longueur du texte de Gelin, pour que la vitrine ne déborde pas (Karl, 07/12/2026)
const TYPES = {
  commerce: { t: "Ajouter mon commerce", e: "🏪", titre: "Nom du commerce", cat: "Activité (boulangerie, coiffeur, garage…)", lieu: "Adresse", texte: "Présentez votre commerce en quelques lignes (ce texte apparaîtra sur votre fiche)" },
  entreprise: { t: "Référencer mon entreprise", e: "🔧", titre: "Nom de l'entreprise", cat: "Métier (plombier, électricien, paysagiste, comptable…)", lieu: "Adresse", texte: "Présentez votre entreprise en quelques lignes (ce texte apparaîtra sur votre fiche)" },
  revendiquer: { t: "C'est mon commerce", e: "✋", titre: "Nom du commerce", cat: "Activité", lieu: "Adresse", texte: "Présentez votre commerce (ce texte apparaîtra sur votre fiche)" },
  agenda: { t: "Ajouter un événement à l'agenda", e: "📅", titre: "Nom de l'événement", cat: "Type d'événement", lieu: "Lieu (salle, adresse…)", texte: "Décrivez l'événement (programme, prix, réservation…)" },
  asso: { t: "Ajouter ou revendiquer mon asso", e: "🤝", titre: "Nom de l'association", cat: "Activité (foot, théâtre, chorale, solidarité…)", lieu: "Ville ou lieu d'activité", texte: "Présentez votre asso en quelques lignes (activités, horaires, comment nous rejoindre) et dites-nous votre rôle (président, bénévole…)" },
  parking: { t: "Signaler un parking utile", e: "🅿️", titre: "Nom du parking (ou rue)", cat: "Gratuit, payant, zone bleue…", lieu: "Adresse", texte: "Infos utiles (horaires, accès, pour qui…)" },
  actu: { t: "Proposer une info", e: "📰", titre: "Titre de votre info", cat: "C'est plutôt…", lieu: "Où ça se passe ?", texte: "Racontez-nous (les faits, qui, quand, où)" },
};
const CATS_EV = ["Concert", "Spectacle / théâtre", "Expo", "Marché / brocante", "Fête / animation", "Sport", "Conférence / atelier", "Loto / soirée", "Autre"];
const CATS_ACTU = ["Bonne nouvelle", "Asso", "Sport", "Commerce", "École", "Vie du quartier", "Autre"];

const dateLongue = () => { const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" })); return `${JOURS[p.getDay()]} ${p.getDate()} ${MOIS[p.getMonth()]} ${p.getFullYear()}`; };
const net = (v, n = 300) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const netTexte = (v) => String(v ?? "").replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, 4000);
const jetonNeuf = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");

const CSS = `.pf{max-width:720px;margin:20px auto 40px}.pf h1{font:800 32px/1.1 "Playfair Display";color:#0b1a3f;margin:6px 0 6px}.pf .sous{color:#555;margin:0 0 16px;font-size:15.5px}
.pf-t{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 18px}.pf-t a{border:1.5px solid #dde1ea;border-radius:99px;padding:8px 14px;font:700 14px Figtree;color:#0b1a3f}.pf-t a.on{background:#0b1a3f;color:#fff;border-color:#0b1a3f}
.pf form{display:grid;gap:12px}.pf label{display:grid;gap:5px;font:700 14px Figtree;color:#0b1a3f}.pf label small{font-weight:500;color:#777}
.pf input,.pf select,.pf textarea{font:500 16px Figtree;border:1.5px solid #cfd5e2;border-radius:12px;padding:11px 12px;width:100%;box-sizing:border-box;background:#fff}
.pf textarea{min-height:150px;resize:vertical}.pf .g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.pf .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}.pf .hp{position:absolute;left:-9999px}
.pf .ia{justify-self:start;border:1.5px solid #0b1a3f;background:#fff;color:#0b1a3f;border-radius:99px;padding:8px 14px;font:700 14px Figtree;cursor:pointer}
.pf .go{background:#d7141a;color:#fff;border:0;border-radius:99px;padding:14px 22px;font:800 17px Figtree;cursor:pointer;justify-self:start}
.pf .note{font-size:13px;color:#666;margin:0}.pf .cor{border:2px solid #1f9d55;background:#f1faf4;border-radius:14px;padding:14px;display:none}
.pf .cor b{display:block;font:800 15px Figtree;color:#1f7a45;margin-bottom:6px}.pf .cor p{white-space:pre-wrap;margin:0 0 10px;font-size:15px}.pf .cor button{border-radius:99px;padding:8px 14px;font:700 14px Figtree;cursor:pointer;margin-right:6px}
.pf .cor .ok{background:#1f9d55;color:#fff;border:0}.pf .cor .no{background:#fff;border:1.5px solid #999}
.pf .fin{border:2px solid #0b1a3f;border-radius:16px;padding:22px;text-align:center}.pf .fin b{font:800 22px "Playfair Display";display:block;margin-bottom:6px}
.pf .err{color:#d7141a;font-weight:700}.pv{border:1.5px solid #dde1ea;border-radius:16px;padding:16px;margin:12px 0}.pv img{max-width:100%;border-radius:12px;margin:8px 0}
.pv dl{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;margin:0}.pv dt{color:#777}.pv dd{margin:0;font-weight:600;white-space:pre-wrap}
.pb{display:flex;gap:10px;margin-top:14px}.pb button{border:0;border-radius:99px;padding:12px 20px;font:800 16px Figtree;cursor:pointer}.pb .ok{background:#1f9d55;color:#fff}.pb .no{background:#eee;color:#333}
@media(max-width:640px){.pf .g2,.pf .g3{grid-template-columns:1fr}.pv dl{grid-template-columns:1fr}.pf h1{font-size:26px}}`;

// ---------- Formulaire public ----------
export function pagePropose(q) {
  const type = TYPES[q.get("type")] ? q.get("type") : "agenda";
  const T = TYPES[type];
  const pre = (k) => esc(net(q.get(k) || "", 200));
  const cats = type === "agenda" ? CATS_EV : type === "actu" ? CATS_ACTU : null;
  const com = type === "commerce" || type === "revendiquer" || type === "entreprise";
  const onglets = Object.entries(TYPES).filter(([k]) => k !== "revendiquer" || type === "revendiquer").map(([k, v]) => `<a href="${BASE}/proposer?type=${k}" class="${k === type ? "on" : ""}">${v.e} ${v.t}</a>`).join("");
  const date = dateLongue();
  return tete(`${T.t} · Kokoricool Vendôme`, "Proposez gratuitement votre commerce, votre événement ou votre actu à Kokoricool Vendôme. Publication après vérification.") + ENTETE + `<style>${CSS}</style>
<div class="pf"><h1>${T.e} ${T.t}</h1><p class="sous">C'est gratuit et ça prend deux minutes. On relit tout avant publication.</p>
<div class="pf-t">${onglets}</div>
<form id="pf" enctype="multipart/form-data" novalidate>
<input type="hidden" name="type" value="${type}"><input type="hidden" name="ref" value="${pre("siret")}"><input class="hp" name="site_web" tabindex="-1" autocomplete="off" aria-hidden="true">
<label>${T.titre} *<input name="titre" required maxlength="140" value="${pre("nom")}"></label>
<div class="g2"><label>${T.cat}${cats ? `<select name="categorie">${cats.map((c) => `<option>${c}</option>`).join("")}</select>` : `<input name="categorie" maxlength="80">`}</label>
<label>${T.lieu} *<input name="lieu" required maxlength="160" value="${pre("adresse")}"></label></div>
<label>Commune<input name="commune" maxlength="80" value="Vendôme"></label>
${type === "agenda" ? `<div class="g2"><label>Date de début *<input type="date" name="date_debut" required></label><label>Date de fin <small>(si plusieurs jours)</small><input type="date" name="date_fin"></label></div><label>Heure<input name="heure" maxlength="40" placeholder="ex. 20 h 30"></label>` : ""}
${com ? `<label>Horaires<input name="horaires" maxlength="200" placeholder="ex. du mardi au samedi, 9 h - 19 h"></label><div class="g3"><label>Site internet<input name="site" maxlength="200" placeholder="https://…"></label><label>Page Facebook<input name="fb" maxlength="200" placeholder="https://facebook.com/…"></label><label>Instagram<input name="insta" maxlength="200" placeholder="https://instagram.com/…"></label></div>
<label>Lien de vos avis Google <small>(sur votre fiche Google : « Partager » ou « Demander des avis », puis copiez le lien)</small><input name="avis" maxlength="300" placeholder="https://g.page/… ou https://maps.app.goo.gl/…"></label>
<div class="g3"><label>Adhérent de la Fédération du Commerce Vendômois ?<select name="fcv"><option value="">—</option><option value="1">Oui</option><option value="0">Non</option></select></label><label>Chèques cadeaux de la Fédération acceptés ?<select name="cheque"><option value="">—</option><option value="1">Oui</option><option value="0">Non</option></select></label><label>Clé vendômoise acceptée ?<select name="cle"><option value="">—</option><option value="1">Oui</option><option value="0">Non</option></select></label></div>
<div class="g2"><label>Commande en ligne ?<select name="commande"><option value="">—</option><option value="oui">Oui, on peut commander en ligne</option><option value="non">Non, sur place uniquement</option></select></label><label>Lien de commande <small>(si oui)</small><input name="commande_lien" maxlength="300" placeholder="https://…"></label></div>` : ""}
${type === "asso" ? `<div class="g2"><label>Horaires<input name="horaires" maxlength="200" placeholder="ex. du mardi au samedi, 9 h - 19 h"></label><label>Site ou page Facebook<input name="site" maxlength="200" placeholder="https://…"></label></div>` : ""}
<label>${T.texte} *${com ? ` <small id="txn">(${TXT_MAX} caractères maximum)</small>` : ""}<textarea name="texte" id="tx" required maxlength="${com ? TXT_MAX : 4000}"${com ? ` oninput="document.getElementById('txn').textContent='('+this.value.length+' / ${TXT_MAX} caractères)'"` : ""}></textarea></label>
<button type="button" class="ia" id="ia">✨ Corriger mes fautes</button>
<div class="cor" id="cor"><b>Notre proposition de correction :</b><p id="corp"></p><button type="button" class="ok" id="cok">Utiliser cette version</button><button type="button" class="no" id="cno">Garder mon texte</button></div>
${com ? `<label>📷 Votre photo de couverture <small>(la grande photo de votre fiche, idéalement votre devanture ; jpg, png ou webp, 6 Mo maximum ; vous devez en avoir les droits)</small><input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>
<label>Jusqu'à 4 photos supplémentaires <small>(intérieur, produits, équipe…)</small><input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple></label>
<div class="g2"><label>Votre nom * <small>(n'apparaîtra pas sur le site)</small><input name="nom" required maxlength="80" autocomplete="name"></label><label>Téléphone de votre commerce * <small>(il apparaîtra sur votre fiche)</small><input name="tel" type="tel" required maxlength="20" autocomplete="tel"></label></div>
<label>Votre e-mail * <small>(n'apparaîtra pas sur le site)</small><input name="email" type="email" required maxlength="120" autocomplete="email" value="${pre("email")}"><span class="dejac" style="display:none;margin-top:6px;background:#eef8f0;border-radius:10px;padding:8px 12px;font:600 14px Figtree;color:#1f6b3a"></span></label>
<p class="note">Votre nom et votre e-mail ne sont jamais publiés. Le téléphone de votre commerce apparaîtra sur votre fiche. Publication après vérification par la rédaction.</p>` : `<label>Une photo <small>(jpg, png ou webp, 6 Mo maximum ; vous devez en avoir les droits)</small><input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>
<div class="g2"><label>Votre nom * <small>(n'apparaîtra pas sur le site)</small><input name="nom" required maxlength="80" autocomplete="name"></label><label>Votre téléphone * <small>(n'apparaîtra pas sur le site)</small><input name="tel" type="tel" required maxlength="20" autocomplete="tel"></label></div>
<label>Votre e-mail * <small>(n'apparaîtra pas sur le site)</small><input name="email" type="email" required maxlength="120" autocomplete="email" value="${pre("email")}"><span class="dejac" style="display:none;margin-top:6px;background:#eef8f0;border-radius:10px;padding:8px 12px;font:600 14px Figtree;color:#1f6b3a"></span></label>
<p class="note">Votre nom, votre téléphone et votre e-mail ne sont pas publiés : ils servent seulement à vous joindre si besoin. Publication après vérification par la rédaction.</p>`}
<p class="err" id="err"></p>
<button class="go" id="go">Envoyer à Kokoricool Vendôme →</button>
<script>(function(){var e=document.querySelector("[name=email]"),b=document.querySelector(".dejac");if(!e||!b)return;function v(){var x=e.value.trim();if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(x)){b.style.display="none";return}fetch("/api/gazette/mes-commerces?email="+encodeURIComponent(x)).then(function(r){return r.json()}).then(function(j){if(j.noms&&j.noms.length){b.textContent="✓ Avec cet e-mail, vous avez déjà : "+j.noms.join(", ")+". Ce nouveau commerce s'ajoutera à la liste.";b.style.display="block"}else b.style.display="none"}).catch(function(){})}e.addEventListener("change",v);e.addEventListener("blur",v);if(e.value)v()})()</script>
</form></div>
${["revendiquer", "commerce", "entreprise", "asso"].includes(type) ? `<template id="bravo"><div class="bv"><canvas class="bv-c"></canvas><div class="bv-in"><div class="bv-e">🎉</div><div class="bv-s">Bravo !</div><h2 class="bv-t">Votre fiche <span class="bv-n"></span> est revendiquée</h2><p class="bv-p">Elle sera validée très rapidement.</p><p class="bv-m">À très bientôt sur <i>Kokoricool Vendôme</i> !</p><a class="bv-b" href="${BASE}">Retour à Kokoricool Vendôme →</a><div class="bv-sig">Le guide positif de votre ville · offert par Kokoricool</div></div></div></template>
<style>.bv{position:relative;overflow:hidden;border-radius:20px;background:#0b1a3f;color:#fff;text-align:center;padding:46px 22px 34px;animation:bvA .6s cubic-bezier(.2,1.4,.4,1)}.bv-c{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.bv-in{position:relative}.bv-e{font-size:54px;animation:bvS 1.4s ease-in-out infinite}.bv-s{display:inline-block;margin:10px 0 6px;background:#d7141a;padding:6px 18px;border-radius:99px;font:800 15px Figtree;letter-spacing:.08em;text-transform:uppercase;transform:rotate(-3deg)}.bv-t{font:800 30px/1.15 "Playfair Display",serif;margin:8px auto 10px;max-width:520px}.bv-n{color:#ffd7d8;font-style:italic}.bv-p{font:600 17px Figtree;margin:0 0 4px;opacity:.92}.bv-m{font:400 17px Figtree;margin:0 0 22px;opacity:.92}.bv-b{display:inline-block;background:#fff;color:#0b1a3f;padding:12px 22px;border-radius:99px;font:800 15px Figtree;text-decoration:none}.bv-sig{margin-top:22px;font:600 12.5px Figtree;opacity:.6;letter-spacing:.04em}@keyframes bvA{from{transform:scale(.85);opacity:0}}@keyframes bvS{50%{transform:scale(1.15) rotate(-8deg)}}@media(max-width:560px){.bv-t{font-size:24px}}</style>` : ""}
<script>var bravo=!!document.getElementById("bravo");function bravoFin(){var f=document.getElementById("pf"),nom=(f.titre&&f.titre.value||"").trim(),t=document.getElementById("bravo").content.cloneNode(true);t.querySelector(".bv-n").textContent=nom?"« "+nom+" »":"";f.replaceWith(t);scrollTo(0,0);var c=document.querySelector(".bv-c"),x=c.getContext("2d"),W,H,P=[],n=0,col=["#d7141a","#ffffff","#3b6cff","#ffd34d","#ff8fa3"];function rs(){W=c.width=c.offsetWidth;H=c.height=c.offsetHeight}rs();function feu(){var cx=W*(.15+Math.random()*.7),cy=H*(.15+Math.random()*.4),k=col[Math.floor(Math.random()*col.length)];for(var i=0;i<46;i++){var a=Math.PI*2*i/46,v=1.5+Math.random()*3;P.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:60+Math.random()*25,k:k})}}function anim(){x.clearRect(0,0,W,H);if(n%28==0&&n<300)feu();n++;P=P.filter(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.045;p.vx*=.985;p.l--;x.globalAlpha=Math.max(p.l/80,0);x.fillStyle=p.k;x.beginPath();x.arc(p.x,p.y,2.3,0,7);x.fill();return p.l>0});if(n<420||P.length)requestAnimationFrame(anim)}if(!matchMedia("(prefers-reduced-motion: reduce)").matches)anim()}</script>
<script>(function(){var f=document.getElementById("pf"),tx=document.getElementById("tx"),cor=document.getElementById("cor"),corp=document.getElementById("corp"),err=document.getElementById("err"),go=document.getElementById("go"),ia=document.getElementById("ia"),dejaVu=false,propose="";
function corriger(){var t=tx.value.trim(),ti=f.titre.value.trim();if(t.length<10)return Promise.resolve(null);ia.disabled=true;ia.textContent="✨ Relecture en cours…";
return fetch("/api/gazette/corriger",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({titre:ti,texte:t})}).then(function(r){return r.json()}).then(function(j){ia.disabled=false;ia.textContent="✨ Corriger mes fautes";dejaVu=true;
if(j&&j.titre&&j.titre!==ti)f.titre.value=j.titre;if(j&&j.texte&&j.texte.trim()!==t){propose=j.texte;corp.textContent=j.texte;cor.style.display="block";return true}cor.style.display="none";return false}).catch(function(){ia.disabled=false;ia.textContent="✨ Corriger mes fautes";return null})}
ia.onclick=function(){corriger().then(function(c){if(c===false){ia.textContent="✓ Aucune faute trouvée"}})};
document.getElementById("cok").onclick=function(){tx.value=propose;cor.style.display="none"};document.getElementById("cno").onclick=function(){cor.style.display="none"};
tx.oninput=function(){dejaVu=false};
f.onsubmit=function(e){e.preventDefault();err.textContent="";var manque=[].filter.call(f.querySelectorAll("[required]"),function(i){return !i.value.trim()});if(manque.length){err.textContent="Il manque : "+manque.map(function(i){return i.closest("label").childNodes[0].textContent.replace(" *","").trim()}).join(", ");return}
if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(f.email.value.trim())){err.textContent="L'e-mail ne semble pas valide.";return}
var ph=f.photo.files[0];if(ph&&ph.size>6e6){err.textContent="La photo dépasse 6 Mo.";return}if(f.photos){if(f.photos.files.length>4){err.textContent="4 photos supplémentaires maximum.";return}for(var q=0;q<f.photos.files.length;q++)if(f.photos.files[q].size>6e6){err.textContent="Une photo dépasse 6 Mo.";return}}
if(!dejaVu){corriger().then(function(c){if(c){err.textContent="On vous propose une correction juste au-dessus : choisissez une version, puis renvoyez.";cor.scrollIntoView({behavior:"smooth",block:"center"})}else envoyer()});return}
envoyer()};
function envoyer(){go.disabled=true;go.textContent="Envoi…";fetch("/api/gazette/proposer",{method:"POST",body:new FormData(f)}).then(function(r){return r.json()}).then(function(j){if(j.ok){if(bravo){bravoFin();return}f.outerHTML='<div class="fin"><b>Merci, c\\'est envoyé !</b>On relit votre proposition et elle paraît sur Kokoricool Vendôme dès qu\\'elle est validée.<br><br><a href="${BASE}" style="text-decoration:underline">Retour à Kokoricool Vendôme</a></div>';scrollTo(0,0)}else{err.textContent=j.erreur||"Oups, réessayez.";go.disabled=false;go.textContent="Envoyer à Kokoricool Vendôme →"}}).catch(function(){err.textContent="Oups, la connexion a coupé. Réessayez.";go.disabled=false;go.textContent="Envoyer à Kokoricool Vendôme →"})}
})();</script>` + PIED(date) + `</body></html>`;
}

// ---------- Correction des fautes par l'IA (gratuite, Cloudflare) ----------
const MODELES = ["@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/meta/llama-4-scout-17b-16e-instruct"];
export async function apiCorriger(env, request) {
  let b = {}; try { b = await request.json(); } catch (e) {}
  const titre = net(b.titre, 140), texte = netTexte(b.texte).slice(0, 3000);
  if (!texte || !env.AI) return Response.json({});
  const consigne = "Tu es correcteur en français. Corrige UNIQUEMENT l'orthographe, la grammaire, les accents, les majuscules et la ponctuation du titre et du texte donnés. Ne change pas le sens, ne reformule pas, n'ajoute ni ne retire aucune information, garde les retours à la ligne et le ton. Réponds uniquement en JSON : {\"titre\":\"...\",\"texte\":\"...\"}";
  for (const m of MODELES) {
    try {
      const r = await env.AI.run(m, { messages: [{ role: "system", content: consigne }, { role: "user", content: JSON.stringify({ titre, texte }) }], max_tokens: 2000, temperature: 0.1 });
      const out = typeof r?.response === "string" ? r.response : JSON.stringify(r?.response || "");
      const j = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1));
      const t2 = netTexte(j.texte);
      // garde-fou : une « correction » qui change trop la longueur n'est pas une correction
      if (!t2 || Math.abs(t2.length - texte.length) > Math.max(40, texte.length * 0.25)) continue;
      return Response.json({ titre: net(j.titre, 140) || titre, texte: t2 });
    } catch (e) {}
  }
  return Response.json({});
}

// ---------- Réception d'une proposition ----------
export async function apiPropose(env, request, o, alerter) {
  let fd; try { fd = await request.formData(); } catch (e) { return Response.json({ erreur: "Formulaire illisible." }, { status: 400 }); }
  const g = (k, n) => net(fd.get(k), n);
  if (g("site_web")) return Response.json({ ok: true }); // robot
  const type = TYPES[g("type")] ? g("type") : null;
  const d = { titre: g("titre", 140), categorie: g("categorie", 80), lieu: g("lieu", 160), commune: g("commune", 80) || "Vendôme", date_debut: g("date_debut", 10), date_fin: g("date_fin", 10), heure: g("heure", 40), texte: netTexte(fd.get("texte")), horaires: g("horaires", 200), fb: g("fb", 200), insta: g("insta", 200), site: g("site", 200), ref: g("ref", 60), nom: g("nom", 80), tel: g("tel", 20), email: g("email", 120) };
  if (!type || !d.titre || !d.lieu || !d.texte || !d.nom || !d.tel || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return Response.json({ erreur: "Il manque des informations obligatoires." });
  if (d.tel.replace(/\D/g, "").length < 9) return Response.json({ erreur: "Le téléphone ne semble pas valide." });
  if (type === "agenda" && !/^\d{4}-\d{2}-\d{2}$/.test(d.date_debut)) return Response.json({ erreur: "Indiquez la date de l'événement." });
  for (const k of ["site", "fb", "insta"]) if (d[k] && !/^https?:\/\//i.test(d[k])) d[k] = "https://" + d[k];
  // Tout est demandé dès l'inscription (Karl, 07/12/2026) : avis Google, promo, commande en ligne
  const hx = (v) => { v = g(v, 300); if (v && !/^https?:\/\//i.test(v)) v = "https://" + v; return v; };
  const ex = { avis: hx("avis"), promo: g("promo", 140), promo_fin: /^\d{4}-\d{2}-\d{2}$/.test(g("promo_fin", 10)) ? g("promo_fin", 10) : "", commande: ["oui", "non"].includes(g("commande", 3)) ? g("commande", 3) : "", commande_lien: hx("commande_lien"), clignote: ["promo", "autre"].includes(g("clignote", 6)) ? g("clignote", 6) : "", fcv: g("fcv", 1), cle: g("cle", 1), cheque: g("cheque", 1) };
  if (ex.avis) { let h = ""; try { h = new URL(ex.avis).hostname; } catch (e) {} if (!/(^|\.)(google\.[a-z.]+|g\.page|goo\.gl)$/i.test(h)) return Response.json({ erreur: "Le lien des avis doit venir de Google (g.page, maps.app.goo.gl, google.com…)." }); }
  if ((type === "commerce" || type === "revendiquer" || type === "entreprise") && d.texte.length > TXT_MAX) return Response.json({ erreur: `Votre présentation dépasse ${TXT_MAX} caractères : raccourcissez-la un peu.` });
  await schemaProp(env);
  const n = await env.DB.prepare("SELECT COUNT(*) n FROM propositions WHERE (email = ? OR tel = ?) AND cree_le > datetime('now','-1 day')").bind(d.email, d.tel).first();
  if (n && n.n >= 8) return Response.json({ erreur: "Beaucoup de propositions aujourd'hui : réessayez demain." });
  const jeton = jetonNeuf();
  let photo = null;
  const f = fd.get("photo");
  if (f && typeof f === "object" && f.size > 0 && env.IMAGES) {
    const ct = f.type || ""; const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[ct];
    if (!ext) return Response.json({ erreur: "La photo doit être en jpg, png ou webp." });
    if (f.size > 6e6) return Response.json({ erreur: "La photo dépasse 6 Mo." });
    photo = `photo/prop-${jeton}.${ext}`;
    await env.IMAGES.put(photo, await f.arrayBuffer(), { httpMetadata: { contentType: ct } });
  }
  // Jusqu'à 4 photos supplémentaires (Karl, 07/12/2026)
  const extras = [];
  for (const x of fd.getAll("photos").slice(0, 4)) {
    if (!x || typeof x !== "object" || !x.size || !env.IMAGES) continue;
    const ct = x.type || ""; const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[ct];
    if (!ext || x.size > 6e6) continue;
    const k = `photo/prop-${jeton}-${extras.length + 2}.${ext}`;
    await env.IMAGES.put(k, await x.arrayBuffer(), { httpMetadata: { contentType: ct } }); extras.push(k);
  }
  await env.DB.prepare("INSERT INTO propositions (jeton, type, nom, email, tel, titre, categorie, lieu, commune, date_debut, date_fin, heure, texte, horaires, site, photo, ref, fb, insta, photos) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
    .bind(jeton, type, d.nom, d.email, d.tel, d.titre, d.categorie, d.lieu, d.commune, d.date_debut || null, d.date_fin || null, d.heure, d.texte, d.horaires, d.site, photo, d.ref || null, d.fb || null, d.insta || null, extras.length ? JSON.stringify(extras) : null).run();
  if (Object.values(ex).some(Boolean)) await env.DB.prepare("UPDATE propositions SET extra = ? WHERE jeton = ?").bind(JSON.stringify(ex), jeton).run().catch(() => {});
  await alerter(env, `Gazette : ${TYPES[type].t} à valider`, [["Type", TYPES[type].t], ["Titre", d.titre], ["Catégorie", d.categorie], ["Lieu", `${d.lieu}, ${d.commune}`], ["Date", [d.date_debut, d.date_fin, d.heure].filter(Boolean).join(" · ")], ["Texte", d.texte.slice(0, 600)], ["Liens", [d.site, d.fb, d.insta].filter(Boolean).join(" · ")], ["Photo", photo ? (extras.length ? `couverture + ${extras.length} autre${extras.length > 1 ? "s" : ""}` : "oui") : "non"], ["De", `${d.nom} · ${d.tel} · ${d.email}`], ["Valider ou refuser", `${o}${BASE}/valider/${jeton}`]]);
  return Response.json({ ok: true });
}

// ---------- Validation par Karl (lien secret reçu par mail) ----------
const fiche = (r) => `<div class="pv">${r.photo ? `<img src="/visuel/${esc(r.photo)}" alt="">` : ""}<dl>
<dt>Type</dt><dd>${esc(TYPES[r.type]?.t || r.type)}</dd><dt>Titre</dt><dd>${esc(r.titre)}</dd><dt>Catégorie</dt><dd>${esc(r.categorie)}</dd><dt>Lieu</dt><dd>${esc(r.lieu)}, ${esc(r.commune)}</dd>
${r.date_debut ? `<dt>Date</dt><dd>${esc([r.date_debut, r.date_fin, r.heure].filter(Boolean).join(" · "))}</dd>` : ""}${r.horaires ? `<dt>Horaires</dt><dd>${esc(r.horaires)}</dd>` : ""}${r.site ? `<dt>Site</dt><dd>${esc(r.site)}</dd>` : ""}
<dt>Texte</dt><dd>${esc(r.texte)}</dd><dt>Proposé par</dt><dd>${esc(r.nom)} · ${esc(r.tel)} · ${esc(r.email)}</dd><dt>Reçu le</dt><dd>${esc(r.cree_le)} (UTC)</dd></dl></div>`;

export async function pageValider(env, jeton) {
  let prog = null; try { const c = await env.DB.prepare("SELECT valeur FROM cache WHERE cle = ?").bind("mailprog:" + jeton).first(); prog = c && c.valeur; } catch (e) {}
  await schemaProp(env);
  const r = await env.DB.prepare("SELECT * FROM propositions WHERE jeton = ?").bind(jeton).first();
  const date = dateLongue();
  const corps = !r ? `<h1>Lien inconnu</h1>` : r.statut !== "attente"
    ? `<h1>Déjà traitée</h1><p class="sous">Cette proposition a été ${r.statut === "publie" ? "publiée" : "refusée"} le ${esc(r.traite_le)}.</p>${fiche(r)}${r.statut === "publie" ? `<p><a href="${BASE}/p/${esc(r.jeton)}" style="text-decoration:underline">Voir la publication</a></p>` : ""}${r.statut === "publie" && r.email && !/\[Mail « (Bonne nouvelle|c'est en ligne)/.test(r.texte || "") ? `<div class="pv" style="background:#fff6d6"><b>👀 Publié sans la prévenir.</b> Regardez le rendu ${["revendiquer", "commerce"].includes(r.type) ? `dans <a href="${BASE}#commercants" style="text-decoration:underline">les commerçants</a>` : "sur Kokoricool Vendôme"}, puis :<form method="post" class="pb"><a href="${BASE}/valider/${esc(r.jeton)}?apercu=1" target="_blank" style="display:inline-block;margin:8px 0;text-decoration:underline">👁️ Voir le mail avant</a></form>${prog ? `<p style="margin:10px 0 4px"><b>⏰ Envoi programmé le ${esc(new Date(prog).toLocaleString("fr-FR", { timeZone: "Europe/Paris", dateStyle: "full", timeStyle: "short" }))}</b></p><form method="post" class="pb"><button name="action" value="deprogrammer">Annuler l'envoi programmé</button></form>` : `<form method="post" class="pb" onsubmit="var d=new Date(this.loc.value);if(isNaN(d))return false;this.quand.value=d.toISOString();return confirm('Programmer l’envoi du mail le '+d.toLocaleString('fr-FR')+' ?')"><input type="datetime-local" name="loc" required style="padding:8px;border:1.5px solid #cfd5e2;border-radius:10px"><input type="hidden" name="quand"><button name="action" value="programmer">⏰ Programmer l'envoi</button></form>`}<form method="post" class="pb"><button class="ok" name="action" value="annoncer" onclick="return confirm('Envoyer le mail « Bonne nouvelle » ?')">📧 Lui envoyer le mail « Bonne nouvelle »</button></form></div>` : ""}${r.fiche ? `<div class="pv"><b>Lien privé du commerçant</b> (pour gérer sa fiche) :<br><input readonly value="https://kokoricool.fr${BASE}/ma-fiche/${esc(r.fiche)}" onclick="this.select()" style="width:100%;margin:8px 0;padding:8px;border:1.5px solid #cfd5e2;border-radius:10px"><form method="post" class="pb"><button class="ok" name="action" value="envoyer" onclick="return confirm('Envoyer ce lien par e-mail à ${esc(r.email)} ?')">📧 Envoyer ce lien au commerçant</button></form>${/Lien de la fiche envoyé/.test(r.texte || "") ? `<p class="note">Déjà envoyé (voir la fin du texte).</p>` : ""}</div>` : ""}`
    : `<h1>À valider</h1><p class="sous">Rien n'est publié tant que tu n'as pas cliqué sur « Publier ».</p>${fiche(r)}
<form method="post" class="pb"><button class="ok" name="action" value="publier">✓ Publier</button><button class="ok" style="background:#fff;color:#0b1a3f;border:2px solid #0b1a3f" name="action" value="publier-discret">👀 Publier sans la prévenir</button><button class="no" name="action" value="refuser" onclick="return confirm('Refuser cette proposition ?')">Refuser</button></form>`;
  return tete("Validation · Kokoricool Vendôme") + `<meta name="robots" content="noindex">` + ENTETE + `<style>${CSS}</style><div class="pf">${corps}</div>` + PIED(date) + `</body></html>`;
}

export async function apiValider(env, request, jeton, o) {
  await schemaProp(env);
  const fd = await request.formData().catch(() => null);
  const action = fd && fd.get("action");
  const r = await env.DB.prepare("SELECT * FROM propositions WHERE jeton = ? AND statut = 'attente'").bind(jeton).first();
  if (action === "envoyer") {
    const p = await env.DB.prepare("SELECT * FROM propositions WHERE jeton = ? AND fiche IS NOT NULL").bind(jeton).first();
    if (p && env.BREVO_API_KEY && p.email) {
      const u = `${o}${BASE}/ma-fiche/${p.fiche}`;
      await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ sender: { name: "Kokoricool Vendôme", email: env.EXPEDITEUR_EMAIL || env.ALERTE_EMAIL }, to: [{ email: p.email }], subject: `Votre fiche ${p.titre} sur Kokoricool Vendôme`,
          htmlContent: `<div style="font-family:Arial,sans-serif;color:#0b1a3f;font-size:16px;line-height:1.5"><p>Bonjour ${esc(p.nom)},</p><p>Votre commerce <b>${esc(p.titre)}</b> est bien sur Kokoricool Vendôme, le guide positif de votre ville, offert par Kokoricool.</p><p>Voici votre lien privé pour gérer votre fiche (photos, présentation, avis Google, Instagram, commande en ligne…). Gardez-le pour vous :</p><p><a href="${u}" style="background:#0b1a3f;color:#fff;padding:12px 20px;border-radius:99px;text-decoration:none;font-weight:bold">Gérer ma fiche</a></p><p style="font-size:13px;color:#666">${u}</p><p>À bientôt sur Kokoricool Vendôme !</p></div>` }) }).catch(() => {});
      await env.DB.prepare("UPDATE propositions SET texte = texte || ? WHERE id = ?").bind(`\n\n[Lien de la fiche envoyé le ${new Date().toISOString().slice(0, 16)}]`, p.id).run();
    }
    return Response.redirect(`${o}${BASE}/valider/${jeton}`, 303);
  }
  if (r && action === "refuser") await env.DB.prepare("UPDATE propositions SET statut='refuse', traite_le=datetime('now') WHERE id=?").bind(r.id).run();
  const discret = action === "publier-discret";
  if (r && (action === "publier" || discret)) {
    let slug = null;
    if (r.type === "agenda") {
      await env.DB.prepare("INSERT OR REPLACE INTO evenements (url, ville, titre, date_debut, date_fin, commune, categorie, image, description, horaires, adresse, source, detail) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)")
        .bind(`${BASE}/p/${r.jeton}`, r.ville, r.titre, r.date_debut, r.date_fin || r.date_debut, r.commune, r.categorie, r.photo ? `/visuel/${r.photo}` : null, r.texte, r.heure, r.lieu, "proposition").run();
    }
    if (r.type === "actu") {
      slug = (r.titre.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "actu") + "-" + r.jeton.slice(0, 5);
      await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, statut, origine, publie_le) VALUES (?,?,?,?,?,?, 'publie', 'lecteur', datetime('now'))")
        .bind(r.ville, slug, "actu", r.titre, null, r.texte).run();
    }
    let fj = null, fjS = null;
    if (r.type === "revendiquer" || r.type === "commerce" || r.type === "entreprise") {
      let siret = r.ref;
      if (!siret && r.type === "revendiquer") {
        const n = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
        const { results } = await env.DB.prepare("SELECT siret, osm_nom, fcv_nom, enseigne, nom FROM commerces WHERE ville = 'vendome'").all();
        const x = results.find((c) => [c.osm_nom, c.fcv_nom, c.enseigne, c.nom].some((v) => v && n(v) === n(r.titre)));
        siret = x && x.siret;
      }
      if (!siret) {
        siret = "prop:" + r.jeton;
        await env.DB.prepare("INSERT OR IGNORE INTO commerces (siret, ville, nom, enseigne, ei, naf, activite, rue, adresse, commune, site, horaires, maj) VALUES (?, 'vendome', '', ?, 0, ?, ?, ?, ?, ?, ?, ?, datetime('now'))")
          .bind(siret, r.titre, r.type === "entreprise" ? "pro" : "", r.categorie || "", r.lieu, r.lieu, r.commune || "Vendôme", r.site || null, r.horaires || null).run();
      }
      let xs = []; try { xs = JSON.parse(r.photos || "[]"); } catch (e) {}
      fjS = siret;
      fj = await creerFiche(env, siret, { nom: r.nom, email: r.email, tel: r.tel, tel_pub: String(r.cree_le || "") >= "2026-12-07 13:00" ? r.tel : null, photo: r.photo, photos: [r.photo, ...xs].filter(Boolean), fb: r.fb, insta: r.insta, site: r.site, horaires: r.horaires, texte: r.texte, enseigne: r.titre, adresse: r.lieu });
      let ex = {}; try { ex = JSON.parse(r.extra || "{}"); } catch (e) {}
      if (fj && Object.values(ex).some(Boolean)) await env.DB.prepare("UPDATE fiches SET avis = COALESCE(avis, ?), promo = COALESCE(promo, ?), promo_fin = COALESCE(promo_fin, ?), commande = COALESCE(commande, ?), commande_lien = COALESCE(commande_lien, ?) WHERE jeton = ?").bind(ex.avis || null, ex.promo || null, ex.promo_fin || null, ex.commande || null, ex.commande === "oui" ? ex.commande_lien || null : null, fj).run().catch(() => {});
      if (fj) { const b = (v) => v === "1" ? 1 : v === "0" ? 0 : null; await env.DB.prepare("UPDATE fiches SET clignote = COALESCE(clignote, ?), fcv = COALESCE(fcv, ?), cle = COALESCE(cle, ?), cheque = COALESCE(cheque, ?) WHERE jeton = ?").bind(ex.clignote || (ex.promo ? "promo" : null), b(ex.fcv), b(ex.cle), b(ex.cheque), fj).run().catch(() => {}); }
    }
    // Une asso (Karl, 05/12/2026 : « + ajouter ou revendiquer votre asso ») : on complète la fiche existante (même nom) ou on l'ajoute
    if (r.type === "asso") {
      const n = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
      const { results } = await env.DB.prepare("SELECT rna, titre FROM assos WHERE ville = 'vendome'").all().catch(() => ({ results: [] }));
      const x = results.find((a) => n(a.titre) === n(r.titre));
      const logo = r.photo ? `/visuel/${r.photo}` : null;
      if (x) await env.DB.prepare("UPDATE assos SET objet = ?, site = COALESCE(?, site), logo = COALESCE(?, logo), vis = 1, maj = datetime('now') WHERE rna = ?").bind(r.texte, r.site || null, logo, x.rna).run();
      else await env.DB.prepare("INSERT OR REPLACE INTO assos (rna, ville, titre, objet, domaine, site, derniere, logo, vis) VALUES (?, 'vendome', ?, ?, ?, ?, date('now'), ?, 1)").bind("prop:" + r.jeton, r.titre, r.texte, r.categorie || "", r.site || null, logo).run();
    }
    // Un parking signalé par un lecteur : ajouté à la carte « Se garer » de Vendôme pratique
    if (r.type === "parking") {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS lieux_lecteurs (jeton TEXT PRIMARY KEY, ville TEXT NOT NULL, type TEXT NOT NULL, nom TEXT, adresse TEXT, info TEXT, maj TEXT NOT NULL DEFAULT (datetime('now')))").run();
      await env.DB.prepare("INSERT OR REPLACE INTO lieux_lecteurs (jeton, ville, type, nom, adresse, info) VALUES (?, ?, 'parking', ?, ?, ?)").bind(r.jeton, r.ville, r.titre, [r.lieu, r.commune].filter(Boolean).join(", "), [r.categorie, r.texte].filter(Boolean).join(" · ").slice(0, 400)).run();
    }
    if (fjS) { try { slug = await articleFiche(env, r) || slug; } catch (e) {} }
    await env.DB.prepare("UPDATE propositions SET statut='publie', traite_le=datetime('now'), slug=?, fiche=? WHERE id=?").bind(slug, fj, r.id).run();
    // « Bonne nouvelle, c'est en ligne ! » (Karl, 05/12/2026) : envoyé automatiquement à la personne quand Karl publie
    if (!discret) await bonneNouvelle(env, r, slug, fj, o);
  }
  // Envoi programmé par Karl (07/12/2026 : « on lui envoie ça demain à 12 h 30 ») : c'est Karl qui programme, le site envoie à l'heure
  if (action === "programmer") {
    const q = await env.DB.prepare("SELECT id FROM propositions WHERE jeton = ? AND statut = 'publie'").bind(jeton).first();
    const quand = String((fd && fd.get("quand")) || "");
    if (q && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(quand)) await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur) VALUES (?, ?)").bind("mailprog:" + jeton, new Date(quand).toISOString()).run();
    return Response.redirect(`${o}${BASE}/valider/${jeton}`, 303);
  }
  if (action === "deprogrammer") { await env.DB.prepare("DELETE FROM cache WHERE cle = ?").bind("mailprog:" + jeton).run(); return Response.redirect(`${o}${BASE}/valider/${jeton}`, 303); }
  if (action === "annoncer") {
    const q = await env.DB.prepare("SELECT * FROM propositions WHERE jeton = ? AND statut = 'publie'").bind(jeton).first();
    if (q && !/\[Mail « (Bonne nouvelle|c'est en ligne)/.test(q.texte || "")) await bonneNouvelle(env, q, q.slug, q.fiche, o);
  }
  return Response.redirect(`${o}${BASE}/valider/${jeton}`, 303);
}
// Mail « Bonne nouvelle : c'est en ligne » (à la publication, ou plus tard avec « Lui annoncer », Karl 07/12/2026)
// Aperçu du mail, sans envoi (Karl, 07/12/2026 : « remontre-le moi avant ») : /vendome/valider/<jeton>?apercu=1
export async function apercuBonneNouvelle(env, jeton, o) {
  const r = await env.DB.prepare("SELECT * FROM propositions WHERE jeton = ? AND statut = 'publie'").bind(jeton).first();
  if (!r) return null;
  const m = await bonneNouvelle(env, r, r.slug, r.fiche, o, true);
  return m ? `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Aperçu du mail</title><div style="font:14px Arial;padding:12px;background:#fff6d6">Aperçu, rien n'est envoyé. <b>À :</b> ${esc(r.email || "(pas d'e-mail)")} · <b>Objet :</b> ${esc(m.sujet)}</div>${m.html}` : null;
}
async function bonneNouvelle(env, r, slug, fj, o, apercu) {
  if (!apercu && (!env.BREVO_API_KEY || !r.email)) return;
      let lien = r.type === "actu" ? `${o}${BASE}/${slug}` : r.type === "agenda" ? `${o}${BASE}/p/${r.jeton}` : r.type === "asso" ? `${o}${BASE}#assos` : r.type === "parking" ? `${o}${BASE}#garer` : `${o}${BASE}#commercants`;
      const quoi = r.type === "actu" ? "Votre actu" : r.type === "agenda" ? "Votre sortie" : r.type === "asso" ? "Votre association" : r.type === "parking" ? "Le parking" : "Votre commerce";
      const estCom = r.type === "commerce" || r.type === "revendiquer" || r.type === "entreprise";
      if (estCom && fj) { try { const fx = await env.DB.prepare("SELECT siret FROM fiches WHERE jeton = ?").bind(fj).first(); if (fx) lien = `${o}${BASE}?c=${encodeURIComponent(fx.siret)}#commercants`; } catch (e) {} }
      let artL = ""; if (estCom && fj) { try { const c = await env.DB.prepare("SELECT valeur FROM cache WHERE cle = ?").bind("artfiche:" + fj).first(); const sl = (c && c.valeur) || (String(slug || "").startsWith("bienvenue-") ? slug : ""); if (sl) { const ok = await env.DB.prepare("SELECT 1 FROM articles WHERE ville='vendome' AND statut='publie' AND slug = ?").bind(sl).first(); if (ok) artL = `${o}${BASE}/${sl}`; } } catch (e) {} }
      const bouton = (u, t) => `<p><a href="${u}" style="background:#0b1a3f;color:#fff;padding:12px 20px;border-radius:99px;text-decoration:none;font-weight:bold;display:inline-block">${t}</a></p>`;
      // Mail à la charte de Kokoricool Vendôme (Karl, 07/12/2026)
      const btn = (u, t, fond, coul) => `<a href="${u}" style="display:inline-block;background:${fond};color:${coul};padding:13px 24px;border-radius:99px;text-decoration:none;font:bold 15px Arial,sans-serif">${t}</a>`;
      const html = `<div style="background:#f3f1ea;padding:24px 12px;font-family:Arial,sans-serif"><div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;color:#0b1a3f">
<div style="background:#0b1a3f;color:#ffffff;text-align:center;padding:30px 22px 26px"><div style="font:bold italic 26px Georgia,'Times New Roman',serif">Kokoricool <span style="color:#ff8f94">Vendôme</span></div><div style="font-size:12.5px;letter-spacing:.06em;opacity:.75;margin-top:4px">LE GUIDE POSITIF DE VOTRE VILLE · 100 % GRATUIT</div>
<div style="font-size:46px;margin:20px 0 6px">🎉</div><span style="display:inline-block;background:#d7141a;color:#fff;border-radius:99px;padding:6px 18px;font:bold 14px Arial,sans-serif;letter-spacing:.08em">${estCom ? "BRAVO !" : "BONNE NOUVELLE !"}</span>
<div style="font:bold 25px/1.25 Georgia,'Times New Roman',serif;margin:14px 0 0">${estCom ? `Votre fiche <i style="color:#ffd7d8">« ${esc(r.titre)} »</i><br>est validée` : `${quoi} <i style="color:#ffd7d8">« ${esc(r.titre)} »</i><br>est en ligne`}</div></div>
<div style="padding:26px 26px 8px;font-size:16px;line-height:1.55"><p style="margin:0 0 12px">Bonjour ${esc(r.nom || "")},</p><p style="margin:0 0 20px">${quoi} est maintenant sur Kokoricool Vendôme. Merci de faire vivre Vendôme et ses alentours !</p><p style="text-align:center;margin:0 0 24px">${btn(lien, "Voir sur Kokoricool Vendôme →", "#0b1a3f", "#ffffff")}</p>${artL ? `<div style="background:#fff6d6;border-radius:12px;padding:16px 18px;margin:0 0 22px;text-align:center"><div style="font:bold 17px Georgia,serif;margin:0 0 6px">📰 Et ce n'est pas tout !</div><p style="margin:0 0 14px;font-size:15px">Bonne nouvelle : nous avons aussi écrit un article pour annoncer votre arrivée sur Kokoricool Vendôme. Toute la ville peut faire votre connaissance. N'hésitez pas à le partager à votre tour !</p>${btn(artL, "Lire votre article →", "#d7141a", "#ffffff")}</div>` : ""}
${estCom && fj ? `<div style="background:#eef3ff;border-radius:12px;padding:16px 18px;margin:0 0 22px"><div style="font:bold 17px Georgia,serif;margin:0 0 8px">📣 Ce qu'on fait pour vous</div><p style="margin:0 0 8px;font-size:15px"><b>Votre page, c'est vous qui la gérez</b>, comme vous le souhaitez : photos, texte, horaires, liens… autant de fois que vous voulez.</p><p style="margin:0 0 8px;font-size:15px"><b>Au moins une fois par mois</b>, votre commerce est mis en avant dans nos publications (« Le commerçant du jour », sur Kokoricool Vendôme et sur notre page Facebook).</p><p style="margin:0;font-size:15px"><b>Besoin d'un coup de boost ?</b> Une nouveauté, une promo, un flyer : ajoutez-la dans « Mon offre du moment » sur votre page. Elle s'affiche sur votre vitrine et un article est publié automatiquement pour l'annoncer. C'est gratuit !</p></div>` : ""}
${fj ? `<div style="background:#f3f1ea;border-left:4px solid #d7141a;border-radius:12px;padding:16px 18px;margin:0 0 22px"><div style="font:bold 17px Georgia,serif;margin:0 0 6px">${estCom ? "🔑 Gérer ma page" : "🔑 Votre fiche, c'est vous qui la tenez"}</div><p style="margin:0 0 14px;font-size:15px">${estCom ? "Votre lien pour gérer votre page à tout moment, depuis votre téléphone ou votre ordinateur. Totalement gratuit : merci Kokoricool, la boîte de kom qui vous offre ce guide 🙂<br><small style=\"color:#666\">Ce lien est privé : gardez-le pour vous.</small>" : "Photos, promo du moment, horaires, lien vers vos avis Google… Ce lien est privé : gardez-le pour vous."}</p>${btn(`${o}${BASE}/ma-fiche/${fj}`, "Gérer ma fiche", "#d7141a", "#ffffff")}</div>` : ""}
<p style="margin:0 0 18px">${estCom ? "N'hésitez pas à partager votre page autour de vous." : "N'hésitez pas à partager, et à nous envoyer vos prochaines nouvelles."}</p><p style="margin:0 0 24px">À très bientôt sur Kokoricool Vendôme !</p></div>
<div style="border-top:1px solid #e4e1d8;text-align:center;padding:14px;font-size:12px;color:#888">Kokoricool Vendôme · offert par <a href="${o}/" style="color:#888">Kokoricool, la boîte de kom</a> atypique</div></div></div>`;
      if (apercu) return { html, sujet: estCom ? `Bravo : votre fiche ${r.titre} est validée !` : "" };
      try { await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({ sender: { name: "Kokoricool Vendôme", email: env.EXPEDITEUR_EMAIL || env.ALERTE_EMAIL }, ...(env.ALERTE_EMAIL ? { replyTo: { email: env.ALERTE_EMAIL } } : {}), to: [{ email: r.email }], subject: estCom ? `Bravo : votre fiche ${r.titre} est validée !` : `Bonne nouvelle : ${r.titre} est en ligne !`, htmlContent: html }) }); } catch (e) {}
      if (fj) await env.DB.prepare("UPDATE propositions SET texte = texte || ? WHERE id = ?").bind(`\n\n[Mail « c'est en ligne » + lien de la fiche envoyés le ${new Date().toISOString().slice(0, 16)}]`, r.id).run();
  await env.DB.prepare("UPDATE propositions SET texte = texte || ? WHERE id = ?").bind(`\n\n[Mail « Bonne nouvelle » envoyé le ${new Date().toISOString().slice(0, 16)}]`, r.id).run();
}


// ---------- Page publique d'une proposition publiée ----------
export async function pageProp(env, jeton) {
  await schemaProp(env);
  const r = await env.DB.prepare("SELECT * FROM propositions WHERE jeton = ? AND statut = 'publie'").bind(jeton).first();
  if (!r) return null;
  const date = dateLongue();
  const quand = r.date_debut ? new Date(r.date_debut + "T12:00:00Z") : null;
  const dq = quand ? `${JOURS[quand.getUTCDay()]} ${quand.getUTCDate()} ${MOIS[quand.getUTCMonth()]} ${quand.getUTCFullYear()}` : "";
  const corps = `<span class="ki">${esc(r.type === "agenda" ? "Agenda" : r.type === "actu" ? "Actu" : "Commerçant de Vendôme")}${r.categorie ? " · " + esc(r.categorie) : ""}</span><h1>${esc(r.titre)}</h1>
${r.photo ? `<img src="/visuel/${esc(r.photo)}" alt="" style="width:100%;max-height:480px;object-fit:cover;border-radius:14px;margin:8px 0 14px">` : ""}
<p style="font-weight:700">📍 ${esc(r.lieu)}, ${esc(r.commune)}${dq ? `<br>📅 ${esc(dq)}${r.heure ? " · " + esc(r.heure) : ""}` : ""}${r.horaires ? `<br>🕒 ${esc(r.horaires)}` : ""}${r.site ? `<br>🔗 <a href="${esc(r.site)}" target="_blank" rel="noopener nofollow" style="text-decoration:underline">${esc(r.site.replace(/^https?:\/\//, ""))}</a>` : ""}</p>
${r.texte.split(/\n+/).map((x) => `<p>${esc(x)}</p>`).join("")}`;
  return tete(`${r.titre} · Kokoricool Vendôme`, r.texte.slice(0, 155)) + ENTETE + `<article class="art">${corps}<p style="margin-top:24px"><a href="${BASE}/proposer?type=${r.type === "revendiquer" ? "commerce" : r.type}" style="text-decoration:underline">➕ Vous aussi, proposez gratuitement à Kokoricool Vendôme</a></p></article>` + PIED(date) + `</body></html>`;
}

// Commerces publiés (pour le slider des commerçants)
export async function commercesPublies(env) {
  try { await schemaProp(env); return (await env.DB.prepare("SELECT jeton, titre, categorie, lieu, photo, type FROM propositions WHERE ville='vendome' AND statut='publie' AND type IN ('commerce','revendiquer','entreprise') ORDER BY traite_le DESC LIMIT 20").all()).results; } catch (e) { return []; }
}
// Photo d'une actu proposée par un lecteur (page article)
export async function photoArticle(env, slug) {
  try { const r = await env.DB.prepare("SELECT photo FROM propositions WHERE slug = ? AND statut='publie'").bind(slug).first(); return r && r.photo; } catch (e) { return null; }
}

// Chaque fiche commerçant publiée = un article tout de suite sur le site, repris sur Facebook en visuel Gazette (Karl, 07/12/2026).
// Uniquement ses mots à lui (aucune IA, rien d'inventé). Une promo ajoutée ensuite par le commerçant ne crée pas d'article.
const telFr = (t) => { t = String(t || ""); const n = t.replace(/[^+\d]/g, "").replace(/^\+33/, "0"); return n.length === 10 ? n.replace(/(\d\d)(?=\d)/g, "$1 ") : t; };
export async function articleFiche(env, r) {
  // Ce que le commerçant a écrit dans sa fiche passe avant tout (règle de Karl, 07/12/2026)
  const nom0 = r.titre; // l'adresse de l'article ne change jamais, même si le commerçant renomme sa fiche
  let f = null; try { f = await env.DB.prepare("SELECT * FROM fiches WHERE jeton = ?").bind(r.fiche || "").first(); } catch (e) {}
  if (f) r = { ...r, titre: f.enseigne || r.titre, lieu: f.adresse || r.lieu, texte: f.texte || r.texte, horaires: f.horaires || r.horaires, site: f.site || r.site, fb: f.fb || r.fb, insta: f.insta || r.insta };
  // Horaires sur une seule ligne (un « - » devenait une liste) ; liens de redirection Google (copiés depuis une recherche) écartés
  const h1 = (x) => String(x || "").replace(/\s*\n\s*/g, " · ").replace(/\s+-\s+/g, " – ").replace(/^-\s*/, "");
  const lienOk = (u) => u && !/google\.[a-z.]+\/(goto|url)\b/i.test(u) ? u : "";
  r = { ...r, horaires: h1(r.horaires), site: lienOk(r.site), fb: lienOk(r.fb), insta: lienOk(r.insta) };
  let telCom = ""; try { if (f) { const cx = await env.DB.prepare("SELECT tel FROM commerces WHERE siret = ?").bind(f.siret).first(); telCom = (cx && cx.tel) || ""; } } catch (e) {} // téléphone public du commerce (listes officielles)
  const nom = r.titre, com = r.commune || "Vendôme";
  const slug = ("bienvenue-" + nom0.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).slice(0, 80) + "-" + r.jeton.slice(0, 4);
  // Le téléphone n'est publié que s'il a été donné comme « téléphone du commerce » (formulaire du 07/12/2026, 13 h UTC) ; avant, c'était un contact privé
  const telOk = r.tel && String(r.cree_le || "") >= "2026-12-07 13:00";
  const titre = `Bienvenue sur Kokoricool Vendôme : « ${nom} » à ${com} !`;
  const chapo = `${r.categorie ? r.categorie + " à " + com : "Un commerce de " + com} : découvrez « ${nom} » et le mot de son équipe.`;
  const lignes = [r.lieu ? `- Adresse : ${r.lieu}, ${com}` : "", (f && f.tel_pub) ? `- Téléphone : ${telFr(f.tel_pub)}` : telCom ? `- Téléphone : ${telFr(telCom)}` : telOk ? `- Téléphone : ${telFr(r.tel)}` : "", r.horaires ? `- Horaires : ${r.horaires}` : "", r.site ? `- [Son site internet](${r.site})` : "", r.fb ? `- [Sa page Facebook](${r.fb})` : "", r.insta ? `- [Son Instagram](${r.insta})` : "", `- [Entrer dans sa boutique sur Kokoricool Vendôme](/vendome?c=${encodeURIComponent((f && f.siret) || "")}#commercants)`].filter(Boolean).join("\n");
  const texte = `« ${nom} » rejoint les commerçants de Kokoricool Vendôme. Voici comment ${r.type === "revendiquer" ? "l'équipe présente" : "il se présente"} :\n\n## Le mot du commerçant\n\n« ${String(r.texte || "").trim()} »\n\n## En pratique\n\n${lignes}`;
  const ex = await env.DB.prepare("SELECT origine FROM articles WHERE ville = 'vendome' AND slug = ?").bind(slug).first();
  if (ex) { if (ex.origine === "fiche") await env.DB.prepare("UPDATE articles SET titre = ?, chapo = ?, texte = ? WHERE ville = 'vendome' AND slug = ?").bind(titre, chapo, texte, slug).run(); }
  else await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, emoji, statut, origine, publie_le) VALUES ('vendome', ?, 'actu', ?, ?, ?, ?, '🛍️', 'publie', 'fiche', datetime('now'))")
    .bind(slug, titre, chapo, texte, `« ${nom} »`).run();
  // La photo de l'article = la photo de couverture que le commerçant a mise dans sa fiche (règle de Karl, 07/12/2026), suivie à chaque changement
  let ph0 = ""; try { ph0 = (JSON.parse((f && f.photos) || "[]")[0]) || ""; } catch (e) {}
  if (!ph0 && r.photo) ph0 = r.photo;
  try { await env.DB.prepare("UPDATE articles SET photo = ?, photo_credit = ? WHERE ville = 'vendome' AND slug = ?").bind(ph0 ? `/visuel/${String(ph0).replace(/^\/?visuel\//, "")}` : null, ph0 ? `Photo : ${nom}` : null, slug).run(); } catch (e) {}
  if (f) try { await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur) VALUES (?, ?)").bind("artfiche:" + f.jeton, slug).run(); } catch (e) {}
  return slug;
}

// Envoie les mails « Bonne nouvelle » programmés par Karl dont l'heure est passée (tâche planifiée toutes les 10 min)
export async function envoisProgrammes(env) {
  const { results } = await env.DB.prepare("SELECT cle, valeur FROM cache WHERE cle LIKE 'mailprog:%'").all().catch(() => ({ results: [] }));
  const faits = [];
  for (const c of results) {
    if (String(c.valeur) > new Date().toISOString()) continue;
    const j = c.cle.slice(9);
    await env.DB.prepare("DELETE FROM cache WHERE cle = ?").bind(c.cle).run();
    const q = await env.DB.prepare("SELECT * FROM propositions WHERE jeton = ? AND statut = 'publie'").bind(j).first();
    if (q && !/\[Mail « (Bonne nouvelle|c'est en ligne)/.test(q.texte || "")) { await bonneNouvelle(env, q, q.slug, q.fiche, "https://kokoricool.fr"); faits.push(q.titre); }
  }
  return faits;
}


// Plusieurs enseignes (Karl, 10/12/2026) : noms des commerces déjà tenus avec cet e-mail (noms seulement, jamais de lien privé)
export async function apiMesCommerces(env, email) {
  email = String(email || "").trim().slice(0, 120);
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) return Response.json({ noms: [] });
  const rs = await env.DB.prepare("SELECT f.enseigne, c.osm_nom, c.fcv_nom, c.enseigne AS ce, c.nom FROM fiches f LEFT JOIN commerces c ON c.siret = f.siret WHERE lower(f.email) = lower(?) AND COALESCE(f.masque,0) = 0 LIMIT 20").bind(email).all().catch(() => ({ results: [] }));
  const noms = [...new Set((rs.results || []).map((a) => a.enseigne || a.osm_nom || a.fcv_nom || a.ce || a.nom).filter(Boolean))];
  return Response.json({ noms }, { headers: { "cache-control": "no-store" } });
}
