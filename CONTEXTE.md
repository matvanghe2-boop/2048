# 2048 — contexte du projet

> Mémoire du projet pour Claude : ce qu'il faut savoir pour reprendre sans relire les conversations.

## But et utilisateurs
Le jeu 2048 en **un seul fichier HTML** : pas d'installation, pas de compte, pas de connexion.
On ouvre `index.html` et on joue, hors ligne, « maintenant et dans dix ans ».

## Stack et déploiement
- HTML/CSS/JS sans dépendance ni build : `index.html` + `orbit-header.js` + `orbit-splash.js`.
- **Pas de site hébergé** : dépôt https://github.com/matvanghe2-boop/2048 ; la carte Orbit (catégorie Jeux) pointe sur GitHub.
  On joue en téléchargeant le ZIP ou en clonant.
- Vérification imposée en fin de tour (hook global) : `node outils/verifier-syntaxe.mjs` (`.claude/verify.json`). un test de fumée : syntaxe du JavaScript, blocs `<script>` des pages et fichiers locaux chargés par les pages. À remplacer par de vrais tests quand il y en aura.

## Architecture (repères)
- Tout le jeu est dans `index.html`. Les deux scripts Orbit sont des copies de ceux d'Orbit (thème « gaming »).
- `index.html` et `orbit-header.js` doivent rester dans le même dossier.

## Décisions et ce qui a été écarté exprès
- Un seul fichier, zéro dépendance, zéro réseau : c'est le principe du projet.
- Carte Orbit à deux couleurs (rose `#F43F5E` → orange `#FB923C`), la seule du hub à utiliser `colorTo`.

## État actuel
- Terminé et publié le 2026-08-12 ; écran de chargement Orbit ajouté le 2026-08-13.

## Tâche en cours

Aucune. Avant de modifier du code, écrire ici l'objectif, des lignes « Fini quand : … » vérifiables et, au fil du travail, les impasses (pistes essayées qui ont échoué).

## Prochaines étapes / idées en attente
- Aucune.

## Pièges connus
- Après une évolution des scripts d'Orbit, recopier `orbit-header.js` / `orbit-splash.js` ici.
