# YourDesiredClothes API

REST API for the mobile customer app and responsive admin interface.

## Requirements

- Java 21
- Maven 3.6.3+
- PostgreSQL 18 (start the root Docker Compose database)

## Run locally

From the repository root, start PostgreSQL on host port 5433:

```powershell
docker compose up -d db
```

Then run the API:

```powershell
cd backend
mvn spring-boot:run
```

Defaults are for local development only. Override `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `PORT` through environment variables. Do not commit real credentials.

## Endpoints

- `GET /api/v1/health` — application smoke endpoint
- `GET /actuator/health` — service health
- `/swagger-ui.html` — interactive API documentation
- `/api-docs` — OpenAPI JSON

The API uses Flyway for schema changes. Domain migrations will be added with the first persisted user story; Hibernate is configured to validate mappings and never create or alter the schema.

