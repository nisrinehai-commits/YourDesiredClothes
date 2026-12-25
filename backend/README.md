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
- `GET /api/v1/drops/latest/products` — newest publicly visible drop and its products
- `GET /api/v1/delivery-zones` — active cities, customer fees, and estimated delivery days
- `POST /api/v1/orders` — validate an authenticated cash-on-delivery order, snapshot its terms/address/prices, and reserve available pieces atomically
- `GET /api/v1/orders/{orderNumber}` — read a customer's own order confirmation
- `POST /api/v1/admin/products` — create a draft or publish a product (ADMIN role)
- `GET`, `PUT`, `DELETE /api/v1/admin/products/{id}` — edit or archive a product (ADMIN role)
- `POST /api/v1/admin/products/images` — validate and upload a product photo to Cloudinary (ADMIN role)
- `GET`, `POST /api/v1/admin/drops` — list or prepare drops (ADMIN role)
- `PUT /api/v1/admin/drops/{id}` — edit a draft or future scheduled drop (ADMIN role)
- `POST /api/v1/admin/drops/{id}/publish` — publish immediately (ADMIN role)
- `POST /api/v1/admin/drops/{id}/cancel-schedule` — return a future scheduled drop to draft (ADMIN role)
- `GET`, `POST /api/v1/admin/delivery-zones` — list all zones or add a city (ADMIN role)
- `PUT /api/v1/admin/delivery-zones/{id}` — update delivery fees, range, and active state (ADMIN role)
- `GET /actuator/health` — service health
- `/swagger-ui.html` — interactive API documentation
- `/api-docs` — OpenAPI JSON

The API uses Flyway for schema changes. Hibernate validates mappings and never creates or alters the schema. Login failures are counted per account and trigger a 15-minute lock after five consecutive failures.

Delivery is free from three pieces, or from two pieces when the item subtotal reaches 300 DH. The API calculates this from current prices and the configured active city; client totals are estimates only. A successful order stores the accepted CGV version and timestamp. WhatsApp notification is not part of this increment.

### Local admin setup

Create an account through the app first, then promote that account locally with PostgreSQL:

```sql
UPDATE customer_account SET role = 'ADMIN' WHERE email = 'your-admin-email@example.com';
```

Restart the app session by signing out and back in. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for photo upload. Keep the API secret on the backend only.

