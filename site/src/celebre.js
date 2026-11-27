// « Vous êtes déjà célèbre » : version de test de l'accueil (non référencée).
// Le visiteur tape le nom de sa boîte : chaque scène montre ce qu'on sait faire avec SON nom.
// Tout est fabriqué dans le navigateur (gratuit, sans IA). Chaque scène est marquée « aperçu ».

export const CELEBRE_CSS = `
.cel{--c:#0b2a8a}
.cel section{scroll-margin-top:70px;min-height:100vh;display:grid;place-items:center;padding:70px 20px;position:relative;overflow:hidden}
.cel .sc{width:min(1100px,100%);display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center}
.cel .sc.inv>div:first-child{order:2}
.cel .eti{display:inline-block;font:800 13px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.1em;color:#d7141a;background:#fff0f0;padding:6px 12px;border-radius:999px;margin-bottom:14px}
.cel h2{font:900 clamp(30px,4.4vw,58px)/1.05 Figtree,sans-serif;letter-spacing:-.03em;color:#0b1a3f;margin:0 0 16px}
.cel h2 em{font-style:normal;color:var(--c)}
.cel p.dit{font-size:18px;line-height:1.6;color:#45506b;margin:0 0 10px}
.cel .apercu{font:700 12px Inter,sans-serif;color:#8a93a8;margin-top:10px}
.cel .rev{opacity:0;transform:translateY(40px) scale(.97);transition:opacity .7s,transform .8s cubic-bezier(.2,1.3,.4,1)}
.cel .vu .rev{opacity:1;transform:none}
/* scène 0 : la question */
.cel .q0{background:#0b1a3f;color:#fff;text-align:center}
.cel .q0 h1{color:#fff;font:900 clamp(38px,7vw,96px)/1 Figtree,sans-serif;letter-spacing:-.04em;margin:0 0 30px}
.cel .q0 h1 span{color:#ff3b43}
.cel form{display:grid;gap:12px;width:min(640px,100%);margin:0 auto}
.cel input,.cel select{font:800 20px Figtree,sans-serif;padding:16px 20px;border-radius:16px;border:0;background:#fff;color:#0b1a3f;width:100%;box-sizing:border-box}
.cel .ligne2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.cel button.go{font:900 22px Figtree,sans-serif;padding:18px;border:0;border-radius:999px;background:#d7141a;color:#fff;cursor:pointer;box-shadow:0 8px 0 #8f0d11;transition:transform .1s}
.cel button.go:active{transform:translateY(4px);box-shadow:0 4px 0 #8f0d11}
.cel .q0 small{display:block;margin-top:18px;opacity:.6;font-size:14px}
/* scène 1 : Google */
.cel .gg{background:#fff;border-radius:22px;box-shadow:0 20px 60px rgba(11,26,63,.15);padding:22px;font-family:Arial,sans-serif}
.cel .gg-barre{display:flex;align-items:center;gap:10px;border:1px solid #dfe1e5;border-radius:999px;padding:12px 18px;font-size:16px;color:#202124;margin-bottom:18px;min-height:22px}
.cel .gg-barre b{font-weight:400}.cel .gg-barre i{width:2px;height:20px;background:#202124;animation:cli 1s infinite}
@keyframes cli{50%{opacity:0}}
.cel .gg-un{border:2px solid var(--c);border-radius:14px;padding:14px 16px;position:relative}
.cel .gg-un:before{content:"N°1";position:absolute;top:-12px;right:14px;background:var(--c);color:#fff;font:900 12px Figtree,sans-serif;padding:4px 9px;border-radius:999px}
.cel .gg-nom{color:#1a0dab;font-size:21px;margin:0 0 4px}
.cel .gg-et{color:#f4b400;font-size:17px;letter-spacing:2px}.cel .gg-et span{opacity:.2;transition:opacity .3s}.cel .gg-et span.on{opacity:1}
.cel .gg-info{color:#4d5156;font-size:14px;margin:4px 0 10px}
.cel .gg-bt{display:flex;gap:6px;flex-wrap:wrap}.cel .gg-bt span{white-space:nowrap;border:1px solid #dadce0;border-radius:999px;padding:6px 12px;font-size:13px;color:#1a73e8}
.cel .gg-gris{height:12px;border-radius:6px;background:#eef0f3;margin:16px 0 0}.cel .gg-gris.c{width:70%;margin-top:8px}
/* scène 2 : téléphone */
.cel .tel{width:290px;height:580px;margin:0 auto;border-radius:44px;background:#0b1a3f;padding:12px;box-shadow:0 30px 70px rgba(11,26,63,.3);position:relative}
.cel .tel-ecran{width:100%;height:100%;border-radius:34px;overflow:hidden;background:#fff;position:relative}
.cel .ts-haut{background:var(--c);color:#fff;padding:34px 18px 26px}
.cel .ts-haut b{display:block;font:900 26px/1.05 Figtree,sans-serif;margin:8px 0}
.cel .ts-haut span{font-size:13px;opacity:.9}
.cel .ts-haut .ts-ico{font-size:42px;opacity:1}
.cel .ts-bt{display:block;margin:18px;padding:14px;border-radius:999px;background:var(--c);color:#fff;text-align:center;font:900 15px Figtree,sans-serif;animation:pulse 1.6s infinite}
@keyframes pulse{50%{transform:scale(1.05)}}
.cel .ts-bloc{margin:0 18px 12px;padding:14px;border-radius:14px;background:#f3f5fa;font:700 13px Inter,sans-serif;color:#45506b}
/* scène 3 : Instagram */
.cel .ig{width:min(380px,100%);margin:0 auto;background:#fff;border-radius:20px;box-shadow:0 20px 60px rgba(11,26,63,.15);overflow:hidden;font-family:Inter,sans-serif}
.cel .ig-h{display:flex;align-items:center;gap:10px;padding:12px 14px;font-weight:700;font-size:14px}
.cel .ig-av{width:34px;height:34px;border-radius:50%;background:var(--c);display:grid;place-items:center;color:#fff;font:900 15px Figtree,sans-serif;outline:2px solid #e1306c;outline-offset:2px}
.cel .ig-img{aspect-ratio:1;background:radial-gradient(circle at 30% 20%,rgba(255,255,255,.35),transparent 40%),linear-gradient(135deg,var(--c),#0b1a3f);display:grid;place-content:center;text-align:center;color:#fff;padding:20px}
.cel .ig-img b{font:900 clamp(30px,4vw,44px)/1 Figtree,sans-serif}.cel .ig-img span{font:800 17px Figtree,sans-serif;margin-top:10px;opacity:.9}.cel .ig-img i{font-style:normal;font-size:60px}
.cel .ig-b{padding:12px 14px;font-size:14px}.cel .ig-b .c{font-size:24px;margin-right:6px;display:inline-block}.cel .ig-b .c.bat{animation:bat .6s}
@keyframes bat{40%{transform:scale(1.4)}}
.cel .ig-nb{font-weight:700;display:block;margin:6px 0 2px}
/* scène 4 : SMS */
.cel .tel.verrou .tel-ecran{background:linear-gradient(160deg,#1d3a8a,#0b1a3f);color:#fff;text-align:center}
.cel .heure{font:300 64px/1 Inter,sans-serif;margin-top:60px}.cel .date{font-size:14px;opacity:.8;margin-top:6px}
.cel .notif{margin:14px 12px 0;padding:12px 14px;border-radius:18px;background:rgba(255,255,255,.92);color:#111;text-align:left;font:600 13px/1.35 Inter,sans-serif;transform:translateY(-150%);opacity:0;transition:transform .6s cubic-bezier(.2,1.4,.4,1),opacity .4s}
.cel .notif b{display:flex;justify-content:space-between;font-size:12px;color:#666;margin-bottom:3px}.cel .notif b em{font-style:normal}
.cel .vu .notif{transform:none;opacity:1}.cel .vu .notif.n2{transition-delay:1.2s}
/* scène 5 : affiche */
.cel .mur{background:#b8664a;background-image:linear-gradient(#a5573d 2px,transparent 2px),linear-gradient(90deg,#a5573d 2px,transparent 2px);background-size:60px 30px;border-radius:22px;padding:40px 20px;display:grid;place-items:center}
.cel .affiche{width:min(300px,90%);aspect-ratio:3/4;background:var(--c);color:#fff;border-radius:6px;box-shadow:0 18px 30px rgba(0,0,0,.35);padding:22px;display:flex;flex-direction:column;justify-content:space-between;transform:rotate(-3deg)}
.cel .vu .affiche{animation:colle .7s .3s both}
@keyframes colle{from{transform:rotate(-12deg) scale(1.4);opacity:0}to{transform:rotate(-3deg)}}
.cel .affiche small{font:800 13px Figtree,sans-serif;text-transform:uppercase;letter-spacing:.14em;opacity:.85}
.cel .affiche b{font:900 clamp(30px,4vw,42px)/.95 Figtree,sans-serif;text-transform:uppercase;word-break:break-word}
.cel .affiche .bas{display:flex;justify-content:space-between;align-items:flex-end;font:800 14px Figtree,sans-serif}
.cel .qr{width:62px;height:62px;background:#fff;padding:5px;border-radius:6px;display:grid;grid-template-columns:repeat(7,1fr)}.cel .qr i{background:#0b1a3f}.cel .qr i.b{background:#fff}
/* scène 6 : journal */
.cel .journal{background:#f6f1e4;color:#1d1d1d;border-radius:6px;padding:26px;box-shadow:0 20px 50px rgba(0,0,0,.18);font-family:Georgia,serif;transform:rotate(1.5deg)}
.cel .vu .journal{animation:tourne 1s both}
@keyframes tourne{from{transform:rotate(-540deg) scale(.1);opacity:0}to{transform:rotate(1.5deg)}}
.cel .j-titre{text-align:center;font:900 clamp(26px,3.6vw,44px)/1 Georgia,serif;border-bottom:3px double #1d1d1d;padding-bottom:8px;text-transform:uppercase;letter-spacing:.02em}
.cel .j-date{display:flex;justify-content:space-between;font-size:12px;border-bottom:1px solid #1d1d1d;padding:4px 0;margin-bottom:14px}
.cel .j-une{font:900 clamp(24px,3.2vw,38px)/1.05 Georgia,serif;margin:0 0 12px}
.cel .j-cols{columns:2;column-gap:20px;font-size:13px;line-height:1.5;text-align:justify}
/* fin */
.cel .fin{background:#d7141a;color:#fff;text-align:center}
.cel .fin h2{color:#fff}.cel .fin p.dit{color:#fff;opacity:.92}
.cel .fin a{display:inline-block;margin:10px 6px;padding:16px 26px;border-radius:999px;font:900 18px Figtree,sans-serif;text-decoration:none}
.cel .fin a.a1{background:#fff;color:#d7141a}.cel .fin a.a2{border:2px solid #fff;color:#fff}
.cel .refaire{background:none;border:0;color:#fff;opacity:.8;font:700 15px Inter,sans-serif;text-decoration:underline;cursor:pointer;margin-top:16px}
@media (max-width:820px){.cel .sc{grid-template-columns:1fr;gap:30px}.cel .sc.inv>div:first-child{order:0}.cel .ligne2{grid-template-columns:1fr}.cel section{min-height:auto;padding:60px 18px}.cel .q0{min-height:100vh}}
`;

const METIERS_CEL = [
  // [valeur, libellé, icône, couleur, bouton du site, offre SMS]
  ["pizzeria", "Pizzeria", "🍕", "#d7141a", "Commander", "-20 % sur la 2e pizza ce soir"],
  ["restaurant", "Restaurant", "🍽️", "#c2410c", "Réserver une table", "le dessert offert ce midi"],
  ["boulangerie", "Boulangerie", "🥖", "#b45309", "Commander", "les croissants à -30 % jusqu'à 10 h"],
  ["coiffure", "Salon de coiffure", "✂️", "#9333ea", "Prendre rendez-vous", "un soin offert cette semaine"],
  ["garage", "Garage", "🔧", "#1d4ed8", "Prendre rendez-vous", "le contrôle des freins offert"],
  ["immobilier", "Agence immobilière", "🏠", "#ca8a04", "Estimer mon bien", "l'estimation gratuite en 48 h"],
  ["gite", "Gîte / chambres d'hôtes", "🌿", "#2f7d4a", "Réserver", "-15 % sur les week-ends de mars"],
  ["artisan", "Artisan", "🛠️", "#0f766e", "Demander un devis", "le devis gratuit sous 24 h"],
  ["boutique", "Boutique", "🛍️", "#db2777", "Voir la boutique", "-20 % sur toute la boutique samedi"],
  ["autre", "Autre activité", "⭐", "#0b2a8a", "Nous contacter", "une surprise pour nos clients fidèles"],
];

export function celebreCorps() {
  const opts = METIERS_CEL.map((m) => `<option value="${m[0]}">${m[2]} ${m[1]}</option>`).join("");
  const qr = Array.from({ length: 49 }, (_, k) => `<i class="${[0,1,2,7,14,15,16,4,5,6,13,20,19,18,28,29,30,35,42,43,44,24,10,38,46,32,26].includes(k) ? "" : "b"}"></i>`).join("");
  const corps = `<div class="cel" id="cel">
<section class="q0"><div><p style="font:800 14px Figtree,sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.7;margin:0 0 18px">Kokoricool · agence de communication 100 % française</p><h1>Et vous, c'est quoi <span>votre boîte&nbsp;?</span></h1>
<form id="cel-f" autocomplete="off"><input name="nom" maxlength="40" placeholder="Le nom de votre boîte (ex. : Chez Mario)" required>
<div class="ligne2"><select name="metier">${opts}</select><input name="ville" maxlength="30" placeholder="Votre ville"></div>
<button class="go" type="submit">📢 Rendez-moi célèbre&nbsp;!</button></form>
<small>Rien n'est enregistré : tout se passe sur votre écran.</small></div></section>

<section class="s1"><div class="sc"><div class="rev"><span class="eti">🔎 Référencement Google</span><h2>Quand on cherche, on tombe sur <em data-k="nom">vous</em>.</h2><p class="dit">Pages par ville, fiche Google soignée, avis clients : on vous fait remonter tout en haut, là où vos clients regardent.</p></div>
<div class="rev"><div class="gg"><div class="gg-barre">🔍 <b id="cel-rech"></b><i></i></div><div class="gg-un"><p class="gg-nom" data-k="nom">Votre boîte</p><div class="gg-et">${"<span>★</span>".repeat(5)} <small style="color:#4d5156;letter-spacing:0">avis clients</small></div><p class="gg-info"><span data-k="metierl">Commerce</span> · <span data-k="ville">votre ville</span> · Ouvert</p><div class="gg-bt"><span>📞 Appeler</span><span>🧭 Itinéraire</span><span>🌐 Site web</span></div></div><div class="gg-gris"></div><div class="gg-gris c"></div><div class="gg-gris"></div><div class="gg-gris c"></div></div><p class="apercu">Aperçu : exemple fabriqué pour vous, pas un vrai classement.</p></div></div></section>

<section class="s2" style="background:#f4f6fb"><div class="sc inv"><div class="rev"><span class="eti">💻 Site internet</span><h2>Votre site, <em>beau sur téléphone</em>, qui fait venir du monde.</h2><p class="dit">Rapide, à vos couleurs, avec le bon bouton au bon endroit. Et un back-office simple pour tout changer vous-même.</p></div>
<div class="rev"><div class="tel"><div class="tel-ecran"><div class="ts-haut"><span class="ts-ico" data-k="ico">⭐</span><b data-k="nom">Votre boîte</b><span><span data-k="metierl">Commerce</span> à <span data-k="ville">votre ville</span></span></div><span class="ts-bt" data-k="bouton">Nous contacter</span><div class="ts-bloc">⭐ Les avis de nos clients</div><div class="ts-bloc">📍 Nous trouver à <span data-k="ville">votre ville</span></div><div class="ts-bloc">🕑 Horaires et infos</div></div></div><p class="apercu" style="text-align:center">Aperçu de démonstration.</p></div></div></section>

<section class="s3"><div class="sc"><div class="rev"><span class="eti">🎨 Visuels et réseaux sociaux</span><h2>Des publications qui font <em>tourner les têtes</em>.</h2><p class="dit">Visuels à votre image, calendrier de publications, pub ciblée autour de chez vous. Vos clients vous voient passer… et s'arrêtent.</p></div>
<div class="rev"><div class="ig"><div class="ig-h"><span class="ig-av" data-k="init">V</span><span data-k="pseudo">votre_boite</span></div><div class="ig-img"><i data-k="ico">⭐</i><b data-k="nom">Votre boîte</b><span>C'est nouveau, c'est chez nous&nbsp;!</span></div><div class="ig-b"><span class="c" id="cel-coeur">❤️</span><span class="c">💬</span><span class="c">📤</span><span class="ig-nb"><span id="cel-like">0</span> j'aime</span><b data-k="pseudo">votre_boite</b> On vous attend à <span data-k="ville">votre ville</span> 🙌</div></div><p class="apercu" style="text-align:center">Aperçu : compteur de démonstration.</p></div></div></section>

<section class="s4" style="background:#f4f6fb"><div class="sc inv"><div class="rev"><span class="eti">✉️ E-mails et SMS</span><h2>Le bon message, <em>pile au bon moment</em>.</h2><p class="dit">SMS d'offres, rappels de rendez-vous, newsletters, relances automatiques : vos clients reviennent sans que vous leviez le petit doigt.</p></div>
<div class="rev"><div class="tel verrou"><div class="tel-ecran"><div class="heure" id="cel-h">18:30</div><div class="date" id="cel-d"></div><div class="notif"><b>💬 SMS <em>maintenant</em></b><span data-k="nom">Votre boîte</span> : <span data-k="offre">une surprise pour nos clients fidèles</span>, sur présentation de ce SMS 😉</div><div class="notif n2"><b>✉️ E-mail <em>maintenant</em></b><span data-k="nom">Votre boîte</span> : « Vous nous avez manqué ! »</div></div></div><p class="apercu" style="text-align:center">Aperçu de démonstration.</p></div></div></section>

<section class="s5"><div class="sc"><div class="rev"><span class="eti">🖨️ Affiches et flyers</span><h2>Même dans la rue, <em>on ne voit que vous</em>.</h2><p class="dit">Logo, affiches, flyers, cartes de visite : une image qui se reconnaît au premier coup d'œil, avec un QR code qui mène droit chez vous.</p></div>
<div class="rev"><div class="mur"><div class="affiche"><small data-k="metierl">Commerce</small><b data-k="nom">Votre boîte</b><div class="bas"><span>📍 <span data-k="ville">votre ville</span></span><div class="qr">${qr}</div></div></div></div><p class="apercu" style="text-align:center">Aperçu de démonstration.</p></div></div></section>

<section class="s6" style="background:#f4f6fb"><div class="sc inv"><div class="rev"><span class="eti">📣 Résultat</span><h2>Et à la fin… <em>toute la ville en parle</em>.</h2><p class="dit">C'est ça, ne plus passer inaperçu. On s'occupe du bruit, vous vous occupez de vos clients.</p></div>
<div class="rev"><div class="journal"><div class="j-titre">Le Petit <span data-k="ville">Journal</span></div><div class="j-date"><span id="cel-jd"></span><span>Édition spéciale</span></div><p class="j-une"><span data-k="nom">Votre boîte</span> : toute la ville en parle&nbsp;!</p><div class="j-cols">Impossible de la rater : depuis quelques semaines, <span data-k="nom">Votre boîte</span> est partout. En haut de Google, sur les téléphones, sur les murs et dans les conversations. Les habitants de <span data-k="ville">votre ville</span> s'arrêtent, regardent, et poussent la porte. « On ne voyait qu'eux », confie un passant. Le secret ? Une com qui fait du bruit, sans faire de dépenses folles.</div></div><p class="apercu" style="text-align:center">Aperçu : faux journal, pour rire.</p></div></div></section>

<section class="fin"><div class="rev" style="max-width:760px"><h2>Ça vous plaît&nbsp;? On le fait <u>pour de vrai</u>.</h2><p class="dit">Sites, Google, visuels, réseaux, e-mails, SMS, automatisation. Une équipe française, un seul interlocuteur, le prix annoncé avant.</p><p class="dit" style="font-size:16px">On ne fait pas de <b>vidéo</b> ni de <b>reportage en hauteur</b>. La vidéo, ça nous gonfle. Et la hauteur… on a le vertige. Pour tout le reste, on est dispo !</p>
<a class="a1" id="cel-contact" href="/contact">📢 On en parle ?</a><a class="a2" href="/#realisations">Voir nos vraies réalisations</a><br><button class="refaire" type="button" id="cel-refaire">↺ Essayer avec un autre nom</button></div></section>
</div>
<style>${CELEBRE_CSS}</style>
<script>(function(){var M=${JSON.stringify(METIERS_CEL)},R=document.getElementById('cel'),f=document.getElementById('cel-f'),D={};
function sans(s){return s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')}
function remplir(nom,met,ville){var m=M.filter(function(x){return x[0]==met})[0]||M[M.length-1];nom=nom||'Votre boîte';ville=ville||'votre ville';
  D={nom:nom,metierl:m[1],ville:ville,ico:m[2],bouton:m[4],offre:m[5],init:nom.charAt(0).toUpperCase(),pseudo:sans(nom)||'votre_boite'};
  R.style.setProperty('--c',m[3]);R.querySelectorAll('[data-k]').forEach(function(e){e.textContent=D[e.getAttribute('data-k')]});
  var c=document.getElementById('cel-contact');c.href='/contact?service=sites-internet&ville='+encodeURIComponent(ville)}
var j=new Date(),mois=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],jours=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
document.getElementById('cel-d').textContent=jours[j.getDay()]+' '+j.getDate()+' '+mois[j.getMonth()];document.getElementById('cel-jd').textContent=j.getDate()+' '+mois[j.getMonth()]+' '+j.getFullYear();
remplir('','autre','');
f.onsubmit=function(e){e.preventDefault();remplir(f.nom.value.trim(),f.metier.value,f.ville.value.trim());R.querySelectorAll('section').forEach(function(s){s.classList.remove('vu');s.joue=0});document.querySelector('.s1').scrollIntoView({behavior:'smooth'})};
document.getElementById('cel-refaire').onclick=function(){document.querySelector('.q0').scrollIntoView({behavior:'smooth'});setTimeout(function(){f.nom.focus()},600)};
function jouer(s){if(s.joue)return;s.joue=1;
  if(s.classList.contains('s1')){var t=(D.metierl+' '+D.ville).toLowerCase(),b=document.getElementById('cel-rech'),k=0;b.textContent='';(function w(){b.textContent=t.slice(0,++k);if(k<t.length)setTimeout(w,60);else s.querySelectorAll('.gg-et span').forEach(function(x,n){setTimeout(function(){x.classList.add('on')},300+n*220)})})()}
  if(s.classList.contains('s3')){var el=document.getElementById('cel-like'),co=document.getElementById('cel-coeur'),n=0,fin=1000+Math.floor(Math.random()*900);(function up(){n=Math.min(fin,n+Math.ceil((fin-n)/14)+1);el.textContent=n.toLocaleString('fr-FR');co.classList.remove('bat');void co.offsetWidth;co.classList.add('bat');if(n<fin)setTimeout(up,90)})()}}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vu');jouer(e.target)}})},{threshold:.35});
R.querySelectorAll('section').forEach(function(s){io.observe(s)});
})();</script>`;
  return corps;
}

export function pageCelebre(gabarit, origine) {
  const corps = celebreCorps();
  return gabarit({ titre: "Vous êtes déjà célèbre · Kokoricool (essai)", description: "Version de test.", chemin: "/essai-celebre", corps, origine })
    .replace("<head>", '<head><meta name="robots" content="noindex,nofollow">');
}
