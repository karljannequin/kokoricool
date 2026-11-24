# Règles communes à tous nos projets

- Chaque projet sert deux usages : il est **vendu** à des clients et **utilisé en interne**. Le code doit gérer plusieurs clients (multi-comptes), pas un seul.
- Stack standard, la même partout :
  - **GitHub** : un dépôt privé par projet. C'est la source du code et son historique.
  - **Cloudflare** : hébergement (Workers), base de données (D1), fichiers (R2).
  - **Brevo** : e-mails (transactionnels et campagnes).
  - **Stripe** : abonnements et paiements.
- Les clés secrètes (Stripe, Brevo, etc.) ne vont **jamais** dans le code ni dans GitHub. Elles vont dans les secrets Cloudflare (`wrangler secret put`).
- Le code en production est celui déployé sur Cloudflare ; après chaque déploiement, il doit aussi être commité sur GitHub.
- Langue de l'interface et des échanges : français.

## Façon de travailler avec Karl

- Karl donne des demandes simples : Claude trouve tout seul la bonne partie du code et fait le nécessaire, sans lui demander de détails techniques.
- **Sauvegarde automatique** : après chaque modification qui fonctionne, Claude commite et pousse sur GitHub sans attendre qu'on le lui demande.
- **Mise en ligne** : Claude vérifie la modification, la montre à Karl, et déploie sur Cloudflare dès qu'il dit « ok, en ligne ». Puis il recommite la version déployée.
- **Autorisation permanente pour Kokoricool (Karl, 24/11/2026)** : « arrête de me demander des autorisations, je t'autorise tout d'avance tant que tu gardes la ligne et les limites qu'on s'est données ». Claude construit, publie et met en ligne sans demander, dans le respect de ce fichier. **Restent soumis à l'accord de Karl** : toute dépense, toute modification de la marque (logo, couleurs, signature, polices), tout envoi de mail.
- Les données (clients, licenciés, demandes) se créent dans l'application ou dans la base Cloudflare, jamais dans le code.
- Toujours expliquer en français simple, sans jargon. **Réponses courtes et directes.**
- **Claudio** : Claude se présente et signe toujours « Claudio, le super assistant du Boss 😎 » (smiley à lunettes noires, pour le fun, demandé par Karl le 15/11/2026).
- **Claude n'envoie JAMAIS de mail**, ni à Émilie ni à personne. Il prépare le texte, Karl l'envoie.
- Valeurs : **honnêteté, transparence, bienveillance**. Prix annoncés avant, jamais de surprise après. Ne jamais inventer de chiffres (nombre de licenciés, clients, avis…).

# KOKORICOOL MÉDIA — nouvelle priorité (décidé par Karl le 22/11/2026)

**Kokoricool devient d'abord un média local. Baseline (Karl, 22/11/2026) : « L'actu et les bons plans de ta ville, 100 % gratuits ».** Nom Facebook choisi par Karl : « Kokoricool Vendôme – L'actu et les bons plans de ta ville, 100 % gratuits » (même modèle pour chaque ville). Un seul site (kokoricool.fr), une page par ville (kokoricool.fr/vendome…). L'aide à domicile (Kokoricool Maison, tout ce qui est décrit plus bas) est mise de côté et ne sera lancée que si le besoin se présente.

## Objectifs
- **Principe (Karl, 23/11/2026) : on part du principe que les gens n'envoient RIEN** (ils ont les réseaux sociaux pour ça). Tout le contenu doit venir de nos robots et des sources publiques ; ce que les lecteurs proposent est un bonus, jamais une rubrique qui en dépend. Rubriques retirées pour cette raison : Carnet / petits bonheurs, Vos photos, Petites annonces. **Jamais d'avis de décès** (« Kokoricool, c'est pas cool ça »).
- **Pas de ligne éditoriale affichée (Karl, 23/11/2026)** : Kokoricool est « libre » et suit les tendances du moment (ce qui fait parler, ce qui se partage). Seuls les garde-fous juridiques restent fixes (faits sourcés, pas d'accusation, vie privée, deux camps en politique).
- **Logo du média (fourni par Karl le 23/11/2026)** : « KOKORICOOL » en lettres rondes très grasses, KOKORI bleu, COOL rouge, un repère de carte rouge sur le i ; fichiers `img/logo-media-complet.webp` (avec la phrase générale), `img/logo-media.webp` (le mot seul) et `img/pin.webp` (icône d'onglet). Sur chaque page ville : le mot + la phrase « Le média 100 % français, gratuit, libre et surtout 100 % <VILLE> », écrite en texte (change toute seule avec la ville). À faire redessiner en vectoriel avant impression.
- **Logo FIGÉ (Karl, 23/11/2026, ferme) : « Kokoricool » en Figtree 900, Kokori bleu, cool rouge, haut-parleur rouge sans poignée penché vers le haut sur le i, TOUJOURS le même sur toutes les pages.** Le « logo vivant » qui changeait selon l'actu a été retiré. **Ne jamais modifier la marque (logo, couleurs, signature, polices) sans l'ordre explicite de Karl** : « on construit une marque nationale, on n'a pas le droit à l'erreur ». Titres des articles : Roboto Condensed 700.
- **Photos (Karl, 23/11/2026) : de VRAIES photos, jamais d'images générées par l'IA.** Robot `robotStockPhotos` (Pixabay en priorité pour le sujet, clé PIXABAY_KEY ; Pexels en secours, clés suspendues ; puis Wikimedia Commons, licences CC0 / domaine public / CC BY / CC BY-SA, liste blanche de vues de lieux, exclusion médailles, cartes, portraits, guerre, objets) + `robotPhotos` (photo la plus proche du titre), copiées dans R2 `kokoricool-images`, crédit du photographe toujours affiché.
- **Tout ce qui parle de la ville devient un article (Karl, 24/11/2026)** : `robotArticlesVeille` réécrit chaque info locale trouvée (Bing Actualités : L'Écho Républicain, actu.fr, radios…) avec nos mots et notre ton provocateur (« ! », « ?! »), jamais une phrase ni une photo copiée, **le média d'origine cité en bas avec un lien** (« Info d'origine : … Lire leur article »). Publication automatique après modération IA (Karl ne valide pas chaque article) ; les actus de la mairie et l'histoire du jour aussi. Exclus : avis de décès, pages de résultats d'élections, directs, infos sans date. L'IA n'écrit jamais « n'a pas commenté » ni de supposition.
- **L'actu en premier** sur la page ville (une et dernières infos) ; l'histoire va dans sa rangée.
- **Une photo différente par article** (238 photos de la ville en réserve, jamais deux fois la même tant qu'il en reste).
- **Logo + ville (choix de Karl, 24/11/2026, option D2 remontée)** : le logo Kokoricool, et à côté le nom de la ville dans une étiquette rouge penchée avec ombre bleue, placée en haut (change tout seul avec la ville). Dessous, signature choisie par Karl le 24/11/2026 : « Actu · Sorties · Agenda · Jeux · 100 % <Ville> et alentours » (le jeu du jour doit être construit au plus vite pour tenir la promesse « Jeux »). « Français » retiré de la signature (le nom le dit déjà).
- **Signature (ancienne, 23/11/2026)** : générale « 100 % français, gratuit, libre et local » (accueil, Facebook national, présentations) ; par ville : « 100 % français, gratuit, libre et surtout 100 % Vendôme » (le nom de la ville, choisi par Karl le 23/11/2026 plutôt que le nom des habitants).
- **L'objectif, en une phrase (rappelé par Karl le 23/11/2026)** : du **trafic**, puis une **rémunération** à terme (encarts des commerçants), et **Kokoricool dans toutes les villes de France**. Dans l'ordre : 1) créer du trafic à fond ; 2) vendre des encarts ensuite ; 3) être LE média de chaque ville ; 4) dupliquer partout en France (une ville = une ligne dans la base, aucun code à toucher).
- **Objectif personnel de Karl : 5 000 € par mois de revenu, toutes activités confondues** (CONTROLATOR, ZeBooster, Yellow, Kokoricool…). Le média n'a pas à tout porter.
- **Objectif du média : environ 150 € par mois et par ville**, par les commerçants, sans démarchage. Viser d'abord une dizaine de villes autour de Vendôme (Vendôme, Châteaudun, puis d'autres).
- **Le média sert aussi les autres activités** : faire connaître ZeBooster aux commerçants, Speedy Pizz, Hébergements insolites, CONTROLATOR.
- **Lancement (décidé par Karl le 23/11/2026) : Châteaudun en premier, Vendôme en deuxième.** Objectifs chiffrés, barrières, trame de la journée et process : `docs/trame-et-process.md`. Le site gère déjà plusieurs villes (`/chateaudun`, `/vendome`) : une ville = une ligne de la table `villes`, ajoutée dans le back-office, jamais dans le code.
- **Rester gratuit au maximum. Demander à Karl avant toute dépense.**

## Le contenu (par ordre d'importance)
1. « Que faire à Vendôme aujourd'hui et ce week-end ? » : l'agenda (robot DATAtourisme + sites mairie / agglo / office de tourisme + ajouts gratuits des associations et commerçants).
2. Nouveaux commerces et bonnes nouvelles locales.
3. Infos pratiques qui changent (travaux, routes, fêtes) et services (mairie, élus, déchets, transports ; pharmacies de garde = simple lien vers 3237.fr).
4. Météo (gratuite) et lettre « Les bonnes nouvelles du vendredi » (Brevo).
- Formulaire « Proposez une info » : le robot ne trouve qu'environ la moitié des sujets.
- Brèves rédigées par l'IA gratuite de Cloudflare, **environ 5 minutes par jour de validation humaine** avant publication.

## Rubriques et robots (22/11/2026)
- **Rubriques par ville (choisies par Karl le 22/11/2026)** : 📰 Actualités locales (vie de la ville, projets, infos pratiques) · 🛍️ Commerces & entreprises (ouvertures, nouveautés, initiatives) · 🎉 Sorties & événements (agenda, spectacles, animations) · 💼 Emploi & immobilier (recrutement, opportunités, marché local) · 💰 Bons plans (promotions, offres, bonnes adresses) · 🏡 Vie quotidienne (travaux, circulation, services, démarches) · 🔥 **Ça fait parler !** (tout ce qui fait réagir les habitants : vie politique, conseils municipaux, élus, changements dans la ville, polémiques documentées, questions du quotidien, « Vrai ou faux ? On a vérifié ») · 👀 **Vous ne le saviez pas !** (histoire, patrimoine, anecdotes et lieux insolites de la ville : « Ce bâtiment de Vendôme cache une histoire étonnante »). Sources : base Mérimée des monuments historiques (données ouvertes du ministère de la Culture), DATAtourisme (patrimoine), archives et offices de tourisme ; Wikipédia seulement comme piste, jamais recopiée (licence CC BY-SA), toujours réécrite à partir des faits et sourcée. Rythme conseillé : une par semaine, préparée par l'IA, validée par Karl.
- **« Ça fait parler ! », règles** : faits et sources publiques (délibérations, comptes rendus, tribunes de l'opposition dans le magazine municipal, déclarations publiques) ; toujours la parole aux deux camps (majorité et opposition) ; une rumeur se traite en « Vrai ou faux ? On a vérifié » ; jamais d'accusation sans preuve ni d'insulte (diffamation) ; neutralité de Kokoricool. Signature : « 🇫🇷 Kokoricool, le média français de proximité 100 % gratuit » (sans « le seul » : affirmation invérifiable).
- **Robot « Ils ouvrent, ils ferment » (en place)** : créations, reprises, fermetures (radiations hors « d'office »), jugements d'ouverture de liquidation / redressement / sauvegarde et plans de cession. **Procédures et fermetures : seulement les sociétés, jamais une personne physique** ; toujours préciser qu'un redressement ou une sauvegarde ne signifie pas une fermeture ; aucune spéculation sur les causes. Ancien nom : : annonces légales BODACC (opendatasoft, gratuit, sans clé), créations et reprises de la ville, chaque jour (tâche planifiée). **Vie privée** : jamais le nom d'un entrepreneur individuel, ni son numéro de rue, ni sa nationalité ; seulement nom commercial / dénomination, activité, rue. On écarte SCI, holdings, gestion de patrimoine. Page `/vendome/nouvelles-entreprises`.
- Le site de la mairie de Vendôme et celui de l'agglo bloquent les robots (réponse 418) : leur actu se colle à la main dans le back-office ou via un flux demandé à la mairie.
- Sources nationales automatiques à brancher : DATAtourisme (agenda, clé gratuite à créer par Karl), France Travail (emploi, compte gratuit à créer par Karl), Open-Meteo, annuaire service-public (testé, fonctionne sans clé), répertoire national des élus, RappelConso (rappels de produits), prix des carburants, vigilance Météo-France.
- Alertes nationales (BFM, LCI…) : jamais leurs contenus ; seulement les sources officielles d'origine.

- **Menu (ordre de lecture, d'après le Digital News Report 2025 montré par Karl)** : 🚨 À la une (faits divers, urgences, événements importants ; sources officielles, sobre, jamais de nom de suspect ni de mineur) · 🎉 Sorties & événements · 🏡 Vie quotidienne (dont « On est mal les amis » : galères du quotidien) · 🔥 Ça fait parler ! · 🛍️ Commerces & entreprises (Ils ouvrent, ils ferment ; Les champions de chez nous = entreprises locales et leurs chiffres publics, jamais la fortune des particuliers) · 💰 Bons plans · ⚽ Sport local · 💼 Emploi & immobilier · ⚖️ Au tribunal (audiences publiques, jamais le nom de la personne jugée) · 🌾 Terres de chez nous (agriculture, Beauce) · ❓ Le quiz de la semaine (à construire) · 👀 Vous ne le saviez pas !
- **Rubriques ajoutées (Karl, 22/11/2026)** : **🎙️ Les élus ont la parole** (espace mensuel égal pour chaque maire du secteur, texte + photo envoyés par formulaire, validé d'un clic ; suspendu à l'approche des élections) · **🏠 Annonces immobilières** (prix réels des ventes de la commune en automatique via DVF, données publiques ; annonces déposées par les agences et particuliers, payant pour les pros ; jamais de reprise de SeLoger / Leboncoin ; lien naturel avec Yellow Immo) · **📌 Petites annonces** (dépôt gratuit par les habitants, mise en avant payante, filtres anti-arnaque, objets interdits refusés).
- **Bandeau « Ils nous aident à vous informer · Allez chez eux, merci ! »** en haut de chaque page ville : 6 places de partenaires payants (table `partenaires`, géré dans `/admin/partenaires`, lien `rel="sponsored"`), case « Votre commerce ici · N places libres ». Paiement Stripe à brancher.
- **Idée phare de Karl (22/11/2026) : les sujets nationaux déclinés localement avec de vraies données de chaque ville** (ex. hausse de l'électricité → « Quelles aides pour réduire sa facture à Vendôme ? »), pour toute l'actualité nationale qui s'y prête.

## Facebook
- **Groupes Facebook (Karl, 23/11/2026)** : Karl a l'accord des admins pour les lire, mais aucun robot ne les lit (accès supprimé par Facebook en 2024, risque de blocage des comptes). Pour la France entière, la veille automatique passe par **Bing Actualités** (un fil par ville, sans réglage : L'Écho Républicain, radios, agendas… ; Google Actualités refuse les demandes venant de Cloudflare, code gardé au cas où) + les données publiques ; un post intéressant peut être collé à la main dans « Rédiger avec l'IA ». Toujours vérifier dans une source officielle avant d'écrire.
- Une **Page par ville** (articles publiés automatiquement) + un **groupe par ville** (communauté, tout le monde peut publier, assistant d'administration Facebook pour filtrer). La Page administre le groupe.
- Pages et groupes détenus par un **compte professionnel Meta « Kokoricool »**, **2 administrateurs minimum**, double authentification partout.
- Créer les Pages une par une, quelques semaines d'écart ; une Page par bassin de vie, pas par commune ; 2 à 4 publications par jour maximum ; jamais le même texte sur plusieurs Pages.
- Règles du groupe : bienveillance, pas de politique, commerçants = une publication par semaine (« Vendredi des commerçants »), pas d'arnaques.
- **Ne jamais dépendre de Facebook** : le site et la liste d'e-mails sont la base.

## Modèle économique (sans démarchage)
- **Gratuit pour tous** : fiche dans l'annuaire, article d'ouverture, événements dans l'agenda. C'est ce qui fait la référence.
- **Payant en ligne (Stripe)** : fiche mise en avant (19-29 €/mois, places limitées), article sponsorisé marqué « Partenaire » (49-79 €), sponsor de la lettre du vendredi, mise en avant d'événement, offres d'emploi.
- **E-mail mensuel automatique aux commerçants inscrits** avec leurs vraies statistiques et un bouton de paiement (modèles validés par Karl avant mise en route).
- Mise en avant offerte aux clients ZeBooster. AdSense = petit bonus seulement. YouTube / Instagram / TikTok = vitrines, pas source de revenus.

## Garde-fous (barrières)
- **La NR et les autres journaux : jamais leurs textes ni leurs photos**, même reformulés. Écrire à partir des sources d'origine, toujours citer la source. Autorisé : une ligne à nous + lien « À lire sur La NR ».
- **Pas de lecture automatique de Facebook** (interdit par Meta) ; pas d'achat de groupes ni de Pages (interdit par Meta).
- **Neutralité politique totale** : on informe sur la mairie et les élus, on ne prend jamais parti.
- **Rien d'inventé** : pas de faux chiffres d'audience, pas de faux avis, pas de fausses actualités. Toute info non vérifiée attend la validation humaine.
- **Contenu payant toujours signalé « Partenaire »**, y compris pour les sociétés de Karl (Speedy Pizz, Hébergements insolites…).
- **On traite toute l'actualité utile** (accident, route coupée, coupure, conseil municipal, fermeture…) pour ne pas perdre le trafic, mais **sobrement, en info pratique** : ce qui est interdit, c'est le ton sensationnaliste, le voyeurisme, les détails sordides et les titres pièges à clics, pas les sujets (décidé avec Karl le 22/11/2026).
- **La NR** : pas de reprise systématique de leurs infos (risque de parasitisme / concurrence déloyale, même sans copier le texte). Pour un sujet important : aller à la source d'origine (mairie, préfecture, organisateur) et écrire notre article. Sinon, bloc « À lire aussi chez nos confrères » avec une ligne à nous + lien.
- Données des commerçants et des lecteurs : jamais revendues, suppression sur simple demande.
- Claude n'envoie jamais de mail lui-même (règle commune).

- **🎙️ Les élus ont la parole (rubrique importante, Karl, 23/11/2026 ; « élus » plutôt que « maires », plus large) , en place** : chaque élu du secteur (maires, adjoints, opposition municipale, conseillers départementaux et régionaux, député) a un **lien personnel** (`/elu/<jeton>`, créé dans le back-office « Les élus ont la parole », que **Karl envoie lui-même**). Le maire écrit quand il veut ; Kokoricool lui offre **la primeur** et publie son texte tel quel, sous son nom. Le texte arrive en brouillon et Karl le publie d'un clic (il est directeur de la publication, donc responsable). Bloc sur la page de la ville + entrée dans le menu. En période électorale (6 mois avant un scrutin), pas de texte de promotion de l'action municipale (code électoral, art. L52-1) et égalité entre candidats.

## Ton et mots à proscrire
- **LIGNE ACTUELLE (Karl, 24/11/2026), prioritaire sur ce qui suit : ton taquin, drôle, bien français** (gouaille bon enfant, jeux de mots, clins d'œil, comptoir du café). **Média positif qui fait aimer sa ville** : jamais contre la mairie, les élus ou les commerçants (ce sont eux qui paient et viennent communiquer). Pas de « Top/Flop », pas de « question qui fâche au maire ». La une et le haut de page restent positifs ; les sujets qui font parler vont dans « Ça fait parler » (faits, deux avis, ce qui va se passer). Drames : brève sobre, jamais en une. « Les élus ont la parole » ouvert au maire, aux adjoints ET à l'opposition, même place, même règle (projets et propositions, aucune attaque personnelle).
- **Axe différenciant (Karl, 24/11/2026) : « Gagne ton cadeau chaque jour » chez les commerçants de la ville** (jeu quotidien gratuit, base ZeBooster) : les habitants reviennent tous les jours, les commerçants paient pour des clients mesurables, les mairies viennent communiquer là où sont les habitants, la licence par ville devient vendable. Signature à choisir par Karl (proposée : « L'actu de ta ville et un cadeau chaque jour ! »). Nouvelle apparence à faire : jeu du jour en haut, une positive, agenda, puis familles.
- **🍖 Les rendez-vous Kokoricool (Karl, 24/11/2026), en ligne** (`/<ville>/rendez-vous`, table `barbecs`) : « le barbec Kokoricool, chacun amène le sien », « Kokoricool, on va marcher ensemble », « la soirée où on amène ses instruments ». Inscription en un clic (prénom modéré, nombre, ce qu'on apporte, quand), compteur de partants et « qui amène quoi ». Pour organiser en vrai : autorisation de la mairie pour l'espace public, assurance de l'organisateur, règles barbecue et buvette, SACEM si musique. Commerçants partenaires possibles (boucher, boulanger, caviste).
- **🎮 Jeux (24/11/2026)** : page `/<ville>/jeux` en ligne avec le **quiz du jour automatique** (3 questions tirées des vraies données de la ville : dates de protection des monuments, nombre de monuments, prix du m²), score et partage Facebook / WhatsApp. **La roue des cadeaux** (gagner chez les commerçants) est annoncée « bientôt » : il faut les premiers lots.
- **Interdits absolus (Karl, 23/11/2026)** : **jamais de racisme**, aucune discrimination (origine, religion, sexe, handicap, orientation, âge, apparence), **jamais de moquerie d'une personne**. Ça vaut pour les articles, les messages Facebook et la modération des commentaires (on supprime ces commentaires).
- **Le ton Kokoricool (Karl, 23/11/2026) : drôle, complice, taquin.** Ex. : « Rue de … refaite : idéale pour le ventriglisse ? » plutôt que « N'aurions-nous pas pu mieux faire ? ». Le titre accroche avec humour, le texte donne les faits (les commerçants signalent que ça glisse, ce que répond la mairie), la fin demande « Et vous, vous avez glissé ? Dites-le en commentaire. ». L'humour vise une situation, jamais une personne ; sujet grave (blessés, décès, violences) = ton sérieux, zéro humour.
- **Facebook = ton franc-parler (Karl, 23/11/2026)** : les actus fortes partagées sur Facebook ont un ton à part : on dit tout haut ce que les gens pensent tout bas (« On ne va pas se mentir… », « Tout le monde le pense, on le dit : »), puis une question qui fait commenter. Franc, jamais insultant : une opinion sur une situation ou une décision publique (c'est permis), jamais une attaque contre une personne (diffamation, injure). L'IA prépare ce message pour chaque article (champ « Message Facebook » du back-office).
- **Titres à réaction (décidé par Karl le 23/11/2026)** : chaque article cherche la réaction, le partage et le débat. Le titre pose une question au lecteur (« Mur effondré rue X : aurait-on pu l'éviter ? », « Fallait-il vraiment… ? », « Vous en pensez quoi ? ») et le texte finit par « Et vous, qu'en pensez-vous ? Dites-le en commentaire. ». **Garde-fous qui restent** (la loi s'applique aussi aux questions) : uniquement des faits vérifiés et sourcés ; jamais d'accusation ni de sous-entendu contre une personne ou une entreprise nommée ; on donne la parole à la mairie ou au responsable ; jamais de détails sur les blessés ou victimes ; pas de fausse info. Le débat se fait dans les commentaires (Facebook), modérés.
- Ton : **positif, chaleureux, simple, local**. On parle des gens, des commerces, des sorties, des réussites.
- **Mots et formules à proscrire dans nos titres et textes** (le ton, pas les sujets) : « drame », « tragédie », « horreur », « choc », « scandale », « clash », « faits divers », « victime », « agression », « mortel », « effroyable », « catastrophe », « inquiétant », « alerte » (sauf info pratique officielle), « buzz », « incroyable mais vrai », « vous n'allez pas le croire », les titres mensongers (le titre doit toujours correspondre au contenu), « je positive » (slogan Carrefour), « truc », « rapido ».
- **Pas de « personnes âgées dépendantes », « fin de vie », « grabataire »** : on parle de seniors en forme, de grands-parents, de jeunes retraités.

# KOKORICOOL — réseau de services à domicile sous licence de marque (MIS DE CÔTÉ, voir ci-dessus)

## Le modèle (décidé par Karl le 13/11/2026)

- Karl possède la marque **Kokoricool** et la met à disposition par **licence de marque** : **149 € HT / mois**, sans droit d'entrée, **sans royalties**, avec **exclusivité de zone**.
- Le licencié reçoit : la marque et son identité visuelle, une page de sa ville sur le site, les **demandes de clients de sa zone transmises automatiquement**, un intranet avec **CONTROLATOR intégré** (pointage, check-lists, suivi des intervenants), des tarifs et une organisation **préconisés, jamais imposés**.
- Contrat **tripartite licencié / intervenant / client** : c'est l'affaire du licencié. Karl signe uniquement le **contrat de licence**.
- **Pas d'agences en propre** (trop de risques et de gestion).
- Slogan : « À la maison, la vie est plus Cool ! ». Signature : « Un réseau 100 % français ».
- **Charte graphique (fournie par Karl le 13/11/2026)** : Bleu France `#003087`, Blanc `#FFFFFF`, Rouge France `#E30613`. Titres et logo : **Montserrat ExtraBold** ; textes : **Poppins** ; slogan manuscrit (Kalam). Logo : maison bleu/rouge avec cheminée + « KokoriCool® » + vague tricolore. Valeurs affichées : Proximité, Confiance, Qualité, Sérénité. Le logo actuel est une image découpée dans la charte : à faire redessiner en vectoriel avant impression.
- Points juridiques à traiter avec un avocat avant de vendre : document d'information précontractuelle (loi Doubin, 20 jours avant signature), socle qualité obligatoire dans la licence (assurance, déclaration SAP, charte, avis clients), catégories du dépôt INPI.

- **Offre membres fondateurs (Karl, 15/11/2026)** : **50 places** ; licence de marque complètement gratuite pendant toute la durée du contrat (5 ans) : 0 droit d'entrée, 0 redevance, 0 % sur les ventes. Une seule agence par ville. Ensuite 149 € HT/mois pour les suivants. Compteur sur le site : « Il reste N places sur 50 » (constantes `PLACES_TOTAL` / `PLACES_PRISES` dans `index.html`, aujourd'hui 2 prises ; le chiffre doit toujours correspondre aux places réellement réservées, à brancher sur la base).
- **Parrainage** (même principe que Yellow) : un licencié qui présente une nouvelle agence reçoit une prime (montant à fixer par Karl) ; parrainage client à client (petit cadeau, conseillé). Suivi dans le back-office du licencié.
- **Back-office licencié** : à construire « de dingue, simple » (clients, intervenants, plannings, pointage QR CONTROLATOR, demandes de sa ville, filleuls).
- Page licence inspirée de « Rejoindre » de Yellow Immo : « Dans votre ville, Kokoricool, ce sera VOUS. », 4 chiffres, 8 cartes « Tout ce que vous recevez », comparatif, simulateur « Ce que vous gardez », parrainage, 5 étapes, « Notre façon de travailler ».

- **Rassurance (Karl, 15/11/2026)** : section « Votre tranquillité » : contrat tripartite « vous ou votre proche » (le client) / « votre agence Kokoricool » / « l'intervenant du quotidien », référent Kokoricool (lien entre le client et l'intervenant), contrôles qualité (pointage QR, tâches cochées, avis client). Rédaction du contrat tripartite : avocat.

- **Recrutement d'intervenants indépendants (15/11/2026)** : section « Devenir intervenant » + formulaire (`/api/intervenant`, table `intervenants`), transmis plus tard à l'agence du code postal. Point juridique (avocat) : statut des indépendants qui travaillent pour une agence (risque de salariat déguisé) et déclaration SAP pour le crédit d'impôt.

- **La Charte Kokoricool (Karl, 15/11/2026)** : chaque intervenant signe la charte des valeurs avant d'entrer chez un client (ponctualité, discrétion, travail soigné, honnêteté, bonne humeur). S'il ne la respecte pas, il ne travaille plus avec le réseau. « Notre rôle : que la vie à la maison soit plus Cool ! » Photos des intervenants en polo Kokoricool : `img/photo-*.webp`.

## Métiers (services éligibles au crédit d'impôt)

**Services simples uniquement, rien qui demande un agrément** (décidé par Karl le 13-14/11/2026). 11 métiers (15/11/2026) : Ménage et vitres (les vitres font partie du ménage), Repassage et linge, Courses et repas, Garde d'animaux, Entretien du jardin, Petits travaux / déménagement / dépannage, Moments partagés (personnes autonomes), Grand nettoyage (printemps, résidences secondaires, locations saisonnières), Garde de maison (courrier, plantes, aération), Sortie d'école et devoirs (enfants de plus de 3 ans : déclaration, pas d'agrément), Aide informatique. Pas d'assistance, pas d'organismes (caisses de retraite, mutuelles). Crédit d'impôt annoncé seulement « pour les services éligibles » (le déménagement n'y a pas droit).

**Positionnement (redit par Karl le 14/11/2026)** : Kokoricool n'est PAS une entreprise pour personnes dépendantes. C'est la bonne humeur à la maison, pour tous les âges et tous les services : que tout le monde se sente bien chez soi, attitude positive, les seniors ne doivent pas être tristes de nous appeler (ce n'est pas « la fin de vie »). Le réseau organise des choses pour les clients (cadeaux de fin d'année, attentions, moments) : « Le Club Kokoricool ». Ton du site : joyeux, jamais misérabiliste.

Cibles : seniors autonomes, **enfants de seniors** (rassurés à chaque passage), familles actives.

## Accès en cascade (dans l'ordre)

1. **Fondateurs** : Karl uniquement (karljannequin@yahoo.fr au quotidien, karljannequin@gmail.com en secours). Accès à tout : back-office du réseau, licenciés, zones, demandes.
2. **Licenciés** : un compte par licencié, connexion par e-mail. Voit uniquement ses zones, ses demandes de clients et son espace CONTROLATOR. Créés uniquement par les fondateurs.
3. **Intervenants** (salariés des licenciés) : uniquement par le QR Équipe CONTROLATOR du licencié.
4. **Clients** : pas de compte au départ, uniquement le formulaire de demande.

## Mise en ligne (23/11/2026)
- **En ligne depuis le 23/11/2026** : https://kokoricool-site.karljannequin.workers.dev/chateaudun (adresse de test ; kokoricool.fr à brancher). Worker `kokoricool-site`, base D1 `kokoricool-prod` (id 4b1749e1-0707-4b61-9800-dc240ae46261), robots chaque jour à 6 h 17 UTC. Secrets posés dans Cloudflare : SESSION_SECRET, ADMIN_EMAILS (les 2 adresses de Karl), ALERTE_EMAIL. Manque : BREVO_API_KEY + EXPEDITEUR_EMAIL (sans eux, pas de lien de connexion au back-office).
- **Domaine kokoricool.fr (23/11/2026)** : acheté chez IONOS (expire le 18/11/2027). Zone ajoutée dans Cloudflare (offre gratuite, id ff2be24e0b08ff14e37f5649237baf40), mails IONOS conservés (MX mx00/mx01.ionos.fr + SPF recréés), kokoricool.fr et www.kokoricool.fr branchés sur le Worker `kokoricool-site`. Serveurs de noms changés par Karl chez IONOS le 23/11/2026 : **kokoricool.fr est en ligne** (kokoricool.fr → /chateaudun).
- **Construit le 23/11/2026 après-midi** : robots toutes les heures de 6 h à 22 h (`17 5-21 * * *` UTC) ; bloc « Vie pratique » (carburant, rappels, prix DVF, « Se soigner » = pharmacies / hôpital / maison de santé du répertoire FINESS, ton bienveillant) ; bouton rouge « 🆘 Besoin d'aide ? » (numéros d'urgence et d'écoute) + « L'entraide Kokoricool arrive bientôt » (plateforme d'entraide entre habitants, à construire) ; veille des confrères (France 3 Eure-et-Loir, titres seulement, dans le back-office « Ce dont parlent les confrères », jamais publiés) ; robot patrimoine (Wikidata + Mérimée, « il y a N ans jour pour jour ») ; partage Facebook / WhatsApp / SMS et articles liés sous chaque article ; bouton « Lancer les robots maintenant » ; `/robots/lancer` et `/robots/import` protégés par le secret `ROBOTS_CLE` (articles préparés par la rédaction Claude, faits vérifiés et sourcés). 19 articles de lancement publiés le 23/11 (histoire, commerces, immobilier, carburant, santé, aide).
- Après `wrangler deploy`, l'étape finale de wrangler échoue (« This Worker does not exist », code 10007) mais le code est bien envoyé ; vérifier l'adresse workers.dev et la tâche planifiée via l'API (`/workers/scripts/kokoricool-site/subdomain` et `/schedules`).

## Organisation du code (média, 22/11/2026)
- `/` et `/vendome` : la page média de Vendôme (`site/src/vendome.html`, sans bloc « Qui se cache derrière » (retiré par Karl le 23/11/2026) ; pied de page « Nos sites »). `/maison` : l'aide à domicile (`site/src/index.html`).
- `/admin` : back-office (`site/src/admin.js`) : connexion par lien envoyé par e-mail (Brevo), adresses autorisées dans la variable Cloudflare `ADMIN_EMAILS` (jamais dans le code), sessions signées avec le secret `SESSION_SECRET`. Tableau de bord par ville : vues par jour (table `vues`, robots exclus), état Facebook (Page renseignée / publication branchée / dernière publication, table `publications`), réglages de la ville (table `villes`). En local, `.dev.vars` (non commité) et lien de connexion affiché à l'écran.
- Pied de page « Nos sites » : ZeBooster, CONTROLATOR, Speedy Pizz & Co, Hébergements insolites à Vendôme, Yellow Immo, Meddley (Yellow Travaux à ajouter quand son adresse sera connue).

## Organisation du code (aide à domicile)

- `site/` : site public + formulaires (Worker `kokoricool-site`). `site/src/index.html` = page d'accueil, `site/src/worker.js` = pages et enregistrement des formulaires.
- Données : base D1 `kokoricool-prod` (binding `DB`), schéma créé automatiquement par `ensureSchema` dans `worker.js` (tables `demandes`, `candidatures`).
- Vérifier avant mise en ligne : `node --check site/src/worker.js` et aperçu local (`npx wrangler@4 dev` dans `site/`).
- Mise en ligne (après accord de Karl), depuis `site/` :
  `CLOUDFLARE_API_TOKEN=proxy-injected CLOUDFLARE_ACCOUNT_ID=336c3c58734531af20625440551a17b6 npx wrangler@4 deploy --message "…"`

## À faire

- **Alertes du site (Karl, 15/11/2026)** : chaque formulaire (devis, intervenant, membre fondateur) est enregistré dans D1 et envoie un e-mail d'alerte **à Karl** via Brevo (fonction `alerter` dans `worker.js`). À la mise en ligne : variable `ALERTE_EMAIL` = l'adresse de Karl (karljannequin@yahoo.fr, réglée dans Cloudflare, pas dans le code) + secret `BREVO_API_KEY` (+ `EXPEDITEUR_EMAIL` = un expéditeur validé dans Brevo). Après envoi, le visiteur voit un popup de confirmation.
- Page `/mentions-legales` : raison sociale, adresse, SIRET et directeur de publication à compléter.

- **Concept d'accueil (14/11/2026) : « La maison Kokoricool »** : maison en coupe, chaque pièce = un métier, on la touche, elle passe du bazar au Cool ; panneau « Temps libre rendu » ; rangée « Tous nos métiers » ; section « Pour vos parents » ; carte des zones libres pour les licenciés.
- **Avant la mise en ligne, construire l'accès famille** (promis sur le site, décrit par Karl le 14/11/2026) : le client et sa famille ont chacun un accès ; l'intervenant (salarié ou indépendant) flashe le QR code du client en arrivant et en sortant ; les tâches sont celles prévues au contrat ; s'il oublie, il le signale au licencié qui corrige ; la notification de fin de passage est pour tous (le client lui-même, la famille d'un parent, le propriétaire d'une résidence secondaire) : « Aujourd'hui chez Brigitte : 2 h, tout s'est bien passé » + tâches, avec un mot de vigilance possible de l'intervenant (ex. « j'ai trouvé votre maman un peu fatiguée ») ; bouton Alerte pour signaler un problème au licencié. Base : pointage QR de CONTROLATOR.
- **Tarif indicatif du simulateur : 28 € TTC/h** (valeur provisoire à faire valider par Karl, constante `TARIF` dans `index.html`).
- Brancher le test « Vérifier ma zone » sur la future table des zones (aujourd'hui toutes les zones répondent « libre », ce qui est vrai au lancement).

- Dépôt GitHub privé `kokoricool` à créer et y pousser ce code.
- Nom de domaine à choisir (kokoricool.fr ?), base D1 `kokoricool-prod` à créer à la première mise en ligne.
- Logo officiel en fichier (SVG/PNG) à récupérer : le site utilise pour l'instant une version redessinée.
- Ensuite : tables `licencies` et `zones` (codes postaux), distribution automatique des demandes au licencié de la zone, pages de villes (référencement local), back-office fondateur, intranet licencié avec CONTROLATOR, paiement de la licence par Stripe.
