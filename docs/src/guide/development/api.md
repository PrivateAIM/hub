# API Reference

The Core API (`server-core`) exposes REST endpoints for managing all domain entities. Each service also generates Swagger/OpenAPI documentation when running.

## Base URL

```
http://localhost:3000
```

Every service listens on `PORT`, default `3000`; give each service its own port when they run on one host.

## Authentication

All endpoints (except health checks) require authentication via Authup. Include a Bearer token in the `Authorization` header:

```
Authorization: Bearer <token>
```

Storage additionally accepts a short-lived **capability token** minted by
`POST /analyses/:id/storage/token`; see [Storage capability tokens](#storage-capability-tokens).

## Response Shapes

Every entity endpoint answers with one of two envelopes. Both carry the payload under `data` and
response-scoped extras under `meta`.

### Record responses

Every single-record endpoint — `getOne`, `create`, `update`, `delete`, and the entity command
routes — wraps the record in `{ data, meta }`:

```jsonc
// GET /nodes/1f9c0b7a-...
{
    "data": { "id": "1f9c0b7a-...", "name": "node-a", "online": true },
    "meta": { "schema": { /* see Query Capability Discovery */ } }
}
```

Mutations carry the same envelope with an **empty** `meta` — `{}`, never omitted, never `null`:

```jsonc
// POST /nodes  ->  201 Created
{ "data": { "id": "1f9c0b7a-...", "name": "node-a" }, "meta": {} }
```

::: warning Breaking change
Record endpoints previously answered with the bare entity. Consumers must now unwrap `data`.
See [`@privateaim/core-http-kit`](/reference/core/core-http-kit) for the client-side migration.
:::

### Collection responses

Collections were already enveloped, so their shape is **unchanged** apart from the new optional
`meta.schema`:

```jsonc
// GET /nodes
{
    "data": [ /* ... */ ],
    "meta": { "limit": 50, "offset": 0, "total": 128, "schema": { /* ... */ } }
}
```

`total` is always present. `limit` and `offset` report the pagination the server actually applied,
so they are absent when no pagination was applied.

### Endpoints that stay flat

The governing rule: **entity-record shapes get the envelope; protocol, credential, stream and
bespoke shapes stay flat.** These endpoints answer with their own shape and never with
`{ data, meta }`:

| Endpoint | Shape | Why it stays flat |
|----------|-------|-------------------|
| `GET /` (core, storage, telemetry) | `{ version, timestamp }` | Service metadata, not a record |
| `POST /services/:id/hook` | `null` (202) | Harbor webhook protocol |
| `POST /services/:id/command` | `null` (202) | Harbor command protocol |
| `GET`/`POST` `/nodes/:id/client/credentials` | `ClientCredentials` | OAuth2 credential payload |
| `GET`/`POST` `/analyses/:id/client/credentials` | `ClientCredentials` | OAuth2 credential payload |
| `GET /nodes/:id/registry/credentials` | `RegistryCredentials` | Projection over registry + registry project, not a persisted record |
| `POST /analyses/:id/storage/token` | `{ token, expiresAt }` | Credential payload |
| `DELETE /analysis-logs` | `null` (202) | Bulk delete, nothing to return |
| `DELETE /analysis-node-logs` | `null` (202) | Bulk delete, nothing to return |
| `DELETE /logs` (telemetry) | `null` (202) | Bulk delete, nothing to return |
| `GET /buckets/:id/stream` | binary stream | `Content-Type` + attachment headers |
| `GET /bucket-files/:id/stream` | binary stream | `Content-Type` + attachment headers |
| `POST /buckets/:id/upload` | `{ data: files, meta: { total } }` | Returns *many* files — stays a **collection**, it is not a record response |
| entire `server-messenger` message surface | id list / `{ messages }` / void | No entity records at all |

## Query Capability Discovery

Every query-capable `GET` describes its own queryable vocabulary under `meta.schema` — which
`filter`, `fields`, `sort` and `include` **URL parameters** the endpoint accepts, plus the pagination
cap — so a consumer never has to read server source to build a valid query.

The description keys those parameters by their **canonical** names, which for two of them differ from
the URL spelling: `filter` is described under `filters`, `include` under `relations`, and `sort`
under `sorts`. `fields` and the pagination cap keep one name.

Collection reads advertise the full vocabulary:

```jsonc
// GET /nodes  ->  meta.schema
{
    "name": "node",
    "strict": true,
    "indexes": [["id"], ["name", "realmId"], ["online"], ["hidden"], ["clientId"], ["realmId"], ["robotId"], ["createdAt"], ["updatedAt"]],
    "fields": {
        "default": ["id", "name", "clientId", "externalName", "hidden", "type", "online", "publicKey", "robotId", "realmId", "registryId", "registryProjectId", "createdAt", "updatedAt"],
        "allowed": ["id", "name", "clientId", "externalName", "hidden", "type", "online", "publicKey", "robotId", "realmId", "registryId", "registryProjectId", "createdAt", "updatedAt"]
    },
    "filters": {
        "allowed": ["id", "name", "online", "hidden", "clientId", "realmId", "robotId"],
        "caseSensitive": null,
        "indexed": "anchor"
    },
    "pagination": { "maxLimit": 50 },
    "relations": {
        "allowed": ["registryProject", "registry"],
        "schemas": { "registryProject": "registryProject", "registry": "registry" }
    },
    "sorts": { "allowed": ["name", "updatedAt", "createdAt"], "default": null, "indexed": true }
}
```

Single-record reads advertise only the subset a record read processes — `fields` and `relations`.
The `filters`, `sorts` and `pagination` keys are **absent** (not `null`):

```jsonc
// GET /nodes/1f9c0b7a-...  ->  meta.schema
{
    "name": "node",
    "strict": true,
    "indexes": [["id"], ["name", "realmId"], /* ... */],
    "fields": { "default": ["id", "name", /* ... */], "allowed": ["id", "name", /* ... */] },
    "relations": {
        "allowed": ["registryProject", "registry"],
        "schemas": { "registryProject": "registryProject", "registry": "registry" }
    }
}
```

Mutations (`POST`, `DELETE`) describe nothing — their `meta` is exactly `{}`.

### Reading rules

- The description is the **static upper bound** — the allow-list declared by the schema, *not* an
  actor-aware view. Actor-dependent gates (the `accountSecret` field gate on registries, realm
  scoping) are deliberately **not** reflected and may still strip individual keys per request.
  A name appearing in `fields.allowed` means the query parser accepts it, not that you will get it.
- The shape is **normalized** — every described parameter carries every constraint key. **`null`
  means the constraint was never declared** and the server-side fallback applies; an **empty array
  means an explicit "nothing allowed"**. These two are easy to confuse and mean opposite things.
- Relation vocabulary is **referenced, not expanded**. `relations.schemas` names the schema
  governing each relation instead of inlining it, so dotted keys such as `filter[registry.name]`
  are discovered from the `registry` entity's own endpoints.
- The sort vocabulary is described under **`sorts`**, while the URL parameter that carries it
  stays **`sort`** (`?sort=-updatedAt`). rapiq 2.1 made `sorts` the canonical spelling on every
  developer-authored surface and `describe()` emits only that key — there is no `sort` alias in the
  description.
- `sorts.allowed` is **derived from `sorts.default`** when a schema declares only a default —
  though every hub schema now declares its sort allow-list explicitly, so what you read is what
  was declared.
- `indexes`, `filters.indexed` and `sorts.indexed` come from rapiq's schema index declarations,
  and every hub **entity** schema declares them: `indexes` lists the queryable index sequences
  (as property names, each backed by a real database index), `filters.indexed: "anchor"`
  announces anchor-mode filter enforcement and `sorts.indexed: true` index-backed sorting —
  with one narrow, documented exception for a schema-declared default, covered below.
  `indexes: null` means the schema declares none — and two live endpoints do publish it:
  `GET /analysis-logs` and `GET /analysis-node-logs` describe the VictoriaLogs-backed log
  schemas, which have no TypeORM entity (and so no database index) behind them, so their
  `meta.schema` carries `indexes: null` with both policies `false`; so does
  `GET /analyses/:id/events`, which reads server-telemetry. For a client, anchor mode
  means every and-group of a `filter` expression must contain at least one filter on a key that
  **leads** (is position 0 of) one of the `indexes` sequences; a disallowed or unanchored
  expression-dialect filter answers 400. Hub keeps every `filters.allowed` key index-leading, so
  a filter built from the allow-list is always anchored. Sorts narrow differently: with
  `sorts.indexed: true` the sort key list must equal a leftmost prefix of **one** declared
  `indexes` sequence; otherwise the whole sort parameter is **silently replaced** by the
  schema's `sorts.default` (or decodes to no ordering when none exists), with no issue in the
  parse trace. The check runs on the *client-authored* keys only: an entry whose key **and**
  direction match `sorts.default` exactly is removed first, and just the remainder must form
  the prefix. A single advertised key therefore always binds — that is the invariant. On the
  schemas that declare a default (`analysis`: `updatedAt DESC`, `masterImage`: `path ASC`,
  `event`: `createdAt DESC`), the default entry plus **one** other advertised key also binds
  through that exemption, as a two-column `ORDER BY` no declared sequence covers — e.g.
  `GET /master-images?sort=path,name` executes `ORDER BY path, name` with no `(path, name)`
  index behind it. Beyond that, a multi-key sort binds only where a declared composite has
  all its members sortable: the node junctions' status-then-age order,
  `GET /analysis-nodes?sort=approvalStatus,-createdAt` (also `executionStatus`) and
  `GET /project-nodes?sort=approvalStatus,-createdAt`. Any other key combination is dropped.
  Filters are not limited this way, and their key order does not matter: under anchor mode
  any combination binds once one key leads a declared sequence, and the database matches
  equality conditions against a composite index in any order (`nodeId` + `projectRealmId` is
  served by `(projectRealmId, nodeId)`). Sort order, by contrast, is the meaning of the sort,
  so only the declared column order binds.

### Endpoints without capability discovery

| Endpoint | Why |
|----------|-----|
| `GET /logs` (telemetry) | Decoded as an open query — its filters are dynamic VictoriaLogs labels rather than a declared vocabulary, so there is nothing to describe. This is the one query endpoint without `meta.schema`. |
| `GET /analyses/:id/client/permissions` | Proxies Authup `ClientPermission` records; no Hub-side schema exists. |
| `POST /buckets/:id/upload` | A write that answers with a collection; it advertises `total` only. |

## Error Responses

Every failure answers with the same flat object — never the `{ data, meta }` envelope:

```jsonc
{
    "statusCode": 400,
    "code": "bad_request",
    "message": "The input was rejected: 1 violation.",
    "issues": [
        {
            "type": "item",
            "code": "keyNotAllowed",
            "path": ["publicKey"],
            "message": "The key publicKey is not permitted.",
            "meta": { "parameter": "filters", "key": "publicKey" }
        }
    ]
}
```

- `code` is the semantic error code; `statusCode` is what it maps to. Branch on `code`, not on the
  message.
- `issues` is **always present**, as an array — empty when the failure carries no structured detail.
- An authorization denial answers **403** with one of `permission_denied`,
  `permission_evaluation_failed` or `permission_not_found` (the last two are Authup's evaluator
  codes, passed through verbatim).
- A request Hub makes to another service (Authup, telemetry, Harbor, …) that runs out of time
  answers **504** with `upstream_timeout`.
- A JSON request body over **1 MiB** (counted after `content-encoding` decompression) answers
  **413** with `payload_too_large` and `connection: close`, as do the per-field bounds of a
  service (e.g. a messenger message). Files are not JSON: bucket uploads are streamed
  `multipart/form-data` and are not bound by it.

### Reading `issues`

`issues` is a tree of plain-data nodes (`type: "item"` leaves, `type: "group"` nodes with their own
`issues`). It comes from two sources:

- **Payload validation** — one issue per rejected attribute, `path` naming it.
- **Query decoding** — one issue per rejected query key. **This is the only place the offending key
  appears.** A query parse collects its violations and raises a single aggregate error whose
  `message` is just a count, so a client that reads `message` alone cannot tell what to fix.

Read `code` (machine-readable) and `path` (canonical, alias-resolved position) — `message` is
human-facing text, not a contract. On a query-decode issue, `meta.parameter` names the parameter in
its **canonical** spelling (`filters`, `relations`, `sorts`), which for two of them differs from the
URL parameter the client sent (`filter`, `include`); `meta.key` echoes the raw client key.

Today a rejected query yields **one** issue, not one per bad key: the strict expression dialect
throws on the first disallowed filter key and ends the parse, while the remaining parameters prune
silently. That is Hub's decode configuration, not a protocol limit.

## Core Entities

Updates are issued as `POST /<collection>/:id` — there is no `PUT` route.
The **Shape** column tells you which envelope from [Response Shapes](#response-shapes) to expect.

### Analyses

| Method | Endpoint | Description | Shape |
|--------|----------|-------------|-------|
| `GET` | `/analyses` | List analyses | collection + `schema` |
| `GET` | `/analyses/@stats` | [Counts](/reference/core/#entity-statistics) per group or time bucket | `{ data: rows, meta }` + `schema` |
| `GET` | `/analyses/:id` | Get analysis by ID | record + `schema` |
| `POST` | `/analyses` | Create analysis | record, `meta: {}` |
| `POST` | `/analyses/:id` | Update analysis | record, `meta: {}` |
| `POST` | `/analyses/:id/command` | Run an analysis command | record, `meta: {}` |
| `POST` | `/analyses/:id/storage/token` | Mint a storage capability token (body `{ cap: string[], lifetime?: number }`) | flat `{ token, expiresAt }` |
| `GET` | `/analyses/:id/events` | The analysis' events for its participants, reduced fields ([Analysis events](/reference/core/#analysis-events)) | collection + `schema` |
| `DELETE` | `/analyses/:id` | Delete analysis | record, `meta: {}` |

### Projects

| Method | Endpoint | Description | Shape |
|--------|----------|-------------|-------|
| `GET` | `/projects` | List projects | collection + `schema` |
| `GET` | `/projects/@stats` | [Counts](/reference/core/#entity-statistics) per group or time bucket | `{ data: rows, meta }` + `schema` |
| `GET` | `/projects/:id` | Get project by ID | record + `schema` |
| `POST` | `/projects` | Create project | record, `meta: {}` |
| `POST` | `/projects/:id` | Update project | record, `meta: {}` |
| `DELETE` | `/projects/:id` | Delete project | record, `meta: {}` |

### Nodes

| Method | Endpoint | Description | Shape |
|--------|----------|-------------|-------|
| `GET` | `/nodes` | List nodes | collection + `schema` |
| `GET` | `/nodes/@stats` | [Counts](/reference/core/#entity-statistics) per group or time bucket | `{ data: rows, meta }` + `schema` |
| `GET` | `/nodes/:id` | Get node by ID | record + `schema` |
| `POST` | `/nodes` | Create node | record, `meta: {}` |
| `POST` | `/nodes/:id` | Update node | record, `meta: {}` |
| `DELETE` | `/nodes/:id` | Delete node | record, `meta: {}` |
| `PUT` | `/nodes/:id/status` | Adapter snapshot; replaces the node's components | collection, `meta: { total }` |
| `PUT` | `/nodes/:id/components/:name/status` | One component reports itself (upsert) | record, `meta: {}` |
| `GET` | `/node-components` | List node components | collection + `schema` |
| `GET` | `/node-components/@stats` | [Counts](/reference/core/#entity-statistics) per group or time bucket | `{ data: rows, meta }` + `schema` |
| `GET` | `/analysis-nodes/@stats` | [Counts](/reference/core/#entity-statistics) per group or time bucket | `{ data: rows, meta }` + `schema` |
| `GET` | `/project-nodes/@stats` | [Counts](/reference/core/#entity-statistics) per group or time bucket | `{ data: rows, meta }` + `schema` |

Both `PUT` routes are restricted to the node's own client (`403` otherwise, `404` for an unknown
node, `400` for an invalid body or name; the body is validated first). Units: `latency` in
milliseconds, `uptime` in seconds, `checksTotal` / `checksSuccessful` count the last 24 hours.
`status` is `ok`, `error` or `disabled`; `message` holds at most 1024 characters.
`uptime`, `checksTotal` and `checksSuccessful` are non-negative integers up to 2147483647, with
`checksSuccessful` ≤ `checksTotal`; a snapshot carries at most 64 components. An omitted or
`null` field keeps the stored value, except `message`, which is replaced together with `status`.
The component route takes the same fields as a snapshot entry, with `name` from the path. The Hub stamps
`reportedAt`; bodies carry no timestamps. `GET /node-components` filters on `nodeId`, `name`,
`version`, `status` and a range of `createdAt`, sorts on `name`, `version`, `updatedAt` and `createdAt`, and allows
`include=node` (`node.registry` and `node.registryProject` need the matching read permissions).
Any other include path is refused with `403`.

### Registries

| Method | Endpoint | Description | Shape |
|--------|----------|-------------|-------|
| `GET` | `/registries` | List registries | collection + `schema` |
| `GET` | `/registries/:id` | Get registry by ID | record + `schema` |
| `POST` | `/registries` | Create registry | record, `meta: {}` |
| `POST` | `/registries/:id` | Update registry | record, `meta: {}` |
| `DELETE` | `/registries/:id` | Delete registry | record, `meta: {}` |

## Storage Service

Base URL: `http://localhost:<PORT>`

### Buckets

| Method | Endpoint | Description | Shape |
|--------|----------|-------------|-------|
| `GET` | `/buckets` | List buckets | collection + `schema` |
| `GET` | `/buckets/:id` | Get bucket by ID | record + `schema` |
| `POST` | `/buckets` | Create bucket | record, `meta: {}` |
| `POST` | `/buckets/:id` | Update bucket | record, `meta: {}` |
| `DELETE` | `/buckets/:id` | Delete bucket | record, `meta: {}` |
| `POST` | `/buckets/:id/clear` | Empty a bucket (remove every file, keep the bucket) | record, `meta: {}` |
| `POST` | `/buckets/:id/upload` | Upload files to a bucket | collection, no `schema` |
| `GET` | `/buckets/:id/stream` | Stream the bucket contents as a tar | flat (binary) |

### Bucket Files

| Method | Endpoint | Description | Shape |
|--------|----------|-------------|-------|
| `GET` | `/bucket-files` | List bucket files | collection + `schema` |
| `GET` | `/bucket-files/:id` | Get bucket file by ID | record + `schema` |
| `DELETE` | `/bucket-files/:id` | Delete bucket file | record, `meta: {}` |
| `GET` | `/bucket-files/:id/stream` | Stream file contents | flat (binary) |

### Storage capability tokens

Server-core mints a token for one analysis's buckets and files; server-storage accepts it in the
`Authorization` header on `GET /buckets`, `GET /buckets/:id`, `POST /buckets/:id/upload`,
`GET /bucket-files`, `GET /bucket-files/:id` and `DELETE /bucket-files/:id`. Only the two `/stream`
routes also take it as `?dt=<token>`, and only when the token lives at most 60 seconds. Bucket
create, update, delete and clear need a login. Entry format, access rules and error statuses:
[Core API](/reference/core/#storage-capability-tokens) and
[Storage](/reference/storage/#capability-tokens).

## Telemetry Service

Base URL: `http://localhost:<PORT>`

| Method | Endpoint | Description | Shape |
|--------|----------|-------------|-------|
| `GET` | `/events` | List events | collection + `schema` |
| `GET` | `/events/@stats` | [Event counts](/reference/telemetry/#event-statistics) per group or time bucket | `{ data: rows, meta }` + `schema` |
| `GET` | `/events/:id` | Get event by ID | record + `schema` |
| `POST` | `/events` | Create event | record, `meta: {}` |
| `DELETE` | `/events/:id` | Delete event | record, `meta: {}` |
| `GET` | `/logs` | Query logs | collection, **no `schema`** |
| `POST` | `/logs` | Write a log | record, `meta: {}` |
| `DELETE` | `/logs` | Delete logs | flat (`null`, 202) |

## Swagger Documentation

The OpenAPI document of server-core, server-storage and server-telemetry is generated at build time by each
service's `build:swagger` script (`trapi generate`, written to `writable/swagger.json`). At runtime the service
serves it as Swagger UI under `/docs` (`mountSwaggerMiddleware` from `@privateaim/server-http-kit`), in every
environment except `test`:

- Core API: `http://localhost:<PORT>/docs`
- Storage: `http://localhost:<PORT>/docs`
- Telemetry: `http://localhost:<PORT>/docs`
