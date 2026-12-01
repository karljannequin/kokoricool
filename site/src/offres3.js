// « Commander en ligne » façon appli (essai, Karl 01/12/2026 : « responsive à la Uber ou Amazon »).
// Catégories collées en haut, produits en lignes (texte à gauche, photo + bouton « + » à droite),
// fiche produit qui s'ouvre (feuille du bas sur téléphone), barre « Voir le panier » en bas, panier en feuille.
// Même panier (kkPanier) et même paiement (/api/commande) que /panier.
import { OFFRES, SCRIPT_PANIER } from "./boutique.js";
import { METIERS } from "./metiers.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const nf = (n) => (n % 1 ? n.toFixed(2).replace(".", ",") : String(n));
const IMG = {
  "site-classique": "offre-site-blanc.webp", "site-commande": "met-site-k.webp", "site-mesure": "minitel.webp",
  "pack-fid": "jeu-pince.webp", jeu: "jeu-pince.webp", vip: "vip-carte.webp?v=3", avis: "avis-pin-seul.webp",
  marque: "marque-banane-rouge.webp", atypique: "piment.webp",
};
const BADGE = { "site-classique": "Le plus choisi", "site-commande": "0 % de commission", "pack-fid": "Meilleur rapport" };
const prixCourt = (a) => (a.prix && a.mois ? `${nf(a.prix)} € <small>+ ${nf(a.mois)} €/mois</small>` : a.prix ? `${nf(a.prix)} €` : a.mois ? `${nf(a.mois)} € <small>/mois</small>` : `<small>Sur devis</small>`);

export function pageOffres3(gabarit, origine) {
  const site = OFFRES.find((o) => o.cle === "site");
  const M = (k) => METIERS.find((m) => m.k === k);
  const items = [];
  const add = (sec, a, desc, pts, ico) => items.push({ sec, a, desc, pts: pts || [], img: IMG[a.id] || "", ico: ico || "" });
  site.formules.forEach((g) => add("sites", { id: g.id, nom: g.nom, prix: g.prix || 0, mois: g.mois || 0, service: "creation-site-internet" },
    g.id === "site-mesure" ? "Vous voulez sortir du cadre ? Un site 100 % sur mesure, prix annoncé avant." : (g.resume || []).join(" · "),
    (g.inclus || []).slice(0, 6).concat(g.abo ? [`Abonnement : ${g.abo.slice(0, 3).join(", ").toLowerCase()}`] : [])));
  (site.formules[0].options || []).forEach((x) => add("options", { id: x.id, nom: x.nom, prix: x.prix || 0, mois: x.mois || 0, service: "creation-site-internet", option: 1 }, x.desc, [], x.ico));
  ["pack", "jeu", "vip", "avis"].forEach((k) => { const m = M(k); if (m) add("fidelite", m.art, m.p, m.pts); });
  (M("jeu").opts || []).forEach((o) => add("fidelite", o, "En plus des jeux-concours par QR code : un jeu pour chaque fête de l'année.", [], "🎉"));
  ["marque", "atypique"].forEach((k) => { const m = M(k); if (m) add("mesure", m.art, m.p, m.pts); });
  const SECS = [["sites", "Sites internet"], ["options", "Options du site"], ["fidelite", "Fidélité & avis"], ["mesure", "Sur mesure"]];
  const data = items.map((it) => ({ a: it.a, d: it.desc, p: it.pts, i: it.img, e: it.ico, b: BADGE[it.a.id] || "" }));
  const ligne = (it, k) => `<button type="button" class="u-it" data-k="${k}"><span class="u-tx"><b>${esc(it.a.nom)}</b>${BADGE[it.a.id] ? `<i class="u-bd">${esc(BADGE[it.a.id])}</i>` : ""}<span class="u-ds">${esc(it.desc)}</span><span class="u-px">${prixCourt(it.a)}</span></span><span class="u-im${it.img ? "" : " u-ic"}">${it.img ? `<img src="/visuel/photo/${it.img}" alt="" loading="lazy">` : esc(it.ico || "+")}<span class="u-pl" data-plus="${k}" aria-label="Ajouter">+</span></span></button>`;
  const corps = `<section class="u"><div class="u-hd"><div class="u-in"><h1>Commander en ligne</h1>
<p class="u-inf"><span>🔒 Paiement sécurisé</span><span>💶 Prix HT annoncés avant</span><span>📞 Karl vous rappelle</span></p></div></div>
<nav class="u-cat"><div class="u-in">${SECS.map(([k, t], n) => `<a href="#u-${k}"${n ? "" : ' class="on"'}>${t}</a>`).join("")}</div></nav>
<div class="u-in u-gr"><div class="u-li">${SECS.map(([k, t]) => `<h2 id="u-${k}">${t}</h2><div class="u-g">${items.map((it, n) => it.sec === k ? ligne(it, n) : "").join("")}</div>`).join("")}
<p class="u-pied">Prix hors taxes, TVA 20 % ajoutée au paiement · <a href="/cgv">CGV</a></p></div>
<aside class="u-cart" id="u-cart"><h2>Mon panier</h2><div class="u-cl" id="u-cl"></div><div class="u-tot"><div><span>Aujourd'hui</span><b id="u-t1">0 €</b></div><div class="u-tm"><span>Puis chaque mois</span><b id="u-t2">0 €</b></div><p id="u-dv" hidden>+ offres sur devis : Karl vous rappelle avec le prix.</p></div><a class="u-pay" href="/contact">Payer en ligne</a><p class="u-sec">🔒 Paiement sécurisé par Stripe · En validant, vous acceptez nos <a href="/cgv">CGV</a></p></aside></div>
<button type="button" class="u-bar" id="u-bar" hidden><span class="u-bn" id="u-bn">0</span><span>Voir le panier</span><span id="u-bt">0 €</span></button>
<div class="u-ov" id="u-ov"></div>
<div class="u-sh" id="u-sh" role="dialog" aria-modal="true"><button type="button" class="u-x" data-close aria-label="Fermer">×</button><div id="u-shc"></div></div>
<div class="u-sh" id="u-cs" role="dialog" aria-modal="true"><button type="button" class="u-x" data-close aria-label="Fermer">×</button><h2 class="u-csh">Mon panier</h2><div class="u-cl" id="u-cl2"></div><div class="u-tot"><div><span>Aujourd'hui</span><b id="u-t1b">0 €</b></div><div class="u-tm"><span>Puis chaque mois</span><b id="u-t2b">0 €</b></div><p id="u-dvb" hidden>+ offres sur devis : Karl vous rappelle avec le prix.</p></div><a class="u-pay" href="/contact">Payer en ligne</a><p class="u-sec">🔒 Paiement sécurisé par Stripe · <a href="/cgv">CGV</a></p></div></section>
<style>
.u{background:#fff;color:#0b1a3f;font-family:Figtree,system-ui,sans-serif;padding-bottom:100px}
.u-in{max-width:1180px;margin:0 auto;padding:0 18px}
.u-hd h1{margin:22px 0 6px;font:900 clamp(28px,3.4vw,40px)/1.05 Figtree,sans-serif;letter-spacing:-.02em}
.u-inf{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.u-inf span{background:#f3f5f9;border-radius:999px;padding:6px 12px;font:700 13px Figtree,sans-serif;color:#33405e}
.u-cat{position:sticky;top:86px;z-index:40;background:#fff;border-bottom:1px solid #eceff5}.u-cat .u-in{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-top:10px;padding-bottom:10px}.u-cat .u-in::-webkit-scrollbar{display:none}
.u-cat a{flex:0 0 auto;text-decoration:none;color:#0b1a3f;font:800 14.5px Figtree,sans-serif;padding:9px 16px;border-radius:999px;background:#f3f5f9;transition:background .2s,color .2s}.u-cat a.on{background:#0b1a3f;color:#fff}
.u-gr{display:grid;grid-template-columns:1fr 340px;gap:34px;align-items:start}
.u-li h2{margin:28px 0 6px;font:900 22px Figtree,sans-serif;scroll-margin-top:160px}
.u-g{display:grid;grid-template-columns:1fr 1fr;gap:0 26px}
.u-it{display:flex;gap:14px;align-items:center;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #eceff5;padding:16px 0;cursor:pointer;color:inherit;font:inherit}
.u-it:hover .u-tx b{text-decoration:underline}
.u-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.u-tx b{font:800 16.5px/1.25 Figtree,sans-serif}
.u-bd{align-self:flex-start;font-style:normal;font:800 11px Figtree,sans-serif;color:#137a45;background:#e7f7ee;border-radius:6px;padding:3px 7px}
.u-ds{font:500 13.5px/1.4 Figtree,sans-serif;color:#6b7387;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.u-px{font:800 15px Figtree,sans-serif}.u-px small{font:600 13px Figtree,sans-serif;color:#6b7387}
.u-im{position:relative;flex:0 0 112px;height:112px;border-radius:14px;background:#f6f7fb;display:flex;align-items:center;justify-content:center}.u-im img{max-width:92%;max-height:92%;object-fit:contain}
.u-ic{font-size:40px}
.u-pl{position:absolute;right:6px;bottom:6px;width:36px;height:36px;border-radius:50%;background:#fff;box-shadow:0 3px 10px rgba(11,26,63,.22);display:grid;place-items:center;font:700 24px/1 Figtree,sans-serif;color:#0b1a3f;transition:transform .15s,background .2s}
.u-pl:hover{transform:scale(1.1)}.u-pl.ok{background:#1aa260;color:#fff;font-size:18px}
.u-pied{margin:26px 0 0;font:600 13px Figtree,sans-serif;color:#7a8296}.u-pied a{color:#0b1a3f}
.u-cart{position:sticky;top:160px;border:1px solid #e6e9f1;border-radius:18px;padding:18px;margin-top:28px;box-shadow:0 12px 30px rgba(11,26,63,.06)}
.u-cart h2,.u-csh{margin:0 0 6px;font:900 20px Figtree,sans-serif}
.u-cl{max-height:40vh;overflow:auto}.u-cl p{color:#7a8296;font:600 14px Figtree,sans-serif;margin:10px 0}
.u-ln{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #f0f2f7}.u-ln span{flex:1;font:700 14px/1.3 Figtree,sans-serif}.u-ln em{font:700 13px Figtree,sans-serif;font-style:normal;color:#5b6478;white-space:nowrap}.u-ln button{border:0;background:#f3f5f9;width:28px;height:28px;border-radius:50%;cursor:pointer;color:#5b6478;font-size:16px}
.u-tot{padding-top:10px}.u-tot div{display:flex;justify-content:space-between;align-items:baseline;font:700 14px Figtree,sans-serif}.u-tot b{font:900 22px Figtree,sans-serif}.u-tm{color:#5b6478}.u-tm b{font-size:16px}.u-tot p{margin:6px 0 0;font:600 12.5px Figtree,sans-serif;color:#7a8296}
.u-pay{display:block;text-align:center;margin-top:14px;background:#0b1a3f;color:#fff;text-decoration:none;font:800 16px Figtree,sans-serif;padding:15px;border-radius:12px}.u-pay:hover{background:#1c2c58}.u-pay.off{opacity:.4;pointer-events:none}
.u-sec{margin:8px 0 0;text-align:center;font:500 11.5px Figtree,sans-serif;color:#7a8296}.u-sec a{color:#0b1a3f}
.u-bar[hidden]{display:none}.u-bar{position:fixed;left:12px;right:12px;bottom:12px;z-index:66;display:none;align-items:center;gap:12px;border:0;border-radius:14px;background:#0b1a3f;color:#fff;font:800 16px Figtree,sans-serif;padding:15px 18px;box-shadow:0 14px 30px rgba(11,26,63,.35);cursor:pointer}.u-bar span:nth-child(2){flex:1;text-align:center}.u-bn{background:#fff;color:#0b1a3f;border-radius:8px;min-width:26px;height:26px;display:grid;place-items:center;font-size:14px}
.u-ov{position:fixed;inset:0;background:rgba(11,26,63,.45);opacity:0;pointer-events:none;transition:opacity .25s;z-index:90}.u-ov.on{opacity:1;pointer-events:auto}
.u-sh{position:fixed;z-index:91;background:#fff;left:50%;top:50%;width:min(560px,calc(100% - 32px));max-height:88vh;overflow:auto;border-radius:20px;transform:translate(-50%,-46%);opacity:0;pointer-events:none;transition:transform .25s,opacity .25s;padding:0 0 18px}.u-sh.on{transform:translate(-50%,-50%);opacity:1;pointer-events:auto}
#u-cs{padding:22px 20px 20px}
.u-x{position:absolute;right:12px;top:12px;z-index:2;width:38px;height:38px;border-radius:50%;border:0;background:#fff;box-shadow:0 3px 10px rgba(11,26,63,.2);font-size:22px;cursor:pointer;color:#0b1a3f}
.u-fv{height:240px;background:#f6f7fb;display:flex;align-items:center;justify-content:center;font-size:70px}.u-fv img{max-width:80%;max-height:210px;object-fit:contain}
.u-fb{padding:18px 20px 0}.u-fb h3{margin:0;font:900 24px/1.2 Figtree,sans-serif}.u-fb .u-px{display:block;margin-top:6px;font-size:18px}.u-fb p{margin:10px 0 0;font:500 14.5px/1.5 Figtree,sans-serif;color:#4a5470}
.u-fb ul{margin:12px 0 0;padding:0;list-style:none}.u-fb li{padding:7px 0 7px 26px;position:relative;font:600 14px/1.4 Figtree,sans-serif;border-bottom:1px solid #f0f2f7}.u-fb li:before{content:"✓";position:absolute;left:2px;color:#1aa260;font-weight:900}
.u-go{display:block;width:calc(100% - 40px);margin:18px 20px 0;border:0;border-radius:12px;background:#e8141c;color:#fff;font:800 16.5px Figtree,sans-serif;padding:16px;cursor:pointer}.u-go:hover{background:#c40f15}.u-go.ok{background:#eafaf1;color:#137a45;box-shadow:inset 0 0 0 2px #1aa260}
@media (max-width:1150px){.u-cat{top:72px}}
@media (max-width:980px){.u-gr{grid-template-columns:1fr}.u-cart{display:none}.u-bar{display:flex}.u-g{grid-template-columns:1fr}}
@media (max-width:640px){.u-in{padding:0 14px}.u-im{flex-basis:96px;height:96px}.u-tx b{font-size:15.5px}
 .u-sh{left:0;right:0;top:auto;bottom:0;width:100%;max-height:90vh;border-radius:20px 20px 0 0;transform:translateY(100%);opacity:1}.u-sh.on{transform:none}}
body:has(.u-bar:not([hidden])) .wa{bottom:86px}
</style>${SCRIPT_PANIER}
<script>(function(){var D=${JSON.stringify(data).replace(/</g, "\\u003c")};
var OV=document.getElementById('u-ov'),SH=document.getElementById('u-sh'),CS=document.getElementById('u-cs'),BAR=document.getElementById('u-bar');
function f(n){n=Math.round(n*100)/100;return n%1?n.toFixed(2).replace('.',','):String(n)}
function px(a){return a.prix&&a.mois?f(a.prix)+' € + '+f(a.mois)+' €/mois':a.prix?f(a.prix)+' €':a.mois?f(a.mois)+' €/mois':'Sur devis'}
function e(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML}
function dans(id){return kkPanier.lire().some(function(y){return y.id==id})}
function basculer(a){var p=kkPanier.lire(),k=p.findIndex(function(y){return y.id==a.id});if(k>-1)p.splice(k,1);else{if(/^site-/.test(a.id))p=p.filter(function(y){return !/^site-/.test(y.id)});p.push(a)}kkPanier.ecrire(p);rendu()}
function fermer(){[SH,CS].forEach(function(x){x.classList.remove('on')});OV.classList.remove('on')}
function ouvrirFiche(k){var it=D[k],a=it.a,on=dans(a.id),dv=!a.prix&&!a.mois;
document.getElementById('u-shc').innerHTML='<div class="u-fv">'+(it.i?'<img src="/visuel/photo/'+it.i+'" alt="">':e(it.e||'+'))+'</div><div class="u-fb"><h3>'+e(a.nom)+'</h3><span class="u-px">'+e(px(a))+(a.prix||a.mois?' <small style="color:#6b7387;font-weight:600">HT</small>':'')+'</span><p>'+e(it.d)+'</p>'+(it.p.length?'<ul>'+it.p.map(function(x){return '<li>'+e(x)+'</li>'}).join('')+'</ul>':'')+'</div><button type="button" class="u-go'+(on?' ok':'')+'" id="u-go">'+(on?'✓ Dans le panier · retirer':(dv?'Ajouter · demander un devis':'Ajouter au panier · '+e(px(a))))+'</button>';
document.getElementById('u-go').onclick=function(){var was=dans(a.id);basculer(a);if(!was)fermer();else ouvrirFiche(k)};
SH.classList.add('on');OV.classList.add('on')}
function lignes(el,p){el.innerHTML=p.length?'':'<p>Votre panier est vide.</p>';p.forEach(function(x,k){var l=document.createElement('div');l.className='u-ln';l.innerHTML='<span>'+e(x.nom)+'</span><em>'+e(px(x))+'</em>';var r=document.createElement('button');r.type='button';r.setAttribute('aria-label','Retirer');r.textContent='×';r.onclick=function(){var q=kkPanier.lire();q.splice(k,1);kkPanier.ecrire(q);rendu()};l.appendChild(r);el.appendChild(l)})}
function rendu(){var p=kkPanier.lire(),t=0,m=0,d=0;p.forEach(function(x){t+=x.prix||0;m+=x.mois||0;if(!x.prix&&!x.mois)d=1});
document.querySelectorAll('[data-plus]').forEach(function(s){var on=dans(D[s.dataset.plus].a.id);s.classList.toggle('ok',on);s.textContent=on?'✓':'+'});
lignes(document.getElementById('u-cl'),p);lignes(document.getElementById('u-cl2'),p);
['','b'].forEach(function(s){document.getElementById('u-t1'+s).textContent=f(t)+' €';document.getElementById('u-t2'+s).textContent=f(m)+' €';document.getElementById('u-dv'+s).hidden=!d});
BAR.hidden=!p.length;document.getElementById('u-bn').textContent=p.length;document.getElementById('u-bt').textContent=f(t)+' €'+(m?' + '+f(m)+'/mois':'');
var paye=p.some(function(x){return x.prix||x.mois}),msg='Ma commande : '+p.map(function(x){return x.nom+' ('+px(x)+')'}).join(', ')+'. Total : '+f(t)+' €'+(m?' puis '+f(m)+' €/mois':'')+'.';
document.querySelectorAll('.u-pay').forEach(function(b){b.textContent=paye?'Payer en ligne · '+f(t)+' €':'Envoyer ma demande';b.classList.toggle('off',!p.length);b.href='/contact?message='+encodeURIComponent(msg)})}
document.querySelectorAll('.u-pay').forEach(function(b){b.addEventListener('click',function(ev){var p=kkPanier.lire();if(!p.length||!p.some(function(x){return x.prix||x.mois}))return;ev.preventDefault();if(b.dataset.b)return;b.dataset.b=1;var tx=b.textContent;b.textContent='Un instant…';fetch('/api/commande',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids:p.map(function(x){return x.id})})}).then(function(r){return r.json()}).then(function(j){location.href=j&&j.url?j.url:b.href}).catch(function(){location.href=b.href}).finally(function(){setTimeout(function(){delete b.dataset.b;b.textContent=tx},4000)})})});
document.querySelectorAll('.u-it').forEach(function(it){it.addEventListener('click',function(ev){var k=+it.dataset.k;if(ev.target.closest('[data-plus]')){basculer(D[k].a);return}ouvrirFiche(k)})});
OV.onclick=fermer;document.querySelectorAll('[data-close]').forEach(function(b){b.onclick=fermer});BAR.onclick=function(){CS.classList.add('on');OV.classList.add('on')};
document.addEventListener('keydown',function(ev){if(ev.key==='Escape')fermer()});
var cats=[].slice.call(document.querySelectorAll('.u-cat a')),hs=cats.map(function(a){return document.querySelector(a.getAttribute('href'))});
addEventListener('scroll',function(){var y=scrollY+200,n=0;hs.forEach(function(h,i){if(h.offsetTop<=y)n=i});cats.forEach(function(a,i){a.classList.toggle('on',i===n)})},{passive:true});
rendu()})();</script>`;
  return gabarit({ titre: "Commander en ligne · Kokoricool (essai)", description: "Essai de la page de commande en ligne Kokoricool.", chemin: "/essai-offres", corps, origine });
}
