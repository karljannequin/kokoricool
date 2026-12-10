// ===== « 🇫🇷 Ce qui change pour vous » (Karl, 04/12/2026 : l'actu nationale seulement quand elle change quelque chose ici) =====
// Une info par jour, tirée du fil officiel de Service Public (Licence Ouverte, source citée), expliquée pour les habitants.
// Jamais de fait local inventé : pas d'adresse, d'horaire ni de chiffre local absent de la source.
import { rediger, slugify } from "./media.js";
import { lireArticle } from "./robots.js";
import { cLire, cEcrire } from "./kv.js";

const FIL = "https://www.service-public.gouv.fr/abonnements/rss/actu-actualites-particuliers.rss";
const UA = { "user-agent": "Mozilla/5.0 (compatible; KokoricoolBot/1.0; +https://kokoricool.fr)" };
const net = (s) => String(s || "").replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

export async function robotNational(env, v, forcer = false) {
  if (!forcer && await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND rubrique = 'national' AND cree_le > datetime('now', '-20 hours')").bind(v.slug).first()) return { fait: "déjà aujourd'hui" };
  const r = await fetch(FIL, { headers: UA });
  if (!r.ok) return { err: "service-public " + r.status };
  const x = await r.text();
  const faits = (await cLire(env, "sp:faits2")) || [];
  const items = [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => ({
    titre: net((m[1].match(/<title>([\s\S]*?)<\/title>/) || [])[1]),
    resume: net((m[1].match(/<description>([\s\S]*?)<\/description>/) || [])[1]),
    lien: String((m[1].match(/<link>([\s\S]*?)<\/link>/) || [])[1] || "").replace(/\?xtor=.*$/, "").trim()
  })).filter((i) => i.lien && i.titre && !faits.includes(i.lien));
  const pourquoi = [];
  // Karl, 10/12/2026 : rien qui ne concerne pas les Vendômois (autre région) ni de mauvaise nouvelle (hausses, taxes, sanctions…)
  const HORS = /[iî]le-de-france|paris|francilien|corse|outre-mer|guadeloupe|martinique|guyane|r[ée]union|mayotte|cal[ée]donie|polyn[ée]sie|alsace|moselle|lyon|marseille|m[ée]tropole du grand/i;
  const MAUVAIS = /augment|hausse|rench[ée]ri|plus cher|taxe|imp[ôo]t|amende|sanction|p[ée]nalit|malus|suppression|supprim|fin d[eu]s? |interdi|fermeture|baisse d[eu]s? (aide|allocation|remboursement)|r[ée]duction d[eu]s? (aide|allocation|remboursement)|d[ée]c[èe]s|fraude|arnaque/i;
  for (const i of items) { if (HORS.test(i.titre + " " + i.resume) || MAUVAIS.test(i.titre + " " + i.resume)) { faits.push(i.lien); i.saute = 1; } }
  await cEcrire(env, "sp:faits2", faits.slice(-400), 24 * 365);
  for (const i of items.filter((x) => !x.saute).slice(0, 3)) {
    let texte = ""; try { texte = await lireArticle(i.lien); } catch (e) {}
    if (texte.length < 300) texte = i.resume;
    const vu = async () => { faits.push(i.lien); await cEcrire(env, "sp:faits2", faits.slice(-400), 24 * 365); };
    if (texte.length < 120) { await vu(); pourquoi.push('court'); continue; }
    const ia = await rediger(env, `Tu écris pour Kokoricool Vendôme (Kokoricool), média local bienveillant, clair et utile. Rubrique « Ce qui change pour vous » : une mesure nationale expliquée simplement aux habitants de ${v.nom} et des alentours.
Règles : uniquement les faits de la source ci-dessous (Service Public, site officiel de l'administration) ; n'invente AUCUNE info locale (pas d'adresse, d'horaire, de nom de service ni de chiffre local) ; si une démarche se fait en mairie, écris simplement « auprès de votre mairie ». Titre affirmatif et clair qui contient « ${v.nom} » ou « Vendômois » (ex. : « Virements bancaires pendant les fêtes : ce qui change pour les Vendômois »), jamais de question provocatrice. Texte : ce qui change, qui est concerné, à partir de quand, ce qu'il faut faire, avec une partie « En pratique ». Cite dans le texte que l'info vient de Service Public. Ne termine pas par une question aux lecteurs.
Titre d'origine : ${i.titre}
Texte de la source : ${texte.slice(0, 6000)}`, { long: true });
    if (!ia || !ia.titre || !ia.texte) { pourquoi.push("IA indisponible (quota du jour ?), on réessaie au prochain passage"); break; }
    await vu();
    let slug = slugify(ia.titre);
    if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(v.slug, slug).first()) slug += "-" + Date.now().toString(36);
    await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, emoji, statut, origine, fb_texte, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?,?, datetime('now'))")
      .bind(v.slug, slug, "national", String(ia.titre).slice(0, 140), String(ia.chapo || "").slice(0, 400), String(ia.texte).replace(/\\n/g, "\n").slice(0, 9000), "Service Public (service-public.gouv.fr)", i.lien, "🇫🇷", "publie", "robot:national", ia.facebook ? String(ia.facebook).slice(0, 1000) : null).run();
    return { publie: slug };
  }
  return { rien: items.length, pourquoi };
}
