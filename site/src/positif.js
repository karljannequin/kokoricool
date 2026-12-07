// ===== Robot « Positive attitude » (Karl, 04/12/2026 : « des sources sympa pour générer de l'article ») =====
// Un article par jour, à tour de rôle : la journée mondiale du jour (liste officielle de l'ONU / UNESCO),
// sinon un article de chercheurs sur le bien-être (The Conversation France, réécrit, auteur et lien cités).
// Jamais de chiffre ni de fait absent de la source.
import { rediger, slugify } from "./media.js";
import { lireArticle } from "./robots.js";
import { cLire, cEcrire } from "./kv.js";

// Journées internationales officielles (ONU, UNESCO, OMS) : "MM-JJ": [nom, organisme]
const JOURNEES = {
  "02-04": ["Journée mondiale contre le cancer", "OMS"],
  "03-08": ["Journée internationale des droits des femmes", "ONU"],
  "03-20": ["Journée internationale du bonheur", "ONU"],
  "03-21": ["Journée internationale des forêts", "ONU"],
  "03-22": ["Journée mondiale de l'eau", "ONU"],
  "04-07": ["Journée mondiale de la santé", "OMS"],
  "04-22": ["Journée internationale de la Terre nourricière", "ONU"],
  "04-23": ["Journée mondiale du livre et du droit d'auteur", "UNESCO"],
  "04-29": ["Journée internationale de la danse", "UNESCO"],
  "05-20": ["Journée mondiale des abeilles", "ONU"],
  "06-03": ["Journée mondiale de la bicyclette", "ONU"],
  "06-05": ["Journée mondiale de l'environnement", "ONU"],
  "06-08": ["Journée mondiale de l'océan", "ONU"],
  "06-21": ["Journée internationale du yoga", "ONU"],
  "07-30": ["Journée internationale de l'amitié", "ONU"],
  "08-12": ["Journée internationale de la jeunesse", "ONU"],
  "09-21": ["Journée internationale de la paix", "ONU"],
  "09-27": ["Journée mondiale du tourisme", "ONU"],
  "10-01": ["Journée internationale des personnes âgées", "ONU"],
  "10-05": ["Journée mondiale des enseignants", "UNESCO"],
  "10-10": ["Journée mondiale de la santé mentale", "OMS"],
  "10-16": ["Journée mondiale de l'alimentation", "ONU"],
  "11-20": ["Journée mondiale de l'enfance", "ONU"],
  "12-03": ["Journée internationale des personnes handicapées", "ONU"],
  "12-05": ["Journée internationale des volontaires", "ONU"],
  "12-11": ["Journée internationale de la montagne", "ONU"]
};
const URL_ONU = "https://www.un.org/fr/observances/list-days-weeks";
// Sujets bien-être qu'on garde dans The Conversation
const BIEN = /\b(bonheur|bien-être|sommeil|marcher?|sport|activité physique|sourire|rire|optimisme|motivation|gratitude|nature|jardin|amitié|bénévol\w*|lecture|musique|cerveau|mémoire|stress|méditation|cuisine|forêts?|oiseaux?|animaux|chiens?|chats?|vélo|danse|créativité|apprendre|curiosité|émotions?|confiance en soi|joie|plaisir)\b/i;
const SOMBRE = /pouvoir d.achat|chirac|sarkozy|hollande|macron|état|impôt|guerre|attentat|mort|décès|cancer|suicide|violence|viol|crise|faillite|grève|élection|politique|extrême|meurtre|maladie grave|pandémie|catastrophe/i;

async function publier(env, v, ia, src, url, origine) {
  let slug = slugify(ia.titre);
  if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND slug = ?").bind(v.slug, slug).first()) slug += "-" + Date.now().toString(36);
  await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, fb_texte, publie_le) VALUES (?,?,?,?,?,?,?,?,?,?,?, datetime('now'))")
    .bind(v.slug, slug, "positif", String(ia.titre).slice(0, 140), String(ia.chapo || "").slice(0, 400), String(ia.texte).replace(/\\n/g, "\n").slice(0, 9000), src, url, "publie", origine, ia.facebook ? String(ia.facebook).slice(0, 1000) : null).run();
  return slug;
}

const TON = "Kokoricool, la Gazette vendômoise, média positif. TON GAZETTE (Karl, 04/12/2026) : bienveillant, chaleureux, valorisant, un brin flatteur pour la ville, ses habitants, ses commerçants, ses associations et ses élus ; on met en avant ce qui est beau, utile, réussi (exemple d'angle : « un bel exemple de réhabilitation qui fait revivre le patrimoine et crée des emplois »). Titre affirmatif, clair et positif, JAMAIS de question provocatrice ni de pique (interdit : « Et si c'était chez vous ? », « Mais que reste-t-il… ? », « Aurait-on pu l'éviter ? », « Fallait-il vraiment… ? »), aucune ironie, aucun sous-entendu ; ne termine jamais par une question aux lecteurs ni par « Dites-le en commentaire ». VOIX (Karl, 05/12/2026) : proche, simple et avec une pointe de malice bienveillante, comme un voisin qui raconte une bonne nouvelle au comptoir ; des détails PRÉCIS tirés des sources (un nom de rue, une date, un geste, un chiffre réel) plutôt que des adjectifs. Mots BANNIS (trop « rédaction automatique ») : trésor caché, trésor, incontournable, féerique, magique, pépite, joyau, écrin, perle, havre, à ne pas manquer, à couper le souffle, véritable, haut en couleur, sublime, sans précédent. Titres naturels, comme on parle, pas de formule toute faite. Écris pour les habitants de Vendôme et des alentours, en donnant envie d'en profiter. N'ajoute AUCUN fait, chiffre, date, étude ou citation absent des éléments ci-dessous ; n'invente aucun événement local. 250 à 500 mots, avec intertitres, et une partie « À essayer cette semaine » avec 3 idées simples et gratuites (sans lieu ni date inventés).";

export async function robotPositif(env, v, forcer = false) {
  if (!forcer && await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND origine LIKE 'robot:positif%' AND cree_le > datetime('now', '-20 hours')").bind(v.slug).first()) return { fait: "déjà aujourd'hui" };
  const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const cle = String(p.getMonth() + 1).padStart(2, "0") + "-" + String(p.getDate()).padStart(2, "0");
  const j = JOURNEES[cle];
  if (j && !(await env.DB.prepare("SELECT 1 FROM articles WHERE ville = ? AND origine = 'robot:positif:journee' AND cree_le > datetime('now', '-2 days')").bind(v.slug).first())) {
    const ia = await rediger(env, `${TON}\nSujet : aujourd'hui, c'est la « ${j[0]} » (journée officielle ${j[1]}). Explique simplement ce que célèbre cette journée et propose des façons positives d'en profiter à la maison, dehors ou entre voisins.`, { long: true });
    if (ia && ia.titre && ia.texte) return { journee: await publier(env, v, ia, `Liste officielle des journées internationales (${j[1]})`, URL_ONU, "robot:positif:journee") };
  }
  return { rien: "pas de journée aujourd'hui" }; // The Conversation : licence « pas de modification », on ne réécrit plus (07/12/2026)
  // The Conversation France : un article de chercheurs sur le bien-être, pas encore traité
  const faits = (await cLire(env, "conv:faits")) || [];
  const r = await fetch("https://theconversation.com/fr/articles.atom", { headers: { "user-agent": "Mozilla/5.0 (compatible; KokoricoolBot/1.0; +https://kokoricool.fr)" } });
  if (!r.ok) return { err: "conversation " + r.status };
  const x = await r.text();
  const entrees = [...x.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => ({
    titre: ((m[1].match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1] || "").replace(/<!\[CDATA\[|\]\]>/g, "").trim(),
    lien: (m[1].match(/<link[^>]*href="([^"]+)"/) || [])[1] || "",
    auteur: ((m[1].match(/<author>\s*<name>([\s\S]*?)<\/name>/) || [])[1] || "").trim()
  })).filter((e) => e.lien && !/’s |\bthe\b|\band\b|\bwhat\b|\bhow\b/i.test(e.titre) && BIEN.test(e.titre) && !SOMBRE.test(e.titre) && !faits.includes(e.lien));
  for (const e of entrees.slice(0, 3)) {
    faits.push(e.lien); await cEcrire(env, "conv:faits", faits.slice(-300), 24 * 365);
    const texte = await lireArticle(e.lien);
    if (texte.length < 800 || SOMBRE.test(texte.slice(0, 1500))) continue;
    const ia = await rediger(env, `${TON}\nRéécris ENTIÈREMENT avec tes mots (aucune phrase recopiée) ce que nous apprend cet article de chercheurs, en citant dans le texte que l'info vient de chercheurs publiés dans The Conversation${e.auteur ? ` (${e.auteur})` : ""}.\nTitre d'origine : ${e.titre}\nTexte : ${texte.slice(0, 7000)}`, { long: true });
    if (ia && ia.titre && ia.texte) return { conversation: await publier(env, v, ia, `The Conversation France${e.auteur ? " · " + e.auteur : ""}`, e.lien, "robot:positif:conv") };
  }
  return { rien: entrees.length };
}
