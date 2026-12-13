---
name: passation
description: "Résumer la conversation en cours dans un document de passation pour qu'une nouvelle session reprenne le travail sans rien réexpliquer. Déclencheurs : « fais une passation », « fais le point pour la prochaine session », « handoff »."
---

# Passation

Adapté du skill « handoff » de Matt Pocock (licence MIT, github.com/mattpocock/skills).

Écris un document de passation qui résume la conversation, pour qu'un agent tout neuf puisse continuer le travail.

## Contenu

1. **Objectif** : ce que l'utilisateur cherche à obtenir, en deux ou trois phrases.
2. **Où on en est** : ce qui est fait et vérifié, ce qui est fait mais pas encore testé, ce qui reste.
3. **Décisions prises** et leur raison, une ligne chacune, dont les exceptions aux garde-fous accordées pour ce projet (quoi, vers où, plafond).
4. **Pièges rencontrés** : ce qui a échoué et pourquoi, pour ne pas le refaire.
5. **Prochaine étape** : la toute prochaine action concrète.
6. **Skills conseillés** pour la prochaine session (par exemple `interrogatoire`, `methode-de-travail` pour planifier (§1 ter), ou `boucles`).

Si l'utilisateur précise à quoi servira la prochaine session, oriente le document vers ce sujet.

## Règles

- Ne recopie pas ce qui existe déjà ailleurs (FDR, plans, fichiers, docs) : donne le chemin ou le lien.
- Retire toute information sensible (clés d'API, jetons, mots de passe, adresses privées) et écris `<RETIRÉ>` à la place.
- En français, phrases courtes.

## Où la ranger

- `~/Archi/passations/AAAA-MM-JJ-<sujet>.md`.
- Envoie aussi le fichier dans la conversation.
- Termine par une phrase à coller au début de la prochaine session, par exemple : « Lis la passation du 28/11 sur l'audit du réseau et reprends à la prochaine étape. »
