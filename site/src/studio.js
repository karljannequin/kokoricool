// Essai « Le studio photo, version luxe » (Karl, 28/11/2026) : une offre à la fois, en très grand,
// sur un plateau qui tourne sous un projecteur ; nom et prix en gros ; flèches, points, swipe, clavier.
import { OFFRES, visuel, BQ_CSS, SCRIPT_PANIER, PANIER_BT } from "./boutique.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const CSS = `
.st{position:relative;min-height:calc(100vh - 72px);background:#fff;overflow:hidden;display:grid;align-items:center;padding:50px 20px 70px}
.st-in{max-width:1280px;margin:0 auto;width:100%;display:grid;grid-template-columns:.85fr 1.4fr;gap:30px;align-items:center}
.st-txt{position:relative;z-index:2}
.st-sur{font:800 13px Figtree,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#d7141a;margin:0 0 14px}
.st-num{font:800 14px Figtree,sans-serif;color:#8a93a8;letter-spacing:.1em;margin-bottom:8px}
.st h1,.st h2{font:900 clamp(40px,6vw,84px)/.95 Figtree,sans-serif;letter-spacing:-.045em;color:#0b1a3f;margin:0 0 16px}
.st-nom.long{font-size:clamp(32px,4vw,58px)!important;line-height:1.02!important}.st-acc{font:600 clamp(17px,1.6vw,21px)/1.5 Figtree,sans-serif;color:#45506b;margin:0 0 24px;max-width:30em;min-height:3em}
.st-prix{font:900 clamp(30px,3.4vw,46px)/1 Figtree,sans-serif;color:#d7141a;margin:0 0 26px}.st-prix small{display:block;font:800 13px Figtree,sans-serif;color:#8a93a8;letter-spacing:.1em;text-transform:uppercase;margin-bottom:6px}
.st-prix.sans{font-size:clamp(22px,2.4vw,30px);color:#0b1a3f}
.st-bt{display:flex;flex-wrap:wrap;gap:12px}
.st-bt a,.st-bt button{border:0;cursor:pointer;font:900 16px Figtree,sans-serif;padding:15px 24px;border-radius:999px;text-decoration:none}
.st-bt .a1{background:#d7141a;color:#fff;box-shadow:0 10px 24px rgba(215,20,26,.3)}.st-bt .a1.ok{background:#2f9e5a}
.st-bt .a2{background:#fff;color:#0b1a3f;box-shadow:0 0 0 2px #0b1a3f inset}
.st-eye{display:flex;align-items:center;gap:12px;font:800 13px Figtree,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#d7141a;margin:0 0 18px}.st-eye:before{content:"";width:34px;height:2px;background:#d7141a}
.st .st-nom{font-weight:800!important;letter-spacing:-.035em!important;color:#0b1a3f}.st-nom .r{color:#d7141a}
.st-nom.long{font-size:clamp(32px,3.5vw,52px)!important;line-height:1.06!important}
.st-acc{font-weight:500!important;color:#5b6478!important;font-size:18px!important;line-height:1.6!important;margin-bottom:20px!important}
.st-pts-cles{list-style:none;margin:0 0 26px;padding:0;display:grid;gap:9px}
.st-pts-cles li{position:relative;padding-left:30px;font:600 16px Figtree,sans-serif;color:#16203a}
.st-pts-cles li:before{content:"";position:absolute;left:0;top:2px;width:19px;height:19px;border-radius:50%;background:#0b1a3f url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='%23fff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/13px no-repeat}
.st .st-prix{margin:0 0 28px;padding:18px 0;border-top:1px solid #eceef3;border-bottom:1px solid #eceef3;font:inherit;color:inherit}
.st-prix .pl{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px}
.st-prix .pa{width:100%;font:700 12px Figtree,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8a93a8}
.st-prix .pv{font:800 44px/1 Figtree,sans-serif;letter-spacing:-.03em;color:#0b1a3f}
.st-prix .pm{font:700 17px Figtree,sans-serif;color:#45506b}
.st-prix .pnote{margin-top:8px;font:600 13px Figtree,sans-serif;color:#8a93a8}
.st .st-bt{align-items:center;gap:22px}
.st .st-bt .a1{background:#0b1a3f;color:#fff;border-radius:12px;padding:17px 28px;font:800 16px Figtree,sans-serif;box-shadow:0 10px 24px rgba(11,26,63,.18);transition:background .2s,transform .2s}
.st .st-bt .a1:hover{background:#d7141a;transform:translateY(-2px)}
.st .st-bt .a2{background:none;box-shadow:none;padding:0;border-radius:0;color:#0b1a3f;font:800 16px Figtree,sans-serif;text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px;text-decoration-color:#d7141a}
.st-txt .chg{transition:opacity .35s,transform .45s}.st.part .st-txt .chg{opacity:0;transform:translateY(16px)}
.st-scene{position:relative;aspect-ratio:1287/928;margin:0 auto;width:100%}.st-sur,.st-num{display:none}.st-obj .tourne{animation:none!important}
.st-spot{position:absolute;left:50%;top:-30%;width:80%;height:120%;transform:translateX(-50%);background:radial-gradient(ellipse 50% 60% at 50% 0,rgba(255,255,255,.95),rgba(255,255,255,0) 70%);pointer-events:none;mix-blend-mode:screen}
.st-cone{position:absolute;left:50%;top:-12%;width:64%;height:86%;transform:translateX(-50%);background:linear-gradient(180deg,rgba(255,244,214,.55),rgba(255,244,214,0));clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);filter:blur(6px);opacity:.8;pointer-events:none}
.st-plateau{position:absolute;left:50%;bottom:9%;width:74%;height:16%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#ffffff,#e4e7ee 60%,#cfd4de);box-shadow:0 26px 40px rgba(11,26,63,.18),inset 0 -8px 14px rgba(11,26,63,.08)}
.st-plateau:before{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(100deg,rgba(255,255,255,0) 35%,rgba(255,255,255,.95) 50%,rgba(255,255,255,0) 65%);background-size:300% 100%;animation:st-tour 4s linear infinite}
.st-plateau:after{content:"";position:absolute;left:6%;right:6%;top:58%;height:42%;border-radius:0 0 50% 50%/0 0 100% 100%;background:linear-gradient(#cfd4de,#b9bfcc);z-index:-1;transform:translateY(40%)}
@keyframes st-tour{from{background-position:100% 0}to{background-position:-50% 0}}
.st-obj{position:absolute;left:50%;top:50%;width:100%;height:100%;transform:translate(-50%,-50%);display:grid;place-items:center}
.st-obj .tourne{width:100%;height:100%;display:grid;place-items:center;animation:st-pivote 7s ease-in-out infinite;transform-style:preserve-3d}
@keyframes st-pivote{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.st-obj .bq-img{width:100%;height:100%;object-fit:contain;mix-blend-mode:normal}.st-obj{mix-blend-mode:multiply}
.st-obj .bq-ico{font-size:clamp(130px,19vw,260px);filter:drop-shadow(0 28px 22px rgba(11,26,63,.22))}
.st-obj{transition:opacity .4s,transform .5s cubic-bezier(.4,0,.2,1),filter .4s}
.st.part.g .st-obj{opacity:0;transform:translate(-110%,-50%) scale(.8);filter:blur(6px)}.st.part.d .st-obj{opacity:0;transform:translate(10%,-50%) scale(.8);filter:blur(6px)}
.st-nav{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);display:flex;align-items:center;gap:16px;z-index:3}
.st-nav button.f{width:52px;height:52px;border-radius:50%;border:0;cursor:pointer;background:#fff;color:#0b1a3f;font:900 20px Figtree,sans-serif;box-shadow:0 6px 18px rgba(11,26,63,.14)}
.st-nav button.f:hover{background:#0b1a3f;color:#fff}
.st-pts{display:flex;gap:8px}.st-pts button{width:10px;height:10px;border-radius:999px;border:0;padding:0;background:#c9ceda;cursor:pointer;transition:width .3s,background .3s}.st-pts button.on{width:28px;background:#d7141a}
@media (max-width:860px){.st{padding:30px 16px 100px;min-height:0}.st-in{grid-template-columns:1fr;gap:0}.st-scene{order:-1;max-width:none;max-height:none}.st-txt{text-align:left}.st .st-bt{justify-content:flex-start;flex-wrap:wrap}}
`;

export function studioCorps(accueil = false) {
  const T = accueil ? "h1" : "h2";
  const data = OFFRES.map((o) => {
    const f = o.formules[0];
    return { cle: o.cle, nom: o.nom, titre: o.titre || "", voir: o.voir || null, points: o.points || [], acc: o.accroche, prix: f ? f.prix : null, mois: f && f.mois ? f.mois : 0, ajout: f ? { id: f.id, nom: f.nom, prix: f.prix, mois: f.mois || 0, service: o.slug } : null, slug: o.slug, vis: visuel(o) };
  });
  const o0 = data[0];
  return `<section class="st" id="savoir"><div class="st-in">
<div class="st-txt"><p class="st-sur">Que savons-nous faire ?</p><div class="chg"><div class="st-num">01 / ${String(data.length).padStart(2, "0")}</div><p class="st-eye"></p><${T} class="st-nom">${esc(o0.nom)}</${T}><p class="st-acc">${esc(o0.acc)}</p><ul class="st-pts-cles"></ul><div class="st-prix"></div><div class="st-bt"></div></div></div>
<div class="st-scene"><div class="st-obj"><div class="tourne">${o0.vis}</div></div></div>
</div><div class="st-nav"><button type="button" class="f g" aria-label="Offre précédente">←</button><div class="st-pts">${data.map((d, k) => `<button type="button" aria-label="${esc(d.nom)}"${k ? "" : ' class="on"'}></button>`).join("")}</div><button type="button" class="f d" aria-label="Offre suivante">→</button></div></section>
${PANIER_BT}<style>${BQ_CSS}${CSS}</style>${SCRIPT_PANIER}
<script>(function(){var S=document.getElementById('savoir');if(!S)return;var D=${JSON.stringify(data).replace(/</g, "\\u003c")},n=0,auto=null,occ=false,
num=S.querySelector('.st-num'),eye=S.querySelector('.st-eye'),pc=S.querySelector('.st-pts-cles'),nom=S.querySelector('.st-nom'),acc=S.querySelector('.st-acc'),px=S.querySelector('.st-prix'),bt=S.querySelector('.st-bt'),ob=S.querySelector('.tourne'),pts=S.querySelectorAll('.st-pts button');
function rendre(){var d=D[n];num.textContent=String(n+1).padStart(2,'0')+' / '+String(D.length).padStart(2,'0')+(d.titre?' · '+d.nom:'');eye.textContent=d.nom;var tt=(d.titre||d.nom),i1=tt.indexOf('['),i2=tt.indexOf(']'),m=(i1>=0&&i2>i1)?[0,tt.slice(0,i1),tt.slice(i1+1,i2),tt.slice(i2+1)]:null;nom.textContent='';if(m){nom.appendChild(document.createTextNode(m[1]));var r=document.createElement('span');r.className='r';r.textContent=m[2];nom.appendChild(r);nom.appendChild(document.createTextNode(m[3]))}else nom.textContent=tt;nom.classList.toggle('long',!!d.titre);acc.textContent=d.acc;pc.innerHTML='';(d.points||[]).forEach(function(x){var li=document.createElement('li');li.textContent=x;pc.appendChild(li)});pc.style.display=(d.points&&d.points.length)?'':'none';
  if(d.prix){px.className='st-prix';px.innerHTML='<div class="pl"><span class="pa">À partir de</span><span class="pv">'+d.prix+' €</span>'+(d.mois?'<span class="pm">puis '+d.mois+' € / mois</span>':'')+'</div><div class="pnote">Prix annoncé avant, sans surprise</div>'}else{px.className='st-prix sans';px.innerHTML='<div class="pnote" style="font-size:16px;color:#0b1a3f">Prix annoncé avant, sans surprise</div>'}
  bt.innerHTML='';var a2=document.createElement('a');a2.className='a2';a2.href='/offre/'+d.cle;a2.textContent="Voir l'offre";
  if(d.voir){var v1=document.createElement('a');v1.className='a1';v1.href=d.voir[1];v1.textContent=d.voir[0]+' →';a2.textContent='Voir les prix';a2.className='a1';v1.className='a2';bt.appendChild(a2);bt.appendChild(v1);ob.innerHTML=d.vis;pts.forEach(function(p,k){p.classList.toggle('on',k==n)});return}
  if(d.ajout){var a1=document.createElement('button');a1.type='button';a1.className='a1';a1.textContent='🛒 Ajouter au panier';a1.onclick=function(){kkPanier.ajouter(d.ajout);a1.classList.add('ok');a1.textContent='✔ Ajouté au panier'};bt.appendChild(a1)}
  else{var a3=document.createElement('a');a3.className='a1';a3.href='/contact?service='+d.slug;a3.textContent='Demander mon prix';bt.appendChild(a3)}bt.appendChild(a2);
  ob.innerHTML=d.vis;pts.forEach(function(p,k){p.classList.toggle('on',k==n)})}
function aller(k,sens){if(occ||k==n)return;occ=true;S.classList.add('part',sens>0?'g':'d');setTimeout(function(){n=(k+D.length)%D.length;rendre();S.classList.remove('g','d');S.classList.add(sens>0?'d':'g');void S.offsetWidth;S.classList.remove('part','g','d');setTimeout(function(){occ=false},450)},380)}
function stop(){clearInterval(auto);auto=null}
S.querySelector('.f.g').onclick=function(){stop();aller((n-1+D.length)%D.length,-1)};S.querySelector('.f.d').onclick=function(){stop();aller((n+1)%D.length,1)};
pts.forEach(function(p,k){p.onclick=function(){stop();aller(k,k>n?1:-1)}});
var x0=null;S.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});S.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>45){stop();aller((n+(dx<0?1:-1)+D.length)%D.length,dx<0?1:-1)}x0=null});
document.addEventListener('keydown',function(e){var r=S.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;if(e.key=='ArrowRight'){stop();aller((n+1)%D.length,1)}if(e.key=='ArrowLeft'){stop();aller((n-1+D.length)%D.length,-1)}});
rendre();auto=setInterval(function(){aller((n+1)%D.length,1)},6500)})();</script>`;
}
