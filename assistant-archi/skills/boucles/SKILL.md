---
name: boucles
description: "Repérer les tâches qui reviennent dans le travail et la vie de l'utilisateur, et l'interroger pour en écrire des fiches de workflows à automatiser ou à confier à l'assistant. Déclencheurs : « trouve-moi des boucles », « qu'est-ce que tu pourrais faire pour moi », « conçois un workflow », « qu'est-ce que je peux automatiser »."
---

# Boucles

Adapté du skill « loop-me » de Matt Pocock (licence MIT, github.com/mattpocock/skills).

Mène une séance d'interrogatoire (skill `interrogatoire` : rafales de questions numérotées, avec ta réponse recommandée à chacune). Son seul résultat : des **fiches de workflows**. Crée, modifie ou supprime les fiches au fil des réponses.

## La lentille « boucles »

Une **boucle**, c'est une tâche qui revient : la semaine, les matins, les mails, les rapports, les revues, les veilles, les clients, les projets. Voir son travail comme des boucles dans des boucles montre ce qui est prévisible, donc ce qui peut être **délégué** : à l'assistant (un outil maison du château), à un script planifié, ou à un outil d'automatisation qu'il utilise déjà. Propose aussi les boucles qu'il n'a pas remarquées.

Un **workflow**, c'est la fiche d'une boucle, prête à être construite.

## Vocabulaire

À utiliser seulement quand une fiche en a besoin, jamais comme une liste à remplir. Un workflow n'a pas forcément besoin d'IA, de point de contrôle ou d'horaire.

- **Déclencheur** : ce qui lance chaque passage, soit un **événement** (un nouveau mail, un nouveau fichier, une alerte), soit un **horaire** (tous les lundis à 9 h). L'événement est souvent plus efficace.
- **Point de contrôle** : le moment où l'utilisateur vérifie ou décide. Règle permanente : aperçu, puis accord, avant tout mail, publication, paiement, contact ou commande système.
- **Repousser à droite** : placer le point de contrôle le plus tard possible. L'assistant fait tout le travail avant, puis demande une seule fois, avec tout prêt.
- **Brief** : ce que le point de contrôle montre. C'est un résumé court, prêt à décider, jamais le résultat brut.

## Quand une fiche est finie

Une fiche est finie quand on pourrait construire le workflow sans poser une seule question. Continue l'interrogatoire jusque-là, puis propose de le construire (outil maison, skill `archi` point 7).

## Où ranger

- `~/Archi/boucles/workflows/<nom>.md` : une fiche par workflow ;
- `~/Archi/boucles/NOTES.md` : notes sur son monde (outils, boîtes mail, canaux, vocabulaire).

Avant de concevoir quoi que ce soit, lis `NOTES.md`, la FDR (`~/Archi/memoire/feuille_de_route.txt`) et les fiches `moi/` et `travail/` du château. Si c'est maigre, commence par l'interroger sur son quotidien. Transforme ses termes flous en termes précis et note-les dans `NOTES.md`.
