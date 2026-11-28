// « Nos réalisations » (Karl, 28/11/2026) : un slider de téléphones où l'on voit défiler nos vrais sites
// (captures réelles sur téléphone, rangées dans R2 photo/real-<clé>.webp ; à refaire quand un site change : augmenter REAL_V).
const REAL_V = "1";
const SITES = [
  ["zebooster", "ZeBooster", "Jeux-concours par QR code : les clients jouent, les avis Google décollent.", "https://zebooster.fr/"],
  ["speedy", "Speedy Pizz & Co", "Site et commande en ligne d'une pizzeria : à emporter ou en livraison.", "https://www.speedypizz.fr/"],
  ["hebergements", "Hébergements insolites", "Réservation en direct de suites avec jacuzzi à Vendôme.", "https://hebergements-insolites-vendome.fr/"],
  ["controlator", "CONTROLATOR", "Pointage et suivi des équipes par QR code, pour moins de 2 € par jour.", "https://controlator.fr/"],
];

const CSS = `
.rl{background:#fff;padding:60px 0 80px;font-family:Figtree,system-ui,sans-serif;color:#0b1a3f}
.rl *{box-sizing:border-box}
.rl-tete{max-width:1060px;margin:0 auto 30px;padding:0 22px;display:flex;align-items:flex-end;justify-content:space-between;gap:20px}
.rl-tete .sur{display:flex;align-items:center;gap:12px;font:800 13px Figtree,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#d7141a;margin:0 0 12px}.rl-tete .sur:before{content:"";width:30px;height:2px;background:#d7141a}
.rl-tete h2{text-align:left;font:800 clamp(30px,3.6vw,48px)/1.05 Figtree,sans-serif;letter-spacing:-.035em;margin:0}.rl-tete h2 em{font-style:normal;color:#d7141a}
.rl-fl{display:flex;gap:10px;flex:none}
.rl-fl button{width:46px;height:46px;border-radius:50%;border:1px solid #dfe2e8;background:#fff;color:#0b1a3f;font:800 18px Figtree,sans-serif;cursor:pointer;transition:background .2s,color .2s,opacity .2s}
.rl-fl button:hover{background:#0b1a3f;color:#fff}.rl-fl button:disabled{opacity:.35;cursor:default;background:#fff;color:#0b1a3f}
.rl-piste{max-width:1060px;margin:0 auto;padding:10px 22px 20px;display:flex;gap:40px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none}
.rl-piste::-webkit-scrollbar{display:none}
.rl-c{flex:0 0 calc((100% - 120px) / 4);min-width:240px;scroll-snap-align:start;text-decoration:none;color:#0b1a3f;text-align:center}
.rl-tel{position:relative;width:100%;max-width:260px;margin:0 auto;aspect-ratio:9/18.5;border-radius:40px;background:#0b1a3f;padding:10px;box-shadow:0 26px 50px rgba(11,26,63,.22);transition:transform .35s cubic-bezier(.2,1.4,.4,1)}
.rl-tel:before{content:"";position:absolute;top:18px;left:50%;transform:translateX(-50%);width:34%;height:18px;border-radius:999px;background:#0b1a3f;z-index:2}
.rl-ecran{width:100%;height:100%;border-radius:31px;overflow:hidden;background:#f1f3f9;position:relative}
.rl-ecran img{position:absolute;left:0;top:0;width:100%;height:auto;animation:rl-defile 22s ease-in-out infinite alternate;animation-play-state:paused}
.rl-c:hover .rl-ecran img,.rl-c.vu .rl-ecran img{animation-play-state:running}
@keyframes rl-defile{0%,8%{transform:translateY(0)}92%,100%{transform:translateY(calc(-100% + 100cqh))}}
.rl-ecran{container-type:size}
.rl-c:hover .rl-tel{transform:translateY(-8px) rotate(-1.5deg)}
.rl-c b{display:block;margin-top:22px;font:800 19px Figtree,sans-serif}
.rl-c span{display:block;margin:6px auto 0;max-width:260px;font:500 14.5px/1.5 Figtree,sans-serif;color:#5b6478}
.rl-c em{display:inline-block;margin-top:10px;font:800 14px Figtree,sans-serif;font-style:normal;color:#0b1a3f;text-decoration:underline;text-underline-offset:5px;text-decoration-color:#d7141a;text-decoration-thickness:2px}
@media (max-width:860px){.rl{padding:44px 0 60px}.rl-fl button{width:38px;height:38px;font-size:15px}.rl-piste{gap:20px;padding:10px 16px 16px}.rl-c{flex-basis:72%;min-width:0}}
`;

export function realisationsCorps() {
  return `<section class="rl" id="realisations"><div class="rl-tete"><div><p class="sur">Nos réalisations</p><h2>On se l'applique <em>d'abord à nous-mêmes.</em></h2></div><div class="rl-fl"><button type="button" class="g" aria-label="Précédent">←</button><button type="button" class="d" aria-label="Suivant">→</button></div></div>
<div class="rl-piste">${SITES.map(([k, n, d, u]) => `<a class="rl-c" href="${u}" target="_blank" rel="noopener"><div class="rl-tel"><div class="rl-ecran"><img src="/visuel/photo/real-${k}.webp?v=${REAL_V}" alt="Le site ${n} sur téléphone" loading="lazy"></div></div><b>${n}</b><span>${d}</span><em>Voir le site →</em></a>`).join("")}</div></section>
<style>${CSS}</style>
<script>(function(){var S=document.getElementById('realisations');if(!S)return;var P=S.querySelector('.rl-piste'),g=S.querySelector('.rl-fl .g'),d=S.querySelector('.rl-fl .d');
function pas(){var c=P.querySelector('.rl-c');return c?c.getBoundingClientRect().width+40:300}
function maj(){g.disabled=P.scrollLeft<5;d.disabled=P.scrollLeft+P.clientWidth>=P.scrollWidth-5}
g.onclick=function(){P.scrollBy({left:-pas(),behavior:'smooth'})};d.onclick=function(){P.scrollBy({left:pas(),behavior:'smooth'})};P.addEventListener('scroll',maj,{passive:true});addEventListener('resize',maj);maj();
var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('vu',e.isIntersecting)})},{threshold:.6});S.querySelectorAll('.rl-c').forEach(function(c){io.observe(c)})})();</script>`;
}
