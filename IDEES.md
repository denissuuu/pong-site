# Idées d'amélioration (non appliquées)

La migration vers React est une traduction 1:1 : rien de ce qui suit n'a été mis en place.

## Performance

- **Polices hébergées sur le site** au lieu de Google Fonts. Sur mobile, la feuille Google Fonts bloque l'affichage
  pendant environ 800 ms (4G simulée) : c'est ce qui limite le score Lighthouse mobile à environ 93, avant comme après
  la migration. Héberger les fichiers `.woff2` dans `public/` (et précharger les deux graisses utilisées dans le titre)
  ferait passer le score au-dessus de 95. Cela demande de modifier la CSP (`font-src 'self'`).
- **Poids du JavaScript** : React représente environ 65 ko compressés, contre 13 ko pour tout l'ancien JavaScript.
  Le HTML étant pré-généré, l'affichage n'attend pas React (temps de blocage : 0 ms). Si le poids devenait un sujet,
  `preact/compat` réduirait ce poids d'environ 90 % sans changer le code des composants.

## Accessibilité

- **Onglets des jours (mobile)** : comme dans l'ancienne version, les onglets sont recréés à chaque changement de jour,
  donc le focus clavier est perdu après avoir choisi un jour. Garder les mêmes éléments laisserait le focus sur
  l'onglet choisi.

## Code

- Le fichier JavaScript partagé entre les deux pages s'appelle `Annonces-<hash>.js` (nom choisi automatiquement par
  Vite d'après le premier module commun). Un nom explicite (`commun-<hash>.js`) serait plus lisible.
