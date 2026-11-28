---
name: planification
description: "Découper un chantier en sections livrables écrites dans un plan, puis les dérouler seul, section après section, sans supervision, en ne s'arrêtant qu'aux points où la décision de l'utilisateur est indispensable. À utiliser après l'interrogatoire et le brief en 5 lignes, avant de construire. Déclencheurs : « planifie », « fais le plan », « découpe le projet », « déroule le plan », « enchaîne tout »."
---

# Planification

Place dans la méthode (skill `methode-de-travail`) : **interrogatoire → brief en 5 lignes → planification → déroulé autonome → passation.**

Le plan est un fichier, pas un message. C'est lui qui permet d'enchaîner les sections sans que l'utilisateur suive, et de reprendre après une compaction ou dans une autre session.

## 1. Écrire le plan

Fichier : `~/Archi/plans/AAAA-MM-JJ-<chantier>.md` (crée le dossier s'il manque).

Avant d'écrire, lis le brief validé, la FDR et le code ou les fichiers concernés : un plan se fonde sur l'état réel, pas sur des suppositions.

Gabarit :

```markdown
# Plan : <chantier>
Brief : <objectif en une phrase> · Fini quand : <critère vérifiable du chantier entier>
Pour qui / pourquoi : <le problème réglé, qui s'en sert>
Hors périmètre (pas dans cette version) : <ce qu'on ne fait PAS, pour ne pas dériver>
Statut : brouillon | validé le JJ/MM | en cours | fini
Arrêts prévus : <liste des sections marquées ✋, ou « aucun »>
Décisions déjà prises : <réponses de l'utilisateur aux questions de toutes les sections (voir §2)>

## S1 - <nom court> [ ]
- Livrable : <ce qui existe à la fin, concret : fichier, page, script, test>
- Critères (cochés un par un quand le test qui les prouve passe) :
  - [ ] <critère 1 : « suite de tests 716 → 724 »>
  - [ ] <critère 2 : « page OK ordi + 390 px »>
- Dépend de : <rien | S…>
- En parallèle possible avec : <S… qui ne dépendent pas d'elle et ne touchent pas les mêmes fichiers | rien>
- Touche : <fichiers ou zones>
- ✋ Accord : <non | oui : pourquoi (paiement, publication, mail, déploiement, suppression, génération payante…)>
- Notes : <rempli pendant le déroulé : ce qui a été fait, surprises, preuve>

## S2 - …
```

Règles de découpage :

- **Une section = un livrable qu'on peut tester seul.** Si tu ne peux pas écrire son « fini quand », elle est trop floue : redécoupe-la.
- Taille : une section tient en une à quelques heures de travail, pas plus. Un chantier compte entre 3 et 10 sections ; au-delà, ce sont deux chantiers.
- Ordre : d'abord ce qui débloque le reste, puis ce qui fait le plus peur (pour attaquer le risque tôt), et le polissage en dernier.
- Une section qui demande un geste de l'utilisateur (lancer un installateur, coller une clé, se connecter quelque part) est marquée ✋ et placée le plus tôt possible : il la fait pendant que tu avances sur les autres.
- Tout ce que les garde-fous soumettent à son accord est une section ✋, ou un ✋ dans une section. Jamais caché au milieu.
- La dernière section est la vérification d'ensemble contre le « fini quand », avec la FDR à jour et la passation.

## 2. Faire valider, et poser toutes les questions d'avance

Montre le plan en court : une ligne par section (`S1 - nom : livrable`), puis les arrêts ✋. L'utilisateur valide, corrige ou réordonne.

Ensuite, pour que le déroulé ne s'arrête pas, passe chaque section en revue et rassemble les décisions qu'elle demandera (un choix fonctionnel, un nom, un réglage). Pose-les en une seule séance au format du skill `interrogatoire`, en ne gardant que les vraies décisions. Les questions techniques, tu les tranches toi-même avec ta recommandation, et tu les notes. Écris les réponses dans « Décisions déjà prises ».

Note `Statut : validé le JJ/MM` dans le fichier. Rien ne se construit avant.

S'il dit « déroule » ou « enchaîne tout », c'est l'autorisation de faire toutes les sections non ✋ à la suite, sans redemander.

## 3. Dérouler

Pour chaque section, dans l'ordre (en respectant « Dépend de ») :

1. Passe-la à `[~]` dans le plan.
2. Relis le plan et ses « Décisions déjà prises » avant de commencer : une section se lance sur le plan, pas sur le souvenir de la conversation.
3. Construis, puis applique la boucle d'une étape de la méthode : effets de bord, relecture indépendante si c'est sensible, vérification par un vrai retour d'outil.
4. Tests : relance TOUTE la suite à chaque section, pour que rien de ce qui est déjà fait ne casse. Chaque critère a son test, et chaque bug trouvé devient un test qui reste dans la suite.
5. Coche les critères un par un, remplis « Notes » avec la preuve, et ne passe la section à `[x]` que quand tous ses critères sont cochés. Coche aussi la FDR.
6. Enchaîne directement sur la suivante. Pas de compte rendu entre deux sections non ✋ : le plan est le compte rendu.

En parallèle : quand plusieurs sections prêtes sont « en parallèle possible » entre elles, propose de lancer chacune dans sa propre session, avec une copie de travail séparée (worktree) dans un dépôt git. Sans accord, déroule-les l'une après l'autre. Deux sessions ne touchent jamais le même fichier.

Arrêts :

- **Section ✋** : prépare tout ce qui peut l'être (aperçu du mail, montant exact, commande prête), demande en 1 à 3 gestes, et en attendant attaque les sections qui n'en dépendent pas.
- **Imprévu qui change le plan** (une section impossible, un choix que le brief ne tranche pas, un coût non prévu) : note-le dans la section, passe aux sections indépendantes, et remonte la question à la fin de ce qui peut avancer, avec ta recommandation.
- **Échec répété** (le même test rouge après 3 essais de correction) : marque la section `[!]` avec la cause, passe aux sections indépendantes et signale-le.

Ne jamais : sauter une section ✋, cocher une section sans preuve, élargir le chantier en cours de route (une idée nouvelle va dans la FDR, pas dans le plan).

## 4. Finir

Quand toutes les sections sont `[x]` (ou `[!]` signalées) : vérifie le « fini quand », passe le plan à `Statut : fini`, puis suis la fin de chantier de la méthode (FDR, passation qui pointe vers le plan, leçons). Résume : ce qui marche, avec la preuve, ce qui reste (`[!]`, ✋ en attente), et le lien vers le plan.

## Reprendre un plan

Dans une nouvelle session ou après une compaction : relis le plan, repars de la première section qui n'est pas `[x]`, et relis ses Notes avant d'agir.
