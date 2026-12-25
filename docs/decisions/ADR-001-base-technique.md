# ADR-001 — Base technique de la v1

- Statut : accepté pour le démarrage du MVP
- Date : 25 décembre 2026
- Décideuse : équipe projet YourDesiredClothes

## Contexte

Le cahier des charges v1.2 décrit une application cliente bilingue Angular, Ionic et Capacitor, une interface d'administration web, une API REST Spring Boot, une base PostgreSQL et des migrations Flyway. Le dépôt est vide côté code. Le poste de développement dispose de Node.js 24.13.1, Java 21 et Maven 3.10.0.

## Décision

- Front : Angular 21, Ionic Angular 9.1.x, TypeScript et SCSS; composants standalone. Le même client Angular sert l'application cliente et l'administration responsive, avec routes et autorisations distinctes. Capacitor sera ajouté avec la première livraison mobile/native.
- Runtime front : Node.js 24 LTS, avec un minimum de 24.0.0 pour Angular 21. Angular 22 est reporté tant que le poste ne dispose pas de Node 24.15.0 ou Node 22.22.3.
- API : Spring Boot 4.2.x, Java 21 LTS, Maven, API REST versionnée sous `/api`.
- Persistance : PostgreSQL 18, schéma géré par Flyway, accès via Spring Data JPA.
- Contrat API : OpenAPI et Swagger UI via springdoc-openapi 3.2.x.
- Développement local : Docker Compose pour PostgreSQL; configuration par variables d'environnement, aucun secret dans Git.
- Organisation : dépôt mono-repo avec `mobile/` et `backend/`; couches fonctionnelles côté client et modules métier côté API. Commits conventionnels, branches `feature/*`, intégration par pull request vers `develop`.

## Raisons

- Angular 21 accepte Node 24; Ionic Angular 9 prend en charge Angular 18 à 22 et recommande les composants standalone pour les nouveaux projets.
- Le cahier mentionne Spring Boot 3, mais la dernière ligne OSS 3.5 a terminé son support OSS. Spring Boot 4.2 est une ligne maintenue et reste compatible avec Java 21.
- springdoc-openapi 3.2.x prend en charge Spring Boot 4.2; sa branche 2.x est réservée à Spring Boot 3.
- PostgreSQL reste la base relationnelle demandée et ses versions 18 à 15 sont maintenues.
- Capacitor sera intégré avec le premier parcours mobile afin d'éviter de mêler la configuration native au squelette web et API initial.

## Conséquences

Le backend et le frontend doivent utiliser les plugins et dépendances adaptés à ces versions majeures. La section technique du cahier des charges devra être révisée dans la prochaine édition documentaire pour remplacer Spring Boot 3 par Spring Boot 4.2.x. Les règles métier et le périmètre utilisateur ne changent pas.

## Références officielles

- Angular — compatibilité : https://angular.dev/reference/versions
- Ionic Angular — support Angular : https://ionicframework.com/docs/angular/overview
- Ionic — guide standalone : https://ionicframework.com/docs/angular/build-options
- Spring Boot 4.2 — prérequis : https://docs.spring.io/spring-boot/system-requirements.html
- Spring Boot — versions maintenues : https://spring.io/projects/spring-boot
- Springdoc — compatibilité Boot 4 : https://springdoc.org/faq.html
- PostgreSQL — versions maintenues : https://www.postgresql.org/support/versioning/
