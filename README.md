# Products Service — Senior Developer Coding Test

Production-grade **.NET 8** Products Web API with JWT security, unit/integration tests, a React storefront, and architecture documentation for an event-driven microservices landscape.

## Repository structure

```
├── src/Products.Api/          # ASP.NET Core Web API
├── tests/
│   ├── Products.Api.Tests/           # Unit tests
│   └── Products.Api.IntegrationTests/ # Integration tests
├── frontend/                  # React + TypeScript (Vite)
├── docs/architecture.md       # Microservices architecture diagram
└── ProductsService.sln
```

## Features

### API endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| `GET` | `/api/health` | Anonymous | Health check returning `{ status: "OK" }` |
| `GET` | `/health` | Anonymous | ASP.NET health checks (includes DB) |
| `POST` | `/api/auth/login` | Anonymous | Obtain JWT bearer token |
| `POST` | `/api/products` | JWT | Create a product |
| `GET` | `/api/products` | JWT | List all products (JSON) |
| `GET` | `/api/products?colour=Red` | JWT | Filter products by colour |

### Security

JWT Bearer authentication with configurable issuer, audience, and signing key (`appsettings.json`).

Demo credentials:

| Username | Password |
|----------|----------|
| `admin` | `Admin123!` |
| `demo` | `Demo123!` |

### Tech stack

- **API**: ASP.NET Core 8, EF Core (SQLite), FluentValidation, Swagger
- **Tests**: xUnit, Moq, FluentAssertions, WebApplicationFactory
- **Frontend**: React 19, TypeScript, Vite

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/)

## Quick start

### 1. Run the API

```bash
cd src/Products.Api
dotnet run
```

Swagger UI: http://localhost:5124/swagger

### 2. Run tests

```bash
dotnet test
```

### 3. Run the React frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — the Vite dev server proxies `/api` requests to the API.

## API examples

**Health check (no auth):**

```bash
curl http://localhost:5124/api/health
```

**Login:**

```bash
curl -X POST http://localhost:5124/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin123!"}'
```

**Create product:**

```bash
curl -X POST http://localhost:5124/api/products \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Blue Chair","colour":"Blue","price":49.99}'
```

**List products by colour:**

```bash
curl "http://localhost:5124/api/products?colour=Blue" \
  -H "Authorization: Bearer <token>"
```

## Architecture

See [docs/architecture.md](docs/architecture.md) for a Mermaid diagram showing how Products integrates with Orders, Payments, Inventory, and a message broker in an event-driven architecture.

## Design decisions

- **Layered architecture** — controllers, application services, domain interfaces, infrastructure
- **Repository pattern** — persistence abstracted behind `IProductRepository`
- **Validation at the edge** — FluentValidation on request DTOs
- **Integration tests** — full HTTP pipeline via `WebApplicationFactory`
- **CORS** — configured for local React development

## Production notes

Before deploying to production:

1. Replace the JWT `SecretKey` with a strong secret from a vault
2. Use a managed database (PostgreSQL/SQL Server) instead of SQLite
3. Integrate a real identity provider
4. Add structured logging, metrics, and distributed tracing

## License

MIT
