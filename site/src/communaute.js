// ===== Kokoricool, le média des gens : entraide, signalements de problèmes, avis des lecteurs =====
// Tout passe par une modération automatique (IA gratuite de Cloudflare) AVANT publication :
// jamais d'insulte, de racisme, de discrimination, d'accusation ou de moquerie d'une personne, ni de données personnelles d'autrui.
// On signale des PROBLÈMES (voirie, propreté, danger…), jamais des personnes. Karl peut tout retirer dans /admin/communaute.
import { esc, iaDisponible } from "./media.js";

export const SCHEMA_COMMU = [
  `CREATE TABLE IF NOT EXISTS signalements (id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, categorie TEXT NOT NULL, lieu TEXT, texte TEXT NOT NULL, statut TEXT NOT NULL DEFAULT 'publie', raison TEXT, soutiens INTEGER NOT NULL DEFAULT 0, cree_le TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS entraide (id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, type TEXT NOT NULL, categorie TEXT NOT NULL, texte TEXT NOT NULL, quartier TEXT, jeton TEXT NOT NULL UNIQUE, statut TEXT NOT NULL DEFAULT 'publie', raison TEXT, cree_le TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS entraide_reponses (id INTEGER PRIMARY KEY AUTOINCREMENT, annonce_id INTEGER NOT NULL, texte TEXT NOT NULL, contact TEXT NOT NULL, cree_le TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS commentaires (id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, article TEXT NOT NULL, pseudo TEXT NOT NULL, texte TEXT NOT NULL, statut TEXT NOT NULL DEFAULT 'publie', raison TEXT, alertes INTEGER NOT NULL DEFAULT 0, cree_le TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS barbecs (id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, prenom TEXT NOT NULL, nb INTEGER NOT NULL DEFAULT 1, apporte TEXT, quand TEXT, envies TEXT, statut TEXT NOT NULL DEFAULT 'publie', cree_le TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS limites (cle TEXT NOT NULL, heure TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (cle, heure))`,
];

export const CAT_SIGNAL = { voirie: "🕳️ Route, trottoir, nid-de-poule", proprete: "🗑️ Propreté, dépôt sauvage", eclairage: "💡 Éclairage public", danger: "⚠️ Danger, sécurité routière", nature: "🌳 Espaces verts, arbres", bruit: "🔊 Bruit, nuisance (sans viser personne)", stationnement: "🅿️ Stationnement", autre: "📌 Autre problème" };
export const CAT_ENTRAIDE = { bricolage: "🔧 Bricolage, petit coup de main", transport: "🚗 Transport, covoiturage", courses: "🛒 Courses, commissions", compagnie: "☕ Compagnie, discuter", animaux: "🐾 Animaux", jardin: "🌱 Jardin", numerique: "💻 Aide informatique", don: "🎁 Je donne un objet", autre: "🤝 Autre" };

const ip = (request) => request.headers.get("cf-connecting-ip") || "0";
async function hache(t) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join(""); }
export async function limite(env, request, type, max) {
  const cle = type + ":" + (await hache(ip(request))), heure = new Date().toISOString().slice(0, 13);
  await env.DB.prepare("INSERT INTO limites (cle, heure, n) VALUES (?,?,1) ON CONFLICT(cle, heure) DO UPDATE SET n = n + 1").bind(cle, heure).run();
  const r = await env.DB.prepare("SELECT n FROM limites WHERE cle = ? AND heure = ?").bind(cle, heure).first();
  return r.n <= max;
}

// Modération automatique : renvoie { ok, raison }. En cas de doute ou de panne de l'IA : refus prudent.
const MODELES = ["@cf/meta/llama-4-scout-17b-16e-instruct", "@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/google/gemma-3-12b-it", "@cf/meta/llama-3.3-70b-instruct-fp8-fast"];
export async function moderer(env, texte, contexte) {
  const t = String(texte || "");
  if (/(\+33|0)[1-9](?:[\s.-]?\d{2}){4}/.test(t) && contexte !== "contact") return { ok: false, raison: "Pas de numéro de téléphone dans le texte public." };
  if (/https?:\/\/|www\./i.test(t)) return { ok: false, raison: "Les liens ne sont pas acceptés." };
  if (!env.AI) return { ok: true, raison: "" };
  if (!(await iaDisponible(env, 15))) return { ok: false, raison: "Modération indisponible pour aujourd'hui (quota), réessayez demain." };
  const consigne = `Tu es le modérateur d'un média local français bienveillant. Contexte : ${contexte}. Refuse le texte s'il contient : une insulte ou un propos grossier visant quelqu'un, du racisme ou une discrimination (origine, religion, sexe, handicap, orientation, âge, apparence), une moquerie d'une personne, une accusation ou une mise en cause d'une personne nommée ou reconnaissable (nom, surnom, adresse, plaque d'immatriculation, commerce nommé accusé de faute), des données personnelles d'autrui, du harcèlement, de la haine, du contenu sexuel, de la publicité ou de l'arnaque, l'incitation à la violence ou à un délit. Accepte les avis francs, les critiques d'une situation, d'un service public ou d'une décision, l'humour bienveillant. Réponds uniquement en JSON : {"ok":true ou false,"raison":"en une phrase courte, en français, adressée à l'auteur"}`;
  for (const m of MODELES) {
    try {
      const r = await env.AI.run(m, { messages: [{ role: "system", content: consigne }, { role: "user", content: t.slice(0, 2000) }], max_tokens: 120 });
      const rep = typeof r.response === "object" && r.response ? r.response : JSON.parse((String(r.response).match(/\{[\s\S]*\}/) || ["{}"])[0]);
      if (typeof rep.ok === "boolean") return { ok: rep.ok, raison: String(rep.raison || "") };
    } catch (e) { console.log("modération " + m + " : " + String(e).slice(0, 100)); }
  }
  return { ok: false, raison: "Notre vérification automatique est indisponible, réessayez dans un moment." };
}

const depuis = (d) => { const h = (Date.now() - new Date(d + "Z").getTime()) / 36e5; return h < 1 ? "à l'instant" : h < 24 ? `il y a ${Math.round(h)} h` : h < 48 ? "hier" : `il y a ${Math.round(h / 24)} jours`; };
const opts = (o) => Object.entries(o).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("");
const avecGabarit = (gab, corps, titre) => gab.replace(/<!--UNE-->[\s\S]*?<!--\/UNE-->/, corps).replace(/<title>[^<]*<\/title>/, `<title>${esc(titre)} · Kokoricool</title>`);
const JS_FORM = `<script>document.querySelectorAll('form[data-api]').forEach(function(f){f.addEventListener('submit',async function(e){e.preventDefault();var b=f.querySelector('button[type=submit]'),m=f.querySelector('.msg');b.disabled=true;m.textContent='Vérification en cours…';try{var r=await fetch(f.dataset.api,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});var d=await r.json();m.innerHTML=d.message;m.className='msg '+(d.ok?'ok':'non');if(d.ok){f.reset();if(d.recharger)setTimeout(function(){location.reload()},1600)}}catch(x){m.textContent='Oups, réessayez.'}b.disabled=false})})</script>`;

// ----- 📣 Je signale un problème (« On est mal les amis ») -----
export async function pageSignalements(env, v, gab) {
  const r = (await env.DB.prepare("SELECT * FROM signalements WHERE ville = ? AND statut = 'publie' ORDER BY cree_le DESC LIMIT 40").bind(v.slug).all()).results;
  const corps = `<section class="wrap commu" style="padding-block:28px"><p><a href="/${v.slug}" class="retour">← Toute l'actualité de ${esc(v.nom)}</a></p>
  <h1>📣 On est mal les amis</h1><p class="intro">Un nid-de-poule qui avale les roues, un lampadaire en grève, un dépôt sauvage ? Signalez-le ici. Les habitants peuvent dire « Moi aussi ! », et les problèmes les plus soutenus deviennent des articles. <b>On signale des problèmes, jamais des personnes.</b></p>
  <div class="commu-grid"><form class="commu-form" data-api="/api/signaler"><h2>Je signale un problème</h2><input type="hidden" name="ville" value="${v.slug}">
    <label>Quel genre ?<select name="categorie" required>${opts(CAT_SIGNAL)}</select></label>
    <label>Où exactement ?<input name="lieu" required maxlength="120" placeholder="Ex. : rue Gambetta, devant la boulangerie"></label>
    <label>Qu'est-ce qui ne va pas ?<textarea name="texte" required maxlength="800" rows="4" placeholder="Décrivez le problème, sans nommer personne."></textarea></label>
    <button type="submit">📣 Envoyer mon signalement</button><p class="msg"></p>
    <p class="petit">Vérifié automatiquement avant publication. Pour une urgence : 17, 18 ou 15. Pour la mairie : son site officiel.</p></form>
  <div class="commu-liste"><h2>Les derniers signalements</h2>${r.length ? r.map((s) => `<div class="commu-item"><span class="lab">${esc(CAT_SIGNAL[s.categorie] || "📌")}</span><b>${esc(s.lieu || "")}</b><p>${esc(s.texte)}</p><div class="commu-pied"><small>${depuis(s.cree_le)}</small><button type="button" onclick="kkSoutien(this,${s.id})">🙋 Moi aussi ! <span>${s.soutiens}</span></button></div></div>`).join("") : `<p class="vide">Aucun signalement pour l'instant. Soit tout va bien à ${esc(v.nom)}… soit personne n'a encore osé. 😉</p>`}</div></div></section>
  <script>async function kkSoutien(b,id){b.disabled=true;var r=await fetch('/api/signaler/soutien',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:id})});var d=await r.json();if(d.ok)b.querySelector('span').textContent=d.n}</script>${JS_FORM}`;
  return avecGabarit(gab, corps, `On est mal les amis à ${v.nom}`);
}

// ----- 🤝 L'entraide Kokoricool -----
export async function pageEntraide(env, v, gab) {
  const r = (await env.DB.prepare("SELECT id, type, categorie, texte, quartier, cree_le FROM entraide WHERE ville = ? AND statut = 'publie' AND cree_le > datetime('now', '-45 days') ORDER BY cree_le DESC LIMIT 60").bind(v.slug).all()).results;
  const carte = (a) => `<div class="commu-item"><span class="lab ${a.type === "besoin" ? "rouge" : "vert"}">${a.type === "besoin" ? "🙏 Cherche un coup de main" : "💪 Propose son aide"}</span><span class="cat">${esc(CAT_ENTRAIDE[a.categorie] || "🤝")}${a.quartier ? " · " + esc(a.quartier) : ""}</span><p>${esc(a.texte)}</p>
    <details><summary>✉️ Répondre</summary><form data-api="/api/entraide/repondre"><input type="hidden" name="id" value="${a.id}"><textarea name="texte" required maxlength="600" rows="3" placeholder="Votre message"></textarea><input name="contact" required maxlength="120" placeholder="Comment vous joindre (téléphone ou e-mail)"><button type="submit">Envoyer</button><p class="msg"></p><p class="petit">Votre contact n'est visible que par l'auteur de l'annonce.</p></form></details>
    <small>${depuis(a.cree_le)}</small></div>`;
  const corps = `<section class="wrap commu" style="padding-block:28px"><p><a href="/${v.slug}" class="retour">← Toute l'actualité de ${esc(v.nom)}</a></p>
  <h1>🤝 L'entraide Kokoricool</h1><p class="intro">Un meuble trop lourd, une course à faire, un peu de compagnie, un objet à donner… Ici, les gens de ${esc(v.nom)} s'entraident. Gratuit, entre voisins, en toute bienveillance. <b>Pas de vente, pas de pub : que du coup de main.</b></p>
  <div class="commu-grid"><form class="commu-form" data-api="/api/entraide"><h2>Je publie une annonce</h2><input type="hidden" name="ville" value="${v.slug}">
    <label>Je…<select name="type" required><option value="besoin">🙏 cherche un coup de main</option><option value="offre">💪 propose mon aide</option></select></label>
    <label>Pour quoi ?<select name="categorie" required>${opts(CAT_ENTRAIDE)}</select></label>
    <label>Quartier ou rue (facultatif)<input name="quartier" maxlength="60" placeholder="Ex. : quartier Saint-Jean"></label>
    <label>Mon annonce<textarea name="texte" required maxlength="600" rows="4" placeholder="Ex. : Je cherche quelqu'un pour m'aider à monter une armoire samedi matin. Café offert !"></textarea></label>
    <button type="submit">🤝 Publier</button><p class="msg"></p>
    <p class="petit">Ne mettez ni téléphone ni adresse dans l'annonce : les réponses arrivent sur votre lien personnel, donné après la publication. Annonce visible 45 jours.</p></form>
  <div class="commu-liste"><h2>Les annonces</h2>${r.length ? r.map(carte).join("") : `<p class="vide">Pas encore d'annonce. Soyez le premier : il y a forcément quelqu'un à ${esc(v.nom)} qui ne demande qu'à aider !</p>`}</div></div></section>${JS_FORM}`;
  return avecGabarit(gab, corps, `L'entraide à ${v.nom}`);
}

export async function pageMonAnnonce(env, jeton, gab) {
  const a = await env.DB.prepare("SELECT * FROM entraide WHERE jeton = ?").bind(jeton).first();
  if (!a) return null;
  const rep = (await env.DB.prepare("SELECT * FROM entraide_reponses WHERE annonce_id = ? ORDER BY cree_le DESC").bind(a.id).all()).results;
  const corps = `<section class="wrap commu" style="padding-block:28px;max-width:760px"><h1>🤝 Mon annonce</h1><p class="intro">Gardez ce lien précieusement (dans vos favoris) : c'est ici qu'arrivent les réponses. Il est personnel, ne le partagez pas.</p>
  <div class="commu-item"><span class="lab">${a.statut === "publie" ? "✅ En ligne" : "⏸️ Fermée"}</span><p>${esc(a.texte)}</p></div>
  <h2 style="margin-top:20px">Les réponses (${rep.length})</h2>${rep.length ? rep.map((x) => `<div class="commu-item"><p>${esc(x.texte)}</p><b>📞 ${esc(x.contact)}</b><small>${depuis(x.cree_le)}</small></div>`).join("") : `<p class="vide">Pas encore de réponse. Patience, ça arrive !</p>`}
  ${a.statut === "publie" ? `<form data-api="/api/entraide/fermer" style="margin-top:16px"><input type="hidden" name="jeton" value="${esc(jeton)}"><button type="submit">✅ C'est bon, j'ai trouvé : retirer l'annonce</button><p class="msg"></p></form>` : ""}</section>${JS_FORM}`;
  return avecGabarit(gab, corps, "Mon annonce d'entraide");
}

// ----- 💬 Avis des lecteurs sous chaque article -----
export async function blocCommentaires(env, ville, slug) {
  const r = (await env.DB.prepare("SELECT id, pseudo, texte, cree_le FROM commentaires WHERE ville = ? AND article = ? AND statut = 'publie' ORDER BY cree_le DESC LIMIT 80").bind(ville, slug).all()).results;
  return `<div class="avis"><h2>💬 Et vous, vous en pensez quoi ? <small>${r.length} avis</small></h2>
  <form data-api="/api/commentaire"><input type="hidden" name="ville" value="${esc(ville)}"><input type="hidden" name="article" value="${esc(slug)}">
    <input name="pseudo" required maxlength="30" placeholder="Votre prénom ou pseudo"><textarea name="texte" required maxlength="800" rows="3" placeholder="Votre avis, franc mais respectueux 😉"></textarea>
    <button type="submit">Publier mon avis</button><p class="msg"></p><p class="petit">Avis vérifié automatiquement : pas d'insulte, pas de racisme, pas d'attaque contre une personne. On critique les situations, pas les gens.</p></form>
  ${r.map((c) => `<div class="avis-item"><b>${esc(c.pseudo)}</b> <small>${depuis(c.cree_le)}</small><p>${esc(c.texte)}</p><button type="button" class="avis-alerte" onclick="kkAlerte(this,${c.id})">Signaler cet avis</button></div>`).join("")}</div>
  <script>async function kkAlerte(b,id){if(!confirm('Signaler cet avis comme inapproprié ?'))return;b.disabled=true;await fetch('/api/commentaire/signaler',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:id})});b.textContent='Merci, c\\'est noté'}</script>${JS_FORM}`;
}

// ----- 🍖 Les barbecs Kokoricool : tout le monde amène son barbec, ses instruments, et on mange ensemble -----
const APPORTS = { barbec: "🔥 Mon barbecue", grillades: "🍖 Des grillades", salade: "🥗 Une salade", dessert: "🍰 Un dessert", boissons: "🥤 Des boissons", musique: "🎸 Mon instrument", jeux: "🎲 Des jeux", bonnehumeur: "😄 Ma bonne humeur" };
const ENVIES = { barbec: "🍖 Un p'tit barbec ? Chacun amène le sien", marche: "🚶 On va kokorimarcher ? Balade ensemble, puis casse-dalle", musique: "🎸 Les Bœufs Kokoricool : on sort les instruments sur l'herbe" };
const QUAND = { printemps: "Au printemps", ete: "Cet été", vite: "Le plus vite possible !" };
export async function pageBarbecs(env, v, gab) {
  const r = (await env.DB.prepare("SELECT prenom, nb, apporte, envies, cree_le FROM barbecs WHERE ville = ? AND statut = 'publie' ORDER BY cree_le DESC LIMIT 200").bind(v.slug).all()).results;
  const total = r.reduce((t, x) => t + (x.nb || 1), 0);
  const compte = {}; for (const x of r) for (const a of String(x.apporte || "").split(",")) if (APPORTS[a]) compte[a] = (compte[a] || 0) + 1;
  const envies = {}; for (const x of r) for (const a of String(x.envies || "barbec").split(",")) if (ENVIES[a]) envies[a] = (envies[a] || 0) + (x.nb || 1);
  const corps = `<section class="wrap commu" style="padding-block:28px"><p><a href="/${v.slug}" class="retour">← Toute l'actualité de ${esc(v.nom)}</a></p>
  <h1>🍖 Les rendez-vous Kokoricool</h1><p class="intro">Ici, on ne fait pas que lire l'actu, on se retrouve pour de vrai ! Les p'tits barbecs Koko où chacun amène le sien, « On va kokorimarcher ? » avant un casse-dalle, les Bœufs Kokoricool où on sort les instruments sur l'herbe… Simple comme un dimanche midi, entre gens de ${esc(v.nom)}. <b>Les premiers rendez-vous se préparent : t'es partant ?</b></p>
  <div class="barbec-compteur"><b>${total}</b><span>partant${total > 1 ? "s" : ""} à ${esc(v.nom)}</span></div>
  <div class="envies">${Object.entries(ENVIES).map(([k, t]) => `<div><b>${envies[k] || 0}</b><span>${esc(t)}</span></div>`).join("")}</div>
  <div class="commu-grid"><form class="commu-form" data-api="/api/barbec"><h2>Je suis partant !</h2><input type="hidden" name="ville" value="${v.slug}">
    <fieldset class="apports"><legend>Ça me tente…</legend>${Object.entries(ENVIES).map(([k, t]) => `<label style="grid-column:1/-1"><input type="checkbox" name="envie_${k}" value="1"${k === "barbec" ? " checked" : ""}> ${esc(t)}</label>`).join("")}</fieldset>
    <label>Mon prénom<input name="prenom" required maxlength="30" placeholder="Ex. : Kevin"></label>
    <label>On sera combien ?<select name="nb">${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}">${n === 6 ? "6 et plus" : n}</option>`).join("")}</select></label>
    <fieldset class="apports"><legend>J'apporte…</legend>${Object.entries(APPORTS).map(([k, t]) => `<label><input type="checkbox" name="apporte_${k}" value="1"> ${esc(t)}</label>`).join("")}</fieldset>
    <label>Quand ?<select name="quand">${Object.entries(QUAND).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join("")}</select></label>
    <button type="submit">🙋 Je m'inscris</button><p class="msg"></p>
    <p class="petit">Seul ton prénom s'affiche. On t'annoncera la date et le lieu ici, sur Kokoricool ${esc(v.nom)}.</p></form>
  <div class="commu-liste"><h2>Qui amène quoi ?</h2><div class="apports-tableau">${Object.entries(APPORTS).map(([k, t]) => `<span>${esc(t)} <b>${compte[k] || 0}</b></span>`).join("")}</div>
    ${r.length ? `<div class="partants">${r.slice(0, 60).map((x) => `<span>${esc(x.prenom)}${x.nb > 1 ? ` <small>+${x.nb - 1}</small>` : ""}</span>`).join("")}</div>` : `<p class="vide">Personne pour l'instant… Sois le premier à allumer le feu ! 🔥</p>`}
    <p class="petit">Commerçants : boucher, boulanger, caviste, vous voulez être le partenaire du barbec ? Écrivez-nous via « Inscrire mon commerce ».</p></div></div></section>${JS_FORM}`;
  return avecGabarit(gab, corps, `Les rendez-vous Kokoricool à ${v.nom}`);
}

// ----- 🎮 Les jeux Kokoricool : le quiz du jour (automatique, à partir des vraies données de la ville) -----
function aleaJour(graine) { let x = 0; for (const c of graine) x = (x * 31 + c.charCodeAt(0)) >>> 0; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
export async function pageJeux(env, v, gab) {
  const jour = new Date().toISOString().slice(0, 10), rnd = aleaJour(v.slug + jour);
  const pat = (await env.DB.prepare("SELECT nom, date_protection, statut FROM patrimoine WHERE ville = ? AND date_protection != '' AND nom NOT LIKE 'immeuble%' GROUP BY nom").bind(v.slug).all()).results;
  const qs = [];
  const melange = (a) => a.map((x) => [rnd(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  for (const m of melange(pat).slice(0, 2)) {
    const an = Number(m.date_protection.slice(0, 4)), propos = new Set([an]);
    while (propos.size < 4) propos.add(an + Math.round((rnd() - 0.5) * 60));
    qs.push({ q: `Monument historique depuis quelle année : « ${m.nom.charAt(0).toUpperCase() + m.nom.slice(1)} » ?`, r: String(an), o: melange([...propos].map(String)), info: `Protégé le ${new Date(m.date_protection + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })} (${m.statut || "monument historique"}).` });
  }
  const immo = await env.DB.prepare("SELECT valeur FROM cache WHERE cle = ?").bind("immo:" + v.slug).first();
  if (immo) { try { const d = JSON.parse(immo.valeur); if (d.maison) { const bon = d.maison; const opts = melange([bon, bon + 600, Math.max(400, bon - 450), bon + 1500].map((x) => Math.round(x / 10) * 10)); qs.push({ q: `Combien coûte en moyenne le m² d'une maison à ${v.nom} ?`, r: bon.toLocaleString("fr-FR") + " €", o: opts.map((x) => x.toLocaleString("fr-FR") + " €"), info: `Prix médian des ventes réelles ${d.annee} (DVF, État).` }); } } catch (e) {} }
  const nbM = (await env.DB.prepare("SELECT COUNT(DISTINCT merimee) n FROM patrimoine WHERE ville = ?").bind(v.slug).first()).n;
  if (nbM > 3) { const opts = melange([nbM, Math.round(nbM / 3), nbM + 25, Math.round(nbM / 1.8)]); qs.push({ q: `Combien de monuments et immeubles protégés compte ${v.nom} ?`, r: String(nbM), o: opts.map(String), info: `D'après la base officielle Mérimée du ministère de la Culture.` }); }
  const quiz = melange(qs).slice(0, 3);
  const corps = `<section class="wrap commu" style="padding-block:28px"><p><a href="/${v.slug}" class="retour">← Toute l'actualité de ${esc(v.nom)}</a></p>
  <h1>🎮 Les jeux Kokoricool</h1><p class="intro">Chaque jour, de nouveaux jeux pour tester ta connaissance de ${esc(v.nom)} et, bientôt, gagner des cadeaux chez tes commerçants !</p>
  <div class="jeu-carte"><h2>❓ Le quiz du jour : connais-tu vraiment ${esc(v.nom)} ?</h2><p class="petit">${quiz.length} questions, de nouvelles chaque jour. Sans tricher, hein ! 😉</p>
  ${quiz.length ? `<div id="quiz">${quiz.map((x, i) => `<div class="q" data-r="${esc(x.r)}"><p class="q-t"><b>${i + 1}.</b> ${esc(x.q)}</p><div class="q-o">${x.o.map((o) => `<button type="button" onclick="kkRep(this)">${esc(o)}</button>`).join("")}</div><p class="q-info" hidden>${esc(x.info)}</p></div>`).join("")}</div>
  <div id="score" class="q-score" hidden></div>` : `<p class="vide">Le quiz se prépare, reviens demain !</p>`}</div>
  <div class="jeu-carte roue"><h2>🎁 La roue des cadeaux : bientôt !</h2><p>Chaque jour, une chance de gagner un cadeau chez un commerçant de ${esc(v.nom)} : un café, une pizza, une réduction… <b>Commerçants, vous voulez offrir un lot et faire venir des clients ?</b></p><a class="btn btn-rouge" href="#proposer">Je propose un lot</a></div></section>
  <script>var kkBons=0,kkFaits=0,kkTotal=${quiz.length};function kkRep(b){var q=b.closest('.q');if(q.dataset.fait)return;q.dataset.fait=1;kkFaits++;var bon=b.textContent===q.dataset.r;if(bon)kkBons++;q.querySelectorAll('button').forEach(function(x){x.disabled=true;if(x.textContent===q.dataset.r)x.classList.add('bon')});if(!bon)b.classList.add('faux');q.querySelector('.q-info').hidden=false;if(kkFaits===kkTotal){var s=document.getElementById('score');var msg=kkBons===kkTotal?'Champion ! Tu connais ta ville sur le bout des doigts 🏆':kkBons>0?'Pas mal du tout ! Reviens demain pour faire mieux 💪':'Aïe… Il est temps de (re)découvrir ta ville 😄';var t='J’ai fait '+kkBons+'/'+kkTotal+' au quiz Kokoricool de ${esc(v.nom)} ! Et toi ?';s.innerHTML='<b>'+kkBons+'/'+kkTotal+'</b> '+msg+'<div class="q-partage"><a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(location.href)+'">Partager sur Facebook</a><a target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(t+' '+location.href)+'">WhatsApp</a></div>';s.hidden=false}}</script>`;
  return avecGabarit(gab, corps, `Jeux et quiz de ${v.nom}`);
}

// ----- Les adresses /api/… (enregistrement) -----
const rep = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8" } });
const txt = (v, n) => String(v ?? "").trim().slice(0, n);
export async function routeCommu(request, env, url) {
  const p = url.pathname;
  const CHEMINS = ["/api/barbec", "/api/signaler", "/api/signaler/soutien", "/api/entraide", "/api/entraide/repondre", "/api/entraide/fermer", "/api/commentaire", "/api/commentaire/signaler"];
  if (request.method !== "POST" || !CHEMINS.includes(p)) return null;
  let d = {}; try { d = await request.json(); } catch (e) { return rep({ ok: false, message: "Données illisibles." }, 400); }
  const ville = txt(d.ville, 40).replace(/[^a-z0-9-]/g, "");

  if (p === "/api/barbec") {
    if (!(await limite(env, request, "barbec", 3))) return rep({ ok: false, message: "Tu es déjà inscrit, promis on ne t'oublie pas ! 😉" });
    const prenom = txt(d.prenom, 30), nb = Math.min(6, Math.max(1, Number(d.nb) || 1)), quand = QUAND[d.quand] ? d.quand : "vite";
    const apporte = Object.keys(APPORTS).filter((k) => d["apporte_" + k]).join(",");
    const envies = Object.keys(ENVIES).filter((k) => d["envie_" + k]).join(",") || "barbec";
    if (!ville || prenom.length < 2) return rep({ ok: false, message: "Ton prénom, s'il te plaît !" });
    const m = await moderer(env, "Prénom : " + prenom, "prénom d'une personne qui s'inscrit à un barbecue convivial entre habitants");
    if (!m.ok) return rep({ ok: false, message: "Ce prénom n'est pas accepté : " + esc(m.raison) });
    await env.DB.prepare("INSERT INTO barbecs (ville, prenom, nb, apporte, quand, envies) VALUES (?,?,?,?,?,?)").bind(ville, prenom, nb, apporte, quand, envies).run();
    return rep({ ok: true, message: `C'est noté ${esc(prenom)}, à très vite pour un rendez-vous Kokoricool ! 🍖🚶🎸`, recharger: true });
  }
  if (p === "/api/signaler") {
    if (!(await limite(env, request, "signal", 5))) return rep({ ok: false, message: "Doucement 😉 : 5 signalements par heure maximum." });
    const cat = CAT_SIGNAL[d.categorie] ? d.categorie : "autre", lieu = txt(d.lieu, 120), texte = txt(d.texte, 800);
    if (!ville || !lieu || texte.length < 10) return rep({ ok: false, message: "Précisez le lieu et le problème." });
    const m = await moderer(env, lieu + " — " + texte, "signalement d'un problème dans la ville (voirie, propreté…), il ne doit viser aucune personne");
    await env.DB.prepare("INSERT INTO signalements (ville, categorie, lieu, texte, statut, raison) VALUES (?,?,?,?,?,?)").bind(ville, cat, lieu, texte, m.ok ? "publie" : "refuse", m.raison).run();
    return rep(m.ok ? { ok: true, message: "Merci ! Votre signalement est en ligne. 🙌", recharger: true } : { ok: false, message: "Pas publié : " + esc(m.raison || "le texte ne respecte pas nos règles.") });
  }
  if (p === "/api/signaler/soutien") {
    if (!(await limite(env, request, "soutien", 30))) return rep({ ok: false });
    await env.DB.prepare("UPDATE signalements SET soutiens = soutiens + 1 WHERE id = ? AND statut = 'publie'").bind(Number(d.id)).run();
    const r = await env.DB.prepare("SELECT soutiens FROM signalements WHERE id = ?").bind(Number(d.id)).first();
    return rep({ ok: !!r, n: r ? r.soutiens : 0 });
  }
  if (p === "/api/entraide") {
    if (!(await limite(env, request, "entraide", 3))) return rep({ ok: false, message: "3 annonces par heure maximum." });
    const type = d.type === "offre" ? "offre" : "besoin", cat = CAT_ENTRAIDE[d.categorie] ? d.categorie : "autre", texte = txt(d.texte, 600), quartier = txt(d.quartier, 60);
    if (!ville || texte.length < 10) return rep({ ok: false, message: "Décrivez votre annonce en quelques mots." });
    const m = await moderer(env, texte + " " + quartier, "annonce d'entraide gratuite entre voisins (pas de vente, pas de publicité)");
    const jeton = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join("");
    await env.DB.prepare("INSERT INTO entraide (ville, type, categorie, texte, quartier, jeton, statut, raison) VALUES (?,?,?,?,?,?,?,?)").bind(ville, type, cat, texte, quartier || null, jeton, m.ok ? "publie" : "refuse", m.raison).run();
    return rep(m.ok ? { ok: true, message: `Annonce publiée ! 🎉 Les réponses arriveront ici : <a href="/entraide/${jeton}" style="text-decoration:underline">votre lien personnel</a>. Gardez-le précieusement.` } : { ok: false, message: "Pas publiée : " + esc(m.raison || "le texte ne respecte pas nos règles.") });
  }
  if (p === "/api/entraide/repondre") {
    if (!(await limite(env, request, "reponse", 10))) return rep({ ok: false, message: "Trop de messages, réessayez plus tard." });
    const a = await env.DB.prepare("SELECT id FROM entraide WHERE id = ? AND statut = 'publie'").bind(Number(d.id)).first();
    const texte = txt(d.texte, 600), contact = txt(d.contact, 120);
    if (!a || texte.length < 3 || contact.length < 5) return rep({ ok: false, message: "Message et contact obligatoires." });
    const m = await moderer(env, texte, "réponse privée à une annonce d'entraide entre voisins");
    if (!m.ok) return rep({ ok: false, message: "Pas envoyé : " + esc(m.raison) });
    await env.DB.prepare("INSERT INTO entraide_reponses (annonce_id, texte, contact) VALUES (?,?,?)").bind(a.id, texte, contact).run();
    return rep({ ok: true, message: "Message envoyé ! Merci pour le coup de main. 💙" });
  }
  if (p === "/api/entraide/fermer") {
    await env.DB.prepare("UPDATE entraide SET statut = 'fermee' WHERE jeton = ?").bind(txt(d.jeton, 40)).run();
    return rep({ ok: true, message: "Annonce retirée. Ravi que ça ait marché ! 🎉", recharger: true });
  }
  if (p === "/api/commentaire") {
    if (!(await limite(env, request, "avis", 8))) return rep({ ok: false, message: "8 avis par heure maximum." });
    const article = txt(d.article, 90).replace(/[^a-z0-9-]/g, ""), pseudo = txt(d.pseudo, 30), texte = txt(d.texte, 800);
    if (!ville || !article || !pseudo || texte.length < 2) return rep({ ok: false, message: "Pseudo et avis obligatoires." });
    if (!(await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ? AND statut = 'publie'").bind(ville, article).first())) return rep({ ok: false, message: "Article introuvable." });
    const m = await moderer(env, "Pseudo : " + pseudo + "\nAvis : " + texte, "avis d'un lecteur sous un article de presse locale");
    await env.DB.prepare("INSERT INTO commentaires (ville, article, pseudo, texte, statut, raison) VALUES (?,?,?,?,?,?)").bind(ville, article, pseudo, texte, m.ok ? "publie" : "refuse", m.raison).run();
    return rep(m.ok ? { ok: true, message: "Merci, votre avis est en ligne ! 💬", recharger: true } : { ok: false, message: "Pas publié : " + esc(m.raison || "l'avis ne respecte pas nos règles.") });
  }
  if (p === "/api/commentaire/signaler") {
    if (!(await limite(env, request, "alerte", 10))) return rep({ ok: false });
    await env.DB.prepare("UPDATE commentaires SET alertes = alertes + 1, statut = CASE WHEN alertes + 1 >= 3 THEN 'masque' ELSE statut END WHERE id = ?").bind(Number(d.id)).run();
    return rep({ ok: true });
  }
  return null;
}
