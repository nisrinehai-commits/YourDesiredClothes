# YourDesiredClothes

Application de vente de vêtements et accessoires de seconde main. L’interface cliente est prévue en français et en anglais.

## Périmètre actuel

Ce dépôt commence par les documents produit et la conception. Le code applicatif sera ajouté dans `mobile/` et `backend/` au Sprint 2.

- Application mobile : Angular, Ionic et Capacitor (APK Android en premier).
- Interface d’administration : Angular, également compilable pour le web.
- API : Spring Boot 3 / Java 17+.
- Données : PostgreSQL, migrations Flyway.
- La commande nécessite un compte client connecté. Le panier ne réserve pas les pièces.

## Dossiers

- `docs/reference/` : cahier des charges v1.2, backlog v1.2 et CGV v0.1.
- `docs/conception/` : MCD et diagrammes UML en Markdown, PlantUML et SVG.
- `design/mockups/` : maquettes sélectionnées, code HTML et aperçus PNG.
- `mobile/` : application Angular/Ionic/Capacitor, à initialiser.
- `backend/` : API Spring Boot, à initialiser.

## Git

La branche `main` contient la base du dépôt. La branche `develop` sert d’intégration. Créer une branche courte `feature/<sujet>` pour chaque évolution et fusionner vers `develop` avant la version livrable.

Le journal cumulatif de mise en place du dépôt et des commits figure dans `docs/journal/Etapes-de-creation-du-depot.pdf`.

## Décisions en attente

- Faire valider juridiquement les CGV et compléter leurs champs entre crochets.
- Actualiser le calendrier du CDC avant de planifier les sprints.
- Dépôt GitHub public : https://github.com/nisrinehai-commits/YourDesiredClothes. Les branches `main` et `develop` suivent le dépôt distant.
