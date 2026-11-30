// Paiement en ligne Stripe (Karl, 30/11/2026 : « on relie le paiement en ligne comme d'hab »), même principe que ZeBooster :
// Stripe Checkout, prix recalculés côté serveur (jamais ceux envoyés par le navigateur), TTC = HT × 1,2 avec TVA 20 % incluse,
// abonnement mensuel + frais de création au premier paiement. Clé secrète : secret Cloudflare STRIPE_SECRET_KEY (jamais dans le code).
import { OFFRES } from "./boutique.js";
import { METIERS } from "./metiers.js";

function catalogue() {
  const c = {};
  const site = OFFRES.find((o) => o.cle === "site");
  for (const g of site.formules) c[g.id] = { nom: g.nom, prix: g.prix || 0, mois: g.mois || 0 };
  for (const o of site.formules[0].options || []) c[o.id] = { nom: o.nom, prix: o.prix || 0, mois: o.mois || 0 };
  for (const m of METIERS) { if (m.art) c[m.art.id] = { nom: m.art.nom, prix: m.art.prix || 0, mois: m.art.mois || 0 }; for (const o of m.opts || []) c[o.id] = { nom: o.nom, prix: o.prix || 0, mois: o.mois || 0 }; }
  return c;
}

async function stripe(env, chemin, params, methode = "POST") {
  const corps = params ? new URLSearchParams(params).toString() : undefined;
  const r = await fetch("https://api.stripe.com/v1/" + chemin + (methode === "GET" && corps ? "?" + corps : ""), { method: methode, headers: { authorization: "Bearer " + env.STRIPE_SECRET_KEY, "content-type": "application/x-www-form-urlencoded" }, body: methode === "GET" ? undefined : corps });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("Stripe " + r.status + " " + ((j.error && j.error.message) || ""));
  return j;
}

async function tauxTVA(env) {
  const cle = "stripe-tva-" + (/^sk_live/.test(env.STRIPE_SECRET_KEY || "") ? "live" : "test");
  const deja = await env.DB.prepare("SELECT valeur FROM cache WHERE cle = ?").bind(cle).first().catch(() => null);
  if (deja && deja.valeur) return deja.valeur;
  const t = await stripe(env, "tax_rates", { display_name: "TVA", percentage: "20", inclusive: "true", country: "FR", description: "TVA française 20 %" });
  await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur) VALUES (?, ?)").bind(cle, t.id).run().catch(() => {});
  return t.id;
}

export async function creerCommande(env, origine, ids) {
  if (!env.STRIPE_SECRET_KEY) return { ok: false, raison: "paiement-pas-encore-branche" };
  const cat = catalogue();
  const choix = [...new Set((Array.isArray(ids) ? ids : []).map(String))].filter((id) => cat[id]).slice(0, 20);
  const payant = choix.filter((id) => cat[id].prix || cat[id].mois), devis = choix.filter((id) => !cat[id].prix && !cat[id].mois);
  if (!payant.length) return { ok: false, raison: "que-du-devis" };
  const tva = await tauxTVA(env);
  const p = {}; let n = 0;
  const ligne = (nom, ht, mensuel) => {
    p[`line_items[${n}][price_data][currency]`] = "eur";
    p[`line_items[${n}][price_data][product_data][name]`] = nom;
    p[`line_items[${n}][price_data][unit_amount]`] = String(Math.round(ht * 1.2 * 100));
    if (mensuel) p[`line_items[${n}][price_data][recurring][interval]`] = "month";
    p[`line_items[${n}][quantity]`] = "1";
    p[`line_items[${n}][tax_rates][0]`] = tva;
    n++;
  };
  const mensuel = payant.some((id) => cat[id].mois);
  for (const id of payant) {
    const x = cat[id];
    if (x.prix) ligne(x.mois ? `${x.nom} : création` : x.nom, x.prix, false);
    if (x.mois) ligne(x.prix ? `${x.nom} : abonnement mensuel` : x.nom, x.mois, true);
  }
  p.mode = mensuel ? "subscription" : "payment";
  p.locale = "fr";
  p["custom_text[submit][message]"] = "En validant, vous acceptez nos conditions générales de vente : kokoricool.fr/cgv";
  p["adaptive_pricing[enabled]"] = "false"; // toujours en euros (pas de conversion à 4 % pour un visiteur étranger)
  p.billing_address_collection = "required";
  p["phone_number_collection[enabled]"] = "true";
  p["tax_id_collection[enabled]"] = "true";
  p.success_url = origine + "/panier?paye={CHECKOUT_SESSION_ID}";
  p.cancel_url = origine + "/panier";
  p["metadata[commande]"] = payant.map((id) => cat[id].nom).join(", ").slice(0, 480);
  if (devis.length) p["metadata[sur_devis]"] = devis.map((id) => cat[id].nom).join(", ").slice(0, 480);
  if (mensuel) { p["subscription_data[metadata][commande]"] = p["metadata[commande]"]; }
  else { p["invoice_creation[enabled]"] = "true"; }
  const s = await stripe(env, "checkout/sessions", p);
  return { ok: true, url: s.url };
}

// Retour après paiement : on vérifie auprès de Stripe que c'est bien payé, puis on prévient Karl une seule fois.
export async function confirmerCommande(env, idSession, alerter) {
  if (!env.STRIPE_SECRET_KEY || !/^cs_[A-Za-z0-9_]+$/.test(idSession || "")) return false;
  const s = await stripe(env, "checkout/sessions/" + idSession, null, "GET").catch(() => null);
  if (!s || (s.payment_status !== "paid" && s.status !== "complete")) return false;
  const cle = "commande-vue:" + idSession;
  if (await env.DB.prepare("SELECT 1 FROM cache WHERE cle = ?").bind(cle).first().catch(() => null)) return true;
  await env.DB.prepare("INSERT OR REPLACE INTO cache (cle, valeur) VALUES (?, '1')").bind(cle).run().catch(() => {});
  const c = s.customer_details || {};
  await alerter(env, "💶 Nouvelle commande payée en ligne · Kokoricool", [["Client", c.name], ["E-mail", c.email], ["Téléphone", c.phone], ["Commande", s.metadata && s.metadata.commande], ["Sur devis (à rappeler)", s.metadata && s.metadata.sur_devis], ["Montant payé", s.amount_total ? (s.amount_total / 100).toFixed(2).replace(".", ",") + " € TTC" : ""]]).catch(() => {});
  return true;
}
