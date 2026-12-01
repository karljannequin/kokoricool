// « Ce qu'on sait faire », version 2 (Karl, 30/11/2026 : « propose mieux » que les photos dépareillées).
// Chaque métier a une petite scène animée dessinée en code, aux couleurs Kokoricool : même style partout, rien d'IA, rien d'inventé.
import { METIERS } from "./metiers.js";
import { LOGO } from "./agence.js";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const SCENES = {
  site: `<div class="sv-bk"><img src="/visuel/photo/site-ecran-vide.webp?v=1" alt="" loading="lazy"><div class="sv-bks"><div class="sv-bkp">%%LOGO%%</div></div><img class="sv-bkb" src="/visuel/photo/site-boulanger.webp?v=1" alt="" loading="lazy"></div>`,
  marque: `<div class="sv-bo sv-ban"><img src="/visuel/photo/marque-banane.webp?v=1" alt="" loading="lazy"></div>`,
  seo: `<div class="sv-mt sv-mt2"><img src="/visuel/photo/minitel.webp?v=2" alt="" loading="lazy"><div class="sv-mtx sv-ty sv-sx"><div><p class="ty" data-l="Référencement|Google &amp; IA" data-big="1"></p><img class="s3" src="/visuel/photo/minitel-seo-ligne.webp?v=1" alt=""></div></div></div>`,
  articles: `<div class="sv-mt sv-am"><img src="/visuel/photo/amstrad.webp?v=1" alt="" loading="lazy"><div class="sv-mtx sv-ty sv-amx"><div><p class="ty" data-l="Ready|RUN &quot;BLOG&quot;|Article publié|tout seul !"></p></div></div></div>`,
  atypique: `<div class="sv-pim"><img src="/visuel/photo/piment.webp?v=1" alt="" loading="lazy"><i class="sv-chaud c1"></i><i class="sv-chaud c2"></i><i class="sv-chaud c3"></i><b class="sv-bulle sv-bp">Nos campagnes ? Toujours un peu <u>piquantes</u>… et atypiques !</b></div>`,
  avis: `<div class="sv-av"><div class="sv-st"><i>★</i><i>★</i><i>★</i><i>★</i><i>★</i></div><p>« Accueil au top ! »</p><span>Nouvel avis Google</span></div>`,
  jeu: `<div class="sv-roue"><div class="sv-rw"></div><i class="sv-pt"></i><b class="sv-gagne">Gagné !</b></div>`,
  vip: `<div class="sv-vip"><div class="sv-carte"><b>VIP</b><span>Carte fidélité</span><i class="sv-tampons"><u></u><u></u><u></u><u></u><u></u></i></div></div>`,
  pack: `<div class="sv-pack"><div class="sv-rw p1"></div><div class="sv-carte p2"><b>VIP</b></div><i class="p3">🎉</i><b class="sv-plus">+</b><b class="sv-plus s2">+</b></div>`,
};
const FONDS = ["#ffffff", "#ffffff", "#fdf0f0", "#eef2fb", "#fdf0f0", "#eef2fb", "#0b1a3f", "#fdf0f0", "#eef2fb"];

const CSS = `.sv{max-width:1180px;margin:0 auto;padding:0 16px}
.sv-h{display:flex;align-items:end;justify-content:space-between;gap:20px;margin-bottom:26px}
.sv-h h2{font:900 clamp(30px,3.4vw,46px)/1.05 Figtree,sans-serif;letter-spacing:-.025em;color:#0b1a3f;margin:0}.sv-h h2 em{font:700 1.2em/1 Caveat,cursive;color:#e8141c}
.sv-h p{font:600 16px/1.5 Figtree,sans-serif;color:#5b6478;margin:0;max-width:360px}
.sv-g{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.sv-c{display:flex;flex-direction:column;text-decoration:none;color:#0b1a3f;border-radius:22px;background:#fff;box-shadow:0 0 0 1px #eceef4;overflow:hidden;transition:transform .25s,box-shadow .25s}
.sv-c:hover{transform:translateY(-5px);box-shadow:0 0 0 1px #e1e5ee,0 22px 40px rgba(11,26,63,.12)}
.sv-sc{position:relative;aspect-ratio:16/10;display:grid;place-items:center;overflow:hidden}
.sv-tx{padding:18px 20px 20px;display:flex;flex-direction:column;flex:1}
.sv-tx i{font:900 13px Figtree,sans-serif;font-style:normal;color:#e8141c;letter-spacing:.08em}
.sv-tx b{font:900 19px/1.2 Figtree,sans-serif;margin:4px 0 6px}
.sv-tx small{font:600 14.5px/1.45 Figtree,sans-serif;color:#5b6478;flex:1}
.sv-tx em{display:flex;justify-content:space-between;align-items:center;margin-top:14px;font:800 14px Figtree,sans-serif;font-style:normal;color:#0b1a3f}
.sv-tx em span{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#0b1a3f;color:#fff;transition:background .2s,transform .2s}
.sv-c:hover .sv-tx em span{background:#e8141c;transform:translateX(3px)}
/* scènes : animations seulement quand la carte est visible */
.sv-c:not(.on) .sv-sc *{animation-play-state:paused!important}
.sv-win{width:72%;height:70%;background:#fff;border-radius:10px;box-shadow:0 12px 26px rgba(11,26,63,.15);position:relative;overflow:hidden}
.sv-bar{position:absolute;left:0;right:0;top:0;height:14%;background:#eef0f5;display:flex;gap:5px;align-items:center;padding-left:8px}.sv-bar b{width:7px;height:7px;border-radius:50%;background:#cfd4df}
.sv-l{position:absolute;left:8%;height:7%;border-radius:4px;background:#0b1a3f;transform-origin:left;animation:svl 5s infinite}
.sv-l.l1{top:26%;width:50%}.sv-l.l2{top:40%;width:38%;background:#c9cfdb;animation-delay:.3s}.sv-l.l3{top:51%;width:30%;background:#c9cfdb;animation-delay:.5s}
.sv-btn{position:absolute;left:8%;top:66%;font:800 10px Figtree,sans-serif;font-style:normal;color:#fff;background:#e8141c;padding:5px 10px;border-radius:99px;animation:svp 5s infinite .8s}
.sv-img{position:absolute;right:7%;top:24%;width:30%;height:56%;border-radius:8px;background:linear-gradient(135deg,#ffd9d9,#e8141c);animation:svp 5s infinite 1s}
@keyframes svl{0%{transform:scaleX(0)}15%,85%{transform:scaleX(1)}100%{transform:scaleX(0)}}
@keyframes svp{0%,8%{opacity:0;transform:scale(.6)}20%,85%{opacity:1;transform:none}100%{opacity:0}}
.sv-mini{width:58%;position:relative;filter:drop-shadow(0 14px 20px rgba(11,26,63,.22))}.sv-mb{background:linear-gradient(160deg,#ff3b30,#d40f0f 60%,#b30b0b);border-radius:18px 18px 8px 8px;padding:9% 10% 7%}.sv-ms{background:radial-gradient(120% 120% at 50% 40%,#16302c,#0b1614);border-radius:12px/14px;aspect-ratio:1.45;display:grid;place-items:center;box-shadow:inset 0 0 18px rgba(0,0,0,.8);overflow:hidden}.sv-ms p{margin:0;font:700 clamp(10px,1.05vw,15px)/1.35 'Courier New',monospace;color:#9ff5e2;text-shadow:0 0 6px rgba(127,255,212,.8);letter-spacing:.06em;text-align:left;width:86%}.sv-ms span{display:block;white-space:nowrap;overflow:hidden;width:0;animation:svty 7s steps(14) infinite}.sv-ms .t2{animation-name:svty2}.sv-cur{animation:svcur .8s steps(1) infinite}@keyframes svty{0%{width:0}22%,90%{width:14ch}100%{width:0}}@keyframes svty2{0%,24%{width:0}46%,90%{width:14ch}100%{width:0}}@keyframes svcur{50%{opacity:0}}.sv-mk{margin:-2px 4% 0;height:30%;background:linear-gradient(#e0140f,#b30b0b);border-radius:0 0 14px 14px;transform:perspective(200px) rotateX(28deg);transform-origin:top;display:grid;grid-template-columns:repeat(10,1fr);gap:4%;padding:7% 8%}.sv-mk i{background:#f1e6d4;border-radius:3px;box-shadow:0 2px 0 #c9bba3}.sv-pim{position:relative;width:100%;height:100%;display:grid;place-items:center}.sv-bp{left:7%;right:auto;top:9%;max-width:58%;font-size:12.5px;line-height:1.3;transform:rotate(-3deg);animation:svbp 4s ease-in-out infinite}.sv-bp u{text-decoration:none;color:#e8141c}@keyframes svbp{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(-1deg) translateY(-3px)}}.sv-chaud{position:absolute;right:21%;top:20%;width:3px;height:18px;border-radius:3px;background:#e8141c;opacity:0;animation:svch 1.8s ease-out infinite}.sv-chaud.c2{right:17%;top:24%;animation-delay:.5s;transform:rotate(30deg)}.sv-chaud.c3{right:25%;top:18%;animation-delay:1s;transform:rotate(-25deg)}@keyframes svch{0%{opacity:0;translate:0 6px}30%{opacity:.9}100%{opacity:0;translate:0 -14px}}.sv-pim img{width:62%;margin-top:12%;mix-blend-mode:multiply;animation:svpim 2.4s ease-in-out infinite;transform-origin:30% 60%}@keyframes svpim{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(5deg) scale(1.04)}}.sv-mt{position:relative;width:64%;animation:svmt 4s ease-in-out infinite}.sv-mt img{display:block;width:100%;filter:drop-shadow(0 12px 16px rgba(11,26,63,.18))}@keyframes svmt{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg) translateY(-3px)}}.sv-mtx{position:absolute;left:24.5%;right:26%;top:13%;bottom:46%;display:grid;place-items:center;transform:perspective(600px) rotateY(-6deg);container-type:size}@keyframes svmt1{0%{width:0}14%,92%{width:11ch}100%{width:0}}@keyframes svmt2{0%,15%{width:0}29%,92%{width:11ch}100%{width:0}}@keyframes svmt3{0%,30%{width:0}50%,92%{width:18ch}100%{width:0}}.sv-mt2{animation-delay:-2s}.sv-sx .s3{display:block;width:80%;margin:5% auto 0;clip-path:inset(0 100% 0 0);animation:svs3 8s infinite}@keyframes svs1{0%{width:0}14%,92%{width:13ch}100%{width:0}}@keyframes svs2{0%,15%{width:0}30%,92%{width:11ch}100%{width:0}}@keyframes svs3{0%,32%{clip-path:inset(0 100% 0 0)}55%,92%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 100% 0 0)}}.sv-ty>div{width:88%;font-family:Figtree,sans-serif;color:#a8f7e6;text-shadow:0 0 7px rgba(127,255,212,.85),0 0 1px #d9fff6}.sv-ty .ty{margin:0;font-weight:800;font-size:10.5cqw;line-height:1.18;text-align:left;min-height:3.6em}.sv-sx .ty{text-align:center;min-height:0}.sv-sx .ty span{display:block}.sv-sx .ty span.l0{font-size:9.5cqw}.sv-sx .ty span.l1{font-size:15cqw;line-height:1.1}.sv-ty .ty span{display:block}.sv-ty .cur{display:inline-block;width:.5em;height:.95em;background:#a8f7e6;vertical-align:-.12em;margin-left:2px;box-shadow:0 0 8px rgba(127,255,212,.9);animation:svcur .8s steps(1) infinite}.sv-sx .s3{opacity:0;clip-path:none!important;animation:none!important;transition:opacity .6s}.sv-sx.fin .s3{opacity:1}.sv-am{width:70%;animation-delay:-1s}.sv-amx{left:22.5%;right:30%;top:11%;bottom:47%;transform:none}.sv-amx>div{font-family:'Courier New',monospace;color:#84f9b6;text-shadow:0 0 6px rgba(132,249,182,.8)}.sv-amx .ty{font-size:9cqw;font-weight:700;line-height:1.25;min-height:0}.sv-amx .cur{background:#84f9b6}.sv-bo{position:absolute;inset:0;overflow:hidden}.sv-bo img{position:absolute;inset:4% 0 0;width:100%;height:96%;object-fit:contain;display:block;animation:svbo 5s ease-in-out infinite;transform-origin:50% 70%}@keyframes svbo{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.05) rotate(-1deg)}}.sv-ban img{animation:svban 3.2s ease-in-out infinite;transform-origin:50% 80%}@keyframes svban{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(-4px)}}.sv-bk{position:absolute;bottom:0;left:50%;height:96%;aspect-ratio:1;transform:translateX(-50%)}.sv-bk img{position:absolute;inset:0;width:100%;height:100%;display:block}.sv-bks{position:absolute;inset:0;container-type:size;animation:svbks 8s infinite}.sv-bkp .lk{font-size:13px;white-space:nowrap}.sv-bkp{position:absolute;left:0;top:0;width:100px;height:100px;transform-origin:0 0;transform:scale(calc(var(--k,3))) matrix3d(0.809446,0.147658,0,0.002682,0.018386,0.489545,0,-0.000602,0,0,1,0,12.850000,13.540000,0,1);display:grid;place-items:center}.sv-bkb{transform-origin:46% 44%;animation:svbkb 8s infinite cubic-bezier(.45,0,.25,1)}@keyframes svbkb{0%,22%{clip-path:polygon(12.85% 13.54%,73.96% 22.32%,79.17% 63.96%,15.63% 66.5%);transform:scale(.4);opacity:0}26%{opacity:1}40%,84%{clip-path:polygon(0% 0%,100% 0%,100% 100%,0% 100%);transform:scale(1);opacity:1}94%,100%{clip-path:polygon(12.85% 13.54%,73.96% 22.32%,79.17% 63.96%,15.63% 66.5%);transform:scale(.4);opacity:0}}@keyframes svbks{0%,17%{opacity:1}23%,92%{opacity:0}97%,100%{opacity:1}}.sv-mq{text-align:center;position:relative}.sv-r{display:block;font:900 64px/1 Figtree,sans-serif;color:#e8141c;animation:svr 4s infinite}
.sv-nom{display:block;font:900 22px Figtree,sans-serif;color:#0b1a3f;margin-top:6px}
.sv-tamp{position:absolute;right:-30px;top:-6px;font:900 12px Figtree,sans-serif;font-style:normal;color:#e8141c;border:2.5px solid #e8141c;border-radius:6px;padding:3px 7px;transform:rotate(-14deg) scale(0);animation:svt 4s infinite}
@keyframes svr{0%,100%{transform:rotate(0)}50%{transform:rotate(-8deg) scale(1.06)}}
@keyframes svt{0%,30%{transform:rotate(-14deg) scale(2.2);opacity:0}38%,90%{transform:rotate(-14deg) scale(1);opacity:1}100%{opacity:0}}
.sv-gg{width:76%;background:#fff;border-radius:14px;box-shadow:0 12px 26px rgba(11,26,63,.15);padding:12px}
.sv-q{display:block;font:700 12px Figtree,sans-serif;font-style:normal;color:#5b6478;border:1.5px solid #e1e5ee;border-radius:99px;padding:6px 12px;margin-bottom:8px}
.sv-gg ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;position:relative;height:84px}
.sv-gg li{position:absolute;left:0;right:0;height:24px;font:800 12px/24px Figtree,sans-serif;color:#0b1a3f;background:#f4f6fa;border-radius:6px;padding-left:10px}
.sv-gg li:nth-child(2){top:0;animation:svd 5s infinite}.sv-gg li:nth-child(3){top:28px;animation:svd2 5s infinite}
.sv-gg .sv-you{top:56px;background:#e8141c;color:#fff;animation:svu 5s infinite}
@keyframes svu{0%,25%{top:56px}45%,90%{top:0}100%{top:56px}}
@keyframes svd{0%,25%{top:0}45%,90%{top:28px}100%{top:0}}
@keyframes svd2{0%,25%{top:28px}45%,90%{top:56px}100%{top:28px}}
.sv-art{position:relative;width:62%;height:70%}
.sv-art i{position:absolute;left:0;right:0;height:46%;background:#fff;border-radius:10px;box-shadow:0 10px 22px rgba(11,26,63,.14);padding:10px;font-style:normal}
.sv-art i:before,.sv-art i:after{content:"";position:absolute;left:10px;height:6px;border-radius:3px;background:#d6dbe6}.sv-art i:before{top:34px;right:30%}.sv-art i:after{top:46px;right:45%}
.sv-art b{font:900 10px Figtree,sans-serif;color:#fff;background:#0b1a3f;border-radius:99px;padding:3px 8px}
.sv-art .a1{top:0;animation:sva 6s infinite}.sv-art .a2{top:27%;animation:sva 6s infinite .6s}.sv-art .a3{top:54%;animation:sva 6s infinite 1.2s}.sv-art .a3 b{background:#e8141c}
@keyframes sva{0%{opacity:0;transform:translateX(40px)}12%,85%{opacity:1;transform:none}100%{opacity:0}}
.sv-mega{position:relative;width:100%;height:100%;display:grid;place-items:center}.sv-mega svg{width:30%;animation:svm 1.6s infinite}
.sv-mega .w{position:absolute;left:58%;top:50%;width:40px;height:40px;border:3px solid #e8141c;border-left:0;border-bottom:0;border-radius:0 40px 0 0;transform:translate(-50%,-50%) rotate(45deg);opacity:0;animation:svw 1.6s infinite}
.sv-mega .w2{animation-delay:.25s;width:60px;height:60px}.sv-mega .w3{animation-delay:.5s;width:80px;height:80px}
.sv-bulle{position:absolute;right:8%;top:12%;font:800 13px Figtree,sans-serif;color:#0b1a3f;background:#fff;border-radius:12px;padding:6px 12px;transform:rotate(4deg);box-shadow:0 6px 14px rgba(0,0,0,.25)}
@keyframes svm{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) scale(1.04)}}
@keyframes svw{0%{opacity:0}30%{opacity:1}100%{opacity:0;margin-left:30px}}
.sv-av{text-align:center;background:#fff;border-radius:16px;padding:14px 20px;box-shadow:0 12px 26px rgba(11,26,63,.15)}
.sv-st i{font-size:28px;font-style:normal;color:#d6dbe6;animation:svs 5s infinite}
.sv-st i:nth-child(2){animation-delay:.2s}.sv-st i:nth-child(3){animation-delay:.4s}.sv-st i:nth-child(4){animation-delay:.6s}.sv-st i:nth-child(5){animation-delay:.8s}
.sv-av p{font:700 14px Figtree,sans-serif;color:#0b1a3f;margin:6px 0 4px}.sv-av span{font:700 11px Figtree,sans-serif;color:#5b6478}
@keyframes svs{0%,10%{color:#d6dbe6;transform:scale(1)}20%{color:#f5b301;transform:scale(1.3)}28%,90%{color:#f5b301;transform:scale(1)}100%{color:#d6dbe6}}
.sv-roue,.sv-pack{position:relative;width:100%;height:100%;display:grid;place-items:center}
.sv-rw{width:44%;aspect-ratio:1;border-radius:50%;border:4px solid #fff;background:conic-gradient(#e8141c 0 45deg,#fff 0 90deg,#1b3a8a 0 135deg,#fff 0 180deg,#e8141c 0 225deg,#fff 0 270deg,#1b3a8a 0 315deg,#fff 0);box-shadow:0 10px 24px rgba(0,0,0,.35);animation:svrw 5s infinite cubic-bezier(.2,.7,.2,1)}
.sv-pt{position:absolute;top:13%;left:50%;margin-left:-9px;border:9px solid transparent;border-top:16px solid #f5b301}
.sv-gagne{position:absolute;bottom:12%;font:900 18px Figtree,sans-serif;color:#0b1a3f;background:#f5b301;border-radius:99px;padding:5px 16px;opacity:0;animation:svg 5s infinite}
@keyframes svrw{0%{transform:rotate(0)}60%,100%{transform:rotate(1440deg)}}
@keyframes svg{0%,58%{opacity:0;transform:scale(.5)}66%,92%{opacity:1;transform:none}100%{opacity:0}}
.sv-vip{width:100%;height:100%;display:grid;place-items:center}.sv-carte{width:62%;aspect-ratio:1.6;border-radius:14px;background:linear-gradient(135deg,#0b1a3f,#1b3a8a);color:#fff;padding:14px;position:relative;box-shadow:0 14px 28px rgba(11,26,63,.3);animation:svc 5s infinite}
.sv-carte b{display:block;font:900 26px Figtree,sans-serif;color:#f5b301}.sv-carte span{font:700 11px Figtree,sans-serif;opacity:.8}
.sv-tampons{position:absolute;left:14px;bottom:12px;display:flex;gap:6px}.sv-tampons u{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.5);animation:svtp 5s infinite}
.sv-tampons u:nth-child(2){animation-delay:.3s}.sv-tampons u:nth-child(3){animation-delay:.6s}.sv-tampons u:nth-child(4){animation-delay:.9s}.sv-tampons u:nth-child(5){animation-delay:1.2s}
@keyframes svc{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(3deg) translateY(-4px)}}
@keyframes svtp{0%,15%{background:transparent}25%,90%{background:#e8141c;border-color:#e8141c}100%{background:transparent}}
.sv-pack .sv-rw.p1{position:absolute;width:30%;left:10%;top:22%}.sv-pack .p2{position:absolute;width:34%;aspect-ratio:1.6;right:8%;top:20%;padding:8px}.sv-pack .p2 b{font-size:18px}
.sv-pack .p3{position:absolute;bottom:12%;left:44%;font-size:34px;font-style:normal;animation:svm 1.6s infinite}
.sv-plus{position:absolute;left:44%;top:30%;font:900 26px Figtree,sans-serif;color:#fff}.sv-plus.s2{top:56%;left:30%}
@media (max-width:980px){.sv-g{grid-template-columns:repeat(2,1fr)}}
@media (max-width:640px){.sv-h{display:block}.sv-h p{margin-top:8px}.sv-g{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:14px;padding-bottom:6px;margin:0 -16px;padding-left:16px;padding-right:16px}.sv-c{flex:0 0 82%;scroll-snap-align:start}}
@media (prefers-reduced-motion:reduce){.sv-sc *{animation:none!important}}`;

export function savoir2Corps() {
  const cartes = METIERS.map((m, n) => `<a class="sv-c" href="/panier"><span class="sv-sc" style="background:${FONDS[n % FONDS.length]}">${(SCENES[m.k] || "").replace("%%LOGO%%", LOGO)}</span><span class="sv-tx"><i>${String(n + 1).padStart(2, "0")}</i><b>${esc(m.t)}</b><small>${esc(m.c)}</small><em>${esc(m.prix || "")}<span aria-hidden="true">→</span></em></span></a>`).join("");
  return `<div class="sv" id="nos-metiers"><div class="sv-h"><h2>Ce qu'on <em>sait faire</em></h2></div><div class="sv-g">${cartes}</div></div><style>${CSS}</style><script>(function(){function k(){document.querySelectorAll(".sv-bk").forEach(function(b){b.style.setProperty("--k",(b.clientWidth/100).toFixed(4))})}k();addEventListener("resize",k);addEventListener("load",k)})();</script><script>(function(){function go(box){var p=box.querySelector(".ty");if(!p||box._t)return;box._t=1;var L=p.getAttribute("data-l").split("|");var cur=document.createElement("i");cur.className="cur";function tour(){box.classList.remove("fin");p.innerHTML="";var li=0,ci=0,sp;function step(){if(!box._vis){setTimeout(step,400);return}if(li>=L.length){box.classList.add("fin");setTimeout(tour,4200);return}if(ci===0){sp=document.createElement("span");sp.className="l"+li;p.appendChild(sp)}sp.textContent=L[li].slice(0,ci+1);sp.appendChild(cur);ci++;if(ci>=L[li].length){li++;ci=0;setTimeout(step,380)}else setTimeout(step,70+Math.random()*60)}step()}tour()}var bs=document.querySelectorAll(".sv-ty");var o="IntersectionObserver" in window?new IntersectionObserver(function(es){es.forEach(function(e){e.target._vis=e.isIntersecting;if(e.isIntersecting)go(e.target)})},{threshold:.3}):null;bs.forEach(function(b){if(o)o.observe(b);else{b._vis=1;go(b)}})})();</script>
<script>(function(){var c=document.querySelectorAll(".sv-c");if(!("IntersectionObserver" in window)){c.forEach(function(e){e.classList.add("on")});return}var o=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle("on",e.isIntersecting)})},{threshold:.3});c.forEach(function(e){o.observe(e)})})();</script>`;
}
