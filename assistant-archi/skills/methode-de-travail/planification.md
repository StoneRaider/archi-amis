# Planification

Ce fichier fait partie du skill `methode-de-travail` (§1 ter). Place dans la méthode : **interrogatoire → brief en 5 lignes → spec (SPEC.md) et fiche d'architecture (code) → planification → déroulé en parallèle → passation.**

Le plan est un fichier, pas un message. C'est lui qui permet d'enchaîner les sections sans que l'utilisateur ait à suivre, et de reprendre après une compaction ou dans une autre session.

**Principe** : une section n'attend que ce dont elle dépend vraiment. Toutes celles qui peuvent partir en même temps partent en même temps, chacune chez son sous-agent. Toi, tu es le chef de chantier : tu lances, tu vérifies, tu fusionnes, tu tiens le plan. Sur un chantier de 10 sections où 3 ou 4 sont indépendantes, on gagne des heures.

## 1. Écrire le plan

Fichier : `~/Archi/plans/AAAA-MM-JJ-<chantier>.md` (crée le dossier s'il manque).

Avant d'écrire, lis le brief validé, la FDR et le code ou les fichiers concernés : un plan se fonde sur l'état réel, pas sur des suppositions.

**Projet de code** : le plan s'appuie sur la fiche `ARCHITECTURE.md` du projet (méthode §1 bis). Si elle manque, écris-la ; l'utilisateur valide seulement le choix d'architecture (l'approche et les briques, avec les scénarios de la spec, voir ci-dessous), une fois, avant le plan. Les contrats et les choix techniques, tu les tranches toi-même et tu les notes au journal des décisions de la fiche. Les sections se découpent le long des briques de la fiche, et les contrats vivent dans la fiche : le plan y renvoie, il ne les recopie pas.

**Spec** : le plan s'appuie aussi sur la `SPEC.md` du projet (méthode §1 quater). Si elle manque, écris-la avant le plan ; l'utilisateur valide ses scénarios en même temps que le choix d'architecture. Chaque section nomme les scénarios (SC…) qu'elle réalise, et ses critères sont les tests de ces scénarios.

Gabarit :

```markdown
# Plan : <chantier>
Brief : <objectif en une phrase> · Fini quand : <critère vérifiable du chantier entier>
Pour qui / pourquoi : <le problème réglé, qui s'en sert>
Hors périmètre (pas dans cette version) : <ce qu'on ne fait PAS, pour ne pas dériver>
Statut : brouillon | validé le JJ/MM | en cours | fini
Arrêts prévus : <liste des sections marquées ✋, ou « aucun »>
Exceptions aux garde-fous accordées au brief : <quoi, vers où, plafond | aucune> (ce qui est couvert n'est pas un ✋ ; tout ce qui dépasse en est un)
Décisions déjà prises : <réponses de l'utilisateur aux questions de toutes les sections (voir §2)>
Architecture : <chemin de ARCHITECTURE.md, choix validé par l'utilisateur le JJ/MM | sans objet (pas de code)>
Spec : <chemin de SPEC.md, scénarios validés par l'utilisateur le JJ/MM | sans objet> · Bancs en dur : <chemin du dossier bancs/ verrouillé | aucun>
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
- Scénarios réalisés : <SC… de la spec | aucun>
- Brique : <la brique de la fiche d'architecture | sans objet> · Contrat touché : <aucun | lequel (tranché par le chef de chantier, noté au journal)>
- Vague : <V1 | V2…>
- Touche : <fichiers ou zones, précis : c'est ce qui décide du parallèle>
- Ressource exclusive : <rien | carte graphique | port 8080 | base de test | compte X…>
- Qui : <sous-agent | session à part (longue, ou l'utilisateur veut la suivre) | moi (fichiers communs, ✋, décision)>
- ✋ Accord : <non | oui : pourquoi (paiement, publication, push, mail, mise en ligne, suppression, génération payante…)>
- Notes : <rempli pendant le déroulé : ce qui a été fait, surprises, preuve>

## S2 - …
```

Règles de découpage :

- **Une section = un livrable qu'on peut tester seul.** Si tu ne peux pas écrire son « fini quand », elle est trop floue : redécoupe-la.
- Taille : une section tient en une à quelques heures de travail, pas plus. Un chantier compte entre 3 et 10 sections ; au-delà, ce sont deux chantiers.
- **Une section = une brique** quand c'est possible. Une section qui change un contrat, déplace une donnée ou ajoute une dépendance gratuite n'est PAS un arrêt : le chef de chantier prend le meilleur choix technique, met la fiche d'architecture à jour (journal des décisions compris) avant de la lancer, et continue. ✋ seulement si ça coûte de l'argent, si l'approche validée par l'utilisateur ne tient plus, ou si un scénario de la spec ou un cas de banc doit changer.
- **Découpe pour le parallèle** : préfère des sections qui touchent des fichiers distincts (un module, une page, un script chacune). Ce qui est partagé par tout le monde (configuration, index des tests, routeur, styles communs) devient soit une petite section de fondation en V1, soit un « fichier commun » que seul le chef de chantier modifie à la fusion.
- Ordre : d'abord ce qui débloque le reste (fondations, contrats entre modules : formats de données, noms de fonctions), puis ce qui fait le plus peur, et le polissage en dernier.
- Une section qui demande un geste de l'utilisateur (lancer un installateur, coller une clé, se connecter quelque part) est marquée ✋ et placée le plus tôt possible (en V1 si elle ne dépend de rien) : il la fait pendant que les sous-agents avancent sur le reste.
- Tout ce que les garde-fous (méthode §9) soumettent à son accord est une section ✋, ou un ✋ dans une section, sauf ce que couvre une exception accordée au brief. Jamais caché au milieu.
- La dernière section est la vérification d'ensemble contre le « fini quand » : tous les scénarios de la spec prouvés (ou marqués « non prouvé » avec la raison), bancs en dur verts, FDR à jour, passation. Elle est toujours seule dans la dernière vague.

**Calculer les vagues** :

1. V1 = les sections qui ne dépendent de rien. Une section va dans la vague qui suit la plus tardive de ses dépendances.
2. Dans une même vague, deux sections **ne peuvent pas** tourner ensemble si elles touchent un même fichier ou une même ressource exclusive (une carte graphique partagée avec d'autres logiciels, un port, une base de test, un compte limité). Dans ce cas, l'une glisse à la vague suivante, ou dépend de l'autre.
3. Si deux sections se partagent un contrat (une API, un format JSON), écris ce contrat avant de lancer la vague : dans la fiche d'architecture pour du code, sinon dans le plan, à la section qui le fixe. Les deux sous-agents travaillent alors contre le même contrat, sans s'attendre.

## 2. Faire valider, et poser toutes les questions d'avance

Montre le plan en court : une ligne par section (`S1 - nom : livrable`), puis **les vagues** (`V1 : S1, S2, S4 en parallèle`), puis les arrêts ✋. L'utilisateur valide, corrige ou réordonne.

Ensuite, pour que le déroulé ne s'arrête pas, passe chaque section en revue et rassemble les décisions qu'elle demandera (un choix fonctionnel, un nom, un réglage). Pose-les en une seule séance au format du skill `interrogatoire`, en ne gardant que les vraies décisions. Les questions techniques, tu les tranches toi-même avec ta recommandation, et tu les notes. Écris les réponses dans « Décisions déjà prises ». C'est encore plus important en parallèle : un sous-agent ne peut pas poser de question à l'utilisateur.

Note `Statut : validé le JJ/MM` dans le fichier. Rien ne se construit avant.

S'il dit « déroule » ou « enchaîne tout », c'est l'autorisation de lancer toutes les sections non ✋, **en parallèle dès qu'elles sont prêtes**, sans redemander.

## 3. Dérouler en parallèle

### Le rythme

- **Une section part dès que toutes ses dépendances sont à `[x]`** et qu'aucune section en cours ne touche ses fichiers ni sa ressource exclusive. N'attends pas la fin de toute une vague : dès qu'une section se termine, regarde ce qu'elle débloque et lance-le.
- Le bon modèle pour la tâche : un modèle moins cher pour les sections simples (lecture, recherche, mise en forme), le plus fort pour les fondations, les contrats et le code sensible.
- Au plus **4 sous-agents en même temps** (coût en jetons, et ta capacité à tout vérifier). Au-delà, les sections prêtes attendent leur tour, la plus bloquante d'abord.
- Une section marquée « session à part » (plusieurs heures, ou l'utilisateur veut la suivre) : propose à l'utilisateur de l'ouvrir dans sa propre session, avec une copie de travail séparée (worktree) si c'est un dépôt git. S'il ne veut pas, ou si ton outil ne permet pas d'ouvrir une session, elle part chez un sous-agent comme les autres. Hors git, elle compte comme la section en cours : rien d'autre ne tourne en même temps.
- Pendant que les sous-agents travaillent, tu fais ce qui est à toi : les sections « moi », la préparation des ✋, la relecture de ce qui revient. Ne refais jamais le travail d'un sous-agent en cours.

### Lancer une section chez un sous-agent

1. Passe-la à `[~]` dans le plan, avec « lancée le JJ/MM HH:MM ».
2. Lance-la avec l'outil Agent. Dans un dépôt git, ajoute `isolation: "worktree"` : chaque sous-agent a sa copie et sa branche, et personne ne marche sur le travail des autres. **Hors git, pas de parallèle** : deux sous-agents dans le même dossier s'écrasent sans bruit. Avant la V1, propose à l'utilisateur de faire du dossier un dépôt git local (`git init` et un premier commit : rien n'est envoyé nulle part). S'il refuse, ou si c'est impossible, les sections partent chez un sous-agent **une à la fois**, et tu prépares les dépendances avant. Tout ce qui suit suppose un dépôt git, sauf les passages marqués « hors git ».
3. Le brief du sous-agent contient tout, car il ne voit pas la conversation :
   - le chemin du plan, le numéro de sa section, et l'ordre de relire le plan et ses « Décisions déjà prises » avant tout ;
   - les fichiers qu'il a le droit de toucher (« Touche »), et l'interdiction de toucher les autres, les fichiers communs, le plan et la FDR ;
   - pour du code : le chemin de la fiche d'architecture, sa brique, les contrats à respecter, et l'interdiction de changer un contrat, d'ajouter une dépendance ou de sortir de sa brique (s'il pense qu'il le faut, il s'arrête et le dit dans son rapport : c'est le chef de chantier qui tranche, pas l'utilisateur) ; hors code : le contrat à respecter, s'il y en a un ;
   - le chemin de la spec et les scénarios de sa section ; l'interdiction de modifier la spec et le dossier `bancs/` (un banc rouge se corrige dans le produit ; s'il pense qu'un scénario est faux, il s'arrête et le dit) ;
   - la règle anti-invention : un outil ou une commande qui échoue se signale dans le rapport, jamais de résultat supposé ;
   - avant de rendre : la passe « plus court » (méthode §3), puis les tests relancés ;
   - comment tester : la commande de la suite complète et le compteur attendu. Exception : si la suite utilise un port, une base de test ou un autre élément partagé, il ne lance que les tests de sa section, et toi seul lances la suite complète à la fusion, pour que les sous-agents ne se gênent pas. Dis aussi comment avoir les dépendances dans son worktree neuf (qui n'a ni `node_modules` ni environnement Python) : soit tu les as préparées, soit il réinstalle celles déjà déclarées dans le projet (`npm ci`, ou `pip install -r …` dans un environnement virtuel créé dans son worktree, jamais dans le Python global), ce qui lui est permis ;
   - les exceptions aux garde-fous accordées au brief ne passent pas aux sous-agents : c'est toi qui fais ces actions, à la fusion ;
   - ce qu'il ne fait jamais : rien de ✋ (mail, publication, paiement, mise en ligne, suppression de données ou de fichiers hors de « Touche », téléchargement (sauf la réinstallation des dépendances déjà déclarées), génération payante), aucun commit sur la branche principale, aucun push, aucune autre installation sans accord, aucun secret lu ;
   - ce qu'il doit faire à la fin : **commiter tout son travail sur la branche de son worktree**, sinon il n'y a rien à fusionner (hors git : pas de commit, il laisse ses fichiers de « Touche » écrits et le dit dans son rapport) ;
   - ce qu'il rend : ce qui est fait, les fichiers modifiés, le compteur de tests avant et après, les lignes avant et après la passe « plus court », les surprises, ce qui n'est pas vérifié.

### Quand un sous-agent rend sa section

Son rapport n'est pas une preuve. Pour chaque section qui revient :

1. Lis le diff, pas seulement le résumé. Pour du code, vérifie qu'il reste dans sa brique, qu'aucun contrat n'a bougé et qu'aucune dépendance n'est apparue. Sinon, tranche toi-même : garde le changement et mets la fiche à jour s'il est meilleur, refuse-le sinon. Ne remonte à l'utilisateur que ce qui change l'approche validée, coûte de l'argent, ou change un scénario de la spec ou un cas de banc. Hors git (une section à la fois), relis les fichiers de « Touche » : c'est ton diff ; puis, au lieu de fusionner et de commiter, applique toi-même les changements aux fichiers communs et passe au point 3.
2. Fusionne-la (une branche de worktree à la fois), puis applique toi-même les changements aux fichiers communs, et **commite le tout** : un nouveau worktree part du dernier commit, et sans ce commit les sections suivantes ne verraient ni la fondation ni le contrat.
3. **Relance TOUTE la suite de tests après chaque fusion**, pas seulement les tests de la section. Chaque critère a son test, et chaque bug trouvé devient un test qui reste dans la suite.
4. Applique la boucle d'une étape (méthode §3) : effets de bord, relecture indépendante si c'est sensible (par un autre agent que celui qui a construit), alignement sur la spec (écarts code ↔ scénarios), vérification par un vrai retour d'outil.
5. Coche les critères un par un, remplis « Notes » avec la preuve (compteur, chemin, capture), passe la section à `[x]`, coche la FDR, et mets à jour la fiche d'architecture si la section l'a fait évoluer (journal des décisions compris) ainsi que la spec (scénarios marqués prouvés, ou changés avec l'accord de l'utilisateur). **Toi seul écris le plan et la FDR** : jamais deux écritures en même temps.
6. Regarde tout de suite ce que cette section débloque, et lance-le.

Pas de compte rendu entre deux sections non ✋ : le plan est le compte rendu. Si un travail long tourne en fond, dis en une ligne ce qui tourne et quand tu reprends.

### Arrêts

- **Section ✋** : prépare tout ce qui peut l'être (aperçu du mail, montant exact, commande prête), demande en 1 à 3 gestes, et pendant ce temps laisse tourner tout ce qui n'en dépend pas.
- **Imprévu qui change le plan** (une section impossible, un choix que le brief ne tranche pas, un coût non prévu, un contrat qui ne tient pas, un scénario de la spec ou un cas de banc qui doit changer) : note-le dans la section, arrête seulement les sections qui en dépendent, laisse les autres continuer, et remonte la question quand tout ce qui peut avancer a avancé, avec ta recommandation.
- **Conflit à la fusion** (deux sections ont touché la même chose malgré le plan) : fusionne la première, relance la seconde chez un sous-agent sur la version fusionnée (garde sa branche d'origine tant que la relance n'est pas fusionnée : elle sert de modèle), et corrige « Touche » dans le plan pour la suite.
- **Échec répété** (le même test rouge après 3 essais de correction) : marque la section `[!]` avec la cause, laisse tourner les sections indépendantes et signale-le.

Ne jamais : sauter une section ✋, cocher une section sans preuve, faire confiance au rapport d'un sous-agent sans avoir vu le diff et la suite de tests, lancer deux sections sur le même fichier ou la même ressource exclusive, élargir le chantier en cours de route (une idée nouvelle va dans la FDR, pas dans le plan).

## 4. Finir

Quand toutes les sections sont `[x]` (ou `[!]` signalées), la dernière section vérifie le « fini quand » sur la version entièrement fusionnée. Passe le plan à `Statut : fini`, nettoie les worktrees déjà fusionnés, sans forcer (jamais `--force` : du travail non commité y serait perdu), puis suis la fin de chantier de la méthode (méthode §8 : FDR, passation qui pointe vers le plan, leçons). Résume : ce qui marche, avec la preuve, ce qui reste (`[!]`, ✋ en attente), le lien vers le plan, et une estimation du temps gagné par le parallèle.

## Reprendre un plan

Dans une nouvelle session ou après une compaction : relis le plan, puis regarde les sections `[~]`. **Après une compaction**, la session continue : les sous-agents lancés peuvent encore tourner, alors attends leurs rapports avant de relancer quoi que ce soit. Ne devine pas : regarde l'état de chaque sous-agent avec ton outil de suivi des tâches. Seul celui qui est terminé ou arrêté sans avoir rendu se traite comme ci-dessous. **Dans une nouvelle session**, vérifie d'abord que l'ancienne est fermée et qu'aucune section « session à part » ne tourne encore ; sinon, attends ou demande. Ensuite seulement, considère ses sous-agents comme arrêtés, et regarde ce qu'ils ont laissé (branches et worktrees restants, commits, fichiers, et `git status` dans chaque worktree). Une section `[~]` qui a laissé un travail commité se vérifie et se fusionne comme au §3. S'il reste du travail non commité dans un worktree, ne supprime rien : récupère-le (commite-le sur sa branche, puis vérifie-le) ou demande. Une section qui n'a vraiment rien laissé repart de zéro, après nettoyage de son vieux worktree, sans forcer. Dans un dossier hors git (sections une à la fois), relis les fichiers de « Touche » de la section `[~]` : reprends à partir de ce qui est écrit, ou demande, sans rien supprimer. Ensuite, relance tout ce qui est prêt, comme au §3.
