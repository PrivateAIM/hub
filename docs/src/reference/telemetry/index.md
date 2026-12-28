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
- **Redis** (optional) — realtime entity events, cached event statistics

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
| `GET` | `/events/@stats` | Count events per group or time bucket, see [Event statistics](#event-statistics) |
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
under `data`. `GET /events`, `GET /events/@stats` and `GET /events/:id` advertise the endpoint's queryable vocabulary at
`meta.schema`; `POST /events`, `DELETE /events/:id` and `POST /logs` carry `meta: {}`.

The event vocabulary is deliberately narrow: filterable on `scope`, `name`, `refType`, `refId`,
`realmId` and `createdAt` (ranges only); sortable on `createdAt` only, with `createdAt DESC` as the
default. Any other filter key, and a value the filter cannot read, answers 400 in both dialects. A
sort parameter that decodes to nothing falls back to newest-first rather than to no
ordering at all. Events are append-only, so `updatedAt` always equals `createdAt` and is neither
filterable nor sortable.

### Find the events of an entity

An event carries a `references` list: one `{ refType, refId }` row per entity it touches,
including the event's own `refType` / `refId`. `GET /events` leaves the list out unless asked for with
`include=references`. Filter across it with the `references.` prefix. Both keys of one `and` must
match the **same** reference, so a node id never matches as a project:

```
GET /events?filter=and(eq(references.refType,'node'),eq(references.refId,'<node id>'))
GET /events?include=references&filter=eq(references.refId,'<analysis id>')
```

An event with several matching references is listed once and counted once in `meta.total`. The
read scope still applies first: a reader only ever finds events of the realms their `event_read`
grant reaches, whatever the filter names. Events stored before references existed have none, so a
`references.` filter does not find them; use `refType` and `refId` there. The event of a node joining a project belongs to the
project's realm, so the node's own realm does not find it when the project is another realm's.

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

### Event statistics

`GET /events/@stats` answers grouped counts instead of rows. It takes three parameters and ignores
every other one:

| Parameter | Value |
|-----------|-------|
| `filter` | The same filter as `GET /events`, `references.` keys included. With a bucket it must carry a lower bound on `createdAt` (`gte` or `gt`) that is not nested in an `or` or a `not`; without an upper bound the window ends now. |
| `group` | Any of `scope`, `name` and `refType`. To count over time, first `bucket(createdAt,hour)`, `bucket(createdAt,day)` or `bucket(createdAt,month)`. Buckets are UTC. |
| `aggregate` | `count` |

```
GET /events/@stats?filter=and(gte(createdAt,'2026-12-09T00:00:00.000Z'),eq(references.refType,'node'),eq(references.refId,'<node id>'))&group=bucket(createdAt,day),scope,name&aggregate=count
```

```json
{
    "data": [
        { "createdAt": "2026-12-11T00:00:00.000Z", "scope": "entity", "name": "updated", "count": 1 }
    ],
    "meta": {
        "from": "2026-12-09T00:00:00.000Z",
        "to": "2026-12-15T10:30:00.000Z",
        "bucket": "day",
        "total": 1,
        "retentionDays": 7,
        "schema": {}
    }
}
```

- `createdAt` of a row is the start of its bucket. Only buckets that hold events are listed, so a
  chart fills the gaps between `meta.from` and `meta.to` with zeros.
- `meta.from` is the lower bound moved back to the start of its bucket. The filter itself is not
  moved: a lower bound inside a bucket leaves that bucket partly counted. Send the start of a
  bucket; a bound that moves with every request also never hits the cache.
- `meta.total` counts every event the filter admits **without** its `createdAt` window.
- Without a bucket the answer has one row per group and no window: rows carry no `createdAt`, `meta` no
  `from`, `to` and `bucket`, and `meta.total` is the sum of the rows. A range on `createdAt` is optional
  then and filters like any other key.
- `meta.retentionDays` is `EVENT_RETENTION_DAYS` (`0` for forever).
- `meta.schema` (shortened above) describes the filters, groups and aggregates.

These requests answer 400, the message names the rule:

| Request | Message |
|---------|---------|
| No `group` | `The query must group by at least one key.` |
| A time bucket that is not the first group | `The first group must be bucket(createdAt, hour\|day\|month).` |
| A bucket without a lower bound on `createdAt` | `The filter must carry a lower bound on createdAt.` |
| No `aggregate=count` | `The query must aggregate count.` |
| More than 744 buckets (31 days of hours) | `The window spans more than 744 buckets.` |
| A window past the retention | `The window reaches back past the event retention of 7 days.` |

With a retention of 7 days, hour buckets may start up to 7 x 24 hours back, day buckets on the day
7 days back. The retention sweep may already have removed part of that first day. A month bucket
starts on the first of its month, so that day has to be inside the retention as well.

The read needs the same permission as the list (`event_read` or `event_delete`) and counts only the
events its caller can list. The one exception is a grant whose policy has to be checked event by
event: the list applies it, the statistic then counts nothing. An answer is kept for up to a minute
per caller, in Redis when it is configured and per replica otherwise; `meta.total` may be up to two minutes old.

Two surfaces stay outside the `{ data, meta }` contract:

| Endpoint | Shape |
|----------|-------|
| `GET /` | `{ version, timestamp }` — service metadata, flat |
| `DELETE /logs` | `null` (202), flat |

::: warning `GET /logs` and `DELETE /logs` need a grant of every realm
A log names no realm, so a grant limited to one cannot be applied to it. Reading needs `log_read`
or `log_delete`, deleting needs `log_delete`, each at `realm_scope: any` and without a policy that
depends on the row. Any other grant answers `403`. The built-in `admin` role and the `system`
client qualify. Analysis logs are read through server-core (`GET /analysis-logs`,
`GET /analysis-node-logs`), which checks the caller against the analysis.
:::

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
