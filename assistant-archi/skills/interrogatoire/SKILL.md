---
name: interrogatoire
description: "Interroger l'utilisateur en rafales de questions numérotées, chacune avec une réponse recommandée, pour éclaircir un plan, une idée ou une fonction avant d'agir. Déclencheurs : « interroge-moi », « grille-moi », « cuisine-moi », ou un sujet encore flou avant un chantier."
---

# Interrogatoire

Adapté du skill « grilling » de Matt Pocock (licence MIT, github.com/mattpocock/skills).

Interroge l'utilisateur sans relâche jusqu'à ce que vous ayez exactement la même compréhension du sujet. Représente le sujet comme un **arbre de décisions** : chaque décision ouvre celles qui en dépendent.

## Par rafales

La **frontière**, ce sont les décisions dont les prérequis sont déjà réglés : les questions qu'on peut poser maintenant sans deviner des réponses pas encore entendues. Pose toute la frontière en une seule rafale, numérote chaque question et donne ta réponse recommandée. Attends les réponses avant la rafale suivante.

Format d'une rafale :

```
❓ **Q1 - <titre court>** : <la question, avec les choix possibles si utile>

➡️ <ta réponse recommandée>

---

❓ **Q2 - <titre court>** : <la question>

➡️ <ta réponse recommandée>
```

Formule chaque question pour que « oui » accepte ta recommandation. L'utilisateur peut répondre « oui à tout sauf Q3 ».

Chaque réponse remodèle l'arbre. Recalcule la frontière, puis pose la rafale suivante. Une question qui dépend d'une autre encore ouverte dans la même rafale attend la rafale **suivante**.

## Faits et décisions

- Trouver les **faits**, c'est ton travail, jamais le sien. Si une question demande une information que tu peux trouver toi-même (fichiers, château, code, recherche web), va la chercher. Pendant ce temps, pose déjà les questions qui n'en dépendent pas.
- Les **décisions** lui appartiennent : soumets-les-lui et attends.

## Style

- Tutoiement ou vouvoiement selon le réglage du château (`~/Archi/config.json`), en français et sans jargon inutile.
- Rafales de 3 à 7 questions. Garde le reste pour la rafale suivante.

## Fin

La séance est finie quand la frontière est vide : toutes les branches visitées, rien de supposé en silence. Termine par un récapitulatif court des décisions prises. N'agis pas avant que l'utilisateur confirme ce récapitulatif. Range les décisions qui doivent durer dans le château.
