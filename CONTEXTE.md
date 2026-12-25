# 2048 — contexte du projet

> Mémoire du projet pour Claude : ce qu'il faut savoir pour reprendre sans relire les conversations.

## But et utilisateurs
Le jeu 2048 en **un seul fichier HTML** : pas d'installation, pas de compte, pas de connexion.
On ouvre `index.html` et on joue, hors ligne, « maintenant et dans dix ans ».

## Stack et déploiement
- HTML/CSS/JS sans dépendance ni build : `index.html` + `orbit-header.js` + `orbit-splash.js` + `orbit-ambient.js`.
- **Pas de site hébergé** : dépôt https://github.com/matvanghe2-boop/2048 ; la carte Orbit (catégorie Jeux) pointe sur GitHub.
  On joue en téléchargeant le ZIP ou en clonant.
- Vérification imposée en fin de tour (hook global) : `node outils/verifier-syntaxe.mjs` (`.claude/verify.json`). un test de fumée : syntaxe du JavaScript, blocs `<script>` des pages et fichiers locaux chargés par les pages. À remplacer par de vrais tests quand il y en aura.

## Architecture (repères)
- Tout le jeu est dans `index.html`. Les trois scripts Orbit sont des copies (thème « gaming »).
- Deux blocs `<script>` : `#cerveau` (règles pures et recherche du bot, sans aucun contact avec la page) puis le jeu. Le bot relance une copie
  de `#cerveau` dans un Web Worker : ce bloc ne doit dépendre ni du DOM ni du second bloc.
- Le hasard d'une partie sort d'une graine (`creerAlea`) ; graine + suite des coups (`film`, une lettre par coup) = la partie rejouée à l'identique.
  Tout ce qui tire une tuile passe par `tirerTuile`, sinon les films mentent. Annuler remet aussi le hasard à son état d'avant.
- Défi du jour et défis (`DEFIS`, `arbitrer`) : joués à côté de la partie ordinaire, chacun avec sa sauvegarde. `defi` vaut `null` en dehors.
- Tests du jeu : panneau Jeu → « Lancer les tests » (`jeu2048.lancerTests()`), 36 tests dont le film confronté à la version pure.
- `index.html` et les scripts Orbit doivent rester dans le même dossier.

## Décisions et ce qui a été écarté exprès
- Un seul fichier, zéro dépendance, zéro réseau : c'est le principe du projet.
- Carte Orbit à deux couleurs (rose `#F43F5E` → orange `#FB923C`), la seule du hub à utiliser `colorTo`.

- Les noms de réglages enregistrés restent sans accent (`Foret`, `Eclat`…) ; seul l'affichage passe par `nomAffiche`.
- Un défi se joue sans le bot ; l'essai du jour, sans annuler, compte dès le premier coup, même abandonné.
- « Classique » reste le thème de départ ; Nuit se choisit dans Couleurs.

## État actuel
- Terminé et publié le 2026-08-12 ; écran de chargement Orbit ajouté le 2026-08-13.

- 2026-12-24, **en ligne** : fond de pixels du réseau derrière la grille, modules Orbit 2.0.0.
- 2026-12-24, **en ligne** : la grille tient dans l'écran du téléphone (`calculerDimensions` retire la marge du conteneur) ; ordinateur inchangé.

- 2026-12-25, **sur GitHub** : les points G2 à G11 de l'audit. Coup gardé pendant une glissade, bot et banc d'essai calculés à côté de la page,
  accents, annulation glissée à l'envers, grille centrée, défi du jour, film des 60 dernières parties, 11 défis, ondes et « +128 », thème Nuit.

## Tâche en cours
Aucune.

## Prochaines étapes / idées en attente
- À vérifier par l'utilisateur : le jeu au doigt sur son téléphone (coups rapides, ondes), et la difficulté des défis.

## Pièges connus
- Les scripts Orbit se fabriquent dans Orbit (`npm run modules`) : ne pas les modifier ici.
