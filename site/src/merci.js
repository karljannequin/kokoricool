// Confirmation d'envoi « le chien qui remue la queue » (Karl, 30/11/2026 : « quand les gens m'envoient un mail, un truc original
// avec le chien qui dit nickel l'équipe a bien reçu ton mail, avec la queue qui bouge »). Queue dessinée en SVG, posée contre la hanche.
export function chienMerci(phrase = "Nickel ! L'équipe a bien reçu ton message !") {
  return `<div class="km"><div class="km-c"><svg class="km-q" viewBox="0 0 60 90" aria-hidden="true"><path d="M14 86c-8-10-10-24-6-38 3-12 6-26 4-38 7 4 12 12 14 21 3-6 3-13 1-20 9 7 13 18 12 30 4-4 6-10 6-16 6 10 7 23 1 35-5 11-14 20-26 26z" fill="#f4eee3" stroke="#d9cdb9" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 70c2-10 4-20 3-30M28 66c3-8 5-16 5-24" fill="none" stroke="#e2d6c2" stroke-width="2" stroke-linecap="round"/></svg><img src="/visuel/photo/chien-debout.webp?v=1" alt="Le chien Kokoricool, tout content" width="716" height="690"></div>
<div class="km-b">${phrase.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</div></div>`;
}
export const CSS_MERCI = `.km{display:flex;align-items:center;gap:6px;margin:4px 0 14px}
.km-c{position:relative;width:min(200px,42vw);flex:none;animation:km-in .7s cubic-bezier(.2,1.5,.4,1) both}
.km-c img{display:block;width:100%;height:auto;mix-blend-mode:multiply;clip-path:inset(1.5%);position:relative;z-index:1;transform-origin:50% 100%;animation:km-dandine .9s ease-in-out .7s infinite}
.km-q{position:absolute;z-index:2;width:25%;left:67%;top:37%;transform-origin:20% 96%;animation:km-queue .22s ease-in-out infinite alternate}
.km-b{position:relative;background:#fff;border:3px solid #0b1a3f;border-radius:22px;padding:14px 18px;font:italic 900 clamp(16px,2.2vw,21px)/1.2 Figtree,sans-serif;color:#0b1a3f;text-transform:uppercase;box-shadow:5px 5px 0 #0b1a3f;transform:rotate(-2deg);animation:km-bul .5s .45s cubic-bezier(.2,1.6,.4,1) both}
.km-b:before{content:"";position:absolute;left:-17px;top:50%;margin-top:-10px;border:10px solid transparent;border-right:16px solid #0b1a3f;border-left:0}
.km-b:after{content:"";position:absolute;left:-10px;top:50%;margin-top:-6px;border:6px solid transparent;border-right:10px solid #fff;border-left:0}
@keyframes km-in{0%{opacity:0;transform:translateY(40px) scale(.7)}100%{opacity:1;transform:none}}
@keyframes km-bul{0%{opacity:0;transform:scale(.3) rotate(-8deg)}100%{opacity:1;transform:rotate(-2deg)}}
@keyframes km-queue{from{transform:rotate(-6deg)}to{transform:rotate(44deg)}}
@keyframes km-dandine{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}
@media (max-width:560px){.km{flex-direction:column;text-align:center}.km-b:before,.km-b:after{display:none}.km-b{transform:none}}
@media (prefers-reduced-motion:reduce){.km-q,.km-c img{animation:none}}`;
