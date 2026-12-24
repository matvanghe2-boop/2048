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
- `index.html` et les scripts Orbit doivent rester dans le même dossier.

## Décisions et ce qui a été écarté exprès
- Un seul fichier, zéro dépendance, zéro réseau : c'est le principe du projet.
- Carte Orbit à deux couleurs (rose `#F43F5E` → orange `#FB923C`), la seule du hub à utiliser `colorTo`.

## État actuel
- Terminé et publié le 2026-08-12 ; écran de chargement Orbit ajouté le 2026-08-13.

- 2026-12-24, **en ligne** : fond de pixels du réseau derrière la grille, modules Orbit 2.0.0.

## Tâche en cours

Aucune. Avant de modifier du code, écrire ici l'objectif, des lignes « Fini quand : … » vérifiables et, au fil du travail, les impasses (pistes essayées qui ont échoué).

## Prochaines étapes / idées en attente
- Repéré sans le faire (existait avant) : à 375 px, la grille dépasse de 7 px à droite.

## Pièges connus
- Les scripts Orbit se fabriquent dans Orbit (`npm run modules`) : ne pas les modifier ici.
