# Telemetry (server-telemetry)

The Telemetry service handles log aggregation via VictoriaLogs and event tracking via a database. It provides query and write APIs for structured logs.

## Running

```bash
# From the repo root: build every workspace, then start the HTTP server
npm run build
npm run cli --workspace=apps/server-telemetry -- start

# Database migrations: run | revert | status | generate
npm run cli --workspace=apps/server-telemetry -- migration run

# Docker
docker run -e ... ghcr.io/privateaim/hub telemetry cli start
```

`start` creates the database when it does not exist and applies pending migrations before it serves.

## Dependencies

- **Database** — MySQL, PostgreSQL, or SQLite (for event entities)
- **Authup** — OAuth2 identity provider
- **VictoriaLogs** (optional) — log storage backend
- **RabbitMQ** (optional) — AMQP message bus, to ingest logs and events from the other services
- **Redis** (optional) — realtime entity events

## Environment Variables

### Service-Specific

| Variable | Default | Description |
|----------|---------|-------------|
| `PUBLIC_URL` | `http://localhost:<PORT>` | Public URL of this service |
| `VICTORIA_LOGS_URL` | — | VictoriaLogs base URL |
| `VICTORIA_LOGS_INGESTOR_URL` | — | VictoriaLogs ingest endpoint (overrides base URL) |
| `VICTORIA_LOGS_QUERIER_URL` | — | VictoriaLogs query endpoint (overrides base URL) |
| `EVENT_RETENTION_DAYS` | `7` | Days a bus-ingested event row is kept before the sweep drops it. Stamped at ingest when the publisher supplied no `expiresAt`; `0` keeps rows forever. Events created directly via `POST /events` are never stamped. |

All VictoriaLogs variables are optional. When none is set, an in-memory log store takes the logs; they are lost on restart and not shared between replicas.

### Inherited

See [Shared Configuration](/reference/#shared-configuration) and [Database Configuration](/reference/#database-configuration).

## Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/events` | List events |
| `GET` | `/events/:id` | Get event |
| `POST` | `/events` | Create event |
| `DELETE` | `/events/:id` | Delete event |
| `GET` | `/logs` | Query logs (VictoriaLogs) |
| `POST` | `/logs` | Write logs |
| `DELETE` | `/logs` | Delete logs |
| `GET` | `/docs` | Swagger/OpenAPI documentation |
| `GET`/`HEAD` | `/livez`, `/readyz` | Anonymous liveness and readiness probes (see [Health endpoints](/guide/deployment/configuration#health-endpoints)) |

## Response Shapes

Event and log endpoints answer with a `{ data, meta }` envelope — the record (or the record array)
under `data`. `GET /events` and `GET /events/:id` advertise the endpoint's queryable vocabulary at
`meta.schema`; `POST /events`, `DELETE /events/:id` and `POST /logs` carry `meta: {}`.

The event vocabulary is deliberately narrow: filterable on `scope`, `name`, `refType`, `refId`,
`realmId` and `createdAt` (ranges only); sortable on `createdAt` only, with `createdAt DESC` as the
default. Any other filter key, and a value the filter cannot read, answers 400 in both dialects. A
sort parameter that decodes to nothing falls back to newest-first rather than to no
ordering at all. Events are append-only, so `updatedAt` always equals `createdAt` and is neither
filterable nor sortable.

### Find the events of an entity

Every event carries a `references` list: one `{ refType, refId }` row per entity it touches,
including the event's own `refType` / `refId`. The list is not in a response unless asked for with
`include=references`. Filter across it with the `references.` prefix. Both keys of one `and` must
match the **same** reference, so a node id never matches as a project:

```
GET /events?filter=and(eq(references.refType,'node'),eq(references.refId,'<node id>'))
GET /events?include=references&filter=eq(references.refId,'<analysis id>')
```

An event with several matching references is listed once and counted once in `meta.total`. The
read scope still applies first: a reader only ever finds events of the realms their `event_read`
grant reaches, whatever the filter names.

### Filter by time

`createdAt` accepts the range operators `lt`, `lte`, `gt` and `gte`. Equality, `in`, `ne` and `nin`
answer 400, and so does a value that is not a date (a bracket list such as `>a,<b` included), in
both dialects. The stored precision differs
per database (microseconds on PostgreSQL and MySQL, seconds on SQLite) while the API answers
milliseconds, so an equality on a value the API returned would silently match nothing. Negate a
range in the expression dialect (`not(gt(createdAt,...))`); the bracket form `!>` is read as a plain
`>`, the parser drops its negation.

```
GET /events?filter=and(gte(createdAt,'2026-12-01T00:00:00.000Z'),lt(createdAt,'2026-12-02T00:00:00.000Z'))
```

Two surfaces stay outside the `{ data, meta }` contract:

| Endpoint | Shape |
|----------|-------|
| `GET /` | `{ version, timestamp }` — service metadata, flat |
| `DELETE /logs` | `null` (202), flat |

::: warning `GET /logs` is deliberately schemaless
The log collection is decoded as an **open** query: its filters are dynamic VictoriaLogs labels
rather than a declared rapiq vocabulary, so there is nothing to describe. It is the one query
endpoint in Hub that carries **no** `meta.schema` — `meta` holds only `total`, `limit` and `offset`.
:::

See [API Reference](/guide/development/api#response-shapes) for the full contract and the
`meta.schema` reading rules.

::: warning Event `data` is sanitized on write
Every event row is written through one validator, on both the `POST /events` path and the AMQP
ingest path. Keys matching `/(password|secret|hash|token|credential)/i` are dropped, `diff` survives
only as a one-level map of `{ next, previous }` scalar pairs (an entry whose `previous` is absent is
dropped — that is the signature of a write-only credential column) and everything else is discarded.
Audit diffs therefore never contain `registry.accountSecret` or `registryProject.accountSecret`; the
denylist also — deliberately, fail-closed — suppresses the non-secret `bucketFile.hash`,
`analysis.buildHash` and `masterImage.buildHash` columns.
:::


## Architecture

- **LogStore port** (`core/services/log-store/types.ts`) — defines `query`, `write`, `delete` operations
- **VictoriaLogsLogStore** — production implementation with query injection protection
- **MemoryLogStore** — in-memory fallback for startup and testing
- **EventComponent** / **LogComponent** — AMQP consumers for async event and log ingestion.
  EventComponent owns retention at both ends. It stamps the window on ingest from
  `EVENT_RETENTION_DAYS` (publishers do not stamp; an explicit `expiresAt`, or
  `expiring: false`, from the publisher still wins), and it runs the sweep: expiring
  events are dropped once at start and daily at 01:00 on a fixed, non-configurable
  schedule, in bounded batches so a matured retention window never becomes one
  long-running delete.

::: warning
The telemetry service is the log writer itself, so its own logger cannot use the log component dispatcher (would be circular). It uses a `MemoryLogStore` fallback internally.
:::
