# Origine de ce skill

Le skill **Impeccable** (version 4.12.1) n'a pas été écrit pour ce kit. C'est l'œuvre de Paul Bakaus et des contributeurs du projet :
https://github.com/pbakaus/impeccable (site : https://impeccable.style).

Il est distribué sous **licence Apache 2.0** (texte complet dans `LICENSE`, à côté de ce fichier). La copie est intacte : aucun fichier n'a été modifié, seuls `LICENSE`, `NOTICE.md` (les mentions de tiers du projet, copiées depuis son dépôt) et `ORIGINE.md` ont été ajoutés.

Contenus de tiers inclus dans le skill : `reference/ios.md` et `reference/android.md` dérivent de « platform-design-skills » de ehmo (MIT, voir `NOTICE.md`) ; `scripts/modern-screenshot.umd.js` est la bibliothèque modern-screenshot (MIT, https://github.com/qq15725/modern-screenshot).

Au premier lancement, le skill télécharge son petit outil depuis les versions officielles du projet (github.com/pbakaus/impeccable/releases).
Vie privée : l'outil range ses fichiers dans `~/.impeccable` (et un dossier `.impeccable/` dans tes projets), vérifie de temps en temps s'il existe une mise à jour et envoie par défaut des statistiques d'usage anonymes à son projet. Pour couper les statistiques, mets `{ "telemetry": false }` dans `~/.impeccable/config.json`.

Pour la version la plus récente, voir le dépôt officiel.
