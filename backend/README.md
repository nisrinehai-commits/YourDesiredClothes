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
./mvnw spring-boot:run
```

Defaults are for local development only. Override `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, and `PORT` through environment variables. `JWT_SECRET` must be a Base64 encoded key of at least 32 bytes. Replace the published development fallback before deployment. Do not commit real credentials.

## Endpoints

- `GET /api/v1/health` — application smoke endpoint
- `POST /api/v1/accounts/register` — create a customer account with required legal consents
- `POST /api/v1/auth/login` — issue short-lived access and refresh tokens
- `POST /api/v1/auth/refresh` — rotate refresh token and issue new tokens
- `POST /api/v1/auth/logout` — revoke a refresh token
- `GET /api/v1/categories` — public list of active categories
- `GET /api/v1/products` — public catalogue with cumulative filters, sorting, and pagination
- `GET /api/v1/products/{id}` — public product details and non-worn gallery images
- `GET /actuator/health` — service health
- `/swagger-ui.html` — interactive API documentation
- `/api-docs` — OpenAPI JSON

The API uses Flyway for schema changes. Hibernate validates mappings and never creates or alters the schema. Login failures are counted per account and trigger a 15-minute lock after five consecutive failures.

