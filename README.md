# YourDesiredClothes

Application de vente de vêtements et accessoires de seconde main. L’interface cliente est prévue en français et en anglais.

## Périmètre actuel

Le dépôt contient le cahier des charges v1.2, le backlog v1.2, les décisions de conception, le squelette Angular/Ionic bilingue et le squelette d’API Spring Boot. Le catalogue et les parcours métier sont les prochains incréments; les données visibles dans l’accueil sont des exemples locaux.

- Application cliente : Angular 21, Ionic Angular 9, standalone; base Capacitor à ajouter avec le premier paquet Android.
- Interface d’administration : routes dans le même client Angular, à implémenter après le parcours MVP cliente.
- API : Spring Boot 4.2, Java 21, Maven Wrapper, OpenAPI.
- Données : PostgreSQL 18 et Flyway.
- La commande exige un compte cliente inscrite et connectée. La visiteuse peut parcourir les pièces; le panier ne réserve pas de stock.

## Démarrage local

1. Copier `.env.example` vers `.env` (les valeurs sont réservées au poste local).
2. Démarrer PostgreSQL : `docker compose up -d db`.
3. Démarrer l’API depuis `backend/` : `./mvnw spring-boot:run` (`.\mvnw.cmd spring-boot:run` sous PowerShell).
4. Démarrer le client depuis `mobile/` : `npm ci`, puis `npm start`.

Si Docker Desktop n’est pas démarré, lancer un serveur PostgreSQL 18 local sur le port 5432 avec les valeurs de `.env.example`, ou fournir `DB_URL`, `DB_USERNAME` et `DB_PASSWORD` au processus de l’API.

- API : `http://localhost:8080/api/v1/health`
- Swagger UI : `http://localhost:8080/swagger-ui.html`
- Client : `http://localhost:4200`

## Dossiers

- `docs/reference/` : cahier v1.2, backlog v1.2 et CGV v0.1.
- `docs/conception/` : MCD et diagrammes UML source/exports.
- `docs/decisions/` : décisions techniques et compatibilité des outils.
- `docs/journal/` : journal PDF cumulatif des grandes étapes et commits.
- `design/mockups/` : maquettes sélectionnées, code source et aperçus.
- `mobile/` : client Ionic/Angular.
- `backend/` : API Spring Boot.

## Git

`main` conserve les bases stables; `develop` est la branche d’intégration. Créer `feature/<sujet>` depuis `develop`, faire des commits ciblés, puis intégrer la branche vers `develop`.

## Décisions en attente

- Actualiser la section de versions techniques du cahier des charges pour refléter l’ADR-001.
- Faire relire juridiquement les CGV et compléter les champs entre crochets.
- Actualiser le calendrier CDC avant de fixer la cadence réelle des sprints.
