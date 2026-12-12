# Monetrax

Monetrax is a personal finance and expense-tracking application for organizing accounts, recording transactions, and understanding cash flow. It includes a web client and a REST API, with support for recurring transactions, alerts, transaction analytics, currency conversion, and AI-assisted transaction entry.

## Features

- **Accounts:** Create and manage financial accounts, including archived accounts.

- **Transactions:** Record income and expenses, assign categories, attach line items and adjustments, and schedule recurring transactions.

- **Analytics:** Review account and transaction summaries with date-range and grouping filters, including dashboard visualizations.

- **Categories:** Use default categories or create and manage custom ones.

- **Alerts:** Configure account-related alerts and conditions.

- **AI-assisted entry:** Turn a natural-language description into a transaction. The backend integrates with Google Gemini through Spring AI; provider API keys can be managed through the application.

- **Authentication and profiles:** Register and sign in with JWT-based authentication, refresh-token support, and user profile management.

- **Currency conversion:** Uses the Frankfurter API for exchange-rate data.

## Repository layout

```
monetrax/
├── be/    # Java 21, Spring Boot REST API
└── fe/    # Nuxt 4 / Vue 3 web application
```

## Technology

**Frontend:** Nuxt 4, Vue 3, TypeScript, Nuxt UI, Pinia, TanStack Vue Query/Table, ECharts, and Unovis.

**Backend:** Java 21, Spring Boot, Spring Security, Spring Data JPA, PostgreSQL, Flyway, JWT, and Spring AI. H2 is also included for local/test-profile use.

## Prerequisites

- Java 21

- Node.js and pnpm

- PostgreSQL for the default backend profile (or use the included H2 profile)

## Getting started

Run the frontend and backend in separate terminals.

### 1. Start the backend

The default Spring profile expects PostgreSQL. From the repository root, create `be/.env` with the database connection, JWT signing secret, and local encryption passphrase:

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=monetrax
DB_USERNAME=postgres
DB_PASSWORD=your_database_password
JWT_SECRET=replace_with_a_long_random_signing_secret
LOCAL_PASSPHRASE=replace_with_a_private_random_passphrase
```

Create the database named `monetrax` (or use the database name in `DB_NAME`). Flyway applies the schema migrations on startup. Then run:

```bash
cd be
./mvnw spring-boot:run
```

On Windows, use `mvnw.cmd spring-boot:run`.

For a lightweight local run using the bundled in-memory H2 database and H2 migrations, provide the required secrets and activate the `h2` profile:

```bash
cd be
JWT_SECRET=replace_with_a_long_random_signing_secret \
LOCAL_PASSPHRASE=replace_with_a_private_random_passphrase \
./mvnw spring-boot:run -Dspring-boot.run.profiles=h2
```

The backend serves on `http://localhost:8080`. The H2 console is configured at `http://localhost:8080/h2-console` when enabled by the active profile.

### 2. Start the frontend

```bash
cd fe
pnpm install
pnpm dev
```

The Nuxt development server is normally available at `http://localhost:3000`. The frontend's API base URL is currently set in `fe/nuxt.config.ts` to `http://localhost:8080`; update `runtimeConfig.public.baseUrl` there when pointing the client at another backend.

## Useful commands

### Frontend (`fe/`)

```bash
pnpm dev       # Start the development server
pnpm build     # Build for production
pnpm preview   # Preview a production build
pnpm generate  # Generate a static site
```

### Backend (`be/`)

```bash
./mvnw spring-boot:run                 # Run using the default profile
./mvnw spring-boot:run -Dspring-boot.run.profiles=h2  # Run with H2
./mvnw test                            # Run backend tests
./mvnw package                         # Build the backend
```

## API overview

The backend exposes JSON REST endpoints, with bearer-token authentication on protected user operations. Main API areas include:

| Area | Base path | Purpose |
| --- | --- | --- |
| Authentication | `/auth` | Login, token refresh/logout, health check |
| User | `/user` | Registration and profile management |
| Accounts | `/accounts` | Account creation and retrieval |
| Transactions | `/transactions` | Transaction CRUD, line items, adjustments, recurrence, AI entry |
| Categories | `/categories` | Category management |
| Alerts | `/alerts` | Alert creation and retrieval |
| Analytics | `/analytics` | Dashboard and transaction aggregations |
| AI provider keys | `/ai/keys` | Store and manage a user's provider key |

Endpoint details and request/response schemas are documented in the backend module references under `be/src/main/java/com/monetrax/monetrax/` (for example, `transactions/README.md` and `accounts/README.md`).

## Configuration and security notes

- Keep `.env` files and real credentials out of source control. Use unique, strong values for `JWT_SECRET` and `LOCAL_PASSPHRASE` outside local development.

- The backend configuration imports an optional `.env` file from its working directory; the example above belongs in `be/.env` when launching from `be/`.

- AI-assisted transaction creation depends on a supported Gemini configuration and a provider key. The application includes endpoints for managing user API keys; configure credentials in the app as needed.

- The frontend currently points to a local backend by default. Change the Nuxt runtime configuration for other environments and configure backend CORS/security appropriately.

## Tests

Run backend tests with:

```bash
cd be
./mvnw test
```

## License

No license is currently specified in this repository. All rights remain with the copyright holder unless a license is added.