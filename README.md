# Ken Flores, portfolio d'ingénieur

**Site : [ken38420.github.io/kenflores](https://ken38420.github.io/kenflores/)**

**Entreprises : [KBE, bureau d’études mécanique indépendant](https://ken38420.github.io/kenflores/entreprises/)** : [conception d’outillages](https://ken38420.github.io/kenflores/entreprises/conception-outillages/), [mises en plan de tôlerie et de mécano-soudure](https://ken38420.github.io/kenflores/entreprises/mise-en-plan-tolerie-mecano-soudure/), [tableaux de bord Power BI](https://ken38420.github.io/kenflores/entreprises/tableaux-de-bord-power-bi/), [dossiers premier article EN 9102](https://ken38420.github.io/kenflores/entreprises/dossier-premier-article-en-9102/).

Étudiant-ingénieur Arts et Métiers à l'ECAM LaSalle Lyon (promotion 2027) : conception mécanique, qualité et industrie du futur, avec un semestre d'ingénierie aérospatiale au Politecnico di Milano. Stage de fin d'études en qualité industrielle en 2027.

![Aperçu du site](assets/apercu.jpg)

## Ce qu'on y trouve

- **7 projets**, chacun sur sa propre page avec une adresse partageable : quille de télécabine (Expleo), châssis de Formula Student, AuraFlow, habitat de ballon stratosphérique GEM-GCR (PoliSpace), mât rotor d'hélicoptère, ouvrages en acier, KBE.
- **Un semestre à Milan** : quatre cours d'ingénierie aérospatiale et leurs projets.
- **Parcours et compétences** : frise formation / expériences, outils avec l'endroit où je m'en suis servi.

## Direction artistique

« Pièce », la même que les pages Entreprises : en-têtes en bleu vif uni (#1D3BEA), fond blanc, boutons blancs sur le bleu, police Red Hat Display hébergée sur le site (aucune police chargée chez un tiers). En tête de page, la vraie vue éclatée de l'habitat GEM-GCR, en trait blanc. **En arrivant sur l'accueil**, les sept projets tournent en maquettes 3D autour du nom au fil du défilement, puis se rangent en vitrine juste avant la section Projets. Ce sont des maquettes simplifiées, modélisées en code d'après les schémas et les cotes des projets (pas les fichiers CAO d'origine), rendues avec [Three.js](https://threejs.org) r170 (licence MIT), embarqué dans `assets/js/vendor/`. Sans WebGL 2, sur un écran trop bas, avec « réduire les animations » ou si le chargement échoue, le haut de page reste la vue éclatée GEM-GCR en dessin.

Le site a un seul thème, clair, et respecte la préférence « réduire les animations ».

## Organisation

Aucun outil de build : GitHub Pages sert les fichiers tels quels.

| Fichier | Rôle |
| --- | --- |
| `entreprises/` | Pages commerciales de KBE : une page par offre, réalisations, demande de devis, mentions légales |
| `assets/css/accueil.css`, `assets/js/accueil.js` | Accueil Entreprises, direction « Pièce » : une pièce 3D (Three.js) montrée de cinq façons, une par offre |
| `assets/css/piece.css` | Couleurs et police de la direction « Pièce », chargé après `site.css` (portfolio) ou `entreprises.css` (pages Entreprises) |
| `assets/css/piece-portfolio.css` | Ce qui est propre au portfolio dans la direction « Pièce » : héros, tuiles, frise |
| `assets/css/entreprises.css`, `assets/js/devis.js`, `assets/js/solides.js`, `assets/js/tableau.js`, `assets/js/releve.js`, `assets/js/amdec.js`, `assets/fonts/` | Styles, formulaire, démos à manipuler (posage et chape en 3D, tableau de bord, relevés, AMDEC) et police de ces pages |
| `sitemap.xml` | Liste des pages pour les moteurs de recherche, à compléter à chaque nouvelle page |
| `index.html` | Tout le contenu, découpé en vues (`data-view`) ; l'ancre de l'URL choisit la vue affichée |
| `assets/css/site.css` | Styles et tokens de couleur (clair, sombre, bandes de nuit) |
| `assets/js/site.js` | Navigation entre vues, vue éclatée, visionneuse d'images, copie de l'adresse |
| `assets/js/orbit.js` | Héros 3D de l'accueil : maquettes des projets, défilement, replis |
| `assets/img/`, `assets/video/` | Visuels tirés de mes rapports de stage et de projet |

Pour ajouter un projet, voir le commentaire en haut de `index.html`.

## Skills Claude utilisés

Le site a été retravaillé avec Claude Code et des skills de design, rangés dans [`.claude/skills`](.claude/skills/README.md) (non publiés sur le site).
