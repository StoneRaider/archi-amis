# Archi : un assistant de travail pour Claude

Archi, c'est Claude avec une **mémoire longue sur ton PC** (le *château*), une **sphère** dans le volet de droite qui te répond à voix haute, et une **méthode de travail** qui a fait ses preuves : interroger avant d'agir, planifier, tester, passer le relais d'une session à l'autre.

Tu peux lui donner le nom que tu veux. Au premier « salut », il te demande ton prénom, « tu » ou « vous », ton métier et le nom que tu veux lui donner.

## Ce qu'il y a dedans

| Partie | Ce que ça fait |
| --- | --- |
| **Le château** (`~/Archi/`) | Ta mémoire longue en simples fichiers texte : une pièce par sujet (moi, personnes, projets, travail, méthodes, leçons, bibliothèque, enquêtes…), une feuille de route, un tableau de tâches. L'assistant le lit avant de répondre et y range ce qui doit durer. |
| **Le panneau** | Dans l'onglet Code de l'appli Claude : la sphère au-dessus du lac, la voix, le fil d'actu, les tâches en kanban, une boîte à outils (un clic écrit la commande dans la saisie), une zone où l'assistant affiche ce que tu lui demandes. |
| **Skill `archi`** | L'assistant lui-même : son ton, sa façon de lire et de ranger le château, ses garde-fous. |
| **Skill `methode-de-travail`** | Brief en 5 lignes, fiche d'architecture avant le code, un chantier par session, la boucle étape → tests → relecture, la passation. Et pour un gros chantier, la planification : il découpe en sections rangées en vagues, lance en parallèle, chez des sous-agents, toutes celles qui ne dépendent pas les unes des autres, vérifie et rassemble leur travail, et ne s'arrête que quand ta décision est nécessaire. |
| **Skill `interrogatoire`** | Il te pose des questions en rafales, chacune avec sa réponse recommandée, jusqu'à ce que vous soyez d'accord. |
| **Skill `passation`** | Il résume la session pour qu'une nouvelle reprenne sans rien réexpliquer. |
| **Skill `boucles`** | Il repère ce qui revient dans ton travail et en fait des fiches d'automatisation. |
| **Skill `impeccable`** | Design d'interfaces (sites, applis, tableaux de bord, maquettes) avec un vrai parti pris, puis vérification à l'écran. Skill de Paul Bakaus, copié tel quel (Apache 2.0). |
| **Skill `preparation-chantier`** | Avant un chantier physique (bricolage, jardin, montage, impression 3D) : matériaux, phases, liste de **tout** le matériel, petit matériel compris, puis liste de courses chiffrée. |
| **Skill `bibliotheques-ui`** | Où piocher des composants d'interface et d'animation (Uiverse, GSAP, Magic UI, Aceternity, Ionic…) plutôt que coder la moyenne d'internet. |

## Nouveautés 1.5.0

- **La spec vivante** : pour un produit qui dure, l'assistant écrit une `SPEC.md` à côté de la fiche d'architecture. Elle contient le but, les règles et des scénarios en langage simple (« Quand…, et…, alors… »), chacun avec son test. Tu valides les scénarios sans lire de code. Toute modification ou réparation commence par la spec.
- **Les bancs en dur** : les cas d'essai qui fixent la qualité vivent dans un dossier `bancs/` verrouillé. L'assistant ne les modifie jamais pour faire passer un essai, et une fonction avec de l'IA passe le banc avec au moins deux modèles.
- **Aligner** : à la fin de chaque étape, un agent indépendant compare le code et les tests à la spec, et liste les écarts à corriger.
- **Ne jamais inventer un résultat** : un outil qui échoue est signalé comme un échec, jamais remplacé par une sortie supposée.

## Nouveautés 1.4.1

- **La planification entre dans la méthode de travail** : elle fait maintenant partie du skill `methode-de-travail` (§1 ter, détaillée dans le fichier `planification.md` rangé à côté). « Planifie », « fais le plan », « déroule le plan » marchent comme avant.
- **Fiche d'architecture avant le code** : pour un projet de code qui dure, l'assistant propose 2 ou 3 approches, écrit une fiche `ARCHITECTURE.md` d'une page (briques, contrats, données, décisions), te fait valider le seul choix d'architecture, puis construit sans redemander.
- **Exceptions aux garde-fous par projet** : au brief, il passe en revue les garde-fous que le chantier va rencontrer (push, mise en ligne, mail…) et te demande si tu accordes une exception sur ce projet, notée précisément (quoi, vers où, plafond). Un paiement et une suppression définitive restent toujours confirmés au moment.
- L'ancien skill `planification` n'existe plus : si tu mets à jour depuis une ancienne version, supprime le dossier `skills/planification` s'il reste, pour ne pas l'avoir en double.

## Nouveautés 1.3.0

- **Plus aucun message perdu sans le dire** : un message écrit dans le panneau pendant que l'assistant travaille est confié tout de suite à Claude (avant, le panneau le gardait dans sa propre file, qui pouvait rester bloquée et le perdre après un Stop). S'il est bloqué, il repart une fois ; bloqué deux fois, il t'attend dans la zone de saisie, avec un message.
- **Message coupé net** : une question coupée avant toute réponse dans les 4 premières secondes (l'appli qui redémarre, par exemple) est renvoyée une fois.
- **Boîte à outils** à côté du fil d'actu, en tiroirs : Site · appli (Impeccable, bibliothèques d'UI, Ionic), Chantier, Méthode. Un clic écrit la commande dans la zone de saisie, sans l'envoyer.
- **Deux skills de plus** : `preparation-chantier` et `bibliotheques-ui`.

## Nouveautés 1.2.0

- **Monuments en briques** dans le panneau : la sphère aspire le monument pendant que l'assistant réfléchit, et en recrache un autre à la réponse.
- **Mode Entrée** : une demande « ouvre une nouvelle session » écrite dans le panneau est placée dans la zone de saisie ; tu n'as plus qu'à appuyer sur Entrée.
- **Skill Impeccable** (design d'interfaces : sites, applis, tableaux de bord), de Paul Bakaus, ajouté tel quel sous licence Apache 2.0 : voir `assistant-archi/skills/impeccable/ORIGINE.md`.
- **Méthode de travail** : nouvelle partie « Questions et études : dire ce qui manque ». Avant de conclure, l'assistant cherche les hypothèses muettes, pose la question si toi seul as la réponse, ou signale ce qui manque.

## Installer

Il faut l'appli **Claude** (Windows, macOS ou Linux), connectée à ton compte, avec l'onglet **Code**.

### Depuis GitHub, dans l'appli Claude (le plus simple)

1. Onglet **Code**, puis clique sur **+** à côté de la zone de saisie.
2. **Plugins**, puis **Add marketplace**, et colle : `StoneRaider/archi-amis`
3. **Add plugin**, puis choisis **assistant-archi**.

### Depuis GitHub, dans un terminal (si Claude Code est installé en ligne de commande)

```
claude plugin marketplace add StoneRaider/archi-amis
claude plugin install assistant-archi@archi-amis
```

### Depuis le ZIP

1. Extrais le ZIP dans un dossier qui restera en place (par exemple `Documents/archi-amis`). Le plugin est lu **depuis ce dossier** : ne le supprime pas et ne le déplace pas ensuite.
2. Dans l'appli : **+**, **Plugins**, **Add marketplace**, et donne le chemin du dossier extrait. Ensuite **Add plugin**, puis **assistant-archi**. Dans un terminal, c'est :

```
claude plugin marketplace add "<chemin du dossier extrait>"
claude plugin install assistant-archi@archi-amis
```

### Ensuite

1. Quitte complètement Claude, puis rouvre-le.
2. Va dans l'onglet **Code**. La sphère apparaît dans le volet de droite. Si le volet est fermé, tape `/panneau-assistant`.
3. Écris **« Archi, salut »**. Il fait connaissance, crée ta fiche et prend le nom que tu lui choisis.
4. Conseil : choisis le dossier `~/Archi` (ton château) comme dossier de travail quand tu lui parles de tes affaires.

Au premier démarrage, le château est créé dans `~/Archi` (`C:\Users\<toi>\Archi` sous Windows). Le panneau n'y écrit que les fichiers **qui manquent** : il n'écrase jamais rien.

## Ce que le kit fait, et ne fait pas

- **Aucun programme installé**, aucun réglage du système modifié, aucune donnée envoyée ailleurs que là où Claude l'envoie déjà. Tout est lisible : des fichiers Markdown pour les skills, et un module TypeScript pour le panneau (`assistant-archi/hooks/`). Exception : le skill `impeccable`. Au premier usage, il télécharge son outil depuis les versions officielles de son projet (github.com/pbakaus/impeccable) et le range dans `~/.impeccable`. Il vérifie aussi s'il existe des mises à jour et envoie par défaut des statistiques d'usage anonymes à son projet. Pour les couper : `{ "telemetry": false }` dans `~/.impeccable/config.json`. Détails dans `assistant-archi/skills/impeccable/ORIGINE.md`.
- Le panneau écrit seulement les fichiers manquants du château au démarrage, `memoire/taches.json` quand tu déplaces une carte, et sous Windows un petit fichier temporaire (`%TEMP%\assistant_archi_voix\lecture.pid`) qui sert à couper la voix.
- La voix : sous Windows, la voix française de Windows (via PowerShell) ; sous macOS, la voix « Thomas » si elle est installée, sinon la voix par défaut ; sous Linux, la voix du système s'il y en a une. Le bouton 🔊 / 🔇 la coupe.
- Les monuments : sous la sphère, un monument en briques (Chichen Itza, Colisée, Zeus, Gizeh, Poséidon, Panthéon). Quand l'assistant réfléchit, la sphère l'aspire ; quand la réponse arrive, elle recrache le suivant.
- Le mode Entrée : si tu demandes au panneau d'ouvrir une nouvelle session, il met ta phrase dans la zone de saisie de Claude au lieu de l'envoyer. Appuie sur Entrée : l'appli n'ouvre une session que pour un message tapé par toi.
- Pas de micro intégré : pour parler, utilise la dictée de Claude (ou Windows + H, ou la dictée de macOS).
- Le château est **à toi** : il reste sur ton PC et n'est synchronisé avec personne. Sauvegarde-le comme tes autres dossiers.

## Changer le nom de l'assistant

Dis-lui simplement : « À partir de maintenant, tu t'appelles Jarvis. » Il met à jour `~/Archi/config.json`, et le panneau prend le nouveau nom à la fin de sa réponse (ou avec le bouton ↻ du fil d'actu). Tu peux aussi modifier ce fichier à la main :

```json
{ "assistant": "Jarvis", "utilisateur": "Camille", "tutoiement": true }
```

## Désinstaller

```
claude plugin uninstall assistant-archi@archi-amis
claude plugin marketplace remove archi-amis
```

Le château (`~/Archi`) est **gardé**, comme le dossier de l'outil Impeccable (`~/.impeccable`). Supprime-les toi-même si tu n'en veux plus.

## Licence

MIT. Les skills `interrogatoire`, `passation` et `boucles` sont adaptés des skills de [Matt Pocock](https://github.com/mattpocock/skills) (MIT). Le skill `impeccable` est l'œuvre de [Paul Bakaus](https://github.com/pbakaus/impeccable), sous licence Apache 2.0 (texte dans `assistant-archi/skills/impeccable/LICENSE`), copié sans modification.
