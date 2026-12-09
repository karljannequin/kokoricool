// Articles tirés de l'agenda (Karl, 05/12/2026 : « des tonnes d'articles tous les jours ») :
// 1) « Que faire aujourd'hui à Vendôme et alentours ? » chaque matin (sans IA) ;
// 2) « Votre week-end à Vendôme » le vendredi (sans IA, avec la météo) ;
// 3) un article par sortie des 3 prochains jours (IA gratuite, faits de la fiche reformulés, jamais recopiés).
import { slugify, rediger, iaDisponible, chiffresInventes } from "./media.js";
import { cLire, cEcrire, meteo, METEO } from "./kv.js";

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const iso = (d) => d.toISOString().slice(0, 10);
const jourFr = (s) => { const d = new Date(s + "T12:00:00Z"); return `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; };
const net = (t) => String(t || "").replace(/\s+/g, " ").trim();
const court = (e) => (new Date(e.date_fin || e.date_debut) - new Date(e.date_debut)) / 864e5 <= 6;
const repetitif = (e) => /march[ée] hebdo|cours de |atelier hebdo|permanence|tous les (lundis|mardis|mercredis|jeudis|vendredis|samedis|dimanches)/i.test(e.titre);

async function inserer(env, slug, titre, chapo, texte, origine, source, url) {
  if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = 'vendome' AND slug = ?").bind(slug).first()) { await env.DB.prepare("UPDATE articles SET titre = ?, chapo = ?, texte = ? WHERE ville = 'vendome' AND slug = ?").bind(titre.slice(0, 140), chapo.slice(0, 400), texte.slice(0, 9000), slug).run(); return 0; } // remis à jour à chaque passage (nouvelles sorties, nouveaux liens)
  await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, publie_le) VALUES ('vendome',?,?,?,?,?,?,?, 'publie', ?, datetime('now'))")
    .bind(slug, "sorties", titre.slice(0, 140), chapo.slice(0, 400), texte.slice(0, 9000), source, url || null, origine).run();
  return 1;
}

const ligne = (e) => `- [${net(e.titre).replace(/[\[\]()]/g, " ")}](${e.slug ? "/vendome/" + e.slug : "/vendome#agenda"})${e.commune ? " · " + e.commune : ""}${e.horaires ? " · " + net(e.horaires).slice(0, 80) : ""}${e.prix ? " · " + net(e.prix).slice(0, 40) : ""}`;

export async function robotArticlesSorties(env, v) {
  const r = { jour: 0, weekend: 0, sorties: 0 };
  const p = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const A = iso(new Date(Date.UTC(p.getFullYear(), p.getMonth(), p.getDate())));
  // Mêmes sorties que l'agenda de la page (Karl / avis du 05/12/2026 : les chiffres doivent être cohérents)
  const tousDe = async (d1, d2) => (await env.DB.prepare("SELECT e.*, (SELECT slug FROM articles a WHERE a.id = e.article_id) slug FROM evenements e WHERE e.ville = 'vendome' AND e.detail = 1 AND e.date_debut IS NOT NULL AND e.date_debut <= ? AND e.date_fin >= ? AND (e.categorie IS NULL OR e.categorie != 'annule') ORDER BY e.date_debut, e.titre LIMIT 600").bind(d2, d1).all()).results;
  const evsDe = async (d1, d2) => (await tousDe(d1, d2)).filter(court);
  const longsDe = async (d) => (await tousDe(d, d)).filter((e) => !court(e) && (new Date(e.date_fin) - new Date(e.date_debut)) / 864e5 <= 60);
  const uniq = (l) => { const vus = new Set(); return l.filter((e) => { const k = slugify(e.titre) + (e.commune || ""); if (vus.has(k)) return false; vus.add(k); return true; }); };

  // 1) Que faire aujourd'hui ? (dès 6 h, une fois par jour)
  if (p.getHours() >= 6) {
    const l = await evsDe(A, A), lg = await longsDe(A), n = l.length + lg.length;
    if (l.length >= 2) {
      const t = `Que faire aujourd'hui à Vendôme et alentours ? ${n} sorties ce ${jourFr(A)}`;
      const texte = `Bonne nouvelle : ce ${jourFr(A)}, le Vendômois a de quoi vous occuper ! Voici toutes les sorties du jour à Vendôme et dans les communes alentour.\n\n## Au programme aujourd'hui\n${l.slice(0, 60).map(ligne).join("\n")}\n\n${lg.length ? `## Expos et animations en cours\n${lg.slice(0, 40).map(ligne).join("\n")}\n\n` : ""}## En pratique\n- Les horaires et tarifs viennent des organisateurs et de l'office de tourisme : vérifiez-les avant de partir.\n- Toutes les autres dates sont dans l'agenda de Kokoricool Vendôme.\n\nBelle journée à tous !`;
      r.jour = await inserer(env, "que-faire-a-vendome-" + A, t, `${n} sorties à Vendôme et alentours ce ${jourFr(A)} : concerts, expos, marchés, spectacles… Toute la liste est ici.`, texte, "robot:sorties-jour", "Agenda de Kokoricool Vendôme (office de tourisme et organisateurs)");
    }
  }
  // 1 bis) Le dimanche : idées pour ne pas s'ennuyer (Karl, 05/12/2026), sorties du jour + idées gratuites + bricolage pas cher
  if (p.getDay() === 0 && p.getHours() >= 6) {
    const l = uniq(await evsDe(A, A));
    let m = null; try { m = await meteo(env, v); } catch (e) {}
    const mt = m && m[A] ? `${(METEO[m[A].code] || ["", ""])[1] || "Météo"}, de ${m[A].min}° à ${m[A].max}°` : "";
    const texte = `Dimanche, on fait quoi ? Pas de panique : entre les sorties du Vendômois, les balades et les petites activités à faire à la maison, il y a de quoi remplir la journée sans se ruiner.${mt ? `\n\nCôté ciel à Vendôme aujourd'hui : ${mt.toLowerCase()}.` : ""}\n\n` +
      (l.length ? `## On sort ! Les rendez-vous du jour\n${l.slice(0, 15).map(ligne).join("\n")}\n\n` : "") +
      `## On prend l'air, gratuitement\n- Une balade au bord du Loir, à pied ou à vélo.\n- Grimper jusqu'aux ruines du château de Vendôme, sur la colline, pour profiter de la vue sur la ville.\n- Un tour au marché ou dans les rues du centre, un café en terrasse si le soleil est de la partie.\n- Si la météo le permet, un pique-nique en famille.\n\n` +
      `## On reste au chaud et on crée\nPas besoin de dépenser beaucoup : un peu de carton, de la colle, des feutres et c'est parti. Pour trouver des idées faciles et pas chères, ces sites connus en regorgent :\n- [Tête à modeler : bricolages et activités manuelles](https://www.teteamodeler.com/)\n- [Momes : activités créatives pour les enfants](https://www.momes.net/)\n- [Marmiton : une recette du dimanche à faire ensemble](https://www.marmiton.org/)\n\n## En pratique\n- Les horaires des sorties viennent des organisateurs : vérifiez-les avant de partir.\n- Toutes les autres dates sont dans l'agenda de Kokoricool Vendôme.\n\nBon dimanche à tous !`;
    r.dimanche = await inserer(env, "dimanche-a-vendome-" + A, "Dimanche à Vendôme : nos idées pour ne pas s'ennuyer", `Sorties du jour, balades gratuites et bricolages pas chers : de quoi passer un bon dimanche à Vendôme et alentours.`, texte, "robot:dimanche", "Kokoricool Vendôme (agenda de Kokoricool Vendôme)");
  }
  // 2) Votre week-end (vendredi dès 12 h)
  if (p.getDay() === 5 && p.getHours() >= 12) {
    const S = iso(new Date(Date.parse(A) + 864e5)), D = iso(new Date(Date.parse(A) + 2 * 864e5));
    const lS = uniq(await evsDe(S, S)), lD = uniq(await evsDe(D, D));
    if (lS.length + lD.length >= 3) {
      let m = null; try { m = await meteo(env, v); } catch (e) {}
      const mt = (d) => (m && m[d] ? ` (${(METEO[m[d].code] || ["", ""])[1].toLowerCase() || "météo"}, ${m[d].min}° à ${m[d].max}°)` : "");
      const texte = `Le week-end arrive, et le Vendômois a sorti le grand jeu : ${lS.length + lD.length} rendez-vous pour samedi et dimanche, à Vendôme et tout autour.\n\n## Samedi ${jourFr(S).split(" ").slice(1).join(" ")}${mt(S)}\n${lS.slice(0, 30).map(ligne).join("\n") || "- Pas de sortie annoncée pour l'instant."}\n\n## Dimanche ${jourFr(D).split(" ").slice(1).join(" ")}${mt(D)}\n${lD.slice(0, 30).map(ligne).join("\n") || "- Pas de sortie annoncée pour l'instant."}\n\n## En pratique\n- Horaires et tarifs donnés par les organisateurs : vérifiez-les avant de partir.\n- L'agenda complet de Kokoricool Vendôme est mis à jour toutes les heures.\n\nExcellent week-end à tous !`;
      r.weekend = await inserer(env, "votre-week-end-a-vendome-" + S, `Votre week-end à Vendôme et alentours : ${lS.length + lD.length} sorties au programme`, `Samedi et dimanche, ${lS.length + lD.length} rendez-vous vous attendent dans le Vendômois. Voici le programme complet.`, texte, "robot:sorties-weekend", "Agenda de Kokoricool Vendôme (office de tourisme et organisateurs)");
    }
  }
  // 3) Un article par sortie des 3 prochains jours (12 par jour au maximum, dans le quota IA gratuit)
  const cle = "sortart:" + A; let faits = (await cLire(env, cle)) || 0;
  if (faits < 8 && (await iaDisponible(env, 0))) {
    const fin = iso(new Date(Date.parse(A) + 3 * 864e5));
    const prets = uniq((await env.DB.prepare("SELECT * FROM evenements WHERE ville = 'vendome' AND article_id IS NULL AND date_debut IS NOT NULL AND date_debut >= ? AND date_debut <= ? AND (categorie IS NULL OR categorie != 'annule') ORDER BY date_debut LIMIT 60").bind(A, fin).all()).results.filter(court).filter((e) => !repetitif(e)));
    for (const e of prets.filter((x) => !/petit vend|lepetitvendomois/i.test((x.source || "") + " " + (x.url || ""))).slice(0, 4)) { // pas d'article détaillé pour leurs sorties (Karl, 07/12/2026)
      if (faits >= 24) break;
      await env.DB.prepare("UPDATE evenements SET article_id = 0 WHERE url = ?").bind(e.url).run(); // pris (0 = pas d'article si l'IA échoue)
      const quand = e.date_debut === (e.date_fin || e.date_debut) ? "le " + jourFr(e.date_debut) : `du ${jourFr(e.date_debut)} au ${jourFr(e.date_fin)}`;
      const brut = `Nous sommes le ${jourFr(A)}. Cette sortie a lieu ${quand} : elle n'a PAS ENCORE EU LIEU, écris tout AU FUTUR (« aura lieu », « vous attend »), jamais de bilan (« réussi », « a rassemblé », « succès »). Sortie à annoncer sur Kokoricool Vendôme. Écris une courte annonce (80 à 180 mots) qui donne envie d'y aller, avec tes propres mots (ne recopie aucune phrase de la description), uniquement à partir de ces faits. Titre affirmatif avec le nom de la sortie et la commune. Termine par une partie « ## En pratique » (une ligne par info, commençant par « - ») : quand, où, horaires, tarif s'ils sont donnés. Pas de question finale.\nNom : ${net(e.titre)}\nQuand : ${quand}\nCommune : ${e.commune || "Vendôme"}\nAdresse : ${net(e.adresse)}\nHoraires : ${net(e.horaires)}\nTarif : ${net(e.prix)}\nDescription (faits à reformuler) : ${net(e.description).slice(0, 1500)}`;
      const ia = await rediger(env, brut);
      if (!ia || !ia.titre || !ia.texte || String(ia.texte).length < 120 || chiffresInventes(ia, brut).length) continue; // 100 % factuel
      let slug = slugify(ia.titre); if (await env.DB.prepare("SELECT 1 FROM articles WHERE ville = 'vendome' AND slug = ?").bind(slug).first()) slug += "-" + Date.now().toString(36);
      const ins = await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, publie_le) VALUES ('vendome',?, 'sorties', ?,?,?,?,?, 'publie', 'robot:sortie', datetime('now'))")
        .bind(slug, String(ia.titre).slice(0, 140), String(ia.chapo || "").slice(0, 400), String(ia.texte).replace(/\\n/g, "\n").slice(0, 6000), ...(/petit vend|lepetitvendomois/i.test((e.source || "") + " " + e.url) ? [null, null] : [e.source || "Office de tourisme de Vendôme", e.url])).run(); // Petit Vendômois : jamais cité ni lié (Karl, 07/12/2026)
      await env.DB.prepare("UPDATE evenements SET article_id = ? WHERE url = ?").bind(ins.meta.last_row_id, e.url).run();
      faits++; r.sorties++;
    }
    await cEcrire(env, cle, faits, 30);
  }
  return r;
}
