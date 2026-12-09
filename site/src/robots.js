// ===== Les robots de Kokoricool : sources publiques et gratuites, lues chaque matin =====
// Principe : les gens n'envoient rien. Tout vient d'ici. Rien n'est publié sans le clic de Karl,
// sauf les blocs pratiques (carburant, rappels, immobilier) qui sont des données officielles brutes.
import { esc, slugify, rediger, iaDisponible, chiffresInventes } from "./media.js";
import { testeZone } from "./kv.js";

export const SCHEMA_ROBOTS = [
  `CREATE TABLE IF NOT EXISTS sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, nom TEXT NOT NULL, url TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'rss', actif INTEGER NOT NULL DEFAULT 1, cree_le TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (ville, url))`,
  `CREATE TABLE IF NOT EXISTS robot_vus (cle TEXT PRIMARY KEY, cree_le TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS patrimoine (merimee TEXT NOT NULL, ville TEXT NOT NULL, nom TEXT NOT NULL, statut TEXT, date_protection TEXT, wiki TEXT, utilise TEXT, PRIMARY KEY (ville, merimee, date_protection))`,
  `CREATE TABLE IF NOT EXISTS robot_journal (robot TEXT NOT NULL, ville TEXT NOT NULL, ok INTEGER NOT NULL, detail TEXT, quand TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (robot, ville))`,
  `CREATE TABLE IF NOT EXISTS photos (fichier TEXT NOT NULL, ville TEXT NOT NULL, url TEXT NOT NULL, credit TEXT NOT NULL, mots TEXT, utilise INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (ville, fichier))`,
  `CREATE TABLE IF NOT EXISTS veille (id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, media TEXT NOT NULL, titre TEXT NOT NULL, lien TEXT NOT NULL, date TEXT, local INTEGER NOT NULL DEFAULT 0, statut TEXT NOT NULL DEFAULT 'nouveau', cree_le TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE (ville, lien))`,
];

const UA = { "user-agent": "Mozilla/5.0 (compatible; Kokoricool/1.0; media local)" };
const nettoie = (t) => String(t || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " ")
  .replace(/&#8217;|&rsquo;/g, "’").replace(/&#8211;|&ndash;/g, "–").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&")
  .replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(n))
  .replace(/\s+/g, " ").trim();

// Lit un fil RSS ou Atom (sites des mairies, intercommunalités, préfectures…)
export function lireFil(xml) {
  const items = [];
  const blocs = xml.match(/<item[\s>][\s\S]*?<\/item>/g) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/g) || [];
  for (const b of blocs) {
    const g = (tag) => { const m = b.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`)); return m ? m[1] : ""; };
    const lien = nettoie(g("link")) || (b.match(/<link[^>]*href="([^"]+)"/) || [])[1] || "";
    const date = nettoie(g("pubDate") || g("published") || g("updated") || g("dc:date"));
    items.push({ titre: nettoie(g("title")), lien, date: date ? new Date(date) : null, texte: nettoie(g("content:encoded") || g("description") || g("summary") || g("content")).slice(0, 3000) });
  }
  // Plan d'articles « Google Actualités » (Sweet FM, Évasion FM… : leur fil RSS est vide)
  if (!blocs.length) for (const b of xml.match(/<url>[\s\S]*?<\/url>/g) || []) {
    const t = (b.match(/<news:title>([\s\S]*?)<\/news:title>/) || [])[1]; if (!t) continue;
    const d = (b.match(/<news:publication_date>([^<]+)/) || [])[1];
    items.push({ titre: nettoie(t.replace(/<!\[CDATA\[|\]\]>/g, "")), lien: nettoie((b.match(/<loc>([^<]+)/) || [])[1] || ""), date: d ? new Date(d) : null, texte: "" });
  }
  return items.filter((i) => i.titre && i.lien);
}

async function dejaVu(env, cle) {
  const r = await env.DB.prepare("INSERT OR IGNORE INTO robot_vus (cle) VALUES (?)").bind(cle).run();
  return !r.meta || r.meta.changes === 0;
}

// Robot des fils : chaque nouvel article d'une source officielle devient un brouillon rédigé par l'IA (ton Kokoricool)
// Veille des confrères (France 3…) : uniquement les TITRES, pour savoir de quoi on parle. Jamais publiés, jamais recopiés :
// le back-office les montre avec la consigne « aller à la source officielle ».
// Homonymes à écarter : réglage « exclure » de la ville dans la base ; à défaut, liste connue (la place Vendôme de Paris = Ritz, joailliers, ministère de la Justice)
const HOMONYMES = { vendome: "(?:rue|avenue|boulevard|cours|passage|place|quai) vend[oô]me|(?:rue|place|avenue) de vend[oô]me[^.]{0,60}\\bparis\\b|\\bparis\\b[^.]{0,60}(?:rue|place|avenue) de vend[oô]me|\\blyon\\b|\\b6900\\d\\b|\\b750\\d\\d\\b|choose vend[oô]me|\\britz\\b|joaill|chancellerie|garde des sceaux|minist[eè]re de la justice|ministre de la justice|darmanin|haute couture|paris 1er|1er arrondissement" };
// Kokoricool Vendôme est 100 % positive (Karl) : on n'écrit pas sur les grèves, accidents, drames, procès… (ni la justice nationale)
// Formules toutes faites (Karl, 05/12/2026 : « ça fait rédaction automatique »)
export const CLICHES = /\b(incontournables?|f[ée]eriques?|tr[ée]sors? cach[ée]s?|magiques?|p[ée]pites?|joyaux|joyau|[ée]crin|tr[ée]sors?)\b/gi;
export const CLICHE_DOUX = { incontournable: "à voir", incontournables: "à voir", "féerique": "de fête", "féeriques": "de fête", feerique: "de fête", magique: "chouette", magiques: "chouettes", "pépite": "belle adresse", "pépites": "belles adresses", joyau: "bijou", joyaux: "bijoux", "écrin": "cadre", "trésor caché": "lieu méconnu", "trésors cachés": "lieux méconnus", "trésor": "bijou", "trésors": "bijoux" };
export const NEGATIF = /accident|bless|d[ée]c[èe]s|\bmort|tu[ée]s?\b|rappel conso|rappel de produit|incendie|\bvols?\b|cambriol|agress|garde à vue|interpell|violence|viol\b|meurtre|suicide|faits divers|drame|gr[èe]ve|licenci|plan social|suppressions? de postes|emplois? menac|liquidation|redressement judiciaire|fermeture d[ée]finitive|tribunal|proc[èe]s|condamn|mis en examen|enqu[êe]te|gendarm|polic|pol[ée]mique|p[ée]tition|col[èe]re|ne d[ée]col[èe]re|inqui[ée]t|menac|pollution|d[ée]ficit|incivilit|d[ée]grad|sem[ée] le doute|calvaire|disparu|noy|chut|collision|sinistre|\blfi\b|insoumis|m[ée]lenchon|\brn\b|rassemblement national|bardella|le pen\b|marine le pen|\budr\b|ciotti|zemmour|reconqu[êe]te|extr[êe]me[- ](?:droite|gauche)|l[ée]gislatives|alliance (?:[ée]lectorale|politique)|partis? politique|domino|obs[èe]ques|n[ée]crolog|inhum|fun[ée]railles/i; // Karl, 05/12/2026 : « focus sur le positif » : Kokoricool Vendôme ne traite plus ces sujets
export function exclureVille(v) { const x = (v && (v.exclure || HOMONYMES[v.slug])) || ""; return x ? new RegExp(x, "i") : null; }
export async function robotVeille(env, v, f = fetch, forceTranche = null) {
  // Le Petit Vendômois : EN PAUSE (04/12/2026) — reprise systématique de leurs articles = risque de parasitisme ; en attente de leur accord
  const sources = (await env.DB.prepare("SELECT * FROM sources WHERE ville = ? AND actif = 1 AND type = 'veille'").bind(v.slug).all()).results.filter((x) => x.nom !== "Le Petit Vendômois");
  const nomV = v.nom_officiel || v.nom;
  // TOUT ce qui se passe dans la ville : ~60 recherches par thème + chaque commune des alentours (réglage « alentours » de la ville),
  // en rotation : une tranche différente à chaque passage horaire (limite de requêtes par passage), tout est couvert plusieurs fois par jour.
  const THEMES = ["", "actualité", "sport", "football", "rugby", "basket", "handball", "tennis", "cyclisme course", "école", "collège lycée", "jeunes", "hôpital santé",
    "gendarmerie", "pompiers", "accident", "tribunal", "commerce", "ouverture magasin", "restaurant", "boulangerie", "entreprise", "emploi", "agriculture", "concert",
    "spectacle", "exposition", "festival", "cinéma", "théâtre", "fête", "brocante vide-grenier", "marché", "conseil municipal", "maire", "élus", "travaux", "route",
    "association", "bénévoles", "solidarité", "patrimoine", "château", "base aérienne", "météo", "environnement", "nature", "animaux", "seniors", "culture",
    "musique", "médiathèque", "piscine", "budget", "logement", "transport bus train", "Noël", "hommage", "anniversaire", "record",
    // Le positif (Gazette, Karl 04/12/2026)
    "lauréat", "prix", "médaille", "champion", "victoire", "trophée", "concours", "label", "inauguration", "nouveau", "réouverture", "félicitations", "exploit", "don", "solidaire", "apprenti", "artisan", "jeune talent", "centenaire", "rénovation", "projet", "subvention", "étoile", "classement", "reportage", "Loir-et-Cher", "Vendômois", "Perche"];
  const alentours = String(v.alentours || "").split(",").map((x) => x.trim()).filter(Boolean);
  const requetes = [...THEMES.map((t) => (nomV + " " + t).trim()), '"Grand ' + nomV + '"', ...alentours];
  // Toute info qui cite la ville ou son code postal, à chaque passage (Karl, 04/12/2026 : « dès que Vendôme (41100) est cité, on doit avoir l'article »)
  const toujours = [nomV, ...(v.code_postal ? [String(v.code_postal)] : v.slug === "vendome" ? ["41100", "Vendômois"] : [])];
  const tranche = 10, n = Math.ceil(requetes.length / tranche), k = forceTranche !== null ? forceTranche % n : Math.floor(Date.now() / 36e5) % n;
  for (const q of [...toujours, ...requetes.slice(k * tranche, k * tranche + tranche)])
    sources.push({ nom: "Bing Actualités", url: `https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=rss&setlang=fr&cc=FR&qft=sortbydate%3d%221%22` });
  const ailleurs = new RegExp(`(rue|boulevard|bd|avenue|place|gare|quai|square|impasse|allée) (de |du )?${nomV.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}|avis d'obsèques|avis de décès|nécrologie`, "i");
  const motif = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]+/gi, ".?");
  const villeSeule = new RegExp("\\b" + motif(nomV) + "\\b", "i");
  const secteur = new RegExp(String(v.secteur || "(?!)"), "i");
  const local = new RegExp([nomV, ...String(v.alentours || "").split(",").map((x) => x.trim()).filter(Boolean)].map((x) => "\\b" + motif(x) + "\\b").join("|"), "i");
  // Homonymes à écarter (réglage « exclure » de la ville, ex. Vendôme : la place Vendôme de Paris, le ministère de la Justice)
  const exclu = exclureVille(v);
  for (const s of sources) {
    try {
      const r = await f(s.url, { headers: UA }); if (!r.ok) { console.log("veille " + s.nom + " : HTTP " + r.status); continue; }
      const items = lireFil(await r.text()); console.log("veille " + s.nom + " : " + items.length + " titres");
      for (const it of items.slice(0, 40)) {
        if (ailleurs.test(it.titre)) continue;
        if (exclu && exclu.test(it.titre + " " + (it.texte || ""))) continue;
        if (it.date && Date.now() - it.date.getTime() > 21 * 864e5) continue;
        const estBing = s.url.includes("bing.com/news");
        if (estBing) { try { const u = new URL(it.lien).searchParams.get("url"); if (u) it.lien = u; } catch (e) {} }
        let media = s.nom === "Google Actualités" ? (it.titre.match(/ - ([^-]+)$/) || [])[1] || s.nom : s.nom;
        if (estBing) { try { media = NOMS_MEDIAS[new URL(it.lien).hostname.replace(/^www\./, "")] || new URL(it.lien).hostname.replace(/^www\./, ""); } catch (e) {} }
        it.titre = s.nom === "Google Actualités" ? it.titre.replace(/ - [^-]+$/, "") : it.titre;
        // Plan d'articles sans résumé : on lit seulement la description publique de la page (nouveaux liens, 12 max par passage)
        if (!it.texte && /sitemap/.test(s.url) && (s._lus = (s._lus || 0) + 1) <= 12) {
          const deja = await env.DB.prepare("SELECT 1 FROM veille WHERE ville = ? AND lien = ?").bind(v.slug, it.lien).first();
          if (deja) continue;
          try { const h = await (await f(it.lien, { headers: UA })).text(); it.texte = nettoie((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || ""); } catch (e) {}
        }
        const sansAccent = (it.titre + " " + it.texte).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        let hote = ""; try { hote = new URL(it.lien).hostname.replace(/^www\./, ""); } catch (e) {}
        // Pas d'annonces (immobilier, emploi) ni de presse people
        if (/immobilier|seloger|leboncoin|logic-immo|bienici|emploi|indeed|jobs?\b|hellowork|pagesjaunes|entrevue|voici|gala|closer|purepeople/i.test(hote)) continue;
        // Vraiment chez nous : le nom de la ville, ou une commune voisine ET un indice du secteur (département, ville, média local)
        const chezNous = /^Mairie de /.test(s.nom) || s.nom === "Le Petit Vendômois" || villeSeule.test(sansAccent) || (v.slug === "vendome" && /\b41100\b/.test(sansAccent)) || (local.test(sansAccent) && (secteur.test(sansAccent) || MEDIAS_LOCAUX.test(hote)));
        if (/^Mairie de /.test(s.nom) || s.nom === "Le Petit Vendômois") media = s.nom;
        if (!chezNous) continue; // on ne garde que ce qui se passe chez nous (les flux nationaux ramènent surtout autre chose)
        await env.DB.prepare("INSERT OR IGNORE INTO veille (ville, media, titre, lien, date, local, resume) VALUES (?,?,?,?,?,?,?)").bind(v.slug, media.trim(), it.titre.slice(0, 200), it.lien, it.date ? it.date.toISOString() : null, chezNous ? 1 : 0, String(it.texte || "").slice(0, 1500)).run();
      }
    } catch (e) { console.log("veille " + s.nom + " : " + e); }
  }
}

const MEDIAS_LOCAUX = /lechorepublicain|intensite|larep|lanouvellerepublique|sweetfm|evasionfm|ici\.fr|francebleu|france3-regions|actu\.fr/i;
const NOMS_MEDIAS = { "lechorepublicain.fr": "L'Écho Républicain", "larep.fr": "La République du Centre", "lanouvellerepublique.fr": "La Nouvelle République", "actu.fr": "actu.fr", "sweetfm.fr": "Sweet FM", "france3-regions.franceinfo.fr": "France 3", "francebleu.fr": "ici", "tf1info.fr": "TF1 Info", "leparisien.fr": "Le Parisien", "ouest-france.fr": "Ouest-France", "intensite.net": "Radio Intensité", "evasionfm.com": "Évasion FM", "ici.fr": "ici", "jds.fr": "JDS", "20minutes.fr": "20 Minutes", "ladepeche.fr": "La Dépêche", "linternaute.com": "L'Internaute" };

export async function robotFils(env, ville, f = fetch) {
  const sources = (await env.DB.prepare("SELECT * FROM sources WHERE ville = ? AND actif = 1 AND type = 'rss'").bind(ville).all()).results;
  let crees = 0;
  for (const s of sources) {
    let items = [];
    try { const r = await f(s.url, { headers: UA }); if (!r.ok) continue; items = lireFil(await r.text()); } catch (e) { continue; }
    let n = 0;
    for (const it of items) {
      if (n >= 3) break;
      if (it.date && Date.now() - it.date.getTime() > 21 * 864e5) continue; // seulement les 3 dernières semaines
      if (await dejaVu(env, "rss:" + ville + ":" + it.lien)) continue;
      const brut = `Source officielle : ${s.nom}\nTitre : ${it.titre}\nTexte : ${it.texte}`;
      const ia = (await rediger(env, brut)) || { titre: it.titre, chapo: "", texte: it.texte, rubrique: "actu" };
      let slug = slugify(ia.titre || it.titre);
      if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(ville, slug).first()) slug += "-" + Date.now().toString(36);
      await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, fb_texte, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?, CASE WHEN ? = 'publie' THEN datetime('now') END)")
        .bind(ville, slug, ia.rubrique || "actu", String(ia.titre || it.titre).slice(0, 140), String(ia.chapo || "").slice(0, 300), String(ia.texte || it.texte).slice(0, 6000), s.nom, it.lien, ia.chapo ? "publie" : "a_valider", "robot:rss", ia.facebook ? String(ia.facebook).slice(0, 1000) : null, ia.chapo ? "publie" : "a_valider").run();
      n++; crees++;
    }
  }
  return crees;
}

async function cacheLire(env, cle) {
  const c = await env.DB.prepare("SELECT valeur FROM cache WHERE cle = ?").bind(cle).first();
  try { return c ? JSON.parse(c.valeur) : null; } catch (e) { return null; }
}
async function cacheEcrire(env, cle, v, heures) {
  await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur, expire) VALUES (?,?,?)").bind(cle, JSON.stringify(v), Date.now() + heures * 3600e3).run();
}

// Carburants : les 3 stations les moins chères à 25 km, prix frais (prix officiels, mis à jour en continu)
export async function robotCarburant(env, v, f = fetch) {
  if (!v.lat) return null;
  const ou = encodeURIComponent(`within_distance(geom, geom'POINT(${v.lon} ${v.lat})', 25km)`);
  const r = await f(`https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/prix-des-carburants-en-france-flux-instantane-v2/records?where=${ou}&limit=100`);
  if (!r.ok) return null;
  const st = (await r.json()).results || [];
  const out = {};
  for (const [k, nom] of [["gazole", "Gazole"], ["e10", "SP95-E10"], ["sp98", "SP98"]]) {
    // Seulement les prix mis à jour ces 4 derniers jours (un vieux prix n'est plus vrai), les 3 moins chers à 25 km
    const frais = (x) => x[k + "_maj"] && Date.now() - new Date(x[k + "_maj"]).getTime() < 4 * 864e5;
    const ok = st.filter((s) => s[k + "_prix"] && frais(s)).sort((a, b) => a[k + "_prix"] - b[k + "_prix"]);
    const top = ok.slice(0, 3).map((x) => ({ prix: x[k + "_prix"], adresse: x.adresse, ville: x.ville, maj: x[k + "_maj"], id: x.id }));
    if (ok.length) out[k] = { nom, ...top[0], top, n: ok.length };
  }
  // Nom de l'enseigne (Leclerc, Total Access…) : annuaire gratuit qui reprend les données officielles, une demande par station
  const noms = {};
  for (const id of [...new Set(Object.values(out).flatMap((c) => c.top.map((t) => t.id)))]) {
    try { const j = await (await f(`https://api.prix-carburants.2aaz.fr/station/${id}`, { headers: { "user-agent": "Kokoricool-Gazette/1.0 (kokoricool.fr)", accept: "application/json" }, signal: AbortSignal.timeout(5000) })).json(); const b = j.Brand && j.Brand.name; noms[id] = b && !/^(aucune|autre|indépendant sans enseigne)$/i.test(b) ? b : (j.name || ""); } catch (e) {}
  }
  for (const c of Object.values(out)) { for (const t of c.top) t.station = noms[t.id] || ""; c.station = c.top[0].station; }
  await cacheEcrire(env, "carb:" + v.slug, out, 30);
  return out;
}

// Rappels de produits (RappelConso, officiel) : les rappels alimentaires des dernières 48 h, valables pour toute la France
export async function robotRappels(env, f = fetch) {
  const depuis = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
  const ou = encodeURIComponent(`date_publication >= "${depuis}" and categorie_produit = "alimentation"`);
  const r = await f(`https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/rappelconso-v2-gtin-espaces/records?where=${ou}&order_by=date_publication%20desc&limit=6`);
  if (!r.ok) return null;
  const out = ((await r.json()).results || []).map((x) => ({ produit: x.libelle || x.modeles_ou_references, marque: x.marque_produit, motif: x.motif_rappel, lien: x.lien_vers_la_fiche_rappel, date: x.date_publication }));
  await cacheEcrire(env, "rappels", out, 30);
  return out;
}

// Prix de l'immobilier (DVF, ventes réelles publiées par l'État) : prix médian au m² des maisons et appartements
export async function robotImmo(env, v, f = fetch) {
  if (!v.code_insee) return null;
  const dep = v.code_insee.startsWith("97") ? v.code_insee.slice(0, 3) : v.code_insee.slice(0, 2);
  const an0 = new Date().getUTCFullYear();
  for (let an = an0 - 1; an >= an0 - 3; an--) {
    const r = await f(`https://files.data.gouv.fr/geo-dvf/latest/csv/${an}/communes/${dep}/${v.code_insee}.csv`, { redirect: "follow" });
    if (!r.ok) continue;
    const lignes = (await r.text()).split("\n"), tete = lignes.shift().split(",");
    const i = (n) => tete.indexOf(n);
    const [iN, iV, iT, iS, iM] = [i("nature_mutation"), i("valeur_fonciere"), i("type_local"), i("surface_reelle_bati"), i("id_mutation")];
    const vus = new Set(), prix = { Maison: [], Appartement: [] };
    for (const l of lignes) {
      const c = l.split(",");
      if (c[iN] !== "Vente" || !prix[c[iT]] || vus.has(c[iM])) continue;
      const val = Number(c[iV]), s = Number(c[iS]);
      if (val > 10000 && s > 15) { prix[c[iT]].push(val / s); vus.add(c[iM]); }
    }
    const med = (a) => { if (a.length < 5) return null; a.sort((x, y) => x - y); return Math.round(a[Math.floor(a.length / 2)] / 10) * 10; };
    const out = { annee: an, maison: med(prix.Maison), nbMaison: prix.Maison.length, appart: med(prix.Appartement), nbAppart: prix.Appartement.length };
    if (out.maison || out.appart) { await cacheEcrire(env, "immo:" + v.slug, out, 24 * 30); return out; }
  }
  return null;
}

// Se soigner : pharmacies, hôpital, maisons et centres de santé, laboratoires (FINESS, répertoire officiel), une fois par semaine
const SOINS = { "Pharmacie d'Officine": "💊", "Centre Hospitalier (C.H.)": "🏥", "Maison de santé (L.6223-3)": "🩺", "Centre de Santé": "🩺", "Laboratoire de Biologie Médicale": "🧪", "Centre de vaccination": "💉" };
export async function robotSante(env, v, f = fetch) {
  if (!v.code_insee) return null;
  const r = await f(`https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/healthref-france-finess/records?where=com_code%3D%22${v.code_insee}%22&limit=100`);
  if (!r.ok) return null;
  const titre = (t) => String(t || "").toLowerCase().replace(/(^|[\s'’(-])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bS\.?e\.?l\.?a\.?r\.?l\.?\s*|\bSnc\s*/gi, "").replace(/\bCh\b/g, "Centre hospitalier");
  const out = ((await r.json()).results || []).filter((x) => SOINS[x.libcategetab]).map((x) => ({
    ico: SOINS[x.libcategetab], nom: titre(x.rs), tel: x.telephone ? String(x.telephone).replace(/(\d{2})(?=\d)/g, "$1 ") : "", adresse: titre([x.numvoie, x.typvoie, x.voie].filter(Boolean).join(" ")),
    ordre: Object.keys(SOINS).indexOf(x.libcategetab) }));
  out.sort((a, b) => (a.ordre === 1 ? -1 : b.ordre === 1 ? 1 : a.ordre - b.ordre) || a.nom.localeCompare(b.nom));
  await cacheEcrire(env, "sante:" + v.slug, out, 24 * 8);
  return out;
}

// Nouvelles associations de la ville (Journal officiel, annonces de création), une fois par jour
const sansAcc = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export async function robotAssos(env, v, f = fetch) {
  const nom = v.nom_officiel || v.nom;
  const ou = encodeURIComponent(`commune_actuelle = "${nom}" and typeavis = "Création" and dateparution >= "${new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10)}"`);
  const r = await f(`https://journal-officiel-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/jo_associations/records?where=${ou}&order_by=dateparution%20desc&limit=12`);
  if (!r.ok) return null;
  const out = ((await r.json()).results || []).map((x) => ({ titre: x.titre, objet: x.objet, date: x.dateparution }));
  await cacheEcrire(env, "assos:" + v.slug, out, 30);
  // Une nouvelle association = une actu (Karl, 04/12/2026), à partir du 04/12/2026, rien d'inventé : seulement la déclaration du JO
  for (const a of out) {
    if (!a.titre || !a.date || a.date < "2026-12-04") continue;
    const nomA = String(a.titre).replace(/\s+/g, " ").trim(), slug = slugify("nouvelle association " + nomA).slice(0, 90);
    if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(v.slug, slug).first()) continue;
    const dF = new Date(a.date + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    const obj = String(a.objet || "").replace(/\s+/g, " ").trim().slice(0, 900);
    const texte = `Une nouvelle association voit le jour à ${v.nom} : « ${nomA} ». Sa création a été publiée au Journal officiel des associations le ${dF}.\n\n${obj ? `## Son but\n\nTel qu'il est déclaré au Journal officiel : « ${obj} »\n\n` : ""}## Bienvenue !\n\nToute l'équipe de Kokoricool Vendôme souhaite une belle réussite à ses membres et à ses bénévoles. Les associations font vivre le Vendômois, et chaque nouvelle venue est une bonne nouvelle.\n\nVous faites partie de « ${nomA} » ? Envoyez-nous vos actus, vos événements ou votre logo : on en parle gratuitement sur Kokoricool Vendôme.`;
    await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, emoji, statut, origine, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?, datetime('now'))")
      .bind(v.slug, slug, "actu", `Bienvenue à « ${nomA.slice(0, 90)} », nouvelle association à ${v.nom} !`, `Elle vient d'être déclarée au Journal officiel des associations, le ${dF}.`, texte, "Journal officiel des associations", null, "🤝", "publie", "robot:assos").run();
  }
  return out;
}

// Ce que la ville et l'intercommunalité préparent : leurs appels d'offres publics (BOAMP), une fois par jour
export async function robotMarches(env, v, f = fetch) {
  const nom = v.nom_officiel || v.nom;
  const ou = encodeURIComponent(`search("${nom}") and dateparution >= "${new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10)}"`);
  const r = await f(`https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records?where=${ou}&order_by=dateparution%20desc&limit=50`);
  if (!r.ok) return null;
  const n = sansAcc(nom);
  const out = ((await r.json()).results || []).filter((x) => sansAcc(x.nomacheteur).includes(n)).slice(0, 8)
    .map((x) => ({ acheteur: x.nomacheteur, objet: x.objet, date: x.dateparution, id: x.idweb }));
  await cacheEcrire(env, "marches:" + v.slug, out, 30);
  return out;
}

// Le bloc « Vie pratique » de la page ville : uniquement des données officielles, à jour
export async function blocPratique(env, v) {
  const [carb, rappels, immo, sante, assos, marches] = await Promise.all([cacheLire(env, "carb:" + v.slug), cacheLire(env, "rappels"), cacheLire(env, "immo:" + v.slug), cacheLire(env, "sante:" + v.slug), cacheLire(env, "assos:" + v.slug), cacheLire(env, "marches:" + v.slug)]);
  const euro = (n) => Number(n).toFixed(3).replace(".", ",") + " €";
  const mille = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const maj = (t) => { t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); };
  const court = (t, n) => { t = String(t || ""); return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, "") + "…" : t; };
  const cartes = [];
  if (carb && Object.keys(carb).length) cartes.push(`<div class="prat"><h3>⛽ Le plein le moins cher</h3>${Object.values(carb).map((c) => `<p><b>${esc(c.nom)} : ${euro(c.prix)}</b><br><span>${esc(c.adresse)}, ${esc(c.ville)}</span></p>`).join("")}<small>Prix officiels, ${Object.values(carb)[0].n} stations à 25 km</small></div>`);
  if (rappels && rappels.length) cartes.push(`<div class="prat"><h3>⚠️ Rappels de produits</h3>${rappels.slice(0, 3).map((r) => `<p><a href="${esc(r.lien)}" target="_blank" rel="noopener"><b>${esc(maj(r.produit))}</b></a><br><span>${esc(maj(r.marque || ""))} · ${esc(court(r.motif, 90))}</span></p>`).join("")}<small>Source : RappelConso (officiel)</small></div>`);
  if (immo) cartes.push(`<div class="prat"><h3>🏠 Combien ça vaut à ${esc(v.nom)} ?</h3>${immo.maison ? `<p><b>Maison : ${mille(immo.maison)} €/m²</b><br><span>prix médian, ${immo.nbMaison} ventes</span></p>` : ""}${immo.appart ? `<p><b>Appartement : ${mille(immo.appart)} €/m²</b><br><span>prix médian, ${immo.nbAppart} ventes</span></p>` : ""}<small>Ventes réelles ${immo.annee} (DVF, État)</small></div>`);
  const dateC = (d) => { try { return new Date(d + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); } catch (e) { return d; } };
  const bouge = [];
  if (marches && marches.length) bouge.push(`<div class="prat"><h3>🏗️ Ce qui se prépare (avant tout le monde)</h3>${marches.slice(0, 4).map((x) => `<p><a href="https://www.boamp.fr/pages/avis/?q=idweb:${encodeURIComponent(x.id)}" target="_blank" rel="noopener"><b>${esc(court(maj(x.objet), 110))}</b></a><br><span>${esc(maj(String(x.acheteur).toLowerCase()))} · ${esc(dateC(x.date))}</span></p>`).join("")}<small>Appels d'offres publics (BOAMP)</small></div>`);
  if (assos && assos.length) bouge.push(`<div class="prat"><h3>🤝 Nouvelles associations</h3>${assos.slice(0, 4).map((x) => `<p><b>${esc(maj(String(x.titre).toLowerCase()))}</b><br><span>${esc(court(maj(x.objet), 120))}</span></p>`).join("")}<small>Créations publiées au Journal officiel · Bienvenue à elles !</small></div>`);
  const blocBouge = bouge.length ? `<h2 style="margin:26px 0 12px" class="bouge-t">Ça bouge à ${esc(v.nom)}</h2><div class="prat-grid">${bouge.join("")}</div>` : "";
  const blocSante = sante && sante.length ? `<details class="sante"><summary><span><b>🩺 Se soigner à ${esc(v.nom)}</b><small>Pharmacies, hôpital, maison de santé… Un rhume ? Pas de panique, voici les pros du coin (et non, les forums internet n'en font pas partie 😉)</small></span><em>Voir les ${sante.length} adresses</em></summary><div class="sante-grid">${sante.map((x) => `<div><b>${x.ico} ${esc(x.nom)}</b>${x.adresse ? `<span>${esc(x.adresse)}</span>` : ""}${x.tel ? `<a href="tel:${esc(x.tel.replace(/\s/g, ""))}">📞 ${esc(x.tel)}</a>` : ""}</div>`).join("")}</div><p class="note-sante">La nuit, le dimanche ou un jour férié : la pharmacie de garde au <a href="tel:3237">32 37</a>. Urgence vitale : le <a href="tel:15">15</a>. Source : répertoire officiel FINESS.</p></details>` : "";
  const liens = [v.site_ville ? `<a href="${esc(v.site_ville)}" target="_blank" rel="noopener">🏛️ Site officiel de la mairie</a>` : "", `<a href="https://www.3237.fr/" target="_blank" rel="noopener">🩺 Pharmacie de garde : 32 37</a>`, `<a href="https://www.service-public.fr/" target="_blank" rel="noopener">📄 Démarches : service-public.fr</a>`].filter(Boolean).join("");
  return `<section class="bloc" id="pratique"><div class="bloc-tete"><h2>Vie pratique à ${esc(v.nom)}</h2></div>${cartes.length ? `<div class="prat-grid">${cartes.join("")}</div>` : ""}${blocBouge}${blocSante}<div class="prat-liens">${liens}</div></section>`;
}


// ===== « Vous ne le saviez pas ! » : le patrimoine de la ville (Wikidata, données libres CC0 + base Mérimée du ministère) =====
// Chaque jour : si un monument fête l'anniversaire de sa protection, article « Il y a N ans, jour pour jour » ; sinon un monument pas encore raconté.
// Les faits viennent des données officielles ; l'encyclopédie sert seulement de piste, l'IA réécrit et la source est citée. Brouillon, publié par Karl.
const WD = "https://query.wikidata.org/sparql";
export async function robotPatrimoine(env, v, f = fetch) {
  if (!v.code_insee) return 0;
  const q = `SELECT ?itemLabel ?merimee ?date ?statutLabel ?article WHERE { ?commune wdt:P374 "${v.code_insee}". ?item wdt:P131 ?commune; wdt:P380 ?merimee. OPTIONAL { ?item p:P1435 ?st. ?st ps:P1435 ?statut. OPTIONAL { ?st pq:P580 ?date. } } OPTIONAL { ?article schema:about ?item; schema:isPartOf <https://fr.wikipedia.org/> } SERVICE wikibase:label { bd:serviceParam wikibase:language "fr". } }`;
  const r = await f(WD + "?query=" + encodeURIComponent(q), { headers: { accept: "application/sparql-results+json", ...UA } });
  if (!r.ok) return 0;
  let n = 0;
  for (const b of (await r.json()).results.bindings) {
    await env.DB.prepare("INSERT OR IGNORE INTO patrimoine (merimee, ville, nom, statut, date_protection, wiki) VALUES (?,?,?,?,?,?)")
      .bind(b.merimee.value, v.slug, b.itemLabel.value, b.statutLabel?.value || null, b.date ? b.date.value.slice(0, 10) : "", b.article?.value || null).run();
    n++;
  }
  return n;
}

// Monuments historiques de toutes les communes à 20 km de Vendôme (Karl, 04/12/2026 : « l'histoire de Vendôme et des alentours »)
export async function robotPatrimoineZone(env, v, communes, f = fetch) {
  try { await env.DB.prepare("ALTER TABLE patrimoine ADD COLUMN commune TEXT").run(); } catch (e) {}
  const codes = communes.map((c) => c.insee).filter(Boolean);
  if (!codes.length) return 0;
  const noms = Object.fromEntries(communes.map((c) => [c.insee, c.nom]));
  const q = `SELECT ?itemLabel ?merimee ?date ?statutLabel ?article ?insee WHERE { VALUES ?insee { ${codes.map((c) => `"${c}"`).join(" ")} } ?commune wdt:P374 ?insee. ?item wdt:P131 ?commune; wdt:P380 ?merimee. OPTIONAL { ?item p:P1435 ?st. ?st ps:P1435 ?statut. OPTIONAL { ?st pq:P580 ?date. } } OPTIONAL { ?article schema:about ?item; schema:isPartOf <https://fr.wikipedia.org/> } SERVICE wikibase:label { bd:serviceParam wikibase:language "fr". } }`;
  const r = await f(WD, { method: "POST", headers: { accept: "application/sparql-results+json", "content-type": "application/x-www-form-urlencoded", ...UA }, body: "query=" + encodeURIComponent(q) });
  if (!r.ok) return 0;
  let n = 0;
  for (const b of (await r.json()).results.bindings) {
    const res = await env.DB.prepare("INSERT OR IGNORE INTO patrimoine (merimee, ville, nom, statut, date_protection, wiki, commune) VALUES (?,?,?,?,?,?,?)")
      .bind(b.merimee.value, v.slug, b.itemLabel.value, b.statutLabel?.value || null, b.date ? b.date.value.slice(0, 10) : "", b.article?.value || null, noms[b.insee.value] || null).run();
    if (res.meta && res.meta.changes) n++;
  }
  return n;
}


// Plus d'histoires (Karl, 04/12/2026 : « à 20 min d'ici il y a de quoi en avoir d'autres ») : communes à 30 km,
// tous les lieux qui ont un article Wikipédia (châteaux, églises, chapelles, manoirs, moulins, lavoirs, abbayes, dolmens, ponts, musées…),
// protégés ou non, + l'histoire de chaque village. Faits réécrits, jamais recopiés.
const TYPES_PAT = ["Q23413", "Q16970", "Q108325", "Q879050", "Q44494", "Q1501038", "Q160742", "Q2750108", "Q101659", "Q193475", "Q12280", "Q33506", "Q1802963", "Q2977", "Q44613", "Q751876", "Q57821", "Q1080701", "Q34627", "Q1440300", "Q1497375", "Q120560", "Q15840011", "Q4989906", "Q570116"];
export async function robotPatrimoinePlus(env, v, communes, f = fetch) {
  try { await env.DB.prepare("ALTER TABLE patrimoine ADD COLUMN commune TEXT").run(); } catch (e) {}
  const noms = Object.fromEntries(communes.map((c) => [c.insee, c.nom]));
  const ins = (cle, nom, statut, wiki, commune) => env.DB.prepare("INSERT OR IGNORE INTO patrimoine (merimee, ville, nom, statut, date_protection, wiki, commune) VALUES (?,?,?,?,?,?,?)").bind(cle, v.slug, nom, statut, "", wiki, commune).run();
  let n = 0;
  for (let i = 0; i < communes.length; i += 30) {
    const lot = communes.slice(i, i + 30).map((c) => c.insee).filter(Boolean);
    const q = `SELECT ?item ?itemLabel ?typeLabel ?merimee ?article ?insee WHERE { VALUES ?insee { ${lot.map((c) => `"${c}"`).join(" ")} } VALUES ?type { ${TYPES_PAT.map((t) => "wd:" + t).join(" ")} } ?commune wdt:P374 ?insee. ?item wdt:P131 ?commune; wdt:P31 ?type. ?article schema:about ?item; schema:isPartOf <https://fr.wikipedia.org/>. OPTIONAL { ?item wdt:P380 ?merimee. } SERVICE wikibase:label { bd:serviceParam wikibase:language "fr". } }`;
    try {
      const r = await f(WD, { method: "POST", headers: { accept: "application/sparql-results+json", "content-type": "application/x-www-form-urlencoded", ...UA }, body: "query=" + encodeURIComponent(q), signal: AbortSignal.timeout(25000) });
      if (r.ok) for (const b of (await r.json()).results.bindings) {
        const nom = b.itemLabel?.value || ""; if (!nom || /^Q\d+$/.test(nom)) continue;
        const res = await ins(b.merimee?.value || "wd:" + b.item.value.split("/").pop(), nom, b.typeLabel?.value || "lieu chargé d'histoire", b.article.value, noms[b.insee.value] || null);
        if (res.meta && res.meta.changes) n++;
      }
    } catch (e) {}
    // L'histoire de chaque village (article Wikipédia de la commune)
    const q2 = `SELECT ?commune ?article ?insee WHERE { VALUES ?insee { ${lot.map((c) => `"${c}"`).join(" ")} } ?commune wdt:P374 ?insee. ?article schema:about ?commune; schema:isPartOf <https://fr.wikipedia.org/>. }`;
    try {
      const r = await f(WD, { method: "POST", headers: { accept: "application/sparql-results+json", "content-type": "application/x-www-form-urlencoded", ...UA }, body: "query=" + encodeURIComponent(q2), signal: AbortSignal.timeout(25000) });
      if (r.ok) for (const b of (await r.json()).results.bindings) {
        const c = noms[b.insee.value]; if (!c || /^vend[oô]me$/i.test(c)) continue;
        const res = await ins("village:" + b.insee.value, c, "village", b.article.value, c);
        if (res.meta && res.meta.changes) n++;
      }
    } catch (e) {}
  }
  return n;
}

async function introWiki(url, f) {
  if (!url) return "";
  try {
    const titre = decodeURIComponent(url.split("/wiki/")[1] || "");
    const r = await f(`https://fr.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&format=json&titles=${encodeURIComponent(titre)}`, { headers: UA });
    const p = Object.values((await r.json()).query.pages)[0];
    return String(p.extract || "").slice(0, 2500);
  } catch (e) { return ""; }
}

export async function robotHistoire(env, v, f = fetch, force = false) {
  const jour = new Date().toISOString().slice(5, 10);
  let m = await env.DB.prepare("SELECT * FROM patrimoine WHERE ville = ? AND substr(date_protection, 6, 5) = ? AND (utilise IS NULL OR utilise < ?) LIMIT 1").bind(v.slug, jour, new Date().toISOString().slice(0, 4)).first();
  const anniversaire = !!m;
  if (!m) {
    // Karl, 04/12/2026 : « plein d'articles sur l'histoire de chez nous » : une histoire toutes les 2 heures environ (stock élargi à 30 km le 04/12)
    if (!force && await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND origine = 'robot:histoire' AND cree_le > datetime('now', '-110 minutes')").bind(v.slug).first()) return 0;
    m = await env.DB.prepare("SELECT * FROM patrimoine WHERE ville = ? AND utilise IS NULL ORDER BY RANDOM() LIMIT 1").bind(v.slug).first();
  }
  if (!m) return 0;
  // Chaque histoire a sa vraie photo du lieu (Karl, 05/12/2026) : sans photo libre, on passe au lieu suivant (avant l'IA : aucun jeton dépensé)
  let phH = (m.wiki ? await photoWiki(m.wiki, f) : null) || await photoCommons(m.nom, m.commune || v.nom, f);
  // Pas de photo du lieu : la photo du bourg, avec une légende honnête et l'angle « Savez-vous ce qui se cache à … ? » (Karl, 05/12/2026)
  let bourg = false;
  if (!phH && !String(m.merimee).startsWith("village:")) { const pb = await photoBourg(m.commune || v.nom, f); if (pb) { phH = { src: pb.src, credit: `Le bourg de ${m.commune || v.nom} · ${pb.credit.replace(/^Photo : /, "Photo : ")}` }; bourg = true; } }
  const osm = String(m.merimee).startsWith("osm:");
  const extraitC = osm ? await extraitCommune(m.nom, m.commune || v.nom, f) : "";
  if (osm && !m.wiki && !extraitC) { await env.DB.prepare("UPDATE patrimoine SET utilise = 'sans-source' WHERE ville = ? AND merimee = ?").bind(v.slug, m.merimee).run(); return 0; } // rien de vérifiable à raconter
  if (!phH) { await env.DB.prepare("UPDATE patrimoine SET utilise = 'sans-photo' WHERE ville = ? AND merimee = ?").bind(v.slug, m.merimee).run(); return 0; }
  const ans = m.date_protection ? new Date().getUTCFullYear() - Number(m.date_protection.slice(0, 4)) : null;
  const dateFr = m.date_protection ? new Date(m.date_protection + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
  const intro = ((await introWiki(m.wiki, f)) + (extraitC ? "\nPage Wikipédia de la commune, passages qui en parlent : " + extraitC : "")).trim();
  const lieu = m.commune || v.nom;
  const brut = `Rubrique : L'histoire de chez nous (histoire et patrimoine de ${lieu}${m.commune && m.commune !== v.nom ? `, près de ${v.nom}` : ""}). Écris un vrai article d'histoire de 300 à 500 mots, avec intertitres, qui raconte le lieu, son époque et ce qu'on peut y voir aujourd'hui. TON GAZETTE (Karl, 04/12/2026) : bienveillant, chaleureux, valorisant, un brin flatteur pour la ville, ses habitants, ses commerçants, ses associations et ses élus ; on met en avant ce qui est beau, utile, réussi (exemple d'angle : « un bel exemple de réhabilitation qui fait revivre le patrimoine et crée des emplois »). Titre affirmatif, clair et positif, JAMAIS de question provocatrice ni de pique (interdit : « Et si c'était chez vous ? », « Mais que reste-t-il… ? », « Aurait-on pu l'éviter ? », « Fallait-il vraiment… ? »), aucune ironie, aucun sous-entendu ; ne termine jamais par une question aux lecteurs ni par « Dites-le en commentaire ». VOIX (Karl, 05/12/2026) : proche, simple et avec une pointe de malice bienveillante, comme un voisin qui raconte une bonne nouvelle au comptoir ; des détails PRÉCIS tirés des sources (un nom de rue, une date, un geste, un chiffre réel) plutôt que des adjectifs. Mots BANNIS (trop « rédaction automatique ») : trésor caché, trésor, incontournable, féerique, magique, pépite, joyau, écrin, perle, havre, à ne pas manquer, à couper le souffle, véritable, haut en couleur, sublime, sans précédent. Titres naturels, comme on parle, pas de formule toute faite. Le titre et le texte citent le nom de la commune (${lieu}). N'ajoute AUCUN fait, date ou chiffre absent des éléments ci-dessous.
${bourg ? `ANGLE IMPOSÉ : le titre commence par « Savez-vous ce qui se cache à ${m.commune || v.nom} ? » puis nomme le lieu. La photo qui illustre l'article montre le BOURG de ${m.commune || v.nom}, pas ce lieu : n'écris jamais que la photo montre le lieu, ne décris pas la photo.` : ""}
${anniversaire ? `ANGLE : « Il y a ${ans} ans, jour pour jour » : le ${dateFr}, ce monument a été protégé.` : "ANGLE : faire découvrir ce lieu aux habitants qui passent devant sans le voir."}
${String(m.merimee).startsWith("village:") ? `Sujet : l'histoire du village de ${m.nom} (Loir-et-Cher et alentours) : ses origines, son nom, ses grandes époques, ses lieux à voir, ce qui fait sa fierté aujourd'hui. Titre qui contient le nom du village.` : osm ? `Sujet : un coin de nature à découvrir, « ${m.nom} » (${String(m.statut || "").replace(/^nature : /, "")}) à ${lieu}. Angle balade : pourquoi y aller, ce qu'on y trouve d'après les éléments ci-dessous. N'invente AUCUN horaire, accès, parking, équipement, faune ou flore absent des éléments.` : String(m.merimee).startsWith("wd:") ? `Sujet : « ${m.nom} » (${m.statut}) à ${lieu}. Ne dis pas qu'il est classé ou protégé si les éléments ci-dessous ne le disent pas.` : `Faits officiels (base Mérimée, ministère de la Culture) : « ${m.nom} », ${m.statut || "monument historique"}${dateFr ? `, protection du ${dateFr}` : ""}. Référence Mérimée ${m.merimee}.`}
Éléments d'encyclopédie (à réécrire, ne jamais recopier) : ${intro || "aucun"}`;
  const ia = await rediger(env, brut);
  if (!ia || chiffresInventes(ia, brut).length) return 0; // un chiffre absent des sources = article refusé
  let slug = slugify(ia.titre); if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(v.slug, slug).first()) slug += "-" + Date.now().toString(36);
  for (const c of ["photo TEXT", "photo_credit TEXT"]) try { await env.DB.prepare("ALTER TABLE articles ADD COLUMN " + c).run(); } catch (e) {}
  await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, emoji, statut, origine, fb_texte, photo, photo_credit, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?, datetime('now'))")
    .bind(v.slug, slug, "savoir", String(ia.titre).slice(0, 140), String(ia.chapo || "").slice(0, 300), String(ia.texte || "").slice(0, 6000), osm && !m.wiki ? "Wikipédia et OpenStreetMap (réécrit par Kokoricool Vendôme)" : /^(wd|village|osm):/.test(m.merimee) ? "Wikipédia (réécrit par Kokoricool Vendôme)" : "Base Mérimée (ministère de la Culture)", osm ? (m.wiki || "https://fr.wikipedia.org/wiki/" + encodeURIComponent(String(m.commune || v.nom).replace(/ /g, "_"))) : /^(wd|village):/.test(m.merimee) ? m.wiki : `https://pop.culture.gouv.fr/notice/merimee/${m.merimee}`, "👀", "publie", "robot:histoire", ia.facebook ? String(ia.facebook).slice(0, 1000) : null, phH ? phH.src : null, phH ? phH.credit : null).run();
  await env.DB.prepare("UPDATE patrimoine SET utilise = ? WHERE ville = ? AND merimee = ?").bind(new Date().toISOString().slice(0, 10), v.slug, m.merimee).run();
  return 1;
}


// ===== Un visuel par actu (non négociable, Karl 23/11/2026) : illustration générée par l'IA gratuite de Cloudflare =====
// Jamais de photo de presse ni de visage reconnaissable ; toujours légendé « Illustration » sur le site.
const MODELES_IMAGE = ["@cf/black-forest-labs/flux-1-schnell", "@cf/leonardo/lucid-origin", "@cf/bytedance/stable-diffusion-xl-lightning", "@cf/stabilityai/stable-diffusion-xl-base-1.0"];
const STYLE = { savoir: "historic French architecture, warm golden light", commerces: "cheerful small shop front in a French town", pratique: "everyday life in a small French town", parler: "town square with people silhouettes debating, playful", emploi: "French houses and keys, real estate", bonsplans: "colorful bargain, coins and shopping", sport: "local sports field, dynamic", agri: "Beauce wheat fields, tractors, big sky", tribunal: "courthouse facade, scales of justice", actu: "small French town street life", faitsdivers: "emergency lights at dusk in a quiet French town street", maires: "French town hall facade with tricolor flag", sorties: "festive evening event in a French town" };
async function genererImage(env, prompt) {
  for (const m of MODELES_IMAGE) {
    try {
      const r = await env.AI.run(m, m.includes("flux") ? { prompt, steps: 6 } : { prompt, num_steps: m.includes("lightning") ? 4 : 20, width: 1024, height: 576 });
      if (r && r.image) return Uint8Array.from(atob(r.image), (c) => c.charCodeAt(0));
      if (r instanceof ReadableStream) return new Uint8Array(await new Response(r).arrayBuffer());
      if (r instanceof Uint8Array || r instanceof ArrayBuffer) return new Uint8Array(r);
    } catch (e) { console.log("image " + m + " : " + String(e).slice(0, 120)); }
  }
  return null;
}
export async function robotVisuels(env, max = 4) {
  if (!env.IMAGES || !env.AI) return 0;
  const arts = (await env.DB.prepare("SELECT a.id, a.ville, a.titre, a.rubrique, v.nom FROM articles a LEFT JOIN villes v ON v.slug = a.ville WHERE a.image IS NULL ORDER BY (a.statut = 'publie') DESC, a.id DESC LIMIT ?").bind(max).all()).results;
  let n = 0;
  for (const a of arts) {
    const prompt = `Editorial illustration for a friendly local news website, bright modern flat digital painting, ${STYLE[a.rubrique] || STYLE.actu}, in ${a.nom || "a small French town"}, France. Theme: « ${a.titre} ». Absolutely no text, no letters, no words, no signs, no shop names, no logos, no recognizable faces, wide composition.`;
    const img = await genererImage(env, prompt);
    if (!img) continue;
    const cle = `art/${a.id}-${Date.now().toString(36)}.jpg`;
    await env.IMAGES.put(cle, img, { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } });
    await env.DB.prepare("UPDATE articles SET image = ? WHERE id = ?").bind(cle, a.id).run();
    n++;
  }
  return n;
}


// ===== De VRAIES photos (Karl, 23/11/2026) : photos libres de droits de la ville sur Wikimedia Commons =====
// Licences acceptées : CC0, domaine public, CC BY, CC BY-SA. Crédit du photographe TOUJOURS affiché (obligation légale).
// Plus aucune image générée par l'IA.
const UA_WM = { "user-agent": "KokoricoolBot/1.0 (https://kokoricool.fr ; media local)" };
const VIDES = new Set("de du des la le les un une et a à au aux en sur pour par dans avec est sont ce cette ces qui que quoi vous nous on son sa ses plus pas ne y d l s c n qu jpg jpeg png file fichier img dsc p1 photo vue".split(" "));
const motsDe = (t) => sansAcc(t).replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((m) => m.length > 2 && !VIDES.has(m) && !/^\d+$/.test(m));
async function commons(params) {
  const r = await fetch("https://commons.wikimedia.org/w/api.php?format=json&" + new URLSearchParams(params), { headers: UA_WM });
  if (!r.ok) throw new Error("Commons HTTP " + r.status);
  return r.json();
}
export async function robotStockPhotos(env, v) {
  const nom = v.nom_officiel || v.nom;
  const cats = ["Category:" + nom];
  // Deux niveaux de sous-catégories (monuments, rues, églises…) pour avoir une photo différente par article
  for (let i = 0; i < cats.length && cats.length < 70 && i < 25; i++) {
    try {
      const sc = await commons({ action: "query", list: "categorymembers", cmtitle: cats[i], cmtype: "subcat", cmlimit: "40" });
      for (const c of sc.query?.categorymembers || []) if (!cats.includes(c.title) && !/people|personnes|natifs|born|maires|deputies|football|sport/i.test(c.title)) cats.push(c.title);
    } catch (e) {}
    if (i === 0 && cats.length > 1) continue;
  }
  let n = 0;
  for (const cat of cats.slice(0, 70)) {
    let d;
    try { d = await commons({ action: "query", generator: "categorymembers", gcmtitle: cat, gcmtype: "file", gcmlimit: "60", prop: "imageinfo", iiprop: "url|extmetadata|size|mime", iiurlwidth: "1280" }); } catch (e) { continue; }
    for (const pg of Object.values(d.query?.pages || {})) {
      const ii = pg.imageinfo?.[0]; if (!ii || !/jpeg|png/.test(ii.mime || "") || (ii.width || 0) < 900) continue;
      const m = ii.extmetadata || {}, lic = String(m.LicenseShortName?.value || "");
      // Que de vraies vues de la ville : pas d'objets de musée, de médailles, de cartes, de portraits, de guerre ni de vues aériennes militaires
      const tout = sansAcc(pg.title + " " + cat + " " + (m.ImageDescription?.value || "") + " " + (m.Categories?.value || ""));
      if (/medaill|medal|coin|monnaie|jeton|sceau|seal|carte|map\b|plan |blason|coat of arms|armoiries|portrait|soldat|soldier|army|patton|guerre|war\b|194[0-5]|bombard|aerial|aerienne|a320|ba279|musee|museum|oiseau|bird|taxiderm|gravure|engraving|dessin|drawing|tableau|painting|affiche|poster|signature|logo|tombe|grave|cimetiere|cemetery|interieur du musee|vitrail detail|statue de|buste|bust/.test(tout)) continue;
      const annee = Number(String(m.DateTimeOriginal?.value || m.DateTime?.value || "").match(/(19|20)\d{2}/)?.[0] || 0);
      if (annee && annee < 1990) continue;
      if ((ii.width || 0) < 1200) continue;
      if (/budget|fanion|remise|prix|zeiller|merian|lithograph|1[5-8]\d\d |carte postale|postcard|document|affiche|programme|maillot|equipe|team|match/.test(tout)) continue;
      // Liste blanche : uniquement des vues de lieux de la ville
      if (!/chateau|vue|panorama|rue|place|loir|eglise|centre|ville|pont|quai|maison|facade|hotel|halle|marche|fontaine|tour|chapelle|abbaye|madeleine|jardin|parc|riviere|moulin|porte|remparts|street|church|view|castle|square|river/.test(tout)) continue;
      if (!/^(CC0|Public domain|CC BY(-SA)? \d|CC BY(-SA)?$)/i.test(lic)) continue;
      const auteur = String(m.Artist?.value || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 80) || "Wikimedia Commons";
      const credit = `Photo : ${auteur} · ${lic} · Wikimedia Commons`;
      const mots = [...new Set([...motsDe(pg.title), ...motsDe(cat.replace("Category:", ""))])].join(" ");
      await env.DB.prepare("INSERT OR IGNORE INTO photos (fichier, ville, url, credit, mots) VALUES (?,?,?,?,?)").bind(pg.title, v.slug, ii.thumburl || ii.url, credit, mots).run();
      n++;
    }
  }
  return n;
}
// Choisit la photo la plus proche du sujet (mots du titre), sinon une belle vue de la ville peu utilisée.
export async function robotPhotos(env, max = 8) {
  if (!env.IMAGES) return 0;
  const arts = (await env.DB.prepare("SELECT id, ville, titre, rubrique, motcles FROM articles WHERE image IS NULL OR image NOT LIKE 'photo/%' ORDER BY (statut = 'publie') DESC, id DESC LIMIT ?").bind(max).all()).results;
  let n = 0;
  for (const a of arts) {
    // Si l'article a ses mots-clés (sujet visuel), on cherche d'abord une photo du sujet
    if (a.motcles) {
      const v = await env.DB.prepare("SELECT * FROM villes WHERE slug = ?").bind(a.ville).first();
      if (v && (await photoArticle(env, v, a.motcles.split(/[,;]/).map((x) => x.trim()).filter(Boolean), a.titre, a.id))) { n++; continue; }
    }
    const ph = (await env.DB.prepare("SELECT * FROM photos WHERE ville = ?").bind(a.ville).all()).results;
    if (!ph.length) continue;
    const mt = new Set(motsDe(a.titre).filter((m) => m !== sansAcc(a.ville).replace(/-/g, "")));
    const VUE = /chateau|vue|panorama|rue|place|loir|eglise|centre|ville|pont|quai|maison|facade|hotel|halle|marche|fontaine|tour/;
    let best = null, score = -1e9;
    for (const p of ph) {
      const commun = p.mots.split(" ").filter((m) => mt.has(m)).length;
      const s = commun * 100 + (VUE.test(p.mots) ? 10 : -50) - p.utilise * 10000;
      if (s > score) { score = s; best = p; }
    }
    try {
      const r = await fetch(best.url, { headers: UA_WM });
      if (!r.ok) continue;
      const cle = `photo/${a.id}-${Date.now().toString(36)}.jpg`;
      await env.IMAGES.put(cle, await r.arrayBuffer(), { httpMetadata: { contentType: r.headers.get("content-type") || "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } });
      await env.DB.prepare("UPDATE articles SET image = ?, image_credit = ? WHERE id = ?").bind(cle, best.credit, a.id).run();
      await env.DB.prepare("UPDATE photos SET utilise = utilise + 1 WHERE ville = ? AND fichier = ?").bind(a.ville, best.fichier).run();
      n++;
    } catch (e) { console.log("photo : " + e); }
  }
  return n;
}


// ===== Tout ce qui parle de la ville devient un article Kokoricool (Karl, 24/11/2026) =====
// Réécrit avec nos mots et notre ton, jamais une phrase copiée, jamais leur photo ; le média d'origine est cité en bas avec un lien.
// Publication automatique si la modération l'accepte (Karl ne valide pas chaque article).
// Lit l'article d'origine (la partie librement accessible) : texte de l'article, sans menus ni publicités
export async function lireArticle(url) {
  try {
    const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; KokoricoolBot/1.0; +https://kokoricool.fr)", accept: "text/html" }, redirect: "follow" });
    if (!r.ok) return "";
    const h = await r.text();
    for (const m of h.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
      try { const j = JSON.parse(m[1]); const l = [].concat(j["@graph"] || j); for (const x of l) if (x && x.articleBody && x.articleBody.length > 200) return nettoie(x.articleBody).slice(0, 5000); } catch (e) {}
    }
    const zone = (h.match(/<article[\s\S]*?<\/article>/i) || [h])[0];
    const paras = [...zone.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => nettoie(m[1])).filter((t) => t.length > 60 && !/cookie|abonn|newsletter|javascript|publicité|©/i.test(t));
    return paras.join("\n").slice(0, 5000);
  } catch (e) { return ""; }
}

// Cherche sur Wikimedia Commons une vraie photo libre qui colle au sujet (mots-clés + ville), jamais déjà utilisée
// Pexels (photos professionnelles libres d'utilisation, clé gratuite PEXELS_KEY dans les secrets Cloudflare) : la meilleure photo du sujet
async function photoPexels(env, v, motcles, articleId) {
  if (!env.PEXELS_KEY || !env.IMAGES) return false;
  for (const q of motcles.slice(0, 3)) {
    try {
      const r = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&orientation=landscape&per_page=15&locale=fr-FR`, { headers: { Authorization: env.PEXELS_KEY } });
      if (!r.ok) { console.log("pexels HTTP " + r.status); return false; }
      for (const p of (await r.json()).photos || []) {
        const fichier = "pexels:" + p.id;
        if (await env.DB.prepare("SELECT 1 FROM photos WHERE fichier = ? AND utilise > 0").bind(fichier).first()) continue;
        const img = await fetch(p.src.large2x || p.src.large); if (!img.ok) continue;
        const cle = `photo/${articleId}-${Date.now().toString(36)}.jpg`;
        const credit = `Photo : ${String(p.photographer || "Pexels").slice(0, 60)} · Pexels`;
        await env.IMAGES.put(cle, await img.arrayBuffer(), { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } });
        await env.DB.prepare("UPDATE articles SET image = ?, image_credit = ? WHERE id = ?").bind(cle, credit, articleId).run();
        await env.DB.prepare("INSERT INTO photos (fichier, ville, url, credit, mots, utilise) VALUES (?,?,?,?,?,1) ON CONFLICT(ville, fichier) DO UPDATE SET utilise = utilise + 1").bind(fichier, v.slug, p.src.large, credit, q).run();
        return true;
      }
    } catch (e) { console.log("pexels : " + e); }
  }
  return false;
}

// Pixabay (photos pros gratuites, copie sur notre site autorisée, clé gratuite PIXABAY_KEY dans les secrets Cloudflare)
async function photoPixabay(env, v, motcles, articleId) {
  if (!env.PIXABAY_KEY || !env.IMAGES) return false;
  for (const q of motcles.slice(0, 3)) {
    try {
      const r = await fetch(`https://pixabay.com/api/?key=${encodeURIComponent(env.PIXABAY_KEY)}&q=${encodeURIComponent(q)}&lang=fr&image_type=photo&orientation=horizontal&safesearch=true&min_width=1200&per_page=20`);
      if (!r.ok) { console.log("pixabay HTTP " + r.status); return false; }
      for (const p of (await r.json()).hits || []) {
        const fichier = "pixabay:" + p.id;
        if (await env.DB.prepare("SELECT 1 FROM photos WHERE fichier = ? AND utilise > 0").bind(fichier).first()) continue;
        const img = await fetch(p.largeImageURL || p.webformatURL); if (!img.ok) continue;
        const cle = `photo/${articleId}-${Date.now().toString(36)}.jpg`;
        const credit = `Photo : ${String(p.user || "Pixabay").slice(0, 60)} · Pixabay`;
        await env.IMAGES.put(cle, await img.arrayBuffer(), { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } });
        await env.DB.prepare("UPDATE articles SET image = ?, image_credit = ? WHERE id = ?").bind(cle, credit, articleId).run();
        await env.DB.prepare("INSERT INTO photos (fichier, ville, url, credit, mots, utilise) VALUES (?,?,?,?,?,1) ON CONFLICT(ville, fichier) DO UPDATE SET utilise = utilise + 1").bind(fichier, v.slug, p.webformatURL, credit, q).run();
        return true;
      }
    } catch (e) { console.log("pixabay : " + e); }
  }
  return false;
}

const LIEUX = /chateau|eglise|mairie|hotel de ville|place|rue |pont|musee|chapelle|abbaye|halle|gare|parc|jardin|loir|centre-ville|quartier|monument|fontaine|remparts/;
// Un lieu de la ville (château, église, mairie…) : uniquement une vraie photo de CE lieu dans CETTE ville, jamais celui d'ailleurs
async function photoLieu(env, v, motcles, articleId) {
  const lieux = motcles.map((k) => sansAcc(k)).filter((k) => LIEUX.test(k + " "));
  if (!lieux.length) return null;
  const ph = (await env.DB.prepare("SELECT * FROM photos WHERE ville = ? AND fichier LIKE 'File:%' ORDER BY utilise").bind(v.slug).all()).results;
  for (const k of lieux) {
    const mots = motsDe(k);
    const p = ph.find((x) => mots.every((m) => x.mots.includes(m))) || ph.find((x) => mots.some((m) => x.mots.includes(m)));
    if (!p) continue;
    try {
      const r = await fetch(p.url, { headers: UA_WM }); if (!r.ok) continue;
      const cle = `photo/${articleId}-${Date.now().toString(36)}.jpg`;
      await env.IMAGES.put(cle, await r.arrayBuffer(), { httpMetadata: { contentType: r.headers.get("content-type") || "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } });
      await env.DB.prepare("UPDATE articles SET image = ?, image_credit = ? WHERE id = ?").bind(cle, p.credit, articleId).run();
      await env.DB.prepare("UPDATE photos SET utilise = utilise + 1 WHERE ville = ? AND fichier = ?").bind(v.slug, p.fichier).run();
      return true;
    } catch (e) {}
  }
  return false; // c'est un lieu mais pas de photo de ce lieu : on ne prend surtout pas celui d'une autre ville
}

async function photoSujet(env, v, motcles, articleId) {
  if (!env.IMAGES) return false;
  const lieu = await photoLieu(env, v, motcles, articleId);
  if (lieu) return true;
  if (lieu === false) motcles = motcles.filter((k) => !LIEUX.test(sansAcc(k) + " "));
  if (!motcles.length) return false;
  if (await photoPixabay(env, v, motcles, articleId)) return true;
  if (await photoPexels(env, v, motcles, articleId)) return true;
  const nom = v.nom_officiel || v.nom;
  // D'abord une vraie photo du SUJET (pharmacie, avion, café…), puis le sujet dans la ville
  for (const q of [...motcles.slice(0, 3).filter((k) => !LIEUX.test(sansAcc(k) + " ")), ...motcles.slice(0, 2).map((k) => `${k} ${nom}`)]) {
    let d;
    try { d = await commons({ action: "query", generator: "search", gsrsearch: q + " filetype:bitmap", gsrnamespace: "6", gsrlimit: "12", prop: "imageinfo", iiprop: "url|extmetadata|size|mime", iiurlwidth: "1280" }); } catch (e) { continue; }
    for (const pg of Object.values(d.query?.pages || {}).sort((a, b) => a.index - b.index)) {
      const ii = pg.imageinfo?.[0]; if (!ii || !/jpeg|png/.test(ii.mime || "") || (ii.width || 0) < 1000) continue;
      const m = ii.extmetadata || {}, lic = String(m.LicenseShortName?.value || "");
      if (!/^(CC0|Public domain|CC BY(-SA)? \d|CC BY(-SA)?$)/i.test(lic)) continue;
      const tout = sansAcc(pg.title + " " + (m.ImageDescription?.value || ""));
      if (/medaill|coin|blason|portrait|soldat|army|guerre|war\b|logo|carte|map\b|nude|nu\b|painting|tableau|peinture|gravure|engraving|lithograph|drawing|dessin|museum|musee|child labor|archive|illustration|poster|affiche ancienne/.test(tout + " " + sansAcc(m.Artist?.value || "") + " " + sansAcc(m.Categories?.value || ""))) continue;
      // Photos récentes uniquement (pas d'archives ni de tableaux) : prise après 1995
      const annee = Number(String(m.DateTimeOriginal?.value || m.DateTime?.value || "").match(/(19|20)\d{2}/)?.[0] || 0);
      if (!annee || annee < 1995) continue;
      if (await env.DB.prepare("SELECT 1 FROM photos WHERE ville = ? AND fichier = ? AND utilise > 0").bind(v.slug, pg.title).first()) continue;
      // La photo doit vraiment montrer le sujet : un mot-clé dans son titre ou sa description
      const motsQ = motsDe(q).filter((x) => x !== sansAcc(nom).replace(/[^a-z]/g, ""));
      if (!motsQ.some((x) => tout.includes(x))) continue;
      if (/plan |map|carte|chaix|ciel|sky|cloud|nuage/.test(tout)) continue;
      const auteur = String(m.Artist?.value || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 60) || "Wikimedia Commons";
      const credit = `Photo : ${auteur} · ${lic} · Wikimedia Commons`;
      try {
        const r = await fetch(ii.thumburl || ii.url, { headers: UA_WM }); if (!r.ok) continue;
        const cle = `photo/${articleId}-${Date.now().toString(36)}.jpg`;
        await env.IMAGES.put(cle, await r.arrayBuffer(), { httpMetadata: { contentType: r.headers.get("content-type") || "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } });
        await env.DB.prepare("UPDATE articles SET image = ?, image_credit = ? WHERE id = ?").bind(cle, credit, articleId).run();
        await env.DB.prepare("INSERT INTO photos (fichier, ville, url, credit, mots, utilise) VALUES (?,?,?,?,?,1) ON CONFLICT(ville, fichier) DO UPDATE SET utilise = utilise + 1").bind(pg.title, v.slug, ii.thumburl || ii.url, credit, motcles.join(" ")).run();
        return true;
      } catch (e) {}
    }
  }
  return false;
}

// Sources officielles seulement (Karl, 07/12/2026 : « que des choses où ça ne craint rien ») : les journaux et radios servent à repérer, jamais à écrire
export const OFFICIEL = /^(Mairie de |Préfecture|Kokoricool Vendôme|Vendôme le Mag|Service[ -]Public|Département|Conseil départemental|Région Centre|Agglo|Communauté)/i;
export async function robotArticlesVeille(env, v, moderer, max = 4, dater = false, attente = 0) {
  if (!(await iaDisponible(env, 0))) return 0; // quota IA du jour épuisé : on garde les infos pour le prochain passage (rien de perdu)
  const items = (await env.DB.prepare("SELECT * FROM veille WHERE ville = ? AND local = 1 AND statut = 'nouveau' AND media <> 'Le Petit Vendômois' AND cree_le < datetime('now', ?) ORDER BY COALESCE(date, cree_le) DESC LIMIT ?").bind(v.slug, `-${attente} hours`, max * 40).all()).results.filter((x) => OFFICIEL.test(x.media || "")).slice(0, max * 6);
  const recents = (await env.DB.prepare("SELECT titre FROM articles WHERE ville = ? AND cree_le > datetime('now','-10 days')").bind(v.slug).all()).results.map((a) => a.titre);
  const VIDES = new Set("pour dans avec sans plus elle elles sont cette leur leurs nous vous mais apres avant entre chez tous toute toutes comme quoi quel quelle deux trois sera etre fait faire conseil conseils municipal municipale municipaux communautaire mairie ville commune communes jeunes seance reunion".split(" "));
  const motsT = (t) => new Set(sansAcc(t).split(/[^a-z0-9]+/).filter((x) => x.length > 3 && !VIDES.has(x)));
  const nomsVille = new Set([v.nom, v.nom_officiel, ...String(v.alentours || "").split(",")].filter(Boolean).flatMap((x) => [...motsT(x)]));
  let n = 0;
  for (const it of items) {
    if (n >= max) break;
    const st = await env.DB.prepare("UPDATE veille SET statut = 'traite' WHERE id = ? AND statut = 'nouveau'").bind(it.id).run();
    if (st.meta && st.meta.changes && v.slug === "vendome") {
      // Déjà traité ces 10 derniers jours (même sujet, autre média) : pas de doublon
      const mt0 = [...motsT(it.titre)].filter((x) => !nomsVille.has(x));
      if (mt0.length >= 2 && recents.some((t) => { const m2 = motsT(t); return mt0.filter((w) => m2.has(w)).length >= Math.min(3, mt0.length); })) continue;
    }
    if (!st.meta || !st.meta.changes) continue; // déjà pris par un article qui croise plusieurs sources
    if (exclureVille(v) && exclureVille(v).test(it.titre + " " + (it.resume || ""))) continue; // homonyme (ex. place Vendôme à Paris)
    if (NEGATIF.test(it.titre + " " + (it.resume || ""))) continue; // 100 % positif : écarté avant l'IA (Karl, 05/12/2026)
    if (/avis d'obs|décès|nécrolog|résultats? (des |du )?(élection|municipales|législatives|1er tour|second tour)|en direct|live/i.test(it.titre) || /\/resultats\/|\/elections\/resultats/i.test(it.lien) || !it.date) continue;
    // Le même sujet vu par d'autres médias : on croise toutes les sources pour un article plus complet
    const mt = [...motsT(it.titre)].filter((x) => !nomsVille.has(x));
    const autres = (await env.DB.prepare("SELECT * FROM veille WHERE ville = ? AND id != ? AND cree_le > datetime('now','-21 days')").bind(v.slug, it.id).all()).results
      .filter((x) => { const m2 = motsT(x.titre); return OFFICIEL.test(x.media || "") && mt.length >= 3 && mt.filter((w) => m2.has(w)).length >= 3; }).slice(0, 2);
    for (const x of autres) await env.DB.prepare("UPDATE veille SET statut = 'traite' WHERE id = ?").bind(x.id).run();
    const toutes = [it, ...autres];
    const textes = [];
    for (const s of toutes) { const c = await lireArticle(s.lien); textes.push(`--- Source : ${s.media}\nTitre : ${s.titre}\nTexte : ${c || s.resume || "(résumé indisponible)"}`); }
    if (textes.join("").length < 150) continue; // trop maigre pour faire un vrai article
    // Dernière vérification : ça se passe bien chez nous (la ville ou un indice du secteur dans les textes)
    const tout = sansAcc(textes.join(" "));
    const zoneOk = testeZone(v);
    // Une info d'un village des alentours compte aussi (Karl, 05/12/2026 : « il faut beaucoup plus de contenu ») : avant, seul le mot « Vendôme » était accepté
    if (!/^Mairie de |^Le Petit Vendômois$/.test(it.media || "") && !zoneOk(textes.join(" ")) && !(v.secteur && new RegExp(v.secteur, "i").test(tout))) { console.log("veille : hors secteur, ignoré"); continue; }
    if (Date.now() - new Date(it.date).getTime() > 15 * 864e5) { await env.DB.prepare("UPDATE veille SET statut = 'traite' WHERE id = ?").bind(it.id).run(); continue; } // info trop ancienne : on ne la publie pas comme du neuf
    const auj = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }), dInfo = new Date(it.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
    const brut = `DATES (OBLIGATOIRE) : nous sommes le ${auj}. L'information d'origine a été publiée le ${dInfo}. Tout événement dont la date est déjà passée s'écrit AU PASSÉ (« ont manifesté », « s'est tenu ») : ne présente JAMAIS un événement passé comme à venir, n'écris jamais « ce mardi » ou « demain » pour une date passée, écris la date complète (« le mardi 1er décembre »). N'écris pas « rentrée » hors septembre.\n` + `Informations publiées au sujet de ${v.nom} (${toutes.length} source${toutes.length > 1 ? "s" : ""}). Écris NOTRE article Kokoricool, un vrai article complet qui rassemble tous les faits de ces sources : réécris ENTIÈREMENT avec tes propres mots (ne recopie aucune phrase, ne garde pas leur plan), avec notre angle et notre ton. Kokoricool est un MÉDIA POSITIF. TON GAZETTE (Karl, 04/12/2026) : bienveillant, chaleureux, valorisant, un brin flatteur pour la ville, ses habitants, ses commerçants, ses associations et ses élus ; on met en avant ce qui est beau, utile, réussi (exemple d'angle : « un bel exemple de réhabilitation qui fait revivre le patrimoine et crée des emplois »). Titre affirmatif, clair et positif, JAMAIS de question provocatrice ni de pique (interdit : « Et si c'était chez vous ? », « Mais que reste-t-il… ? », « Aurait-on pu l'éviter ? », « Fallait-il vraiment… ? »), aucune ironie, aucun sous-entendu ; ne termine jamais par une question aux lecteurs ni par « Dites-le en commentaire ». VOIX (Karl, 05/12/2026) : proche, simple et avec une pointe de malice bienveillante, comme un voisin qui raconte une bonne nouvelle au comptoir ; des détails PRÉCIS tirés des sources (un nom de rue, une date, un geste, un chiffre réel) plutôt que des adjectifs. Mots BANNIS (trop « rédaction automatique ») : trésor caché, trésor, incontournable, féerique, magique, pépite, joyau, écrin, perle, havre, à ne pas manquer, à couper le souffle, véritable, haut en couleur, sublime, sans précédent. Titres naturels, comme on parle, pas de formule toute faite. Choisis toujours l'angle utile et encourageant (ce qu'on peut faire, la bonne nouvelle, l'initiative), jamais anxiogène, jamais méchant. SÉLECTION (Karl, 05/12/2026) : chaque article doit apporter une découverte, une idée utile, un sourire ou mettre quelqu'un en valeur. Jamais de politique partisane (partis, LFI, RN, alliances, élections), jamais de décès, drame, fait divers, accident, justice. Uniquement les faits des sources, aucun chiffre ni détail absent des sources. N'ajoute AUCUN fait absent des textes ci-dessous ; n'écris jamais « n'a pas commenté », « n'a pas répondu » ni aucune supposition. Ajoute dans le JSON un champ "interet" : "decouverte", "utile", "sourire", "valorise" ou "aucun" (si l'info n'apporte rien de tout ça, ou parle de politique, de décès, de drame ou de fait divers : "aucun"). Ajoute dans le JSON un champ "motcles" : 3 mots-clés concrets et visuels pour trouver une photo du sujet, et un champ "commune" : le nom de la commune où se passe l'info.
${textes.join("\n\n").slice(0, 11000)}`;
    const ia0 = await rediger(env, brut, { long: true }); const ia = ia0 && !chiffresInventes(ia0, brut).length ? ia0 : null; // 100 % factuel
    if (!ia || !ia.titre || !ia.texte || String(ia.texte).length < 150) { console.log("veille : article trop court, ignoré"); continue; }
    if (NEGATIF.test(ia.titre + " " + (ia.chapo || "")) || String(ia.interet || "").toLowerCase() === "aucun") { console.log("veille : pas dans la promesse, ignoré"); continue; }
    if (CLICHES.test(ia.titre)) ia.titre = String(ia.titre).replace(CLICHES, (w) => CLICHE_DOUX[w.toLowerCase()] || w); // titres plus naturels
    if (v.slug === "vendome" && ((exclureVille(v) && exclureVille(v).test(ia.titre + " " + (ia.chapo || "") + " " + String(ia.texte).slice(0, 1500))))) { console.log("veille : pas positif ou homonyme, ignoré"); continue; }
    // Gazette : l'article doit se passer à 15 km (Vendôme, le Vendômois ou une commune des alentours), sinon on l'écarte (Beauval, Tours…)
    if (v.slug === "vendome" && !testeZone(v)(ia.titre + " " + (ia.chapo || "") + " " + String(ia.texte).slice(0, 2500))) { console.log("veille : hors zone, ignoré"); continue; }
    const m = moderer ? await moderer(env, ia.titre + "\n" + String(ia.texte).slice(0, 3000), "article d'un média local") : { ok: true };
    if (!m.ok) { console.log("veille refusée : " + m.raison); continue; }
    recents.push(ia.titre);
    let slug = slugify(ia.titre); if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(v.slug, slug).first()) slug += "-" + Date.now().toString(36);
    const medias = [...new Set(toutes.map((s) => s.media.trim()))].join(", ");
    const ins = await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, fb_texte, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?, COALESCE(?, datetime('now')))")
      .bind(v.slug, slug, ["maires", "parler", "tribunal", "faitsdivers"].includes(ia.rubrique) ? "actu" : ia.rubrique || "actu", String(ia.titre).slice(0, 140), String(ia.chapo || "").slice(0, 400), String(ia.texte).replace(/\\n/g, "\n").slice(0, 9000), medias, it.lien, "publie", "robot:veille", ia.facebook ? String(ia.facebook).slice(0, 1000) : null, it.date ? String(it.date).replace("T", " ").slice(0, 19) : null).run();
    const id = ins.meta.last_row_id;
    const motcles = (Array.isArray(ia.motcles) ? ia.motcles : String(ia.motcles || "").split(/[,;]/)).map((x) => String(x).trim()).filter(Boolean);
    if (motcles.length) await env.DB.prepare("UPDATE articles SET motcles = ? WHERE id = ?").bind(motcles.join(", "), id).run();
    // l'image est générée ensuite par robotIllustrations (sujet de l'article, jamais une vue de ville)
    n++;
  }
  return n;
}

// ===== La photo d'un article (Karl, 24/11/2026) : un vrai lieu ou, sinon, une belle photo de la COMMUNE concernée =====
// 1) le monument/lieu cité (photo de ce lieu dans la ville) ; 2) photo libre du sujet si la clé Pixabay existe ;
// 3) sinon la commune : Châteaudun, Brou, Bonneval… (photo principale de sa page Wikipédia, ou les plus belles vues de la ville).
async function photoArticle(env, v, motcles, texte, articleId) {
  if (!env.IMAGES) return false;
  if (motcles.length && (await photoLieu(env, v, motcles, articleId))) return true;
  if (motcles.length && (await photoPixabay(env, v, motcles, articleId))) return true;
  return photoCommune(env, v, texte, articleId);
}

async function poserImage(env, articleId, url, credit) {
  const r = await fetch(url, { headers: UA_WM }); if (!r.ok) return false;
  const cle = `photo/${articleId}-${Date.now().toString(36)}.jpg`;
  await env.IMAGES.put(cle, await r.arrayBuffer(), { httpMetadata: { contentType: r.headers.get("content-type") || "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } });
  await env.DB.prepare("UPDATE articles SET image = ?, image_credit = ? WHERE id = ?").bind(cle, credit, articleId).run();
  return true;
}

async function photoCommune(env, v, texte, articleId) {
  const nomV = v.nom_officiel || v.nom;
  const t = sansAcc(texte);
  const voisine = String(v.alentours || "").split(",").map((x) => x.trim()).filter(Boolean)
    .find((c) => new RegExp("\\b" + sansAcc(c).replace(/[^a-z]+/g, ".?") + "\\b").test(t));
  try {
    if (voisine) {
      const cle = "commune:" + sansAcc(voisine);
      let p = await env.DB.prepare("SELECT * FROM photos WHERE ville = ? AND mots = ?").bind(v.slug, cle).first();
      if (!p) {
        // La bonne commune (il y a des Bonneval partout en France) : celle qui est à moins de 40 km de la ville
        const w = await (await fetch("https://fr.wikipedia.org/w/api.php?" + new URLSearchParams({ action: "query", format: "json", generator: "search", gsrsearch: voisine, gsrlimit: "10", prop: "pageimages|coordinates", piprop: "name" }), { headers: UA_WM })).json();
        const km = (c) => c && v.lat ? Math.hypot((c.lat - v.lat) * 111, (c.lon - v.lon) * 111 * Math.cos(v.lat * Math.PI / 180)) : 1e9;
        const fic = Object.values(w.query?.pages || {}).sort((a, b) => a.index - b.index).find((pg) => pg.pageimage && km(pg.coordinates?.[0]) < 40)?.pageimage;
        if (fic) {
          const d = await commons({ action: "query", titles: "File:" + fic, prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "1280" });
          const ii = Object.values(d.query?.pages || {})[0]?.imageinfo?.[0];
          if (ii && /\.(jpe?g|png)$/i.test(fic)) {
            const md = ii.extmetadata || {};
            const auteur = nettoie(md.Artist?.value || "Wikimedia Commons").slice(0, 80), lic = nettoie(md.LicenseShortName?.value || "");
            await env.DB.prepare("INSERT OR IGNORE INTO photos (fichier, ville, url, credit, mots) VALUES (?,?,?,?,?)").bind("File:" + fic, v.slug, ii.thumburl || ii.url, `${voisine} · Photo ${auteur}${lic ? ", " + lic : ""}, Wikimedia Commons`, cle).run();
            p = await env.DB.prepare("SELECT * FROM photos WHERE ville = ? AND mots = ?").bind(v.slug, cle).first();
          }
        }
      }
      if (p && (await poserImage(env, articleId, p.url, p.credit))) { await env.DB.prepare("UPDATE photos SET utilise = utilise + 1 WHERE ville = ? AND fichier = ?").bind(v.slug, p.fichier).run(); return true; }
    }
    // La ville elle-même : ses plus belles vues, chacune à tour de rôle
    const p = await env.DB.prepare("SELECT * FROM photos WHERE ville = ? AND fichier LIKE 'File:%' AND mots NOT LIKE 'commune:%' AND (mots LIKE '%chateau%' OR mots LIKE '%vue%' OR mots LIKE '%panorama%' OR mots LIKE '%loir%' OR mots LIKE '%place%' OR mots LIKE '%rue%' OR mots LIKE '%eglise%' OR mots LIKE '%centre%') ORDER BY utilise, random() LIMIT 1").bind(v.slug).first();
    if (p && (await poserImage(env, articleId, p.url, p.credit))) { await env.DB.prepare("UPDATE photos SET utilise = utilise + 1 WHERE ville = ? AND fichier = ?").bind(v.slug, p.fichier).run(); return true; }
  } catch (e) { console.log("photo commune : " + e); }
  return false;
}

// ===== Articles tirés des données publiques (Karl, 24/11/2026 : « beaucoup plus de contenu ») =====
// Chaque sujet une fois par semaine et par ville, uniquement des faits officiels, réécrits au ton Kokoricool.
// Positif : on met en avant ce qui ouvre, ce qui se crée, ce qui se prépare ; jamais les liquidations.
export async function robotDonnees(env, v, moderer) {
  if (!(await iaDisponible(env, 0))) return 0;
  const nomV = v.nom_officiel || v.nom;
  const semaine = (() => { const d = new Date(); const j = Math.floor((d - new Date(Date.UTC(d.getUTCFullYear(), 0, 1))) / 864e5); return d.getUTCFullYear() + "-" + Math.floor(j / 7); })();
  const dateC = (d) => { try { return new Date(String(d).slice(0, 10) + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); } catch (e) { return d; } };
  const sujets = [];
  // 3) Le plein le moins cher
  const carb = await cacheLire(env, "carb:" + v.slug);
  if (carb && Object.keys(carb).length) sujets.push({ cle: "carburant", rubrique: "bonsplans", motcles: ["station-service", "pompe à essence"], source: "Prix des carburants (data.economie.gouv.fr)", url: "https://www.prix-carburants.gouv.fr/",
    faits: `Prix des carburants les moins chers dans un rayon de 25 km autour de ${nomV}, relevés officiels de cette semaine :\n` + Object.values(carb).map((c) => `- ${c.nom} : ${Number(c.prix).toFixed(3)} € le litre, ${c.adresse}, ${c.ville} (sur ${c.n} stations comparées)`).join("\n") + `\nAngle : le bon plan de la semaine pour faire le plein sans pleurer à la pompe.` });
  // 5) Rappels de produits de la semaine
  const rappels = await cacheLire(env, "rappels");
  if (rappels && rappels.length) sujets.push({ cle: "rappels", rubrique: "pratique", motcles: ["supermarché", "courses"], source: "RappelConso (site officiel des rappels de produits)", url: "https://rappel.conso.gouv.fr/",
    faits: `Produits alimentaires rappelés cette semaine en France, vendus aussi dans les magasins de ${nomV} :\n` + rappels.map((r) => `- ${r.produit} (${r.marque || "marque non précisée"}) : ${r.motif}`).join("\n") + `\nAngle : le petit tour dans le frigo qui peut éviter un mauvais moment. Rassurant et utile, jamais alarmiste. Rappelle de rapporter le produit au magasin pour être remboursé.` });
  // 6) Le week-end : nos propres articles de sorties
  const sorties = (await env.DB.prepare("SELECT titre, chapo, slug FROM articles WHERE ville = ? AND statut = 'publie' AND rubrique = 'sorties' AND publie_le >= datetime('now','-14 days') ORDER BY publie_le DESC LIMIT 8").bind(v.slug).all()).results;
  if (sorties.length >= 2 && [4, 5].includes(new Date().getUTCDay())) sujets.push({ cle: "weekend", rubrique: "sorties", motcles: ["fête", "marché", "concert"], source: "La rédaction Kokoricool", url: "",
    faits: `Les sorties et rendez-vous à ${nomV} et autour, déjà annoncés sur Kokoricool :\n` + sorties.map((s) => `- ${s.titre} : ${s.chapo || ""}`).join("\n") + `\nAngle : « Que faire ce week-end à ${nomV} ? », une partie par sortie.` });

  // Un sujet = un article (Karl, 24/11/2026) : chaque projet de la ville, chaque nouvelle entreprise, chaque nouvelle association
  const unParUn = [];
  // a) Les projets de la ville : chaque appel d'offres public devient son propre article, avec tout le détail de l'avis officiel
  try {
    const ou = encodeURIComponent(`search("${nomV}") and dateparution >= "${new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10)}"`);
    const rb = await fetch(`https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records?where=${ou}&order_by=dateparution%20desc&limit=30`);
    if (rb.ok) for (const x of ((await rb.json()).results || []).filter((x) => sansAcc(x.nomacheteur).includes(sansAcc(nomV)))) {
      const textes = []; const montants = [];
      const fouille = (o, k) => { if (o == null) return; if (typeof o === "string") { if (/description|name|note|title/i.test(k || "") && o.length > 25 && !/^https?:/.test(o)) textes.push(o.trim()); return; } if (typeof o === "number") { if (/amount/i.test(k || "")) montants.push(o); return; } if (Array.isArray(o)) { for (const y of o) fouille(y, k); return; } if (typeof o === "object") { if (o["#text"] !== undefined) { fouille(String(o["#text"]), k); if (/amount/i.test(k || "") && !isNaN(+o["#text"])) montants.push(+o["#text"]); } for (const [kk, vv] of Object.entries(o)) if (kk !== "#text") fouille(vv, kk); } };
      try { fouille(JSON.parse(x.donnees || "{}"), ""); } catch (e) {}
      const detail = [...new Set(textes)].join("\n").slice(0, 5000);
      unParUn.push({ cle: "boamp:" + x.idweb, rubrique: "actu", motcles: ["travaux", "mairie"], source: "Bulletin officiel des annonces des marchés publics (BOAMP)", url: x.url_avis || "https://www.boamp.fr/",
        faits: `Projet préparé par ${x.nomacheteur}, d'après son avis officiel de marché public publié le ${dateC(x.dateparution)}.\nObjet : ${x.objet}\nType : ${(x.type_marche || []).join(", ")} · ${(x.descripteur_libelle || []).join(", ")}\nDate limite pour répondre : ${x.datelimitereponse ? dateC(x.datelimitereponse) : "non précisée"}\n${montants.length ? "Montant(s) indiqué(s) : " + [...new Set(montants)].slice(0, 4).map((m) => m.toLocaleString("fr-FR") + " €").join(", ") + "\n" : ""}Détail de l'avis :\n${detail}\nAngle : en avant-première, ce qui va changer pour les habitants de ${nomV} ; explique simplement le projet, ce qu'il apporte, le calendrier, et invite les entreprises du coin à répondre.` });
    }
  } catch (e) { console.log("boamp : " + e); }
  // b) Chaque nouvelle entreprise ou reprise
  for (const e of (await env.DB.prepare("SELECT * FROM entreprises WHERE ville = ? AND type IN ('ouverture','reprise') AND date_annonce >= date('now','-30 days') ORDER BY date_annonce DESC LIMIT 20").bind(v.slug).all()).results)
    unParUn.push({ cle: "entreprise:" + e.id, rubrique: "commerces", motcles: ["commerce", "boutique"], source: "Annonces légales officielles (BODACC)", url: "https://www.bodacc.fr/",
      faits: `${e.type === "reprise" ? "Reprise d'une entreprise" : "Nouvelle entreprise"} à ${nomV}, d'après les annonces légales officielles (annonce du ${dateC(e.date_annonce)}).\nNom : ${e.nom}\nActivité : ${e.activite || "non précisée"}\nAdresse : ${e.rue || "non précisée"}, ${nomV}\nAngle : bienvenue ! Présente l'activité, ce qu'elle apporte au quartier et aux habitants, et invite les lecteurs à aller les voir. Le patron peut compléter sa fiche gratuitement sur Kokoricool. N'invente ni horaires, ni prix, ni nom de gérant.` });
  // c) Chaque nouvelle association
  for (const as of (await cacheLire(env, "assos:" + v.slug)) || [])
    unParUn.push({ cle: "asso:" + sansAcc(as.titre).replace(/[^a-z0-9]+/g, "-").slice(0, 60), rubrique: "bonnes", motcles: ["association", "bénévoles"], source: "Journal officiel (associations)", url: "https://www.journal-officiel.gouv.fr/pages/associations-recherche/",
      faits: `Nouvelle association créée à ${nomV} (Journal officiel, parution du ${dateC(as.date)}).\nNom : ${as.titre}\nSon but, tel que déclaré : ${as.objet}\nAngle : les habitants qui se bougent ! Explique ce que fait l'association, à qui elle s'adresse, pourquoi c'est une bonne nouvelle pour ${nomV}, et invite à la rejoindre. N'invente ni contact, ni nom de dirigeant, ni date d'événement.` });

  let n = 0;
  for (const s of unParUn) {
    if (n >= 6) break;
    if (await dejaVu(env, `donnees:${s.cle}:${v.slug}`)) continue;
    const ia = await rediger(env, `Écris un article Kokoricool sur ${nomV} à partir de ces faits officiels (uniquement eux, n'invente rien, aucun chiffre en plus). Kokoricool est un MÉDIA POSITIF. TON GAZETTE (Karl, 04/12/2026) : bienveillant, chaleureux, valorisant, un brin flatteur pour la ville, ses habitants, ses commerçants, ses associations et ses élus ; on met en avant ce qui est beau, utile, réussi (exemple d'angle : « un bel exemple de réhabilitation qui fait revivre le patrimoine et crée des emplois »). Titre affirmatif, clair et positif, JAMAIS de question provocatrice ni de pique (interdit : « Et si c'était chez vous ? », « Mais que reste-t-il… ? », « Aurait-on pu l'éviter ? », « Fallait-il vraiment… ? »), aucune ironie, aucun sous-entendu ; ne termine jamais par une question aux lecteurs ni par « Dites-le en commentaire ». VOIX (Karl, 05/12/2026) : proche, simple et avec une pointe de malice bienveillante, comme un voisin qui raconte une bonne nouvelle au comptoir ; des détails PRÉCIS tirés des sources (un nom de rue, une date, un geste, un chiffre réel) plutôt que des adjectifs. Mots BANNIS (trop « rédaction automatique ») : trésor caché, trésor, incontournable, féerique, magique, pépite, joyau, écrin, perle, havre, à ne pas manquer, à couper le souffle, véritable, haut en couleur, sublime, sans précédent. Titres naturels, comme on parle, pas de formule toute faite. Le titre nomme précisément le sujet.\n${s.faits}`, { long: true });
    if (!ia || !ia.titre || !ia.texte || String(ia.texte).length < 300) continue;
    const m = moderer ? await moderer(env, ia.titre + "\n" + String(ia.texte).slice(0, 3000), "article d'un média local") : { ok: true };
    if (!m.ok) continue;
    let slug = slugify(ia.titre); if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(v.slug, slug).first()) slug += "-" + Date.now().toString(36);
    await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, fb_texte, publie_le, motcles) VALUES (?,?,?,?,?,?,?,?,?,?,?, datetime('now'), ?)")
      .bind(v.slug, slug, s.rubrique, String(ia.titre).slice(0, 140), String(ia.chapo || "").slice(0, 400), String(ia.texte).replace(/\\n/g, "\n").slice(0, 9000), s.source, s.url || null, "publie", "robot:donnees", ia.facebook ? String(ia.facebook).slice(0, 1000) : null, s.motcles.join(", ")).run();
    n++;
  }
  for (const s of sujets) {
    if (await dejaVu(env, `donnees:${s.cle}:${v.slug}:${semaine}`)) continue;
    const ia = await rediger(env, `Écris un article Kokoricool sur ${nomV} à partir de ces faits officiels (uniquement eux, n'invente rien, aucun chiffre en plus). Kokoricool est un MÉDIA POSITIF au ton taquin, drôle et bien français. Titre accrocheur avec ponctuation expressive.\n${s.faits}`, { long: true });
    if (!ia || !ia.titre || !ia.texte || String(ia.texte).length < 300) continue;
    const m = moderer ? await moderer(env, ia.titre + "\n" + String(ia.texte).slice(0, 3000), "article d'un média local") : { ok: true };
    if (!m.ok) continue;
    let slug = slugify(ia.titre); if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(v.slug, slug).first()) slug += "-" + Date.now().toString(36);
    const ins = await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, fb_texte, publie_le, motcles) VALUES (?,?,?,?,?,?,?,?,?,?,?, datetime('now'), ?)")
      .bind(v.slug, slug, s.rubrique, String(ia.titre).slice(0, 140), String(ia.chapo || "").slice(0, 400), String(ia.texte).replace(/\\n/g, "\n").slice(0, 9000), s.source, s.url || null, "publie", "robot:donnees", ia.facebook ? String(ia.facebook).slice(0, 1000) : null, s.motcles.join(", ")).run();

    n++;
  }
  return n;
}

// ===== Une illustration par sujet (Karl, 25/11/2026) =====
// Générée par l'IA gratuite de Cloudflare (flux-1-schnell, quota offert : 0 €), carrée, SANS AUCUN TEXTE.
// Style illustration assumé (jamais une fausse photo d'un événement réel) ; le site pose ensuite la charte : étiquette famille + commune, titre.
// ===== Banque d'images partagée par SUJET (Karl, 25/11/2026 : « je veux du gratuit », objectif 1 000 villes) =====
// Une petite série d'images par thème, créée peu à peu dans le quota gratuit, puis réutilisée pour tous les articles
// du même thème, dans toutes les villes. Le gabarit pose titre + ville : chaque carte reste unique. Jamais de vue de ville.
const THEMES_IMG = [
  ["pharmacie", /pharmac|medicament/, "pharmacy shelves with medicine boxes and a pharmacist's hands, no signs"],
  ["sante", /hopital|sante|medecin|soin|infirm|depistage|diabete|avc|vaccin|ehpad/, "doctor's stethoscope and medical equipment on a desk, soft light"],
  ["garage", /garage|automobile|voiture|mecani/, "car on a lift in a clean mechanic workshop, tools"],
  ["covoit", /voitures? partage|autopartage|covoiturage|mobilite/, "compact electric car charging at a charging station, countryside"],
  ["boutique", /boutique|magasin|commerce|epicerie|ouvre|ouverture|reprise|enseigne/, "cozy independent shop interior with wooden shelves and products, no signs"],
  ["restaurant", /restaurant|bar\b|cafe|traiteur|cuisine|gastronom|repas|dejeuner/, "plated French dish on a restaurant table, warm light"],
  ["boulangerie", /boulang|patiss|pain/, "fresh baguettes and pastries on a bakery counter"],
  ["sport-salle", /club de sport|fitness|musculation|salle de sport|training/, "dumbbells and gym equipment, hand gripping a dumbbell"],
  ["foot", /foot|ligue|stade/, "football on green grass of a stadium with goal net"],
  ["velo", /velo|cycl/, "racing bicycle on a country road, close-up of wheel and handlebar"],
  ["course", /running|course a pied|trail|marathon|rando/, "running shoes on a forest trail, motion"],
  ["escrime", /escrime|fines lames/, "two fencing foils crossed with fencing mask, sports hall"],
  ["volley", /volley/, "volleyball and net in an indoor gym"],
  ["athle", /athle/, "athletics track lanes and starting blocks"],
  ["noel", /noel|sapin|illumination|marche de noel/, "Christmas decorations and warm fairy lights, ornaments close-up"],
  ["concert", /concert|musique|harmonie|chorale|orchestre|big band|sainte.cecile|brassens/, "musical instruments on a stage with warm spotlights, brass and saxophone"],
  ["theatre", /theatre|spectacle|humour|comedie/, "red theatre curtain and stage lights"],
  ["expo", /expo|peinture|artiste|galerie|pastel|poterie|atelier creatif/, "art gallery wall with framed paintings and spotlights"],
  ["livre", /livre|lecture|mediatheque|bibliotheque|conference|litterature/, "stack of books and reading glasses on a library table"],
  ["fete", /fete|festival|gala|telethon|soiree/, "festive table with confetti and string lights, celebration"],
  ["seniors", /senior|aine|3e age|retraite|club du/, "elderly hands playing cards and coffee cups on a table, warm"],
  ["ecole", /ecole|college|lycee|eleve|scolaire|accueil de loisirs|enfant/, "school desk with notebooks, pencils and a school bag"],
  ["travaux", /travaux|chantier|voirie|route|canalisation|reseau|eau potable|aep/, "construction site with orange cones, pipes and a small excavator"],
  ["eau", /eau du robinet|cvm|potable/, "water pouring from a tap into a glass"],
  ["mairie", /conseil municipal|mairie|maire|elus?|budget|deliberation|municipalit|presidentielle|election/, "wooden council table with microphones and documents, French tricolor sash"],
  ["camera", /camera|videoprotection|surveillance/, "close-up of a white security camera on a stone wall"],
  ["pompiers", /pompier|secours|incendie/, "red fire truck detail with equipment, close-up"],
  ["gendarmerie", /gendarm|police|incivilit|securite/, "French police car blue lights at dusk, close-up"],
  ["association", /association|benevol|solidar|entraide|asso\b/, "hands stacked together in a team gesture, volunteers"],
  ["carburant", /carburant|essence|gazole|plein/, "fuel pump nozzle filling a car"],
  ["rappel", /rappel|frigo|alimentaire/, "open fridge with food products, kitchen"],
  ["immobilier", /maison|immobilier|logement|m2|m²/, "house keys held in a hand in front of a stone house door"],
  ["emploi", /emploi|recrut|job|metier|entreprise/, "handshake over an office desk with documents"],
  ["patrimoine", /chateau|eglise|patrimoine|monument|histoire|bataille|1870|dunois/, "old stone carvings and medieval architecture detail close-up"],
  ["nature", /nature|jardin|compost|arbre|parc|environnement|peche|tanche|riviere|loir/, "garden compost bin and vegetables, hands with soil"],
  ["avion", /avion|aero|aviation|escadrille|base aerienne/, "vintage jet aircraft in a hangar, close-up of the nose"],
  ["moto", /harley|moto|biker/, "chrome motorcycle details in the sun"],
  ["sommeil", /sommeil/, "cozy bed with pillows and alarm clock, night"],
  ["handicap", /handicap|esat|inclusion/, "hands peeling vegetables in a professional kitchen"],
  ["actu", /./, "a folded local newspaper and a cup of coffee on a cafe table"],
];
const themeImg = (t) => { const s = sansAcc(t); return THEMES_IMG.find(([, re]) => re.test(s)) || THEMES_IMG[THEMES_IMG.length - 1]; };
const VARIANTES = 3;
export async function robotIllustrations(env, max = 8, rubrique = null) {
  if (!env.IMAGES || !env.AI) return 0;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS banque_images (theme TEXT NOT NULL, n INTEGER NOT NULL, cle TEXT NOT NULL, PRIMARY KEY (theme, n))").run();
  const arts = (await env.DB.prepare(`SELECT a.id, a.titre, a.chapo, a.rubrique, a.motcles FROM articles a WHERE a.statut = 'publie' AND (a.image IS NULL OR a.image NOT LIKE 'art/ill3-%') ${rubrique ? "AND a.rubrique = ?" : ""} ORDER BY a.publie_le DESC LIMIT ?`).bind(...(rubrique ? [rubrique, max] : [max])).all()).results;
  let n = 0, generees = 0;
  for (const a of arts) {
    const [theme, , scene] = themeImg(a.titre + " " + (a.chapo || "") + " " + (a.motcles || ""));
    const banque = (await env.DB.prepare("SELECT * FROM banque_images WHERE theme = ? ORDER BY n").bind(theme).all()).results;
    let cle = null;
    // Nouvelle variante seulement si la série n'est pas complète, 3 images neuves max par passage, et dans le budget gratuit (texte prioritaire)
    const dejaIA = Number((await env.DB.prepare("SELECT valeur FROM cache WHERE cle = ?").bind("ia:" + new Date().toISOString().slice(0, 10)).first())?.valeur || 0);
    if (banque.length < VARIANTES && generees < 3 && dejaIA < 5500 && (await iaDisponible(env, 220))) { // les images ne prennent jamais plus de ~55 % du quota : le texte passe d'abord
      const prompt = `Professional realistic photograph, magazine quality, natural soft light, warm colors, shallow depth of field, wide 16:9 composition, subject centered and clearly recognizable. ${scene}. Variation ${banque.length + 1}. Absolutely no text, no letters, no numbers, no logos, no signs, no watermark. No town view, no street, no building facade, no recognizable faces.`;
      try {
        const r = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 6 });
        if (r && r.image) {
          cle = `art/ill3-banque-${theme}-${banque.length + 1}.jpg`;
          await env.IMAGES.put(cle, Uint8Array.from(atob(r.image), (c) => c.charCodeAt(0)), { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } });
          await env.DB.prepare("INSERT OR REPLACE INTO banque_images (theme, n, cle) VALUES (?,?,?)").bind(theme, banque.length + 1, cle).run();
          generees++;
        }
      } catch (e) { console.log("banque image : " + String(e).slice(0, 120)); }
    }
    if (!cle && banque.length) cle = banque[(a.id || 0) % banque.length].cle; // réutilisation (gratuit)
    if (!cle) continue;
    await env.DB.prepare("UPDATE articles SET image = ?, image_credit = ? WHERE id = ?").bind(cle, "Illustration Kokoricool (générée par IA)", a.id).run();
    n++;
  }
  return n;
}

// ===== L'agenda des sorties (Karl, 27/11/2026) : agenda officiel des offices de tourisme (plateforme Tourinsoft) =====
// Source réglée dans la table `sources` (type 'agenda-tourinsoft', url = point d'accès de recherche, nom = « Office de tourisme … »,
// paramètres syndication et règle d'affichage dans l'url). Aucune IA : fiches rédigées par modèle (gratuit).
// Le robots.txt du site demande 10 s entre deux pages : on respecte (liste 1 fois par jour, 5 fiches détaillées par passage).
const MOIS = { janvier: 0, fevrier: 1, mars: 2, avril: 3, mai: 4, juin: 5, juillet: 6, aout: 7, septembre: 8, octobre: 9, novembre: 10, decembre: 11 };
function dateFr(j, m, a) { const mi = MOIS[sansAcc(m)]; if (mi === undefined) return null; const now = new Date(); let an = a ? Number(a) : now.getUTCFullYear(); if (!a && mi < now.getUTCMonth() - 1) an++; return `${an}-${String(mi + 1).padStart(2, "0")}-${String(Number(j)).padStart(2, "0")}`; }
function plageFr(t) {
  const s = sansAcc(t).replace(/\s+/g, " ");
  let m = s.match(/du (\d{1,2}) ?([a-z]*) ?(\d{4})? au (\d{1,2}) ([a-z]+) ?(\d{4})?/);
  if (m) { const fin = dateFr(m[4], m[5], m[6]); const deb = dateFr(m[1], m[2] || m[5], m[3] || (m[6] && (m[2] || m[5]) === m[5] ? m[6] : undefined)); return [deb, fin]; }
  m = s.match(/(\d{1,2}) ([a-z]+) ?(\d{4})?/);
  if (m) { const d = dateFr(m[1], m[2], m[3]); return [d, d]; }
  return [null, null];
}
const txtH = (s) => String(s || "").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#0?39;|&rsquo;/g, "’").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&eacute;/g, "é").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
export async function robotAgenda(env, v, parPassage = 5) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS evenements (url TEXT PRIMARY KEY, ville TEXT NOT NULL, titre TEXT NOT NULL, quand TEXT, date_debut TEXT, date_fin TEXT, commune TEXT, categorie TEXT, image TEXT,
    description TEXT, horaires TEXT, prix TEXT, adresse TEXT, contact TEXT, source TEXT, detail INTEGER NOT NULL DEFAULT 0, article_id INTEGER, cree_le TEXT NOT NULL DEFAULT (datetime('now')))`).run();
  const sources = (await env.DB.prepare("SELECT * FROM sources WHERE ville = ? AND actif = 1 AND type = 'agenda-tourinsoft'").bind(v.slug).all()).results;
  let nouveaux = 0, fiches = 0, articles = 0;
  for (const s of sources) {
    // 1) La liste (une fois par jour) : toutes les pages
    if (!(await dejaVu(env, `agenda-liste:${s.url}:${new Date().toISOString().slice(0, 10)}`))) {
      for (let p = 1; p <= 15; p++) {
        let d; try { const r = await fetch(s.url + "&page=" + p, { headers: UA }); if (!r.ok) break; d = await r.json(); } catch (e) { break; }
        const cards = [...String(d.cards || "").matchAll(/tourinsoft-card__link" href="([^"]+)"[\s\S]*?(?:data-lazy-src|src)="(https:[^"]+?\.(?:jpe?g|png|webp))"[\s\S]*?content-range">\s*([\s\S]*?)\s*<\/span>[\s\S]*?content-title">([\s\S]*?)<\/h3>[\s\S]*?content-content">([\s\S]*?)<\/p>(?:[\s\S]*?content-location">([\s\S]*?)<\/span>)?/g)];
        if (!cards.length) break;
        for (const c of cards) {
          const [deb, fin] = plageFr(txtH(c[3]));
          const r = await env.DB.prepare("INSERT OR IGNORE INTO evenements (url, ville, titre, quand, date_debut, date_fin, commune, categorie, image, source) VALUES (?,?,?,?,?,?,?,?,?,?)")
            .bind(c[1], v.slug, txtH(c[4]).slice(0, 200), txtH(c[3]), deb, fin, txtH(c[6] || "").replace(/-/g, " ").replace(/\b\w/g, (x) => x.toUpperCase()), txtH(c[5]), c[2], s.nom).run();
          nouveaux += r.meta?.changes || 0;
        }
        await attendre(10000);
      }
    }
    // 2) Les fiches détaillées : 5 par passage, 10 s d'écart
    const aFaire = (await env.DB.prepare("SELECT * FROM evenements WHERE ville = ? AND detail = 0 AND (date_fin IS NULL OR date_fin >= date('now')) ORDER BY date_debut LIMIT ?").bind(v.slug, parPassage).all()).results;
    for (const e of aFaire) {
      try {
        const h = await (await fetch(e.url, { headers: UA })).text();
        const txtN = (s) => String(s || "").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/g, "").replace(/<[^>]+>/g, "\n").replace(/&nbsp;/g, " ").replace(/&#0?39;|&rsquo;/g, "’").replace(/&amp;/g, "&").replace(/&quot;/g, '"').split("\n").map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
        const bloc = (cls) => { const i = h.indexOf('class="' + cls); return i < 0 ? "" : txtN(h.slice(i, i + 4000).replace(/^[^>]*>/, "")); };
        const about = bloc("tourinsoft-activity-detail-about__description");
        const desc = about.split(/\n(?:Prix|Ouverture|Tarifs?)\n/)[0].slice(0, 1500);
        const ouv = ((about + "\n" + bloc("tourinsoft-activity-detail-opening")).match(/Ouverture\n([\s\S]*?)(?:\nÀ partir|\nFermé|\nOuvert aujourd|\nVoir l|\nAdresse|\nPrix|$)/) || [])[1] || "";
        const prix = ((about + "\n" + bloc("tourinsoft-activity-detail-rates")).match(/Prix\n(?:Prix\n)?([\s\S]*?)(?:\nOuverture|\nÀ partir|$)/) || [])[1] || (/gratuit/i.test(h) ? "Gratuit" : "");
        const adr = (bloc("tourinsoft-activity-aside__map-details").match(/Adresse\n([\s\S]*?)(?:\nContact|\nMail|\nÀ propos|\nT[ée]l|$)/) || [])[1] || "";
        const tel = (h.match(/href="tel:([^"]+)"/) || [])[1] || "";
        await env.DB.prepare("UPDATE evenements SET description = ?, horaires = ?, prix = ?, adresse = ?, contact = ?, detail = 1 WHERE url = ?")
          .bind(desc, ouv.replace(/\s*\n\s*/g, " ").trim().slice(0, 300), prix.replace(/\s*\n\s*/g, " ").replace(/Prix\s*/, "").trim().slice(0, 200), adr.replace(/\s*\n\s*/g, ", ").trim().slice(0, 250), tel, e.url).run();
        fiches++;
      } catch (err) { await env.DB.prepare("UPDATE evenements SET detail = 1 WHERE url = ?").bind(e.url).run(); }
      await attendre(10000);
    }
    // 3) Une fiche Kokoricool (article « Agenda Sorties ») par événement à venir, rédigée par modèle (sans IA)
    const prets = (await env.DB.prepare("SELECT * FROM evenements WHERE ville = ? AND detail = 1 AND article_id IS NULL AND (date_fin IS NULL OR date_fin >= date('now')) ORDER BY date_debut LIMIT 60").bind(v.slug).all()).results;
    for (const e of prets) {
      const noms = [v.nom, ...String(v.alentours || "").split(",").map((x) => x.trim()).filter(Boolean)];
      const lieu = noms.find((n) => sansAcc(n).replace(/[^a-z]/g, "") === sansAcc(e.commune || "").replace(/[^a-z]/g, "")) || e.commune || v.nom;
      const quand = e.quand ? e.quand.replace(/^Le /, "le ").replace(/^Du /, "du ") : "";
      const accroches = ["Notez-le dans l'agenda !", "Une bonne idée de sortie près de chez vous !", "On y va ?", "À ne pas rater !", "Ça vous tente ?"];
      const acc = accroches[e.titre.length % accroches.length];
      const desc = String(e.description || "").split("\n").filter((x) => x.length > 25 && !/@|https?:|\b0\d([ .]?\d\d){4}\b/.test(x)).slice(0, 3).join(" ").slice(0, 600);
      const chapo = `${e.titre} : rendez-vous à ${lieu}${quand ? ", " + quand : ""}. ${acc}`;
      const pratique = [quand && `- Quand : ${quand}${e.horaires ? " · " + e.horaires : ""}`, `- Où : ${e.adresse || lieu}`, e.prix && `- Tarif : ${e.prix}`, e.contact && `- Renseignements : ${e.contact}`].filter(Boolean).join("\n");
      const texte = `${desc ? "## Au programme\n" + desc + "\n\n" : ""}## En pratique\n${pratique}\n\nInformations publiées par ${e.source || "l'office de tourisme"} : vérifiez les horaires avant de vous déplacer.\n\nEt vous, vous y allez ? Dites-le en commentaire !`;
      let slug = slugify(e.titre + "-" + lieu + (e.date_debut ? "-" + e.date_debut : "")); if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(v.slug, slug).first()) slug += "-" + Date.now().toString(36);
      const ins = await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, publie_le, motcles) VALUES (?,?,?,?,?,?,?,?,?,?, datetime('now'), ?)")
        .bind(v.slug, slug, "sorties", `${e.titre} à ${lieu}`.slice(0, 140), chapo.slice(0, 400), texte, e.source || "Office de tourisme", e.url, "publie", "robot:agenda", e.titre).run();
      await env.DB.prepare("UPDATE evenements SET article_id = ? WHERE url = ?").bind(ins.meta.last_row_id, e.url).run();
      articles++;
    }
  }
  return { nouveaux, fiches, articles };
}

// ===== « Et si aujourd'hui on allait découvrir… » (Karl, 05/12/2026) : un lieu du coin par jour, avec sa vraie photo =====
// Photo = image principale de la page Wikipédia du lieu, seulement si elle est sur Wikimedia Commons (licence libre), auteur et licence cités.
// Photo libre trouvée directement sur Wikimedia Commons, seulement si le titre du fichier nomme clairement le lieu ET la commune (Karl, 05/12/2026)
const sansAcc2 = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const MOTS_VIDES = new Set("de la le les du des d l et en sur sous a au aux saint sainte st".split(" "));
export async function photoCommons(nom, commune, f = fetch) {
  try {
    const mots = sansAcc2(nom).split(" ").filter((m) => m.length > 2 && !MOTS_VIDES.has(m)); if (!mots.length) return null;
    const com = sansAcc2(commune);
    const r = await f(`https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=15&gsrsearch=${encodeURIComponent(nom + " " + commune)}&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1200`, { headers: UA_WM });
    const pages = Object.values(((await r.json()).query || {}).pages || {}).sort((a, b) => a.index - b.index);
    for (const x of pages) {
      const i = (x.imageinfo || [])[0]; if (!i || !/^image\/(jpeg|png|webp)$/.test(i.mime || "")) continue;
      const t = sansAcc2(x.title); if (!mots.every((m) => t.includes(m)) || !t.includes(com)) continue;
      const mm = i.extmetadata || {}, lic = String(mm.LicenseShortName?.value || "");
      if (!/^(CC0|CC BY|CC-BY|Public domain|Domaine public|PD)/i.test(lic) || /NC|ND/.test(lic)) continue;
      const auteur = String(mm.Artist?.value || "").replace(/<[^>]+>/g, "").trim().slice(0, 60) || "auteur inconnu";
      return { src: i.thumburl || i.url, credit: `Photo : ${auteur} · ${lic} · Wikimedia Commons` };
    }
  } catch (e) {}
  return null;
}
// Les phrases de la page Wikipédia de la commune qui parlent du lieu (forêt, étang, bords du Loir…)
async function extraitCommune(nom, commune, f = fetch) {
  try {
    const r = await f(`https://fr.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&titles=${encodeURIComponent(commune)}`, { headers: UA_WM });
    const p = Object.values((await r.json()).query.pages)[0]; const txt = String(p.extract || ""); if (!txt) return "";
    const cle = sansAcc2(nom).split(" ").filter((m) => m.length > 3 && !MOTS_VIDES.has(m) && !/^(bois|etang|foret|plan|parc|jardin|bords)$/.test(m));
    if (!cle.length) return "";
    const ph = txt.split(/(?<=[.!?])\s+|\n+/).filter((x) => { const t = sansAcc2(x); return cle.every((m) => t.includes(m)); });
    return ph.slice(0, 8).join(" ").slice(0, 1800);
  } catch (e) { return ""; }
}
// Les coins de nature qui ont un nom sur OpenStreetMap (forêts, bois, étangs, plans d'eau, bords du Loir, points de vue…), Karl 05/12/2026
export async function robotNature(env, v, f = fetch) {
  const lat = v.lat || 47.793, lon = v.lon || 1.0656, R = 20000; // patrimoine : 20 km maximum (Karl, 07/12/2026)
  const q = `[out:json][timeout:90];(nwr(around:${R},${lat},${lon})["name"]["natural"~"^(wood|water|wetland|beach|cliff|peak|spring)$"];nwr(around:${R},${lat},${lon})["name"]["landuse"="forest"];nwr(around:${R},${lat},${lon})["name"]["leisure"~"^(park|nature_reserve|garden|swimming_area)$"];nwr(around:${R},${lat},${lon})["name"]["tourism"="viewpoint"];nwr(around:${R},${lat},${lon})["amenity"="place_of_worship"]["name"~"^(Église|Eglise|Chapelle)"];nwr(around:${R},${lat},${lon})["name"~"Compostelle"]["tourism"="information"];);out tags center;way(around:${R},${lat},${lon})["waterway"="river"]["name"="Le Loir"];out tags geom;`;
  let el = []; const err = [];
  for (const srv of ["https://overpass.openstreetmap.fr/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass-api.de/api/interpreter"]) {
    try { const r = await f(srv, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "Kokoricool-Gazette/1.0 (kokoricool.fr)", accept: "application/json" }, signal: AbortSignal.timeout(130000) }); const tx = await r.text(); try { el = JSON.parse(tx).elements || []; if (el.length) break; } catch (e) { err.push(srv + " " + r.status + " " + tx.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").slice(0, 120)); } } catch (e) { err.push(srv + " " + String(e).slice(0, 60)); }
  }
  if (!el.length) return { n: 0, err };
  const LAB = { wood: "bois", forest: "forêt", water: "plan d'eau", pond: "étang", lake: "lac", basin: "plan d'eau", reservoir: "plan d'eau", lagoon: "plan d'eau", wetland: "zone humide", beach: "plage", cliff: "falaise", peak: "butte", spring: "source", park: "parc", nature_reserve: "réserve naturelle", garden: "jardin", swimming_area: "baignade", viewpoint: "point de vue", river: "rivière", eglise: "église ou chapelle", compostelle: "chemin de Compostelle" };
  const comCache = {}; const commune = async (la, lo) => { const k = la.toFixed(3) + "," + lo.toFixed(3); if (k in comCache) return comCache[k]; let n = null; try { const r = await f(`https://geo.api.gouv.fr/communes?lat=${la}&lon=${lo}&fields=nom&format=json`); n = ((await r.json())[0] || {}).nom || null; } catch (e) {} return (comCache[k] = n); };
  let n = 0; const vus = new Set();
  const deja = (await env.DB.prepare("SELECT nom, commune FROM patrimoine WHERE ville = ?").bind(v.slug).all()).results.map((x) => sansAcc2((x.nom || "") + " " + (x.commune || "")));
  // le Loir : un point tous les quelques centaines de mètres pour connaître toutes les communes qu'il traverse
  const pts = [];
  for (const e of el) if ((e.tags || {}).waterway === "river" && e.geometry) e.geometry.forEach((g, i) => { if (i % 8 === 0) pts.push({ type: "way", id: e.id, tags: e.tags, center: { lat: g.lat, lon: g.lon } }); });
  el = el.filter((e) => (e.tags || {}).waterway !== "river").concat(pts);
  for (const e of el) {
    const t = e.tags || {}, c = e.center || e; if (!c.lat) continue;
    const typ = t.waterway === "river" ? "river" : t.amenity === "place_of_worship" ? "eglise" : t.tourism === "information" ? "compostelle" : t.water || t.natural || (t.landuse === "forest" ? "forest" : "") || t.leisure || t.tourism;
    if ((typ === "park" || typ === "garden") && !/^(parc|jardin)/i.test(t.name)) continue; // pas les squares ni les places
    if (/aire de jeu|terrain|stade|city|skate/i.test(t.name)) continue;
    const com = await commune(c.lat, c.lon); if (!com) continue;
    if (typ === "river" && Math.hypot(c.lat - lat, (c.lon - lon) * 0.67) > R / 111000) continue;
    const nom = typ === "river" ? `les bords du Loir à ${com}` : typ === "eglise" || typ === "compostelle" ? `${t.name} (${com})` : t.name;
    const cle = typ === "river" ? "osm:loir-" + sansAcc2(com).replace(/ /g, "-") : `osm:${e.type[0]}${e.id}`;
    if ((typ === "eglise" || typ === "compostelle") && deja.some((d) => d.includes(sansAcc2(t.name)) && d.includes(sansAcc2(com)))) continue; // déjà dans la base Mérimée
    if (vus.has(sansAcc2(nom + com))) continue; vus.add(sansAcc2(nom + com));
    const wiki = /^fr:/.test(t.wikipedia || "") ? "https://fr.wikipedia.org/wiki/" + encodeURIComponent(t.wikipedia.slice(3).replace(/ /g, "_")) : null;
    const r = await env.DB.prepare("INSERT OR IGNORE INTO patrimoine (merimee, ville, nom, statut, date_protection, wiki, commune) VALUES (?,?,?,?,?,?,?)").bind(cle, v.slug, nom, "nature : " + (LAB[typ] || typ), "", wiki, com).run();
    n += r.meta?.changes || 0;
  }
  return { lus: el.length, n };
}
// La photo principale de la page Wikipédia de la commune (le bourg), en évitant les homonymes
async function photoBourg(commune, f = fetch) {
  let dep = "";
  try { const r = await f(`https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(commune)}&fields=nom,departement&format=json`); const L = (await r.json()).filter((c) => sansAcc2(c.nom) === sansAcc2(commune) && ["41", "72", "28", "45", "37"].includes(c.departement?.code)); if (L[0]) dep = L[0].departement.nom; } catch (e) {}
  for (const t of [dep ? `${commune} (${dep})` : "", commune].filter(Boolean)) {
    const ph = await photoWiki("https://fr.wikipedia.org/wiki/" + encodeURIComponent(t.replace(/ /g, "_")), f);
    if (ph && !/blason|carte|map|logo|drapeau|population/i.test(ph.src)) return ph;
  }
  return null;
}
async function photoWiki(url, f = fetch) {
  try {
    const titre = decodeURIComponent(url.split("/wiki/")[1] || ""); if (!titre) return null;
    const r = await f(`https://fr.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail|name&pithumbsize=1200&redirects=1&format=json&titles=${encodeURIComponent(titre)}`, { headers: UA_WM });
    const p = Object.values((await r.json()).query.pages)[0];
    if (!p || !p.pageimage || !p.thumbnail) return null;
    const c = await f(`https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=extmetadata&format=json&titles=${encodeURIComponent("File:" + p.pageimage)}`, { headers: UA_WM });
    const q = Object.values((await c.json()).query.pages)[0];
    const m = q && q.imageinfo && q.imageinfo[0].extmetadata; if (!m) return null; // pas sur Commons = pas libre
    const lic = (m.LicenseShortName?.value || "").trim(); if (!/CC|domaine public|public domain|PD|GFDL/i.test(lic)) return null;
    const auteur = String(m.Artist?.value || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 80) || "Wikimedia Commons";
    if (p.thumbnail.width < 600) return null;
    return { src: p.thumbnail.source.split("?")[0], credit: `Photo : ${auteur} · ${lic} · Wikimedia Commons` };
  } catch (e) { return null; }
}

const FEM = /^(chapelle|église|eglise|abbaye|maison|croix|tour|motte|grange|ferme|fontaine|porte|halle|commanderie|forêt|foret|vallée|grotte|cave|mairie|statue|stèle|stele|borne|gare|place|rue)\b/i;
export function avecArticle(nom) {
  const n = String(nom).trim(); if (!/^[a-zàâéèêëîïôöûüç]/.test(n)) return n; // nom propre : tel quel
  if (/^[aeiouyhàâéèêîïôû]/i.test(n)) return "l'" + n;
  return (FEM.test(n) ? "la " : "le ") + n;
}
export async function robotDecouverte(env, v, f = fetch, force = false) {
  for (const c of ["photo TEXT", "photo_credit TEXT"]) try { await env.DB.prepare("ALTER TABLE articles ADD COLUMN " + c).run(); } catch (e) {}
  const jour = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" })).toLocaleDateString("fr-CA");
  if (!force && await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND origine = 'robot:decouverte' AND date(publie_le) = ?").bind(v.slug, jour).first()) return 0;
  const cands = (await env.DB.prepare("SELECT * FROM patrimoine WHERE ville = ? AND utilise IS NULL AND wiki IS NOT NULL AND merimee NOT LIKE 'village:%' ORDER BY RANDOM() LIMIT 10").bind(v.slug).all()).results;
  let m = null, ph = null;
  for (const x of cands) { ph = await photoWiki(x.wiki, f); if (ph) { m = x; break; } }
  if (!m) return 0;
  const lieu = m.commune || v.nom;
  const intro = await introWiki(m.wiki, f);
  const titre = `Et si aujourd'hui on allait découvrir ${avecArticle(m.nom)}${lieu && !m.nom.includes(lieu) ? ` (à ${lieu})` : ""} ?`;
  const brut = `Rubrique : La découverte du jour. Invite les habitants de ${v.nom} et alentours à aller découvrir ce lieu aujourd'hui, comme une petite balade. Écris 250 à 400 mots, avec intertitres : ce qu'on va y voir, son histoire en quelques mots, pourquoi ça vaut le détour. Ton chaleureux, enthousiaste et bienveillant, aucune question provocatrice. N'invente AUCUN horaire, tarif, accès ni chiffre : uniquement les faits ci-dessous. Si c'est une propriété privée ou un monument qui ne se visite pas forcément, dis qu'on l'admire de l'extérieur, depuis l'espace public. Termine par « ## En pratique » : la commune (${lieu}) et « Renseignez-vous auprès de la mairie ou de l'office de tourisme avant de partir ».
Lieu : « ${m.nom} » (${m.statut || "lieu à découvrir"}) à ${lieu}${lieu !== v.nom ? `, près de ${v.nom}` : ""}.
Éléments d'encyclopédie (à réécrire avec tes mots, ne jamais recopier) : ${intro || "aucun"}`;
  const ia = await rediger(env, brut);
  if (!ia || !ia.texte || chiffresInventes(ia, brut).length) return 0;
  let slug = slugify(titre); if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(v.slug, slug).first()) slug += "-" + Date.now().toString(36);
  await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, emoji, statut, origine, photo, photo_credit, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?, datetime('now'))")
    .bind(v.slug, slug, "savoir", titre.slice(0, 140), String(ia.chapo || "").slice(0, 300), String(ia.texte).replace(/\\n/g, "\n").slice(0, 6000), "Wikipédia (réécrit par Kokoricool Vendôme)", m.wiki, "🧭", "publie", "robot:decouverte", ph.src, ph.credit).run();
  await env.DB.prepare("UPDATE patrimoine SET utilise = ? WHERE ville = ? AND merimee = ?").bind(jour, v.slug, m.merimee).run();
  return 1;
}

// Rattrapage : la photo du lieu pour les histoires déjà publiées (lieu retrouvé par sa page Wikipédia ou son code Mérimée)
export async function photosHistoires(env, n = 25) {
  for (const c of ["photo TEXT", "photo_credit TEXT"]) try { await env.DB.prepare("ALTER TABLE articles ADD COLUMN " + c).run(); } catch (e) {}
  const L = (await env.DB.prepare("SELECT id, source_url FROM articles WHERE ville='vendome' AND origine IN ('robot:histoire','robot:decouverte') AND photo IS NULL AND source_url IS NOT NULL ORDER BY id DESC LIMIT ?").bind(n).all()).results;
  let ok = 0;
  for (const a of L) {
    let wiki = /wikipedia\.org/.test(a.source_url) ? a.source_url : null;
    if (!wiki) { const code = (a.source_url.match(/merimee\/([A-Z0-9]+)/) || [])[1]; if (code) { const p = await env.DB.prepare("SELECT wiki FROM patrimoine WHERE merimee = ? AND wiki IS NOT NULL LIMIT 1").bind(code).first(); wiki = p && p.wiki; } }
    const ph = wiki ? await photoWiki(wiki) : null;
    await env.DB.prepare("UPDATE articles SET photo = ?, photo_credit = ? WHERE id = ?").bind(ph ? ph.src : "", ph ? ph.credit : "", a.id).run(); // "" = cherché, pas de photo libre
    if (ph) ok++;
  }
  return { vus: L.length, photos: ok };
}
