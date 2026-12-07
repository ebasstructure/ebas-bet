# Site EBAS – Bureau d'études structure & maîtrise d'œuvre

Site statique (HTML / CSS / JavaScript), publié avec GitHub Pages sur https://ebas-ingenierie.fr.

## Pages

| Fichier | Onglet |
|---|---|
| `index.html` | Accueil (animation pinceau + bâtiment, 3 boutons) |
| `a-propos.html` | À propos |
| `bureau-etudes.html` | Bureau d'étude structure (6 domaines + images) |
| `maitrise-oeuvre.html` | Maître d'œuvre (4 piliers) |
| `realisations.html` | Réalisations |
| `contact.html` | Contact (formulaire Formspree, 2 adresses, cartes) |
| `mentions-legales.html` | Mentions légales (français uniquement) |

La navigation se fait uniquement au clic : aucune redirection ni changement de page automatique.

## Charte

- Titres : Cinzel Decorative, vert `#1B4F08`
- Sous-titres : The Seasons (police commerciale, remplacée par Playfair Display tant qu'elle n'est pas fournie), noir, gras
- Texte : Lato, noir
- Barres décoratives : bleu égyptien `#1E366D`

## Fichiers techniques

```
css/style.css        Styles (variables de couleurs et polices en tête de fichier)
js/i18n.js           Traductions FR / EN / ES (les clés data-i18n des pages)
js/main.js           Menu mobile, agrandissement des images, formulaire
js/hero.js           Animation de la page d'accueil
assets/hero.webp     Photo d'accueil ; assets/hero-sketch.webp = version « dessin technique »
assets/bet/          Images du Bureau d'étude
assets/moe/          Illustrations des piliers de maîtrise d'œuvre
```

## Langues

Boutons FR / EN / ES dans l'en-tête, choix mémorisé dans le navigateur. Le slogan « Unis pour bâtir l'art de demain » reste en français dans les trois langues. Pour modifier un texte, changer la valeur dans `js/i18n.js` **et** le texte français par défaut dans la page HTML.

## Aperçu local

```
python3 -m http.server 8000
```
puis http://localhost:8000.
