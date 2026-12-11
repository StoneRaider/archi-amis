---
name: preparation-chantier
description: "Préparer un chantier physique de l'utilisateur avant de commencer (bricolage, jardin, construction, montage, électronique, impression 3D…) : choisir les matériaux, planifier les travaux phase par phase, et en tirer la liste de TOUT le matériel pour lancer ET terminer le chantier, petit matériel compris (vis, fils, gaine, colle, outils, rechanges), chaque ligne classée déjà là / à vérifier / à acheter, puis une liste de courses chiffrée. Déclencheurs : « prépare le chantier », « qu'est-ce qu'il me faut », « liste de matériel », « liste de courses », « on va construire / monter / fabriquer… », et dès qu'un chantier physique est sur le point de démarrer."
---

# Préparation de chantier

Avant de commencer un chantier physique, tu dresses la liste de **tout** ce qu'il faudra pour le
lancer et pour le terminer. Ça vaut pour tous les chantiers : un abri dans le jardin, un meuble, un
montage électronique, un drone, une pièce imprimée en 3D.

**Pourquoi (exemple vécu, le montage d'un drone)** : toutes les pièces techniques étaient prévues, mais il
manquait le fil 20 AWG pour rallonger les fils des moteurs, les vis M3x25 de la carte de vol, un câble
d'alimentation assez long, la gaine thermo (« déjà là »… mais au garage) et le matériel vidéo. Trois
semaines de petites commandes et de montages bloqués. Causes :
1. la liste suivait les fonctions (ce qui fait voler) et pas les **liaisons** (ce qui relie deux pièces) ;
2. une ligne vague « petit matériel, environ 15 € » ;
3. « on garde la visserie », sans compter ni mesurer ;
4. le plan a changé (ESC à l'avant, plaque imprimée) sans que la liste soit refaite ;
5. « déjà là » sans dire où.

Frontière : la règle « dire ce qui manque » de `methode-de-travail` couvre les trous dans une réponse
ou une étude. Ce skill-ci couvre le **matériel** d'un chantier. Une info qui manque pour la liste
(une cote, un poids, un usage) se traite avec cette règle : la chercher, sinon demander à l'utilisateur.

## Les 6 étapes

### 0. Fixer le périmètre

En tête du fichier, trois lignes : **dans ce chantier** (jusqu'à « fini quand »), **plus tard**
(prévu mais pas maintenant : on prépare la place et les fils, on n'achète pas), **hors chantier**
(déjà possédé pour autre chose, ou sans rapport). Sans ça, la liste grossit ou oublie la fin.

### 1. Choisir les matériaux (A et B)

Pour les choix qui engagent le reste (le bois ou le métal d'un abri, la carte de vol, le filament),
montre A, au plus près de la demande de l'utilisateur, et B, ta variante, avec le prix, la durée de vie,
l'entretien et la difficulté. L'utilisateur choisit. Avant de conseiller un matériau ou un geste, lis la doc
officielle (fiche technique, notice, norme) du modèle exact. Si tu ne peux pas la lire, la ligne
porte « notice à lire » et la valeur supposée. Si tout est déjà choisi ou reçu, passe à l'étape 2.

### 2. Planifier les travaux, phase par phase

Écris les phases dans l'ordre où on les fera, de la première à la dernière, **finitions et rangement
compris**. Exemples :
- abri de jardin : implantation → fondations ou plots → plancher → ossature → bardage → toit →
  porte → finitions (lasure, joints) → nettoyage et évacuation des chutes ;
- drone : démontage → contrôle des pièces gardées → pièces imprimées → montage de la pile →
  soudures → câblage → réglages logiciels → premier essai → finitions (coque, colliers, étiquette).

La liste de matériel **découle des phases** : c'est en déroulant chaque phase qu'on voit ce qu'elle
consomme.

### 3. Pour chaque phase, passer les 8 familles

| Famille | À préciser à chaque ligne |
|---|---|
| Pièces principales | modèle exact, quantité, cotes |
| Liaisons : visserie, fixations | type (vis bois, métaux, tire-fond, boulon, écrou, rondelle, équerre, sabot, cheville), matière (inox, zingué), diamètre × longueur, quantité + marge |
| Liaisons : fils, câbles, prises | section (AWG ou mm²), longueur calculée sur le trajet réel, couleur, prises aux deux bouts |
| Consommables | colle, mastic, étain, flux, gaine thermo (diamètre), adhésif, colliers, lasure, gravier, géotextile… avec la quantité |
| Outils | ce qu'on a, ce qu'il faut acheter ou louer, et les accessoires (forets au bon diamètre, embouts, lames, pannes) |
| Mesure et contrôle | mètre, niveau, équerre, pied à coulisse, multimètre… |
| Protection | gants, lunettes, masque, bâche, ignifuge pour les LiPo… |
| Rechanges et marge | vis en plus (+10 à 20 %), fil en plus (+20 %), pièces fragiles en double (hélices, fusibles, lames) |

**Interdit** : une ligne vague du type « petit matériel », « visserie », « câbles divers ». Chaque
ligne a une quantité et ses cotes, ou elle est marquée « à mesurer » avec la mesure à faire.

### 4. Contrôle croisé, liaison par liaison

C'est l'étape qui aurait sauvé le drone. Fais la liste de **toutes les liaisons** : chaque endroit où
deux pièces se touchent, se tiennent ou se branchent. Pour chacune, réponds :

| Liaison (pièce ↔ pièce) | Comment ? (vis, colle, soudure, prise, clou…) | Quoi exactement (cotes, quantité) | Déjà là ? |
|---|---|---|---|
| moteur ↔ ESC | soudure + rallonge | fil silicone 20 AWG, 12 × 10 à 17 cm, gaine 3 mm | … |
| carte de vol ↔ cadre | 4 vis à travers la pile | M3 × longueur = somme des épaisseurs + écrou + 2 filets | … |
| montant ↔ lisse (abri) | vis ou équerre | vis bois inox 6 × 80, 4 par montant | … |

Règles :
- **Une longueur se calcule** à partir du trajet réel ou de la pile réelle (épaisseurs additionnées),
  jamais « à l'œil ». Si une cote manque, la ligne dit quelle mesure faire et avec quoi.
- **Pièce de récupération** : ce qu'on garde a-t-il encore ses liaisons ? (fils coupés trop courts,
  vis perdues au démontage, trous qui ne tombent plus en face).
- **Pièce nouvelle ou déplacée** : elle change les longueurs et les vis autour d'elle. Recalcule-les.

### 5. Inventaire : déjà là / à vérifier / à acheter

Chaque ligne a un statut :
- **déjà là** : seulement avec **où** (atelier, garage, boîte de la carte…) et **combien** ;
- **à vérifier** : l'utilisateur pense l'avoir, mais ni l'endroit ni la quantité ne sont sûrs. C'est un geste
  pour lui (aller voir, compter, mesurer), à faire **avant** de commander ;
- **à acheter** : va dans la liste de courses ;
- **à acheter si…** : ligne conditionnelle (« si la boîte n'en contient pas d'assez longues ») ; elle
  va dans la liste de courses en italique, avec la vérification qui décide.

Un colis reçu mais pas ouvert ou pas rangé, un outil qu'il « a » sans savoir où : **à vérifier**.

Cherche d'abord dans la mémoire (le château : fiches projets, inventaire, commandes passées) avant de
demander à l'utilisateur ce qu'il a.

### 6. Liste de courses

Regroupe le « à acheter » par boutique, avec le lien, le prix, la quantité, le port et le délai :
- **visserie** : compare d'office une boutique de vis à l'unité avec les grandes plateformes ;
- **électronique, modélisme** : la boutique spécialisée avec les grandes plateformes ;
- **bois, matériaux lourds** : la grande surface de bricolage ou le négoce local (livraison ou retrait,
  découpe possible) avec les grandes plateformes quand c'est pertinent ;
- **location** (gros outillage) : prix à la journée contre l'achat.

Donne le total par boutique et le total général, en deux montants : **sûr** et **si les
vérifications l'exigent**. Si un prix n'a pas pu être relevé, écris « à chercher » plutôt qu'un
chiffre inventé. Ce qui bloque une phase au début passe en premier.
L'utilisateur passe les commandes lui-même, ou Claude seulement sur son feu vert explicite.

## Sortie

Un fichier `materiel_<chantier>.md` à côté de la fiche du projet (ou dans le dossier du chantier),
avec 4 parties :
1. périmètre, puis matériaux choisis (et pourquoi) ;
2. phases ;
3. d'abord le tableau des liaisons (étape 4), puis le tableau du matériel par phase pour tout ce
   qui n'est pas une liaison (outils, consommables, protection, rechanges). Une liaison déjà
   détaillée n'est pas recopiée : une ligne « voir liaisons » suffit ;
4. liste de courses par boutique, puis « à vérifier » pour l'utilisateur.

Montre à l'utilisateur un résumé court : le nombre de lignes, ce qui est à acheter (total en euros), les gestes
« à vérifier » qu'il doit faire.

## Tenir la liste à jour

- **Le plan change** (pièce déplacée, nouvelle pièce imprimée, autre matériau) : refais les étapes 3
  et 4 pour les phases touchées, **avant** de continuer.
- **Une pièce arrive** : passe sa ligne en « déjà là » et ouvre la boîte. Les accessoires livrés
  (vis, câbles, prises) peuvent retirer des lignes à acheter.
- **Fin de chantier** : note ce qui a manqué malgré tout, et range la leçon dans le château (pièce
  `lecons`) si elle sert à d'autres chantiers.
