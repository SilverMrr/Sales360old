# Guide de reprise — Île Pétille

Document pour reprendre le projet (seul ou avec une IA) sans rien redécouvrir.
État au **10 décembre 2026** : version test complète, en ligne, persos provisoires.

---

## 1. Où se trouve quoi

| Élément | Emplacement |
|---|---|
| Code | Dépôt GitHub `SilverMrr/Sales360old`, branche `claude/confident-goldberg-c8ngn4`, dossier `ile-petille/` |
| Site en ligne | https://ile-petille.netlify.app |
| Hébergement | Netlify, projet `ile-petille` (site ID `57177fb8-ab8f-49f6-9906-b596e7b67726`) |
| Captures de référence | `docs/captures/` (rendu attendu sur iPhone et iPad) |
| Outils de test | `tools/` (voir §5) |

Attention : le dépôt `Sales360old` est **public** et n'a rien à voir avec le jeu (c'est un CRM). Tout ce qui est poussé est visible par n'importe qui. Avant d'y mettre du contenu personnel, déplacer le jeu dans un dépôt privé dédié (§9).

---

## 2. Cahier des charges validé

Décisions prises avec le commanditaire au lancement du projet. Ne pas les remettre en cause sans lui.

| Sujet | Décision |
|---|---|
| Genre | Simulation de vie (habitants autonomes, relations, envies), jeu **original** (nom, persos, graphismes) |
| Plateformes | Web app pour iPhone et iPad, installable sur l'écran d'accueil (PWA), jouable hors ligne |
| Style graphique | 2D illustrée **pastel**, priorité absolue au visuel |
| Univers | Île imaginaire |
| Ton | Décalé et bienveillant |
| Son | Musique + bruitages |
| Joueuse | Une autre personne que l'auteur, **TDAH**. Elle a **son propre perso** sur l'île |
| Persos | Programmés à l'avance par l'auteur (vie réelle de l'auteur). **Pas d'éditeur de perso** : la personnalisation se limite aux **vêtements et accessoires** |
| Fonctions | Besoins et humeur, relations automatiques, économie et boutiques, lieux à visiter, mini-jeux, journal et événements absurdes. Pas de cycle jour/nuit réel |
| Consigne TDAH | « Un jeu pour stimuler un cerveau TDAH, **par** des mécaniques et des couleurs » |
| Sauvegarde | Locale par appareil, avec code d'export/import |
| Accès | Lien web + icône d'accueil |

### Principes TDAH appliqués (à conserver)

- Récompense immédiate et concrète à chaque action : pièces qui volent jusqu'au compteur, son, vibration, confettis.
- Une seule action mise en avant à la fois : bouton qui pulse, assistant **Pipou** (« Que faire ? »).
- Navigation peu profonde : 5 boutons fixes (Carte, Sac, Style, Quêtes, Gazette), textes courts.
- Mini-jeux courts : 30 s (45 s pour le Memory).
- Code couleur constant : **orange = ventre, violet = fun, rose = câlins, or = pièces, bleu = expérience**.
- Nouveauté régulière : événements sociaux, actus, objets à ramasser, stock des boutiques qui change chaque jour, coffre surprise.
- Aucune punition en cas d'absence : besoins jamais sous 5, rattrapage limité, résumé « pendant ton absence ».
- Mode calme dans les réglages : moins d'animations et de confettis.

Sources : [JMIR Serious Games 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11894355/), [Frontiers in Psychology 2023](https://www.frontiersin.org/articles/10.3389/fpsyg.2023.1123306).

---

## 3. Lancer le jeu en local

Aucune installation : HTML, CSS et JavaScript (modules ES) sans build ni dépendance. Les modules ne marchent pas en `file://`, il faut un serveur statique :

```
cd ile-petille
npx serve .            # ou : python3 -m http.server 8000
```

Puis ouvrir l'adresse affichée. Pour simuler un iPhone : outils de développement du navigateur, mode appareil.

Le service worker ne s'active qu'en HTTPS (donc pas en local) : en local, le jeu recharge toujours les fichiers frais.

---

## 4. Architecture

```
ile-petille/
├── index.html              coquille de l'app (écran titre, conteneurs HUD/dock/calques)
├── manifest.webmanifest    PWA (nom, icônes, couleurs)
├── sw.js                   service worker : réseau d'abord, cache hors ligne (CACHE = version)
├── netlify.toml            publication statique + en-têtes (pas de cache sur sw.js / index.html)
├── css/style.css           tout le design (variables, composants, écrans, iPad, paysage, mode calme)
├── assets/
│   ├── fonts/              Fredoka + Nunito (woff2 auto-hébergées, licences OFL incluses)
│   └── icons/              icônes 512 / 192 / apple-touch 180
├── js/
│   ├── main.js             démarrage : écran titre, accueil, écouteurs globaux (niveau, amitié, quêtes…)
│   ├── state.js            état du jeu, bus d'événements, sauvegarde localStorage, export/import
│   ├── util.js             aléatoire, dates, html(), accords (fem), couleurs
│   ├── audio.js            musique générative + bruitages + « voix » babillées (WebAudio)
│   ├── fx.js               particules (canvas), pièces volantes, vibrations iOS
│   ├── content/            ← TOUT LE CONTENU MODIFIABLE (voir §6)
│   ├── game/
│   │   ├── sim.js          boucle de simulation (1 tick/s) : besoins, envies, déplacements, vie sociale
│   │   ├── chars.js        logique des habitants : humeur, envies, nourrir, offrir, discuter, amitié
│   │   └── progress.js     pièces, XP, niveaux, inventaire, quêtes du jour, trophées, journal
│   ├── art/
│   │   ├── avatar.js       dessin SVG des persos (coiffures, expressions, poses, vêtements)
│   │   ├── map.js          carte de l'île en SVG (bâtiments, chemins, arbres, phare)
│   │   └── scenes.js       décors des lieux, chambres, Pipou
│   ├── ui/
│   │   ├── nav.js          navigation entre écrans (go / back)
│   │   ├── hud.js          barre du haut, dock du bas, Pipou et ses suggestions
│   │   ├── kit.js          composants : panneaux, fenêtres, toasts, dialogues avec effet machine à écrire
│   │   ├── screens/        carte, lieu, résidence, chambre, boutique
│   │   └── sheets/         fiche perso, sac, garde-robe, quêtes, gazette, réglages, événements
│   └── minigames/          runner (intro, chrono, résultats) + catch, bubbles, memory
├── tools/                  scripts de test et d'icônes (hors jeu)
└── docs/captures/          captures de référence
```

### Moteur en bref

**État et sauvegarde** (`state.js`)
- Un seul objet `S` exporté, sauvegardé en JSON dans `localStorage` sous la clé `ilepetille.save.v1`, avec un délai pour regrouper les écritures. La sauvegarde est aussi forcée quand l'app passe en arrière-plan.
- `repair()` complète une ancienne sauvegarde avec les champs manquants. Ajouter un habitant dans `characters.js` l'ajoute aux parties existantes, en retirer un le supprime, et les relations manquantes sont créées.
- Export/import : la sauvegarde encodée en base64 (Réglages → code de sauvegarde).
- Bus d'événements `on(nom, fn)` / `emit(nom, data)`. Événements utilisés : `hud`, `nav`, `char`, `move`, `wish`, `wishdone`, `inv`, `quests`, `questdone`, `journal`, `levelup`, `friendup`, `achievement`, `social`, `bigevent`, `souvenir`, `finds`, `tick`.

**Simulation** (`game/sim.js`, 1 tick par seconde)
- Baisse des besoins par seconde : ventre 1/15, fun 1/18, câlins 1/16. Plancher à 5.
- Au retour après une absence : rattrapage à mi-vitesse, et aucun besoin ne descend sous 20 pendant l'absence.
- Envies : 3 actives au maximum en même temps.
- Événement social toutes les 28 à 55 s : discussion, blague, activité, cadeau, dispute (événement « réconciliation » à résoudre), coup de cœur (événement « déclaration »), couple.
- Actu / rêve / événement absurde toutes les 80 à 160 s, dans la Gazette.
- Paliers de relation : 50 = amis, 85 = meilleurs amis (photo dans l'album).

**Progression** (`game/progress.js`)
- XP pour passer au niveau suivant : `60 + niveau × 45`. Le niveau débloque des objets (`lvl` dans `items.js`).
- Quêtes du jour : 3 tirées chaque jour dans `DAILY_POOL`, sur des compteurs différents. Le coffre s'ouvre quand les 3 sont réclamées.
- Série de jours : on peut rater 1 jour sans la perdre.
- Limites quotidiennes anti-abus par habitant (`gotToday`).

**Écrans** : chaque écran de `ui/screens/` exporte `render(root, params)`, qui peut renvoyer une fonction de nettoyage. On navigue avec `go('place', { place: 'cafe' })`.

---

## 5. Tester

Les outils utilisent Playwright (`npm i -D playwright` puis `npx playwright install chromium` sur une machine neuve).

```
# Parcours complet sur iPhone : écran titre → prénom → carte → premier lieu, captures p-*.png
node tools/play.js iphone p

# Étapes supplémentaires : click:, wait:, shot:, eval:, go:
node tools/play.js ipad p "go:'shop',{place:'boutique'}" "wait:800" "shot:shop"
node tools/play.js iphone p "eval:import('./js/minigames/runner.js').then(m=>m.startMinigame('memory',null))" "click:.modal .go" "wait:3000" "shot:memory"

# Appareils : iphone, iphonel (paysage), ipad, ipadl (paysage)

# Site en ligne : service worker + rechargement hors ligne
node tools/live.js

# Comparer des captures côte à côte (Pillow requis)
python3 tools/montage.py comparaison.png p-3map.png p-5place.png
```

`play.js` affiche `no errors` si aucune erreur console ou JS n'a été vue. Il sert les fichiers directement depuis le disque, sans serveur.

Avant chaque mise en ligne :
1. `for f in $(find js -name '*.js') sw.js; do node --check $f; done` : aucune sortie attendue.
2. `node tools/play.js iphone p` puis `node tools/play.js ipad p` : `no errors`.
3. Regarder les captures (comparer à `docs/captures/`).

Pour tester un rythme de jeu accéléré, dans une étape `eval:` :
`(()=>{const r=Date.now.bind(Date);let o=0;Date.now=()=>r()+o;setInterval(()=>o+=10000,100)})()`

---

## 6. Modifier le contenu

Tout est dans `js/content/`. Les identifiants (`id`) servent de clés dans les sauvegardes : **ne pas renommer un id existant**, en créer un nouveau.

### Ajouter ou remplacer un habitant (`characters.js`)

Copier un bloc de `RESIDENTS` et adapter :

```js
{
  id: 'sam', name: 'Sam', g: 'm', emoji: '🎧',      // g : 'f' ou 'm' (accords en français)
  title: 'DJ du dimanche',                           // sous-titre sur la fiche
  bio: 'Une phrase drôle qui le résume.',
  look: { skin: '#E8B48F', hair: 'court', hairColor: '#3B2A20', eyeColor: '#2E1F14',
          freckles: false, beard: false, pants: '#3E4A6B', shoes: '#FFFFFF' },
  outfit: { top: 'hoodie-lilas', hat: 'casque', glasses: null, neck: null },  // ids de items.js
  likes: { foods: ['pizza'], gifts: ['console'], places: ['arcade', 'cafe'] },  // 3 aliments / 3 cadeaux conseillés
  dislikes: { foods: ['salade'] },
  traits: { energy: 0.7, social: 0.8, calm: 0.4 },   // 0 à 1 : influe sur les déplacements et la vie sociale
  voice: 1.0, romance: true,                         // hauteur de voix ; false = jamais en couple
  catchphrase: 'Ça groove !',
  lines: ['Phrase perso 1', 'Phrase perso 2', 'Phrase perso 3'],
},
```

- Coiffures (`hair`) : `court`, `carre`, `long`, `chignon`, `pics`, `couettes`, `queue`, `rase`, `meche`, `boucle`.
- Le perso de la joueuse est `PLAYER` (même format pour `look` et `outfit`, genre `g: 'f'`). Son prénom est saisi en jeu.
- Une liste de 6 à 8 habitants reste lisible sur iPhone. Au-delà, les lieux se remplissent beaucoup : réduire la taille des persos dans `place.js` (`--w`).
- Pour créer des liens de départ entre persos (ex. deux persos déjà en couple), il faut les ajouter dans `newState()` de `state.js` (`rel[relKey(a, b)] = { v: 90, status: 'couple' }`). C'est à coder, ce n'est pas encore un champ du contenu.

### Objets (`items.js`)

- Nourriture : `{ id, name, emoji, price, fill, lvl }`, où `fill` est ce que ça remplit sur 100.
- Cadeaux : `{ id, name, emoji, price, fun, lvl }`.
- Vêtements : `{ id, slot, style, color, color2?, pattern?, name, price, lvl }`.
  - `slot` : `top`, `hat`, `glasses`, `neck`.
  - `style` (formes dessinées dans `art/avatar.js`) :
    - hauts : `tee`, `hoodie`, `pull`, `robe`, `chemise`, `salopette`, `veste`, `tablier` ;
    - têtes : `casquette`, `bonnet`, `beret`, `fleurs`, `paille`, `noeud`, `couronne`, `casque`, `chat`, `sorcier` ;
    - lunettes : `rondes`, `solaires`, `coeur`, `etoile` ;
    - cou : `echarpe`, `papillon`, `collier`, `bandana`.
  - `pattern` : `stripes`, `dots`, `stars`, `hearts`, `flowers` (couleur du motif = `color2`).
  - Un **nouveau style** demande de le dessiner dans `topSvg` / `hatSvg` / `glassesSvg` / `neckSvg` de `avatar.js` (et dans `HAT_VB` pour l'icône d'un chapeau).
- Meubles : `{ id, name, emoji, price, lvl, spot: 'floor' | 'wall' }`. Papiers peints et sols : voir `WALLPAPERS` / `FLOORS`.

### Phrases (`texts.js`)

Variables remplacées automatiquement :
- `{P}` : prénom de la joueuse ;
- `{A}` / `{B}` : persos ;
- `{e}`, `{eA}`, `{eB}` : « e » si le perso est féminin (accords) ;
- `{ilA}`, `{ilB}` : il/elle (majuscule automatique en début de phrase) ;
- `{item}`, `{place}` : objet ou lieu concerné, selon la phrase.

Listes disponibles :
- `GREET`, `NEED_LINES`, `HAPPY_LINES`, `RANDOM_LINES` ;
- `QUESTIONS` (question, réponses, réactions) ;
- `FOOD_REACT`, `GIFT_REACT`, `OUTFIT_REACT`, `PLAY_REACT` ;
- `CHAT_TOPICS`, `ARGUE_TOPICS` ;
- `NEWS`, `DREAMS`, `RANDOM_EVENTS`, `TIPS`.

### Quêtes (`quests.js`)

`DAILY_POOL` : `{ id, stat, goal, text, icon, coins, xp }`, où `{n}` dans `text` est remplacé par l'objectif.

Compteurs (`stat`) existants : `fed`, `talked`, `gifts`, `games`, `wishes`, `visits`, `dressed`, `finds`, `bought`, `decorated`, `reconciled`, `bffs`, `couples`.

Les trophées (`ACHIEVEMENTS`) utilisent les mêmes compteurs.

### Lieux (`places.js`)

Modifier le nom, l'emoji, la couleur ou les objets à trouver (`FINDS`) est simple.

**Ajouter un lieu** demande de toucher 5 endroits :
1. `places.js` (entrée `PLACES` avec `x`, `y` sur une carte de 800 × 1100, et `at` : « au/à la … ») ;
2. `art/map.js` : une fonction bâtiment dans `BUILD`, plus un chemin dans `mapSvg` ;
3. `art/scenes.js` : le décor dans `sceneHtml` ;
4. `css/style.css` : les styles du décor (`.sc-<id>`) ;
5. `FINDS` du lieu.

Commerçants des boutiques : `SHOPKEEPERS` (même format d'apparence que les persos).

**Après toute modification** : incrémenter `CACHE` dans `sw.js` (`ile-petille-v3` → `ile-petille-v4`), sinon les iPhone qui ont installé le jeu peuvent garder l'ancienne version en cache.

---

## 7. Mettre en ligne

Le site est statique : on publie le dossier `ile-petille/` tel quel (pas de build).

**Avec Claude + connecteur Netlify** : demander « redéploie ile-petille sur le site Netlify `57177fb8-ab8f-49f6-9906-b596e7b67726` ». L'outil `deploy-site` donne une commande `npx @netlify/mcp …` à lancer **depuis le dossier `ile-petille/`**.

**Avec la CLI Netlify** (sur un ordinateur) :
```
npm i -g netlify-cli
netlify login
cd ile-petille
netlify deploy --prod --dir . --site 57177fb8-ab8f-49f6-9906-b596e7b67726
```

Vérifier ensuite avec `node tools/live.js` (attendu : service worker actif, environ 46 fichiers en cache, `no errors`).

Le dossier local `.netlify/` créé par le déploiement est ignoré par git.

---

## 8. Limites connues

| Sujet | État |
|---|---|
| Tests | Faits sur le moteur de Chrome avec iPhone 13 / iPad Pro 11 simulés. **Pas encore testé sur un vrai iPhone / iPad Safari** : vibrations (astuce Safari 18+), démarrage du son, installation, hors ligne |
| Persos | Les 7 habitants (Mia, Léo, Inès, Hugo, Zoé, Nathan, Lou) et les 2 commerçants sont **provisoires** |
| Sauvegarde | Uniquement sur l'appareil. Si le site n'est pas installé sur l'écran d'accueil, iOS peut effacer les données après 7 jours sans visite. Pas de synchronisation entre appareils (seulement le code d'export) |
| Netlify | Netlify injecte un script `/.netlify/scripts/hud` dans la page. Il échoue hors ligne, sans effet sur le jeu (ignoré par le service worker) |
| Foule | Avec 5 persos ou plus dans un même lieu sur iPhone, les persos se chevauchent un peu (rangées en profondeur) |
| Paysage iPhone | Fonctionnel mais secondaire : le jeu est pensé pour le portrait |
| Relations de départ | Pas de champ de contenu pour définir des liens initiaux entre persos (§6) |
| Accès | Le lien est public, sans mot de passe |

---

## 9. Prochaines étapes conseillées

1. **Dépôt privé dédié** avant d'ajouter le contenu personnel : créer un dépôt privé `ile-petille` et y déplacer le dossier, puis brancher Netlify dessus.
2. **Test sur un vrai iPhone et un vrai iPad** : installation, son, vibrations, hors ligne, rotation.
3. **Contenu réel** : remplacer les habitants, leurs goûts, leurs phrases, leurs lieux favoris ; ajouter les liens de départ entre persos (petit ajout de code dans `state.js`).
4. **Mot de passe** sur le site si le contenu devient personnel : réglage de contrôle d'accès dans Netlify. Ce réglage peut demander une offre payante, à vérifier dans le tableau de bord.
5. Idées de suite : plus de mini-jeux, saisons ou fêtes datées (anniversaires des persos), photos souvenirs personnalisées, quêtes scénarisées liées à la vraie vie.

---

## 10. Reprendre avec une IA

Message de départ conseillé pour une nouvelle session :

> Projet : jeu web « Île Pétille », dossier `ile-petille/` du dépôt `SilverMrr/Sales360old`, branche `claude/confident-goldberg-c8ngn4`. Lis d'abord `ile-petille/REPRISE.md` en entier (cahier des charges, architecture, outils, déploiement) et respecte ses décisions. Tâche : [décrire la tâche]. Après tes modifications : vérifie la syntaxe, lance `node tools/play.js iphone p` et `node tools/play.js ipad p`, regarde les captures, incrémente `CACHE` dans `sw.js`, commite, puis redéploie sur Netlify (site ID dans REPRISE.md §7) et vérifie avec `node tools/live.js`.

Pour fournir le contenu des persos, le plus efficace est une liste par perso :
- prénom, genre ;
- apparence (peau, cheveux, couleur, yeux, signes distinctifs) ;
- tenue habituelle ;
- 3 aliments et 3 cadeaux aimés, 1 détesté ;
- 2 lieux favoris ;
- caractère (énergie, sociabilité, calme) ;
- phrase fétiche et 3 à 5 phrases typiques ;
- liens avec les autres persos.

---

## 11. Historique

| Date | Étape |
|---|---|
| 10/12/2026 | Version test complète : 7 lieux, 7 habitants provisoires, simulation, économie, 3 mini-jeux, quêtes, Gazette, PWA hors ligne |
| 10/12/2026 | Passe de vérification iPhone / iPad (portrait et paysage) : écran titre et fenêtres en paysage, Memory adaptatif, bulle de Pipou masquée en boutique, articles verrouillés, accords « à la / au », guillemets insécables |
| 10/12/2026 | Mise en ligne Netlify ; correctif du service worker (repli HTML réservé aux navigations) |
| 10/12/2026 | Outils de test versionnés dans `tools/`, guide de reprise, captures de référence |
