# Enodeo, bureau d'études mécanique

**Site : [enodeo.fr](https://enodeo.fr/)**

Site d'Enodeo (Ken Flores, entrepreneur individuel) : [conception d'outillages](https://enodeo.fr/entreprises/conception-outillages/), [mises en plan de tôlerie et de mécano-soudure](https://enodeo.fr/entreprises/mise-en-plan-tolerie-mecano-soudure/), [tableaux de bord Power BI](https://enodeo.fr/entreprises/tableaux-de-bord-power-bi/), [dossiers premier article EN 9102](https://enodeo.fr/entreprises/dossier-premier-article-en-9102/), [appui qualité](https://enodeo.fr/entreprises/appui-qualite-8d-amdec/).

![Aperçu du site](assets/apercu-enodeo.jpg)

## Identité Enodeo

- Couleurs : bleu `#1D3BEA`, nuit `#070B1F`, encre `#0A1550` (textes), pervenche `#7F97FF`, givre `#EEF1FF` (fonds clairs).
- Police : Sora, hébergée sur le site (aucune police chargée chez un tiers). Titres en 600, textes en 400.
- Logo : un trait avec une boucle, suivi du nom en minuscules (`assets/brand/`). La même ligne à boucle ferme chaque page, juste au-dessus du pied de page nuit.
- Boutons en pilule, blancs sur le bleu.
- Slogan : « On dénoue vos problèmes. »

Le site a un seul thème, clair, et respecte la préférence « réduire les animations ».

## Organisation

Aucun outil de build : GitHub Pages sert les fichiers tels quels.

| Fichier | Rôle |
| --- | --- |
| `index.html` | Accueil : le slogan, une pièce 3D montrée de cinq façons (une par offre), les cinq offres avec leur prix de départ, les trois étapes |
| `entreprises/` | Une page par offre, calculateur de pliage, réalisations, études de cas, demande de devis, mentions légales. Les adresses n'ont pas changé : les liens déjà envoyés restent valables |
| `entreprises/index.html` | Simple renvoi vers l'accueil (l'ancien accueil était à cette adresse) |
| `assets/css/accueil.css`, `assets/js/accueil.js` | Accueil : styles, pièce 3D ([Three.js](https://threejs.org) r170, licence MIT, dans `assets/js/vendor/`) et onglets des offres. Sans WebGL, une image fixe prend la place de la pièce |
| `assets/css/piece.css` | Couleurs, police, boutons, ligne à boucle et pied de page des pages intérieures, chargé après `site.css` et `entreprises.css` |
| `assets/css/entreprises.css`, `assets/js/devis.js`, `assets/js/solides.js`, `assets/js/tableau.js`, `assets/js/releve.js`, `assets/js/amdec.js`, `assets/js/pliage.js` | Mise en page, formulaire et démos à manipuler des pages intérieures |
| `assets/brand/`, `favicon.ico` | Logos Enodeo (blanc, fond sombre, couleur) et icônes |
| `assets/fonts/` | Police Sora et sa licence (OFL) |
| `sitemap.xml` | Liste des pages pour les moteurs de recherche, à compléter à chaque nouvelle page |
| `googleaf6fbc7ef4a65761.html` | Preuve de propriété Google Search Console, à ne pas retirer (comme la balise `google-site-verification` de l'accueil) |
| `archives/portfolio/` | Ancien portfolio d'étudiant de Ken Flores, archivé : aucun lien du site n'y mène et il n'est pas indexé. Il utilise `assets/css/site.css`, `piece-portfolio.css`, `assets/js/site.js`, `assets/js/orbit.js`, `assets/img/` et `assets/video/` |

Nouvelle page : la créer dans `entreprises/`, charger `site.css`, `entreprises.css` puis `piece.css`, mettre `data-theme="light"` sur `<html>`, ajouter son fil d'Ariane JSON-LD, sa ligne dans `sitemap.xml` et son lien dans les pieds de page.

## Skills Claude utilisés

Le site a été travaillé avec Claude Code et des skills de design, rangés dans [`.claude/skills`](.claude/skills/README.md) (non publiés sur le site).
