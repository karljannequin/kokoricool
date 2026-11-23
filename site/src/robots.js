// ===== Les robots de Kokoricool : sources publiques et gratuites, lues chaque matin =====
// Principe : les gens n'envoient rien. Tout vient d'ici. Rien n'est publié sans le clic de Karl,
// sauf les blocs pratiques (carburant, rappels, immobilier) qui sont des données officielles brutes.
import { esc, slugify, rediger } from "./media.js";

export const SCHEMA_ROBOTS = [
  `CREATE TABLE IF NOT EXISTS sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ville TEXT NOT NULL, nom TEXT NOT NULL, url TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'rss', actif INTEGER NOT NULL DEFAULT 1, cree_le TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (ville, url))`,
  `CREATE TABLE IF NOT EXISTS robot_vus (cle TEXT PRIMARY KEY, cree_le TEXT NOT NULL DEFAULT (datetime('now')))`,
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
  return items.filter((i) => i.titre && i.lien);
}

async function dejaVu(env, cle) {
  const r = await env.DB.prepare("INSERT OR IGNORE INTO robot_vus (cle) VALUES (?)").bind(cle).run();
  return !r.meta || r.meta.changes === 0;
}

// Robot des fils : chaque nouvel article d'une source officielle devient un brouillon rédigé par l'IA (ton Kokoricool)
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
      await env.DB.prepare("INSERT INTO articles (ville, slug, rubrique, titre, chapo, texte, source_nom, source_url, statut, origine, fb_texte) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
        .bind(ville, slug, ia.rubrique || "actu", String(ia.titre || it.titre).slice(0, 140), String(ia.chapo || "").slice(0, 300), String(ia.texte || it.texte).slice(0, 6000), s.nom, it.lien, "a_valider", "robot:rss", ia.facebook ? String(ia.facebook).slice(0, 1000) : null).run();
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

// Carburants : la station la moins chère dans un rayon de 15 km (prix officiels, mis à jour en continu)
export async function robotCarburant(env, v, f = fetch) {
  if (!v.lat) return null;
  const ou = encodeURIComponent(`within_distance(geom, geom'POINT(${v.lon} ${v.lat})', 15km)`);
  const r = await f(`https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/prix-des-carburants-en-france-flux-instantane-v2/records?where=${ou}&limit=60`);
  if (!r.ok) return null;
  const st = (await r.json()).results || [];
  const out = {};
  for (const [k, nom] of [["gazole", "Gazole"], ["e10", "SP95-E10"], ["sp98", "SP98"]]) {
    const ok = st.filter((s) => s[k + "_prix"]).sort((a, b) => a[k + "_prix"] - b[k + "_prix"]);
    if (ok.length) out[k] = { nom, prix: ok[0][k + "_prix"], adresse: ok[0].adresse, ville: ok[0].ville, maj: ok[0][k + "_maj"], n: ok.length };
  }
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

// Le bloc « Vie pratique » de la page ville : uniquement des données officielles, à jour
export async function blocPratique(env, v) {
  const [carb, rappels, immo] = await Promise.all([cacheLire(env, "carb:" + v.slug), cacheLire(env, "rappels"), cacheLire(env, "immo:" + v.slug)]);
  const euro = (n) => Number(n).toFixed(3).replace(".", ",") + " €";
  const mille = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const maj = (t) => { t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); };
  const court = (t, n) => { t = String(t || ""); return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, "") + "…" : t; };
  const cartes = [];
  if (carb && Object.keys(carb).length) cartes.push(`<div class="prat"><h3>⛽ Le plein le moins cher</h3>${Object.values(carb).map((c) => `<p><b>${esc(c.nom)} : ${euro(c.prix)}</b><br><span>${esc(c.adresse)}, ${esc(c.ville)}</span></p>`).join("")}<small>Prix officiels, ${Object.values(carb)[0].n} stations à 15 km</small></div>`);
  if (rappels && rappels.length) cartes.push(`<div class="prat"><h3>⚠️ Rappels de produits</h3>${rappels.slice(0, 3).map((r) => `<p><a href="${esc(r.lien)}" target="_blank" rel="noopener"><b>${esc(maj(r.produit))}</b></a><br><span>${esc(maj(r.marque || ""))} · ${esc(court(r.motif, 90))}</span></p>`).join("")}<small>Source : RappelConso (officiel)</small></div>`);
  if (immo) cartes.push(`<div class="prat"><h3>🏠 Combien ça vaut à ${esc(v.nom)} ?</h3>${immo.maison ? `<p><b>Maison : ${mille(immo.maison)} €/m²</b><br><span>prix médian, ${immo.nbMaison} ventes</span></p>` : ""}${immo.appart ? `<p><b>Appartement : ${mille(immo.appart)} €/m²</b><br><span>prix médian, ${immo.nbAppart} ventes</span></p>` : ""}<small>Ventes réelles ${immo.annee} (DVF, État)</small></div>`);
  const liens = [v.site_ville ? `<a href="${esc(v.site_ville)}" target="_blank" rel="noopener">🏛️ Site officiel de la mairie</a>` : "", `<a href="https://www.3237.fr/" target="_blank" rel="noopener">🩺 Pharmacie de garde : 32 37</a>`, `<a href="https://www.service-public.fr/" target="_blank" rel="noopener">📄 Démarches : service-public.fr</a>`].filter(Boolean).join("");
  return `<section class="bloc" id="pratique"><div class="bloc-tete"><h2>Vie pratique à ${esc(v.nom)}</h2></div>${cartes.length ? `<div class="prat-grid">${cartes.join("")}</div>` : ""}<div class="prat-liens">${liens}</div></section>`;
}
