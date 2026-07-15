# Architecture

This document describes how the **Products API** fits into a broader event-driven microservices architecture.

## Context

The Products service is a bounded context responsible for product catalogue management. Other services consume product data asynchronously via events, while the React storefront calls the API synchronously for reads and writes.

## Diagram

```mermaid
flowchart TB
    subgraph Clients
        WebApp["React Storefront"]
        AdminPortal["Admin Portal"]
    end

    subgraph Edge
        APIGW["API Gateway"]
    end

    subgraph CoreServices["Core Services"]
        Products["Products Service<br/>(this repo)"]
        Orders["Orders Service"]
        Payments["Payments Service"]
        Inventory["Inventory Service"]
    end

    subgraph Messaging["Event Bus"]
        Broker["Message Broker<br/>(e.g. RabbitMQ / Azure Service Bus)"]
    end

    subgraph DataStores["Data Stores"]
        ProductsDB[("Products DB")]
        OrdersDB[("Orders DB")]
        PaymentsDB[("Payments DB")]
    end

    subgraph Observability
        Monitor["Monitoring & Logging"]
    end

    WebApp --> APIGW
    AdminPortal --> APIGW
    APIGW --> Products
    APIGW --> Orders
    APIGW --> Payments

    Products --> ProductsDB
    Orders --> OrdersDB
    Payments --> PaymentsDB

    Products -->|"ProductCreated / ProductUpdated"| Broker
    Broker -->|"ProductCreated"| Inventory
    Broker -->|"ProductCreated"| Orders
    Orders -->|"OrderPlaced"| Broker
    Broker -->|"OrderPlaced"| Payments
    Broker -->|"OrderPlaced"| Inventory
    Payments -->|"PaymentCompleted / PaymentFailed"| Broker
    Broker -->|"PaymentCompleted"| Orders

    Products --> Monitor
    Orders --> Monitor
    Payments --> Monitor
    Inventory --> Monitor
```

## Event flows (examples)

| Event | Publisher | Consumers | Purpose |
|-------|-----------|-----------|---------|
| `ProductCreated` | Products | Inventory, Search index | Initialise stock and catalogue visibility |
| `OrderPlaced` | Orders | Payments, Inventory | Reserve stock and start payment |
| `PaymentCompleted` | Payments | Orders | Confirm order fulfilment |
| `PaymentFailed` | Payments | Orders | Release reserved stock |

## Products service responsibilities

- Expose REST endpoints for authenticated catalogue management
- Publish domain events when products are created or updated
- Remain the system of record for product master data
- Provide an anonymous health endpoint for orchestrators and load balancers

## Security model

- **Anonymous**: `GET /api/health`, `GET /health`
- **JWT secured**: product create/list/filter endpoints
- API Gateway terminates TLS and forwards bearer tokens to downstream services

## Evolution path

1. Extract product read models to a dedicated query API backed by event projections
2. Replace in-process auth with an identity provider (Auth0, Entra ID, Keycloak)
3. Swap SQLite for PostgreSQL/SQL Server in production
4. Add an outbox pattern for reliable event publishing
