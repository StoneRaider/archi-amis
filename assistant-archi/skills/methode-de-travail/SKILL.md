---
name: methode-de-travail
description: "Méthode de travail pour tout chantier avec l'assistant : brief en 5 lignes, un chantier par session, boucle étape → tests → relecture, feuille de route tenue au fil de l'eau, passation. À appliquer au début d'une session de travail et dès qu'une demande dépasse quelques minutes. Contient aussi la planification d'un gros chantier en sections et en vagues déroulées en parallèle (§10). Déclencheurs aussi : « planifie », « fais le plan », « découpe le projet », « déroule le plan », « enchaîne tout »."
---

# Méthode de travail

En une ligne : un seul chantier par session, découpé en étapes. Chaque étape sort testée, vérifiée et notée dans la feuille de route (FDR), et ne demande à l'utilisateur que 1 à 3 gestes. Pendant qu'il les fait, tu attaques l'étape suivante.

Le château de l'assistant (`~/Archi/`, skill `archi`) contient la FDR (`memoire/feuille_de_route.txt`), les plans (`plans/`) et les passations (`passations/`).

## 1. Démarrer : le brief en 5 lignes

Lis la dernière passation et la FDR, puis écris :

1. **Objectif** : le chantier en une phrase.
2. **Fini quand** : un critère vérifiable (« 12 tests verts », « page testée sur ordi et sur mobile »).
3. **Étapes** : numérotées, et chacune donne un livrable fini.
4. **Contraintes** : le coût (crédits, abonnements) et ce qui demande l'accord de l'utilisateur.
5. **Vérification** : où tu prouves que ça marche (logs, rapport, capture, tests).

L'utilisateur valide ou corrige. S'il dit « enchaîne », tu enchaînes les étapes sans redemander. Si le sujet est flou, commence par le skill `interrogatoire`. Si le chantier est gros, enchaîne avec la planification (§10).

## 2. Une session = un chantier

- Une conversation porte un seul chantier.
- Ce sont la FDR et les docs tenus à jour au fil de l'eau qui font la mémoire fiable, pas la conversation. Avec eux, une longue session ou une compaction n'est pas un risque.
- Un nouveau sujet en cours de route : note-le dans la FDR et propose une session dédiée, sauf s'il est urgent ou se règle en deux minutes.

## 3. La boucle d'une étape

**Étape → tests → relecture indépendante si c'est sensible → « à faire » minimal pour l'utilisateur → étape suivante en parallèle.**

1. **Construire** l'étape.
2. **Tester** : tests automatiques, avec le compteur affiché (ex. 87 → 98). Tout ce qui a une page passe aussi dans un vrai navigateur, sur ordi et sur mobile (390 px). Un bug trouvé = un test ajouté.
3. **Effets de bord** : avant de toucher à la sécurité ou à la config (port, écoute réseau, droits, fichier partagé), cherche qui s'en sert. Après, vérifie que tous ces utilisateurs marchent encore.
4. **Relecture indépendante** : tout code sensible (sécurité, argent, données de clients) est relu par un agent séparé qui ne voit pas ton raisonnement, avant toute mise en ligne. Au second passage, renvoie-lui TOUS les fichiers modifiés depuis la première relecture, pas seulement les derniers. Annonce : « construit, testé, PAS encore en ligne, relecture en cours ».
5. **Vérifier** : jamais « c'est fait » sans le vrai retour d'un outil (log, taille du fichier, capture).
6. **Noter** : coche la FDR tout de suite (`[x]` fait, `[~]` en cours, `[ ]` à faire) et mets à jour la doc touchée. Jamais en bloc à la fin.
7. **« À faire » pour l'utilisateur** : 1 à 3 gestes, avec la durée de chacun. Il ne fait que ce que tu ne peux pas faire toi-même : lancer un installateur, coller une clé, se connecter, décider.
8. **En parallèle** : pendant son geste, attaque l'étape suivante et dis-le : « pendant que tu lances X, j'attaque Y ; dès que tu confirmes, je vérifie ».

## 4. Visuels et générations payantes

- Reformule l'attente en une phrase (style, format, ambiance) et fais-la valider.
- Montre UNE vignette test avant tout long rendu ou toute génération payante.
- Payant : le coût d'abord, l'accord de l'utilisateur, un seul essai avant les variantes.

## 5. Intégrations externes : « script d'essai + rapport »

Quand tu ne peux pas appeler toi-même une API externe (réseau coupé, clé que tu ne dois pas voir) :

1. Écris un petit script `essai_xxx` qui fait l'appel et écrit son rapport dans `.local/essai_xxx.txt`.
2. Le rapport donne le statut, un extrait de la réponse et une ligne « Aide : » pour les erreurs connues (401 = mauvais secret, 400 = champ manquant…). JAMAIS de clé, ni d'en-tête qui en contient.
3. L'utilisateur le lance et dit « fait ». Tu lis le rapport et tu diagnostiques.

Pour les secrets, vérifie seulement leur présence et leur taille, jamais leur contenu.

## 6. Parler à l'utilisateur

- Court et simple. Le résultat, puis la prochaine action concrète.
- **Expliquer un bug** : 1) « C'est un vrai bug, de mon côté. » 2) La cause, en mots simples. 3) Ce qui était touché. 4) Pourquoi les tests ne l'ont pas vu. 5) La correction et sa preuve. 6) Le « à faire », s'il y en a un.
- **Décision qui coûte** : remonte-la tôt, avec les chiffres, le seuil de bascule et ton conseil. Le montant reste sa décision.
- **Recherche** : sources officielles, un tableau court, un conseil daté, les liens à la fin, et le chemin le moins cher pour tester.
- **Proposer une variante** : pour une conception, montre A (sa demande) et B (ta proposition).

## 6 bis. Questions et études : dire ce qui manque

Avant de répondre à une question ou de conclure une étude, vérifie que tu as tout ce qu'il faut. Cherche les trous, surtout les hypothèses muettes. Leçon des croquettes : 20 chiens, 300 g par jour en 3 repas, 2 kg à midi, « combien le soir ? ». Beaucoup d'IA répondent 2 kg, alors que rien ne dit que les repas sont égaux : on ne peut pas conclure.

Pour chaque élément manquant qui peut changer la réponse :

1. **Tu peux le trouver** (mémoire, fichiers, doc officielle, recherche) : trouve-le sans demander.
2. **Seul l'utilisateur le sait** : pose-lui la question avant de conclure (3 questions au plus, chacune avec ta réponse recommandée). Si la question est simple, tu peux répondre quand même, mais sous condition.
3. **Introuvable ou trop coûteux à obtenir** : réponds quand même, avec un encadré « Ce qui manque » qui donne l'élément, l'hypothèse retenue, ce qui changerait si elle est fausse (les deux branches quand elles divergent) et la fiabilité en un mot : sûr, probable ou fragile.

Garde-fous :

- Jamais de détail inventé pour boucher un trou.
- Pas de « sûr à 99 % » sans base : dis plutôt ce qu'on risque si c'est faux.
- Un manque qui ne change rien à la réponse ne se signale pas, pour éviter le bruit.
- Quand l'utilisateur présente une conviction à confirmer, donne les arguments pour ET contre : tu es juge, pas avocat.

## 7. Plusieurs sessions en parallèle

- Une session par chantier, et jamais deux sessions sur le même fichier en même temps.
- Une session ne voit pas les autres : ce qu'elles doivent savoir passe par la FDR et les passations.
- FDR partagée : ne coche que les lignes de ton chantier. Relis la date du fichier juste avant d'écrire, et si elle a bougé, relis puis refais.

## 8. Finir un chantier

1. Vérifie que la FDR a été cochée au fil de l'eau.
2. Fais la passation avec le skill `passation`.
3. **Leçons** : note les erreurs de la session au format « erreur → leçon » dans `memoire/lecons/` et propose d'ajouter les plus utiles à cette méthode.
4. Montre le résultat final.

## 9. Garde-fous

Ceux du skill `archi` (point 8) s'appliquent toujours : aperçu et accord avant tout envoi, publication, paiement, installation, téléchargement ou suppression, aucun secret lu ni affiché, jamais « c'est fait » sans preuve.

## 10. Gros chantier : la planification

Place dans la méthode : **interrogatoire → brief en 5 lignes → planification (cette section) → déroulé en parallèle → passation.** À utiliser dès qu'un chantier est trop gros pour une seule suite d'étapes, ou quand on te dit « planifie », « fais le plan », « découpe le projet », « déroule le plan », « enchaîne tout ».

Le plan est un fichier, pas un message. C'est lui qui permet d'enchaîner les sections sans que l'utilisateur suive, et de reprendre après une compaction ou dans une autre session.

**Principe** : une section n'attend que ce dont elle dépend vraiment. Toutes celles qui peuvent partir en même temps partent en même temps, chacune chez son sous-agent. Toi, tu es le chef de chantier : tu lances, tu vérifies, tu fusionnes, tu tiens le plan. Sur un chantier de 10 sections où 3 ou 4 sont indépendantes, on gagne des heures.

### 10.1 Écrire le plan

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
Décisions déjà prises : <réponses de l'utilisateur aux questions de toutes les sections (voir §10.2)>
Fichiers communs (touchés seulement par le chef de chantier, à la fusion) : <package.json, index des tests, routeur, FDR… | rien>

Vagues :
- V1 (partent tout de suite) : S1, S2, S4
- V2 (après S1) : S3, S5 · (après S2 + S4) : S6
- V3 : S7 … · Dernière : S10 (vérification d'ensemble)

## S1 - <nom court> [ ]
- Livrable : <ce qui existe à la fin, concret : fichier, page, script, test>
- Critères (cochés un par un quand le test qui les prouve passe) :
  - [ ] <critère 1 : « suite de tests 716 → 724 »>
  - [ ] <critère 2 : « page OK ordi + 390 px »>
- Dépend de : <rien | S…>
- Vague : <V1 | V2…>
- Touche : <fichiers ou zones, précis : c'est ce qui décide du parallèle>
- Ressource exclusive : <rien | carte graphique | port 8080 | base de test | compte X…>
- Qui : <sous-agent | session à part (longue, ou l'utilisateur veut la suivre) | moi (fichiers communs, ✋, décision)>
- ✋ Accord : <non | oui : pourquoi (paiement, publication, push, mail, déploiement, suppression, génération payante…)>
- Notes : <rempli pendant le déroulé : ce qui a été fait, surprises, preuve>

## S2 - …
```

Règles de découpage :

- **Une section = un livrable qu'on peut tester seul.** Si tu ne peux pas écrire son « fini quand », elle est trop floue : redécoupe-la.
- Taille : une section tient en une à quelques heures de travail, pas plus. Un chantier compte entre 3 et 10 sections ; au-delà, ce sont deux chantiers.
- **Découpe pour le parallèle** : préfère des sections qui touchent des fichiers distincts (un module, une page, un script chacune). Ce qui est partagé par tout le monde (configuration, index des tests, routeur, styles communs) devient soit une petite section de fondation en V1, soit un « fichier commun » que seul le chef de chantier modifie à la fusion.
- Ordre : d'abord ce qui débloque le reste (fondations, contrats entre modules : formats de données, noms de fonctions), puis ce qui fait le plus peur, et le polissage en dernier.
- Une section qui demande un geste de l'utilisateur (lancer un installateur, coller une clé, se connecter quelque part) est marquée ✋ et placée le plus tôt possible (en V1 si elle ne dépend de rien) : il la fait pendant que les sous-agents avancent sur le reste.
- Tout ce que les garde-fous soumettent à son accord est une section ✋, ou un ✋ dans une section. Jamais caché au milieu.
- La dernière section est la vérification d'ensemble contre le « fini quand », avec la FDR à jour et la passation. Elle est toujours seule dans la dernière vague.

**Calculer les vagues** :

1. V1 = les sections qui ne dépendent de rien. Une section va dans la vague qui suit la plus tardive de ses dépendances.
2. Dans une même vague, deux sections **ne peuvent pas** tourner ensemble si elles touchent un même fichier ou une même ressource exclusive (une carte graphique partagée avec d'autres logiciels, un port, une base de test, un compte limité). Dans ce cas, l'une glisse à la vague suivante, ou dépend de l'autre.
3. Si deux sections se partagent un contrat (une API, un format JSON), écris ce contrat dans le plan, à la section qui le fixe, avant de lancer la vague. Les deux sous-agents travaillent alors contre le même contrat, sans s'attendre.

### 10.2 Faire valider, et poser toutes les questions d'avance

Montre le plan en court : une ligne par section (`S1 - nom : livrable`), puis **les vagues** (`V1 : S1, S2, S4 en parallèle`), puis les arrêts ✋. L'utilisateur valide, corrige ou réordonne.

Ensuite, pour que le déroulé ne s'arrête pas, passe chaque section en revue et rassemble les décisions qu'elle demandera (un choix fonctionnel, un nom, un réglage). Pose-les en une seule séance au format du skill `interrogatoire`, en ne gardant que les vraies décisions. Les questions techniques, tu les tranches toi-même avec ta recommandation, et tu les notes. Écris les réponses dans « Décisions déjà prises ». C'est encore plus important en parallèle : un sous-agent ne peut pas poser de question à l'utilisateur.

Note `Statut : validé le JJ/MM` dans le fichier. Rien ne se construit avant.

S'il dit « déroule » ou « enchaîne tout », c'est l'autorisation de lancer toutes les sections non ✋, **en parallèle dès qu'elles sont prêtes**, sans redemander.

### 10.3 Dérouler en parallèle

#### Le rythme

- **Une section part dès que toutes ses dépendances sont à `[x]`** et qu'aucune section en cours ne touche ses fichiers ni sa ressource exclusive. N'attends pas la fin de toute une vague : dès qu'une section se termine, regarde ce qu'elle débloque et lance-le.
- Au plus **4 sous-agents en même temps** (coût en jetons, et ta capacité à tout vérifier). Au-delà, les sections prêtes attendent leur tour, la plus bloquante d'abord.
- Une section marquée « session à part » (plusieurs heures, ou l'utilisateur veut la suivre) : propose à l'utilisateur de l'ouvrir dans sa propre session, avec une copie de travail séparée (worktree) si c'est un dépôt git. S'il ne veut pas, ou si ton outil ne permet pas d'ouvrir une session, elle part chez un sous-agent comme les autres. Hors git, elle compte comme la section en cours : rien d'autre ne tourne en même temps.
- Pendant que les sous-agents travaillent, tu fais ce qui est à toi : les sections « moi », la préparation des ✋, la relecture de ce qui revient. Ne refais jamais le travail d'un sous-agent en cours.

#### Lancer une section chez un sous-agent

1. Passe-la à `[~]` dans le plan, avec « lancée le JJ/MM HH:MM ».
2. Lance-la avec l'outil Agent. Dans un dépôt git, ajoute `isolation: "worktree"` : chaque sous-agent a sa copie et sa branche, et personne ne marche sur le travail des autres. **Hors git, pas de parallèle** : deux sous-agents dans le même dossier s'écrasent sans bruit. Avant la V1, propose à l'utilisateur de faire du dossier un dépôt git local (`git init` et un premier commit : rien n'est envoyé nulle part). S'il refuse, ou si c'est impossible, les sections partent chez un sous-agent **une à la fois**, et tu prépares les dépendances avant. Tout ce qui suit suppose un dépôt git, sauf les passages marqués « hors git ».
3. Le brief du sous-agent contient tout, car il ne voit pas la conversation :
   - le chemin du plan, le numéro de sa section, et l'ordre de relire le plan et ses « Décisions déjà prises » avant tout ;
   - les fichiers qu'il a le droit de toucher (« Touche »), et l'interdiction de toucher les autres, les fichiers communs, le plan et la FDR ;
   - le contrat à respecter, s'il y en a un ;
   - comment tester : la commande de la suite complète et le compteur attendu. Exception : si la suite utilise un port, une base de test ou un autre élément partagé, il ne lance que les tests de sa section, et toi seul lances la suite complète à la fusion, pour que les sous-agents ne se gênent pas. Dis aussi comment avoir les dépendances dans son worktree neuf (qui n'a ni `node_modules` ni environnement Python) : soit tu les as préparées, soit il réinstalle celles déjà déclarées dans le projet (`npm ci`, ou `pip install -r …` dans un environnement virtuel créé dans son worktree, jamais dans le Python global), ce qui lui est permis ;
   - ce qu'il ne fait jamais : rien de ✋ (mail, publication, paiement, déploiement, suppression de données ou de fichiers hors de « Touche », téléchargement (sauf la réinstallation des dépendances déjà déclarées), génération payante), aucun commit sur la branche principale, aucun push, aucune autre installation sans accord, aucun secret lu ;
   - ce qu'il doit faire à la fin : **commiter tout son travail sur la branche de son worktree**, sinon il n'y a rien à fusionner (hors git : pas de commit, il laisse ses fichiers de « Touche » écrits et le dit dans son rapport) ;
   - ce qu'il rend : ce qui est fait, les fichiers modifiés, le compteur de tests avant et après, les surprises, ce qui n'est pas vérifié.

#### Quand un sous-agent rend sa section

Son rapport n'est pas une preuve. Pour chaque section qui revient :

1. Lis le diff, pas seulement le résumé. Hors git (une section à la fois), relis les fichiers de « Touche » : c'est ton diff ; puis, au lieu de fusionner et de commiter, applique toi-même les changements aux fichiers communs et passe au point 3.
2. Fusionne-la (une branche de worktree à la fois), puis applique toi-même les changements aux fichiers communs, et **commite le tout** : un nouveau worktree part du dernier commit, et sans ce commit les sections suivantes ne verraient ni la fondation ni le contrat.
3. **Relance TOUTE la suite de tests après chaque fusion**, pas seulement les tests de la section. Chaque critère a son test, et chaque bug trouvé devient un test qui reste dans la suite.
4. Applique la boucle d'une étape de la méthode : effets de bord, relecture indépendante si c'est sensible (par un autre agent que celui qui a construit), vérification par un vrai retour d'outil.
5. Coche les critères un par un, remplis « Notes » avec la preuve (compteur, chemin, capture), passe la section à `[x]` et coche la FDR. **Toi seul écris le plan et la FDR** : jamais deux écritures en même temps.
6. Regarde tout de suite ce que cette section débloque, et lance-le.

Pas de compte rendu entre deux sections non ✋ : le plan est le compte rendu. Si un travail long tourne en fond, dis en une ligne ce qui tourne et quand tu reprends.

#### Arrêts

- **Section ✋** : prépare tout ce qui peut l'être (aperçu du mail, montant exact, commande prête), demande en 1 à 3 gestes, et pendant ce temps laisse tourner tout ce qui n'en dépend pas.
- **Imprévu qui change le plan** (une section impossible, un choix que le brief ne tranche pas, un coût non prévu, un contrat qui ne tient pas) : note-le dans la section, arrête seulement les sections qui en dépendent, laisse les autres continuer, et remonte la question quand tout ce qui peut avancer a avancé, avec ta recommandation.
- **Conflit à la fusion** (deux sections ont touché la même chose malgré le plan) : fusionne la première, relance la seconde chez un sous-agent sur la version fusionnée (garde sa branche d'origine tant que la relance n'est pas fusionnée : elle sert de modèle), et corrige « Touche » dans le plan pour la suite.
- **Échec répété** (le même test rouge après 3 essais de correction) : marque la section `[!]` avec la cause, laisse tourner les sections indépendantes et signale-le.

Ne jamais : sauter une section ✋, cocher une section sans preuve, faire confiance au rapport d'un sous-agent sans avoir vu le diff et la suite de tests, lancer deux sections sur le même fichier ou la même ressource exclusive, élargir le chantier en cours de route (une idée nouvelle va dans la FDR, pas dans le plan).

### 10.4 Finir

Quand toutes les sections sont `[x]` (ou `[!]` signalées), la dernière section vérifie le « fini quand » sur la version entièrement fusionnée. Passe le plan à `Statut : fini`, nettoie les worktrees déjà fusionnés, sans forcer (jamais `--force` : du travail non commité y serait perdu), puis suis la fin de chantier de la méthode (FDR, passation qui pointe vers le plan, leçons). Résume : ce qui marche, avec la preuve, ce qui reste (`[!]`, ✋ en attente), le lien vers le plan, et une estimation du temps gagné par le parallèle.

### 10.5 Reprendre un plan

Dans une nouvelle session ou après une compaction : relis le plan, puis regarde les sections `[~]`. **Après une compaction**, la session continue : les sous-agents lancés peuvent encore tourner, alors attends leurs rapports avant de relancer quoi que ce soit. Ne devine pas : regarde l'état de chaque sous-agent avec ton outil de suivi des tâches. Seul celui qui est terminé ou arrêté sans avoir rendu se traite comme ci-dessous. **Dans une nouvelle session**, vérifie d'abord que l'ancienne est fermée et qu'aucune section « session à part » ne tourne encore ; sinon, attends ou demande. Ensuite seulement, considère ses sous-agents comme arrêtés, et regarde ce qu'ils ont laissé (branches et worktrees restants, commits, fichiers, et `git status` dans chaque worktree). Une section `[~]` qui a laissé un travail commité se vérifie et se fusionne comme au §10.3. S'il reste du travail non commité dans un worktree, ne supprime rien : récupère-le (commite-le sur sa branche, puis vérifie-le) ou demande. Une section qui n'a vraiment rien laissé repart de zéro, après nettoyage de son vieux worktree, sans forcer. Dans un dossier hors git (sections une à la fois), relis les fichiers de « Touche » de la section `[~]` : reprends à partir de ce qui est écrit, ou demande, sans rien supprimer. Ensuite, relance tout ce qui est prêt, comme au §10.3.
