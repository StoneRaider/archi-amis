---
name: bibliotheques-ui
description: Catalogue des bibliothèques de composants d'interface (web et mobile) et d'animation où piocher quand on crée ou refait un site, une web app ou une appli téléphone. À consulter avant de coder à la main un bouton, une carte, un fond animé, une page tarifs ou un écran mobile, pour proposer des composants existants plutôt que la moyenne d'internet. Se combine avec le skill impeccable (la « recette ») : ici ce sont les « ingrédients ». Déclencheurs : « bibliothèques d'UI », « pioche un composant », « fais plus joli que la moyenne ».
---

# Bibliothèques d'UI : où piocher

D'après une vidéo de Shubham Sharma, « Vos apps IA ont l'air cheap ? Voici la solution » (YouTube LZjwk2rRbK0), complétée ensuite pour le mobile.

## Règle d'or
- **Base sobre** (shadcn/ui ou Fluid Functionalism, ou Ionic sur mobile) + **un ou deux éléments forts** (Magic UI, Aceternity, React Bits, Uiverse, Rare UI). Jamais une page entière de trucs qui bougent.
- Pour chaque besoin, propose **A** (ce que l'utilisateur a demandé) et **B** (un composant pioché ici) avec le lien de démo.
- Vérifie la licence sur la page du composant avant de l'utiliser dans un projet client (certaines pièces sont payantes ou « Pro »).

## D'abord, regarder la pile technique du projet
Lis le projet avant de proposer : React ou pas ? Tailwind ou pas ?
- **Utilisables sans React** (HTML/CSS/JS pur) : Uiverse, GSAP, Motion (version JS), Ionic (composants web), Framework7.
- **Réservés à React** (Next.js, Vite + React) : shadcn/ui, Fluid Functionalism, Magic UI, Aceternity UI, React Bits, la plupart de 21st.dev. Pour un projet sans React : s'en servir comme **modèle visuel** (lire le code, le transposer en HTML/CSS), ou proposer de passer à React si le projet s'y prête.

## Composants web (les ingrédients)
| Bibliothèque | Lien | Style | Pile | Quand la prendre |
|---|---|---|---|---|
| shadcn/ui | https://ui.shadcn.com | Sobre, ultra répandu | React + Tailwind | Base solide ; mais c'est le look « par défaut » des IA |
| Fluid Functionalism | https://www.fluidfunctionalism.com | Sobre, micro-interactions fluides | React | Base très propre |
| Magic UI | https://magicui.design | Animé, « funky » | React + Tailwind + Motion | Un élément vivant (texte qui brille, bordure animée) |
| Aceternity UI | https://ui.aceternity.com | Spectaculaire, blocs et pages entières | React + Tailwind | Un héros ou une section qui marque |
| React Bits | https://reactbits.dev | Effets rares (texte électrique, carrousels circulaires) | React seulement | Une signature visuelle |
| Uiverse | https://uiverse.io | Petits éléments communautaires (boutons, interrupteurs, chargeurs) | **HTML/CSS pur** (aussi Tailwind) | Le bouton ou le détail qui fait la différence, copier-coller direct |
| Rare UI | https://www.rareui.com | Décalé, introuvable ailleurs | À vérifier composant par composant | Un composant original précis |
| 21st.dev | https://21st.dev | Marché de composants (fonds, pages tarifs, fonctionnalités) | Surtout React ; gratuit et payant | Chercher un bloc tout fait par mot-clé |

Installation typique côté React : `npx shadcn@latest add <url-du-composant>` (Magic UI, Aceternity, React Bits et 21st.dev donnent cette commande sur chaque page).

## Animation (les épices)
| Bibliothèque | Lien | Usage |
|---|---|---|
| GSAP | https://gsap.com | Animations au défilement (ScrollTrigger), effets de texte, parcours d'accueil ; marche en JS pur via CDN |
| Motion | https://motion.dev | Concurrent de GSAP ; JS pur ou React ; animations d'interface |

## Mobile (téléphone)
- **A. Ionic Framework** (https://ionicframework.com) : composants web au rendu iOS / Android natif, utilisables **sans React** dans une page HTML (CDN `@ionic/core`), donc aussi pour une PWA. Plus tard, **Capacitor** emballe la même appli pour les stores. Recommandé.
- **B. Konsta UI** (https://konstaui.com) : composants iOS / Material en Tailwind, plus légers et plus modernes à l'œil, mais pour React, Vue ou Svelte.
- Appli native en React Native / Expo : **React Native Reusables** (l'équivalent de shadcn/ui pour le mobile).
- Le skill **impeccable** couvre aussi les écrans natifs iOS / Android (`/impeccable adapt` pour passer au téléphone).

## Skills associés (les recettes)
- `impeccable` (livré avec ce kit : `/impeccable shape`, `critique`, `audit`, `polish`…) : vocabulaire de designer, fichier DESIGN.md, détection du « look IA ».
- UI Skills (https://www.ui-skills.com) : catalogue d'autres skills de designers, à parcourir si besoin.
