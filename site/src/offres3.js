// « Nos offres » façon boutique en ligne (essai, Karl 01/12/2026 : « plus simple, ça doit faire commande en ligne »).
// Cartes produits (visuel, nom, prix, « Ajouter au panier »), panier qui s'ouvre sur le côté, paiement Stripe.
// Même panier (kkPanier) et même paiement (/api/commande) que /panier.
import { OFFRES, SCRIPT_PANIER } from "./boutique.js";
import { METIERS } from "./metiers.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const nf = (n) => (n % 1 ? n.toFixed(2).replace(".", ",") : String(n));
const IMG = {
  "site-classique": "offre-site-blanc.webp", "site-commande": "met-site-k.webp", "site-mesure": "minitel.webp",
  "pack-fid": "vip-fond.webp", jeu: "jeu-pince.webp", vip: "vip-carte.webp?v=3", avis: "avis-pin-seul.webp",
  marque: "marque-banane-rouge.webp", atypique: "piment.webp",
};
const BADGE = { "site-classique": "Le plus choisi", "site-commande": "0 % de commission", "pack-fid": "Le meilleur rapport" };

function prixHtml(a) {
  if (a.prix && a.mois) return `<b>${nf(a.prix)} €</b><span>HT, puis ${nf(a.mois)} € / mois</span>`;
  if (a.prix) return `<b>${nf(a.prix)} €</b><span>HT, une seule fois</span>`;
  if (a.mois) return `<b>${nf(a.mois)} €</b><span>HT / mois, sans engagement</span>`;
  return `<b class="dv">Sur devis</b><span>prix annoncé avant</span>`;
}

export function pageOffres3(gabarit, origine) {
  const site = OFFRES.find((o) => o.cle === "site");
  const M = (k) => METIERS.find((m) => m.k === k);
  const carte = (a, desc, pts = []) => {
    const img = IMG[a.id] || IMG[(a.id || "").replace(/-.*/, "")];
    const devis = !a.prix && !a.mois;
    return `<article class="o3-c"><div class="o3-v">${BADGE[a.id] ? `<i class="o3-bd">${esc(BADGE[a.id])}</i>` : ""}${img ? `<img src="/visuel/photo/${img}" alt="" loading="lazy">` : ""}</div>
<div class="o3-b"><h3>${esc(a.nom)}</h3><p>${esc(desc)}</p>${pts.length ? `<ul>${pts.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
<div class="o3-p">${prixHtml(a)}</div>
<button type="button" class="o3-add${devis ? " dv" : ""}" data-art='${esc(JSON.stringify(a))}'><span>${devis ? "Demander un devis" : "Ajouter au panier"}</span></button></div></article>`;
  };
  const sites = site.formules.map((g) => carte({ id: g.id, nom: g.nom, prix: g.prix || 0, mois: g.mois || 0, service: "creation-site-internet" }, g.id === "site-mesure" ? "Vous voulez sortir du cadre ? Un site 100 % sur mesure." : (g.resume || []).join(" · ")));
  const opts = (site.formules[0].options || []).map((x) => {
    const a = { id: x.id, nom: x.nom, prix: x.prix || 0, mois: x.mois || 0, service: "creation-site-internet", option: 1 };
    return `<div class="o3-o"><span class="o3-oi">${x.ico || "+"}</span><div><b>${esc(x.nom)}</b><small>${esc(x.desc)}</small></div><em>${a.prix ? nf(a.prix) + " €" : nf(a.mois) + " € / mois"}</em><button type="button" class="o3-add o3-sm" data-art='${esc(JSON.stringify(a))}' aria-label="Ajouter ${esc(x.nom)}"><span>Ajouter</span></button></div>`;
  });
  const fid = ["pack", "jeu", "vip", "avis"].map((k) => M(k)).filter(Boolean).map((m) => carte(m.art, m.p, (m.pts || []).slice(0, 2)));
  const jeuOpt = (M("jeu").opts || []).map((o) => `<div class="o3-o"><span class="o3-oi">🎉</span><div><b>${esc(o.nom)}</b><small>En plus des jeux-concours par QR code.</small></div><em>${nf(o.mois)} € / mois</em><button type="button" class="o3-add o3-sm" data-art='${esc(JSON.stringify(o))}'><span>Ajouter</span></button></div>`);
  const mesure = ["marque", "atypique"].map((k) => M(k)).filter(Boolean).map((m) => carte(m.art, m.p, (m.pts || []).slice(0, 2)));

  const corps = `<section class="o3"><div class="o3-in">
<header class="o3-t"><h1>Commander en ligne</h1><p>Choisissez, ajoutez au panier, payez en ligne. Prix HT annoncés avant, sans surprise.</p>
<ol class="o3-et"><li><b>1</b> Je choisis</li><li><b>2</b> Mon panier</li><li><b>3</b> Paiement sécurisé</li><li><b>4</b> Karl vous appelle</li></ol></header>
<h2>Votre site internet</h2><div class="o3-g">${sites.join("")}</div>
<h3 class="o3-st">Ajoutez des options à votre site</h3><div class="o3-os">${opts.join("")}</div>
<h2>Fidéliser vos clients</h2><div class="o3-g o3-g4">${fid.join("")}</div><div class="o3-os o3-os1">${jeuOpt.join("")}</div>
<h2>Sur mesure</h2><div class="o3-g o3-g2">${mesure.join("")}</div>
<p class="o3-pied">🔒 Paiement sécurisé par Stripe · Prix hors taxes, TVA 20 % ajoutée au paiement · <a href="/cgv">CGV</a></p>
</div>
<button type="button" class="o3-fab" id="o3-fab" hidden><span class="o3-fab-i">🛒</span> Mon panier <b id="o3-fn">0</b><em id="o3-ft"></em></button>
<div class="o3-ov" id="o3-ov"></div>
<aside class="o3-dr" id="o3-dr" aria-label="Mon panier"><div class="o3-dh"><h2>Mon panier</h2><button type="button" class="o3-x" id="o3-x" aria-label="Fermer">×</button></div>
<div class="o3-dl" id="o3-dl"></div>
<div class="o3-df"><div class="o3-tt"><span>À payer aujourd'hui</span><b id="o3-t1">0 €</b></div><div class="o3-tt o3-tm"><span>Puis chaque mois</span><b id="o3-t2">0 €</b></div><p class="o3-dv" id="o3-dv" hidden>+ offres sur devis : Karl vous rappelle avec le prix.</p>
<a class="o3-pay" id="o3-pay" href="/contact">Payer en ligne →</a><button type="button" class="o3-cont" id="o3-cont">Continuer mes achats</button>
<p class="o3-sec">🔒 Paiement sécurisé par Stripe. Prix HT, TVA 20 % ajoutée au paiement. En validant, vous acceptez nos <a href="/cgv">CGV</a>.</p></div></aside></section>
<style>
.o3{background:#f6f7fb;padding:34px 0 110px;color:#0b1a3f;font-family:Figtree,system-ui,sans-serif}
.o3-in{max-width:1180px;margin:0 auto;padding:0 18px}
.o3-t{text-align:center;margin-bottom:12px}.o3-t h1{margin:0;font:900 clamp(32px,4vw,46px)/1.05 Figtree,sans-serif;letter-spacing:-.02em}.o3-t p{margin:8px 0 0;font:600 16px Figtree,sans-serif;color:#5b6478}
.o3-et{list-style:none;padding:0;margin:20px auto 0;display:flex;justify-content:center;gap:8px;flex-wrap:wrap}.o3-et li{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #e3e7ef;border-radius:999px;padding:7px 14px 7px 7px;font:700 13.5px Figtree,sans-serif}.o3-et b{width:24px;height:24px;border-radius:50%;background:#e8141c;color:#fff;display:grid;place-items:center;font-size:12.5px}
.o3 h2{margin:40px 0 16px;font:900 26px Figtree,sans-serif;letter-spacing:-.01em}
.o3-g{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.o3-g4{grid-template-columns:repeat(4,1fr)}.o3-g2{grid-template-columns:repeat(2,1fr);max-width:790px}
.o3-c{background:#fff;border-radius:18px;border:1px solid #e6e9f1;overflow:hidden;display:flex;flex-direction:column;transition:transform .25s,box-shadow .25s}.o3-c:hover{transform:translateY(-4px);box-shadow:0 18px 36px rgba(11,26,63,.1)}
.o3-v{position:relative;height:190px;background:#fff;display:flex;align-items:center;justify-content:center;border-bottom:1px solid #f0f2f7}.o3-v img{max-width:86%;max-height:170px;object-fit:contain}
.o3-bd{position:absolute;left:12px;top:12px;background:#0b1a3f;color:#fff;font:800 11.5px Figtree,sans-serif;font-style:normal;padding:5px 10px;border-radius:999px;letter-spacing:.02em}
.o3-b{padding:16px 18px 18px;display:flex;flex-direction:column;flex:1}.o3-b h3{margin:0;font:900 18px/1.2 Figtree,sans-serif}.o3-b p{margin:6px 0 0;font:500 13.5px/1.45 Figtree,sans-serif;color:#5b6478}
.o3-b ul{margin:10px 0 0;padding:0;list-style:none}.o3-b li{font:600 13px/1.4 Figtree,sans-serif;color:#33405e;padding-left:20px;position:relative;margin:4px 0}.o3-b li:before{content:"✓";position:absolute;left:0;color:#1aa260;font-weight:900}
.o3-p{margin-top:auto;padding-top:14px}.o3-p b{display:block;font:900 26px/1 Figtree,sans-serif}.o3-p b.dv{font-size:22px}.o3-p span{display:block;margin-top:4px;font:600 12.5px Figtree,sans-serif;color:#7a8296}
.o3-add{margin-top:14px;width:100%;border:0;border-radius:999px;background:#e8141c;color:#fff;font:800 15px Figtree,sans-serif;padding:13px 16px;cursor:pointer;transition:background .2s,transform .1s}.o3-add:hover{background:#c40f15}.o3-add:active{transform:scale(.98)}
.o3-add.dv{background:#0b1a3f}.o3-add.dv:hover{background:#1c2c58}
.o3-add.ok{background:#eafaf1;color:#137a45;box-shadow:inset 0 0 0 2px #1aa260}
.o3-st{margin:22px 0 10px;font:800 16px Figtree,sans-serif;color:#33405e}
.o3-os{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.o3-os1{grid-template-columns:1fr;max-width:580px;margin-top:12px}
.o3-o{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #e6e9f1;border-radius:14px;padding:12px 12px 12px 14px}.o3-oi{font-size:22px;width:30px;text-align:center}.o3-o div{flex:1;min-width:0}.o3-o b{display:block;font:800 14.5px Figtree,sans-serif}.o3-o small{display:block;font:500 12.5px/1.35 Figtree,sans-serif;color:#7a8296}.o3-o em{font:800 14px Figtree,sans-serif;font-style:normal;white-space:nowrap}
.o3-sm{width:auto;margin:0;padding:9px 14px;font-size:13.5px}
.o3-pied{text-align:center;margin:36px 0 0;font:600 13px Figtree,sans-serif;color:#7a8296}.o3-pied a{color:#0b1a3f}
.o3-fab[hidden]{display:none}.o3-fab{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:66;display:flex;align-items:center;gap:8px;border:0;border-radius:999px;background:#0b1a3f;color:#fff;font:800 15px Figtree,sans-serif;padding:12px 20px;box-shadow:0 14px 30px rgba(11,26,63,.35);cursor:pointer}.o3-fab b{background:#e8141c;border-radius:999px;min-width:22px;height:22px;display:grid;place-items:center;font-size:12.5px;padding:0 6px}.o3-fab em{font-style:normal;font-weight:700;opacity:.85}.o3-fab.pop{animation:o3pop .45s}@keyframes o3pop{40%{transform:translateX(-50%) scale(1.08)}}
.o3-ov{position:fixed;inset:0;background:rgba(11,26,63,.35);opacity:0;pointer-events:none;transition:opacity .25s;z-index:90}.o3-ov.on{opacity:1;pointer-events:auto}
.o3-dr{position:fixed;top:0;right:0;bottom:0;width:min(420px,100%);background:#fff;z-index:91;transform:translateX(100%);transition:transform .3s cubic-bezier(.2,.8,.2,1);display:flex;flex-direction:column;box-shadow:-20px 0 40px rgba(11,26,63,.15)}.o3-dr.on{transform:none}
.o3-dh{display:flex;align-items:center;justify-content:space-between;padding:18px 20px;border-bottom:1px solid #eef1f6}.o3-dh h2{margin:0;font:900 22px Figtree,sans-serif}.o3-x{border:0;background:#f3f5f9;width:38px;height:38px;border-radius:50%;font-size:22px;cursor:pointer;color:#0b1a3f}
.o3-dl{flex:1;overflow:auto;padding:8px 20px}.o3-li{display:flex;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid #f0f2f7}.o3-li span{flex:1;font:700 14.5px/1.3 Figtree,sans-serif}.o3-li em{font:700 13px Figtree,sans-serif;font-style:normal;color:#5b6478;text-align:right;white-space:nowrap}.o3-li button{border:0;background:none;color:#a3aabb;font-size:20px;cursor:pointer;padding:0 2px}.o3-li button:hover{color:#e8141c}
.o3-vide{color:#7a8296;font:600 14px Figtree,sans-serif;padding:20px 0}
.o3-df{padding:16px 20px 20px;border-top:1px solid #eef1f6;background:#fafbfd}.o3-tt{display:flex;justify-content:space-between;align-items:baseline;font:700 14px Figtree,sans-serif}.o3-tt b{font:900 24px Figtree,sans-serif}.o3-tm b{font-size:17px}.o3-tm{margin-top:4px;color:#5b6478}
.o3-dv{margin:8px 0 0;font:600 12.5px Figtree,sans-serif;color:#7a8296}
.o3-pay{display:block;text-align:center;margin-top:14px;background:#e8141c;color:#fff;text-decoration:none;font:900 16px Figtree,sans-serif;padding:15px;border-radius:999px}.o3-pay:hover{background:#c40f15}.o3-pay.off{opacity:.45;pointer-events:none}
.o3-cont{display:block;width:100%;margin-top:8px;border:0;background:none;font:700 14px Figtree,sans-serif;color:#0b1a3f;text-decoration:underline;cursor:pointer;padding:6px}
.o3-sec{margin:8px 0 0;font:500 11.5px/1.4 Figtree,sans-serif;color:#7a8296;text-align:center}.o3-sec a{color:#0b1a3f}
@media (max-width:1000px){.o3-g4{grid-template-columns:repeat(2,1fr)}}
@media (max-width:760px){.o3-g,.o3-g2,.o3-os{grid-template-columns:1fr}.o3-g4{grid-template-columns:1fr 1fr;gap:12px}.o3-g4 .o3-v{height:130px}.o3-g4 .o3-v img{max-height:115px}.o3-g4 .o3-b{padding:12px}.o3-g4 .o3-b h3{font-size:15px}.o3-g4 .o3-b p,.o3-g4 .o3-b ul{display:none}.o3-g4 .o3-p b{font-size:20px}.o3-g4 .o3-add{font-size:13px;padding:10px 8px}.o3-o{flex-wrap:wrap}.o3-o em{margin-left:42px}.o3-sm{margin-left:auto}}
body:has(.o3-fab:not([hidden])) .wa{bottom:84px}
</style>${SCRIPT_PANIER}
<script>(function(){var DL=document.getElementById('o3-dl'),DR=document.getElementById('o3-dr'),OV=document.getElementById('o3-ov'),FAB=document.getElementById('o3-fab'),PAY=document.getElementById('o3-pay');
function f(n){n=Math.round(n*100)/100;return n%1?n.toFixed(2).replace('.',','):String(n)}
function ouvrir(){DR.classList.add('on');OV.classList.add('on')}function fermer(){DR.classList.remove('on');OV.classList.remove('on')}
OV.onclick=fermer;document.getElementById('o3-x').onclick=fermer;document.getElementById('o3-cont').onclick=fermer;FAB.onclick=ouvrir;
function px(x){return (x.prix?f(x.prix)+' €':'')+(x.prix&&x.mois?' + ':'')+(x.mois?f(x.mois)+' €/mois':'')+(!x.prix&&!x.mois?'devis':'')}
function rendu(){var p=kkPanier.lire(),t=0,m=0,d=0;
document.querySelectorAll('.o3 [data-art]').forEach(function(b){var x=JSON.parse(b.getAttribute('data-art'));var on=p.some(function(y){return y.id==x.id});b.classList.toggle('ok',on);var s=b.querySelector('span');if(b.classList.contains('o3-sm'))s.textContent=on?'✓ Ajouté':'Ajouter';else s.textContent=on?'✓ Dans le panier':(b.classList.contains('dv')?'Demander un devis':'Ajouter au panier')});
DL.innerHTML=p.length?'':'<p class="o3-vide">Votre panier est vide.</p>';
p.forEach(function(x,k){t+=x.prix||0;m+=x.mois||0;if(!x.prix&&!x.mois)d=1;var l=document.createElement('div');l.className='o3-li';var a=document.createElement('span');a.textContent=x.nom;var e=document.createElement('em');e.textContent=px(x);var r=document.createElement('button');r.type='button';r.setAttribute('aria-label','Retirer');r.textContent='×';r.onclick=function(){var q=kkPanier.lire();q.splice(k,1);kkPanier.ecrire(q);rendu()};l.appendChild(a);l.appendChild(e);l.appendChild(r);DL.appendChild(l)});
document.getElementById('o3-t1').textContent=f(t)+' €';document.getElementById('o3-t2').textContent=f(m)+' €';document.getElementById('o3-dv').hidden=!d;
var fn=document.getElementById('o3-fn');if(fn.textContent!=String(p.length)){FAB.classList.remove('pop');void FAB.offsetWidth;FAB.classList.add('pop')}fn.textContent=p.length;document.getElementById('o3-ft').textContent=p.length?'· '+f(t)+' €'+(m?' + '+f(m)+' €/mois':''):'';FAB.hidden=!p.length;
var paye=p.some(function(x){return x.prix||x.mois});PAY.textContent=paye?'Payer en ligne →':'Envoyer ma demande →';PAY.classList.toggle('off',!p.length);
var msg='Ma commande : '+p.map(function(x){return x.nom+' ('+px(x)+')'}).join(', ')+'. Total : '+f(t)+' €'+(m?' puis '+f(m)+' €/mois':'')+'.';PAY.href='/contact?message='+encodeURIComponent(msg)}
PAY.addEventListener('click',function(ev){var p=kkPanier.lire();if(!p.length||!p.some(function(x){return x.prix||x.mois}))return;ev.preventDefault();if(PAY.dataset.b)return;PAY.dataset.b=1;var tx=PAY.textContent;PAY.textContent='Un instant…';fetch('/api/commande',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids:p.map(function(x){return x.id})})}).then(function(r){return r.json()}).then(function(j){location.href=j&&j.url?j.url:PAY.href}).catch(function(){location.href=PAY.href}).finally(function(){setTimeout(function(){delete PAY.dataset.b;PAY.textContent=tx},4000)})});
document.querySelectorAll('.o3 [data-art]').forEach(function(b){b.addEventListener('click',function(){var x=JSON.parse(b.getAttribute('data-art'));var p=kkPanier.lire(),k=p.findIndex(function(y){return y.id==x.id});if(k>-1){p.splice(k,1);kkPanier.ecrire(p);rendu();return}if(/^site-/.test(x.id))p=p.filter(function(y){return !/^site-/.test(y.id)});p.push(x);kkPanier.ecrire(p);rendu();if(!b.classList.contains('o3-sm'))ouvrir()})});
rendu()})();</script>`;
  return gabarit({ titre: "Commander en ligne · Kokoricool (essai)", description: "Essai de la page de commande en ligne Kokoricool.", chemin: "/essai-offres", corps, origine });
}
