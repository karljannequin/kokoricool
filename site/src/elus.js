// ===== « Les élus ont la parole » sur Kokoricool Vendôme (Karl, 04/12/2026 : « on doit leur donner vraiment la parole ») =====
// Chaque mairie / élu a son lien personnel (/elu/<jeton>, créé dans /admin/maires, envoyé par Karl).
// Ce qu'il écrit arrive en brouillon ; Karl publie en un clic depuis le mail d'alerte (/vendome/elu-ok/<clé>).
// Un événement daté va aussi dans l'agenda. Karl reste directeur de la publication.
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const coupe = (t, n) => { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, "") + "…" : t; };

export async function eluValider(env, request, cle) {
  const row = await env.DB.prepare("SELECT valeur FROM cache WHERE cle = ?").bind("eluok:" + cle).first();
  if (!row) return new Response("Lien expiré ou déjà utilisé.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  const d = JSON.parse(row.valeur);
  const a = await env.DB.prepare("SELECT * FROM articles WHERE ville = ? AND slug = ?").bind(d.ville, d.slug).first();
  if (!a) return new Response("Texte introuvable.", { status: 404 });
  let msg = "";
  if (request.method === "POST") {
    const f = await request.formData(), act = f.get("action");
    if (act === "publier") {
      await env.DB.prepare("UPDATE articles SET statut = 'publie', publie_le = datetime('now') WHERE id = ?").bind(a.id).run();
      if (d.type === "evenement" && d.date)
        await env.DB.prepare("INSERT OR IGNORE INTO evenements (url, ville, titre, date_debut, date_fin, commune, horaires, source, detail) VALUES (?,?,?,?,?,?,?,?,1)")
          .bind(`/${d.ville}/${d.slug}`, d.ville, String(a.titre).slice(0, 200), d.date, d.date, d.commune, "Annoncé par la mairie", "Mairie de " + d.commune).run();
      msg = "✅ Publié sur Kokoricool Vendôme" + (d.type === "evenement" && d.date ? " et ajouté à l'agenda." : ".");
    } else if (act === "retirer") {
      await env.DB.prepare("UPDATE articles SET statut = 'retire' WHERE id = ?").bind(a.id).run();
      msg = "Texte retiré de Kokoricool Vendôme (gardé en archives).";
    } else if (act === "refuser") {
      await env.DB.prepare("UPDATE articles SET statut = 'refuse' WHERE id = ?").bind(a.id).run();
      msg = "Texte refusé (gardé en archives).";
    }
  }
  const st = msg ? (msg.startsWith("✅") ? "publie" : "retire") : a.statut;
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>La mairie a la parole</title>
<style>body{margin:0;font-family:system-ui,sans-serif;background:#f4f6fa;color:#0b1a3f}.w{max-width:720px;margin:0 auto;padding:24px 16px}.c{background:#fff;border-radius:18px;padding:20px;margin-bottom:14px}h1{font-size:22px;margin:0 0 8px}.n{color:#64748b;font-size:14px}.t{white-space:pre-wrap;line-height:1.55}button{border:0;border-radius:99px;padding:12px 22px;font-weight:800;font-size:15px;cursor:pointer;margin-right:8px}.ok{background:#d7141a;color:#fff}.no{background:#e9edf3;color:#0b1a3f}.m{background:#e8f7ee;color:#17693a;border-radius:14px;padding:14px;font-weight:700}</style></head><body><div class="w">
${msg ? `<div class="m">${esc(msg)}</div>` : ""}
<div class="c"><p class="n">🏛️ La mairie a la parole · ${esc(a.source_nom || "")}${d.type === "evenement" ? " · Événement" : d.type === "pratique" ? " · Info pratique" : ""}${d.date ? " · " + esc(d.date.split("-").reverse().join("/")) : ""}</p><h1>${esc(a.titre)}</h1><div class="t">${esc(a.texte)}</div></div>
${st === "a_valider" ? `<form method="post" class="c"><p class="n">Vous êtes directeur de la publication : vérifiez qu'il n'y a pas d'attaque personnelle ni de propagande électorale.</p><button class="ok" name="action" value="publier">Publier</button><button class="no" name="action" value="refuser">Refuser</button></form>` : st === "publie" ? `<form method="post" class="c"><p><a href="/${esc(d.ville)}/${esc(d.slug)}">Voir le texte en ligne →</a></p><p class="n">Le texte est publié. En cas de problème (attaque personnelle, propagande électorale), vous pouvez le retirer.</p><button class="no" name="action" value="retirer">Retirer</button></form>` : ""}
</div></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

// La rubrique sur Kokoricool Vendôme : « La mairie a la parole », aux couleurs de la République (bleu, blanc, rouge)
export async function elusH(env, base, lien) {
  let arts = [];
  try { arts = (await env.DB.prepare("SELECT slug, titre, chapo, texte, source_nom, emoji, publie_le FROM articles WHERE ville = 'vendome' AND rubrique = 'maires' AND COALESCE(origine,'') NOT LIKE 'robot%' AND statut = 'publie' ORDER BY publie_le DESC LIMIT 12").all()).results; } catch (e) {}
  if (!arts.length) return "";
  const cartes = arts.map((a) => `<a class="el-c" href="${base}/${esc(a.slug)}"><span class="el-s"><span class="el-e">${esc(a.emoji || "📣")}</span>${esc(String(a.source_nom || "").split(" · ")[0])}</span><b>${esc(a.titre)}</b><p>${esc(coupe(a.texte, 170))}</p><i>Lire ›</i></a>`).join("");
  return `<section class="sec" id="elus"><h2 class="el-h"><span class="el-f" aria-hidden="true"><i></i><i></i><i></i></span>La mairie a la parole <small>● En direct de votre mairie</small></h2><div class="el-l">${cartes}</div><p class="prop"><a href="${lien}" target="_blank" rel="noopener">🏛️ Vous êtes une mairie du Vendômois ? Demandez votre lien</a></p></section>
<style>.el-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;color:#000091}.el-h small{font:800 12px Figtree,sans-serif;color:#e1000f;text-transform:uppercase;letter-spacing:.5px;animation:eluC 1.1s steps(2) infinite}.el-f{display:inline-flex;height:22px;border-radius:3px;overflow:hidden;box-shadow:0 0 0 1px #d9dde8}.el-f i{width:9px;background:#000091}.el-f i+i{background:#fff}.el-f i+i+i{background:#e1000f}
.el-l{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 12px;scrollbar-width:none;overscroll-behavior-x:contain}.el-c{flex:0 0 min(320px,82%);scroll-snap-align:start;display:flex;flex-direction:column;gap:6px;background:#fff;border:1.5px solid #dfe3f0;border-top:5px solid;border-image:linear-gradient(90deg,#000091 33%,#fff 33% 66%,#e1000f 66%) 1;padding:16px;text-decoration:none;color:#0b1a3f;transition:transform .2s;box-shadow:0 4px 14px rgba(0,0,145,.07)}.el-c:hover{transform:translateY(-3px)}.el-e{font-size:18px;margin-right:6px}.el-s{font:800 12.5px Figtree,sans-serif;color:#000091;text-transform:uppercase;letter-spacing:.03em;display:flex;align-items:center}.el-c b{font:800 18px/1.25 'Roboto Condensed',sans-serif}.el-c p{margin:0;color:#475569;font-size:14.5px;line-height:1.45}.el-c i{margin-top:auto;font-style:normal;font-weight:800;color:#e1000f}</style>`;
}
