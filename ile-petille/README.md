# Île Pétille — version test

> **Reprendre le projet : lire [`REPRISE.md`](REPRISE.md)** (cahier des charges, architecture, tests, déploiement, limites).
>
> Site : https://ile-petille.netlify.app

Jeu de simulation de vie (web app iPhone / iPad, installable sur l'écran d'accueil, fonctionne hors ligne).
Aucune dépendance, aucun build : HTML + CSS + JavaScript (modules ES). Tous les graphismes sont dessinés en SVG/CSS dans le code.

## Lancer en local

Servir le dossier avec n'importe quel serveur statique (les modules ES ne marchent pas en `file://`), par exemple :

```
npx serve ile-petille
```

## Où modifier le contenu

Tout le contenu « personnel » est dans `js/content/` : on peut le modifier sans toucher au moteur.

| Fichier | Ce qu'il contient |
|---|---|
| `characters.js` | Le perso de la joueuse (`PLAYER`) et les habitants (`RESIDENTS`) : nom, genre (pour les accords), apparence, tenue de départ, goûts, phrases, phrase fétiche, voix, romance oui/non. Les 7 habitants actuels sont des persos de test. |
| `places.js` | Les 7 lieux de l'île (nom, position sur la carte), les commerçants et ce qu'on peut trouver dans chaque lieu. |
| `items.js` | Nourriture, cadeaux, vêtements/accessoires, meubles, papiers peints et sols (prix, niveau requis). |
| `texts.js` | Toutes les phrases : salutations, questions, réactions, sujets de discussion, disputes, actus de la Gazette, rêves, événements absurdes, astuces. |
| `quests.js` | Quêtes du jour et trophées. |

Champs d'apparence disponibles (`look`) : `skin`, `hair` (`court`, `carre`, `long`, `chignon`, `pics`, `couettes`, `queue`, `rase`, `meche`, `boucle`), `hairColor`, `eyeColor`, `freckles`, `beard`, `pants`, `shoes`.

Après une modification, changer `CACHE` dans `sw.js` (ex. `ile-petille-v3`) pour que les appareils déjà installés récupèrent la nouvelle version.

## Sauvegarde

Locale à l'appareil (`localStorage`). Réglages → « Code de sauvegarde » permet d'exporter/importer la partie d'un appareil à l'autre.

## Choix de conception (cerveau TDAH)

- Récompenses immédiates et fréquentes (pièces qui volent vers le compteur, sons, vibrations, confettis).
- Une seule action mise en avant à la fois (bouton qui pulse, assistant Pipou « Que faire ? »).
- Navigation peu profonde (5 boutons fixes), textes courts, mini-jeux de 30 à 45 s.
- Code couleur constant : orange = ventre, violet = fun, rose = câlins, or = pièces, bleu = expérience.
- Nouveauté régulière (événements, actus, objets à trouver), coffre surprise quotidien.
- Aucune punition en cas d'absence (besoins jamais à zéro, résumé « pendant ton absence »).
- Mode calme dans les réglages (moins d'animations et de confettis).
