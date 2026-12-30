# Core API (server-core)

The Core API is the main REST service of FLAME Hub. It manages analyses, projects, nodes, registries, and master images, and coordinates workflows through AMQP messaging.

## Running

```bash
# From the repo root: build every workspace, then start the HTTP and Socket.IO server
npm run build
npm run cli --workspace=apps/server-core -- start

# Database migrations: run | revert | status | generate
npm run cli --workspace=apps/server-core -- migration run

# Docker
docker run -e ... ghcr.io/privateaim/hub core cli start
```

`start` creates the database when it does not exist and applies pending migrations before it serves.

## Dependencies

- **Database** — MySQL, PostgreSQL, or SQLite
- **Authup** — OAuth2 identity provider
- **Redis** (optional) — realtime events and the read cache
- **RabbitMQ** (optional) — AMQP message bus; without it nothing is built or distributed, because no worker receives the commands
- **Harbor** (optional) — Docker registry for analysis images

## Environment Variables

### Service-Specific

| Variable | Default | Description |
|----------|---------|-------------|
| `PUBLIC_URL` | `http://127.0.0.1:<PORT>/` | Public URL of this service |
| `HARBOR_URL` | — | Harbor connection string with credentials in the URL; at startup it creates or updates the registry named `default` |
| `TELEMETRY_URL` | — | server-telemetry URL, for the analysis log and event endpoints |
| `MASTER_IMAGES_OWNER` | `PrivateAim` | GitHub owner for master images |
| `MASTER_IMAGES_REPOSITORY` | `master-images` | GitHub repository name |
| `MASTER_IMAGES_BRANCH` | `master` | GitHub branch |
| `SKIP_PROJECT_APPROVAL` | `false` | Skip project approval workflow |
| `SKIP_ANALYSIS_APPROVAL` | `false` | Skip analysis approval workflow |
| `ANALYSIS_TEMP_SWEEP_DAYS` | `7` | Days without any analysis-node update before the TEMP bucket of a distributed analysis is cleared (0 to 3650; `0` turns the sweep off; the sweep runs only with RabbitMQ). An analysis whose nodes are all idle only has TEMP cleared, and only while its newest node update is at most 2×DAYS old. An unfinished analysis is cleared at any age; its unfinished nodes (including those that never started) are set to `stopped` on the run after storage confirmed the clear (at once if TEMP held no files), so it can no longer be resumed. Until storage confirms, every run dispatches the clear again; an analysis still unconfirmed past 2×DAYS is logged as an error and fails the run |
| `ANALYSIS_TEMP_SWEEP_SCHEDULE` | `0 2 * * *` | Cron expression of the TEMP bucket sweep |

`REDIS_CONNECTION_STRING=true` means `redis://127.0.0.1` and `RABBITMQ_CONNECTION_STRING=true` means `amqp://root:start123@127.0.0.1`.

### Inherited

See [Shared Configuration](/reference/#shared-configuration) and [Database Configuration](/reference/#database-configuration).

## Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET/POST/DELETE` | `/analyses` | Analysis CRUD (update is `POST /analyses/:id`) |
| `GET/POST/DELETE` | `/projects` | Project CRUD |
| `GET/POST/DELETE` | `/nodes` | Node CRUD |
| `GET` | `/analyses/@stats`, `/projects/@stats`, `/nodes/@stats`, `/analysis-nodes/@stats`, `/project-nodes/@stats`, `/node-components/@stats` | Count them over time or by current state, see [Entity statistics](#entity-statistics) |
| `GET/POST/DELETE` | `/registries` | Registry CRUD |
| `GET/DELETE` | `/master-images` | Master image read + delete (`POST /master-images/command` runs sync/build) |
| `GET/POST` | `/nodes/:id/client/credentials` | Read / update the node's OAuth2 client credentials (secret, name, display name) — usable by the node's own client or a `NODE_UPDATE` manager |
| `PUT` | `/nodes/:id/status` | A node's adapter reports a snapshot of the node version and its components (see [Node status reporting](#node-status-reporting)) |
| `PUT` | `/nodes/:id/components/:name/status` | A node component reports itself |
| `GET` | `/node-components` | List reported node components (filter by `nodeId`, `name`, `version`, `status`) |
| `GET` | `/nodes/:id/registry/credentials` | Read the node's own registry project (Harbor robot) credentials — accessible to the node's own client without any management permission |
| `GET/POST` | `/analyses/:id/client/credentials` | Read / rotate the analysis's OAuth2 client credentials |
| `POST` | `/analyses/:id/storage/token` | Mint a storage capability token for buckets and files of the analysis (see below) |
| `GET` | `/analyses/:id/events` | The events of the analysis for its participants (see [Analysis events](#analysis-events)) |
| `GET` | `/docs` | Swagger/OpenAPI documentation |
| `GET`/`HEAD` | `/livez`, `/readyz` | Anonymous liveness and readiness probes (see [Health endpoints](/guide/deployment/configuration#health-endpoints)) |

## Node Status Reporting

A node reports its health to the Hub, which keeps the **latest** state only. Two routes write it, both only for the node's own client (any other caller gets `403`, an unknown node `404`, an invalid body or component name `400`; the body is validated before authorization):

- `PUT /nodes/:id/status` is the adapter's snapshot. It **replaces** the node's component set. Body: optional `version` (the node's deployed version, at most 64 characters) and a non-empty, unique-by-name `components[]`. Each component carries `name` (one of `api`, `ui`, `podOrchestrator`, `storage`, `messenger`, `kong`, `idp`, `victoriaLogs`; `NodeComponentName` in core-kit), `status` (`ok`, `error` or `disabled`) and optionally `version`, `message` (at most 1024 characters), `latency` (ms), `uptime` (s), `checksTotal` and `checksSuccessful` (probe counts of the last 24 hours). A snapshot carries at most 64 components; `uptime`, `checksTotal` and `checksSuccessful` are non-negative integers up to 2147483647, and `checksSuccessful` must not exceed `checksTotal`.
- `PUT /nodes/:id/components/:name/status` is a component reporting itself. It **upserts** one row. Body: the snapshot component fields without `name`, which comes from the path (a name outside the set answers `400`).

An omitted or `null` field keeps the stored value, except `message`, which is replaced together with `status`. The Hub stamps `reportedAt` on receipt; the body carries no timestamps. The last write wins.

A report sets the node's `online` flag; a snapshot that carries a `version` also sets the node's `version`. A node is online while any of its components reported within the last 5 minutes. A scheduled job clears `online` on nodes that went silent, every minute. It changes nothing during the first 5 minutes after the Hub starts, so Hub downtime does not mark nodes offline.

`GET /node-components` is readable with the same permission as nodes. `include=node` is allowed; `node.registry` and `node.registryProject` additionally need the registry and registry-project read permissions.

On every endpoint, a relation to a registry or registry project, through `include` or a dotted `fields` key at any depth, is joined only for a caller holding that entity's read permission; without it the relation is left out and the request still succeeds. Joined registry projects are narrowed like `/registry-projects` itself: a project outside the realms the caller's permission reaches is left out of its row. A dotted `filter` or `sort` key through `registry` or `registryProject` is ignored for every caller, because the node and registry-project schemas allow no relation filters or sorts.

## Response Shapes

Every entity endpoint answers with a `{ data, meta }` envelope — the record (or the record array)
under `data`, response-scoped extras under `meta`. Query-capable `GET`s additionally advertise the
endpoint's queryable vocabulary at `meta.schema`; mutations carry `meta: {}`.

Four surfaces of this service deliberately stay **flat**, because they are protocol, credential or
bulk-delete shapes rather than entity records:

| Endpoint | Shape |
|----------|-------|
| `GET /` | `{ version, timestamp }` — service metadata |
| `POST /services/:id/hook`, `POST /services/:id/command` | `null` (202) — Harbor webhook / command protocol |
| `GET`/`POST` `/nodes/:id/client/credentials`, `GET`/`POST` `/analyses/:id/client/credentials`, `GET /nodes/:id/registry/credentials`, `POST /analyses/:id/storage/token` | credential payloads |
| `DELETE /analysis-logs`, `DELETE /analysis-node-logs` | `null` (202) |

`GET /analyses/:id/client/permissions` is a collection but carries **no** `meta.schema` — it proxies
Authup `ClientPermission` records, for which no Hub-side query schema exists.

See [API Reference](/guide/development/api#response-shapes) for the full contract and the
`meta.schema` reading rules.

## Entity Statistics

`GET /<entity>/@stats` answers grouped counts instead of rows, for the entities of the second table. They take three parameters and ignore every other one:

| Parameter | Value |
|-----------|-------|
| `filter` | The same filter as the list |
| `group` | At least one key of the table below. `bucket(createdAt,hour)`, `bucket(createdAt,day)` or `bucket(createdAt,month)` has to come first. Buckets are UTC. |
| `aggregate` | `count` |

| Endpoint | Groups besides the bucket |
|----------|---------------------------|
| `/analyses/@stats` | `buildStatus`, `distributionStatus`, `executionStatus`, `configurationLocked` |
| `/nodes/@stats` | `online`, `hidden`, `type` |
| `/projects/@stats` | none |
| `/analysis-nodes/@stats` | `approvalStatus`, `executionStatus` |
| `/project-nodes/@stats` | `approvalStatus` |
| `/node-components/@stats` | `name`, `status` |

**By current state**, without a bucket: one row per group, and `meta.total` is their sum.

```
GET /analyses/@stats?group=executionStatus&aggregate=count
```

```json
{
    "data": [
        { "executionStatus": null, "count": 40 },
        { "executionStatus": "failed", "count": 3 },
        { "executionStatus": "started", "count": 12 }
    ],
    "meta": { "total": 55, "schema": {} }
}
```

`null` is a group of its own: these analyses were never started. The order of the groups is the
database's, so `null` may also come last.

**Over time**, with a bucket: the filter needs a lower bound on `createdAt`.

```
GET /analyses/@stats?filter=gte(createdAt,'2026-12-01T00:00:00.000Z')&group=bucket(createdAt,day),executionStatus&aggregate=count
```

Rows, window, `meta` and refusals are those of the
[event statistics](/reference/telemetry/#event-statistics), except that nothing is ever pruned: there is no
`meta.retentionDays`, and a window may start at any time within the limit of 744 buckets.

- A deleted row is not counted: "created per day" means the rows that still exist. The state is the one of
  now, also in a time bucket. For what happened, count the
  [events](/reference/telemetry/#event-statistics).
- The read needs the permission of the list and counts what the caller's list shows, analyses its realm
  takes part in included. The exception is a grant with a policy that cannot become part of the database
  query, such as one that is checked analysis by analysis or one that withholds single fields: the list
  applies it, the statistic then counts nothing, participation included.
- A filter key the endpoint does not know answers 400, also in the bracket form, which the list drops.
- An answer is kept for up to a minute per caller, in Redis when it is configured and per replica
  otherwise; `meta.total` of a time bucket may be up to two minutes old.

The lists filter by `createdAt` as well, with `lt`, `lte`, `gt` and `gte` only. So do lists that filter
through a relation to one of them, for example `analysis.createdAt` on `/analysis-nodes`.

## Filtering by Stage, Creator and Node

| Filter | Endpoints | Matches |
|--------|-----------|---------|
| `buildStatus`, `distributionStatus`, `executionStatus` | `/analyses` | analyses with this status of the stage |
| `userId` | `/analyses` | analyses this user created |
| `analysisNodes.nodeId` | `/analyses` | analyses assigned to this node; with several ids, to at least one of them |
| `projectNodes.approvalStatus` | `/projects` | projects with a node of this decision; `null` for a node without one |
| `type` | `/nodes` | nodes of this type (`default` or `aggregator`) |
| `node.type` | `/project-nodes`, `/analysis-nodes`, `/node-components` | rows whose node has this type |

```
GET /analyses?filter=and(eq(distributionStatus,'executed'),eq(analysisNodes.nodeId,'<node id>'))
```

`executionStatus` is `executed` only when every node of the analysis has finished, see
[Execution Status](/guide/user/analyses#execution-status).

The `@stats` endpoints of these lists take the same filters. `analysisNodes` can only be filtered by, and only
by `nodeId`: `include=analysisNodes` is ignored. A negation such as `not(eq(analysisNodes.nodeId,'<node id>'))`
matches analyses with some other node, also when this node is assigned too. List the nodes of an analysis with
`GET /analysis-nodes?filter=eq(analysisId,'<analysis id>')`.

`projectNodes` can only be filtered by as well, and only by `approvalStatus` with `eq`, `ne`, `in` and `nin`. Unlike
above, each condition is decided over all nodes of the project, so a negation matches projects **without** such a
node, those without any node included. The projects waiting for a decision that nobody rejected:

```
GET /projects?filter=and(eq(projectNodes.approvalStatus,null),not(eq(projectNodes.approvalStatus,'rejected')))
```

Only `/projects` and `/projects/@stats` take this filter; reached from another entity (`project.projectNodes…`) it
answers 400.

## Analysis Events

`GET /analyses/:id/events` lists what happened to an analysis, its nodes, buckets and bucket files
(created, approved, built, distributed, started, stopped, ...) to everyone who reads the analysis,
without `event_read`. A node whose approval is still pending is included. server-core reads the
events from server-telemetry by reference, with its own credentials (`CLIENT_ID`, which needs
`event_read` reaching the analysis' realm; the `system` client holds it at `any`).

- **Access**: the analysis read (`analysis_read` or an analysis write permission, reached by the
  grant or by taking part through a node). An analysis out of reach answers `404`, a caller
  without any of these permissions `403`, a malformed id `400`.
- **Fields**: `id`, `scope`, `name`, `refType`, `refId`, `actorType`, `actorName`, `createdAt` and
  `data.diff` reduced to `approvalStatus`, `buildStatus`, `distributionStatus` and
  `executionStatus`. The request path, method, IP address and user agent, the actor id and every
  other `data` key stay behind `event_read` on `GET /events`. `actorName` is set for a client
  acting with its own token and is empty for a user.
- **Target**: `target` names what an event is about: `nodeId` and `nodeName` for an analysis-node
  event, `bucketType` for a bucket or bucket-file event. It is absent for an event of the analysis
  itself and once the node or bucket is gone.
- **Bucket files**: bucket events show to every participant. An event of a bucket file shows only
  when the caller may read that bucket's files (code for every participant, temp through an
  approved node, results additionally with `analysis_result_read`). Such events are dropped from
  the page, so a page may come back short; `meta.total` counts all events of the analysis.
- **Query**: `page[limit]` (at most 50), `page[offset]` and `sort=createdAt` / `sort=-createdAt`
  (newest first by default). No filter.
- **Limits**: events stored before the upgrade to 0.24.1 carry no references and are not listed
  (no backfill). Events are removed after `EVENT_RETENTION_DAYS` of server-telemetry. Without
  `TELEMETRY_URL` the list is empty.

## Storage Capability Tokens

`POST /analyses/:id/storage/token` mints a short-lived, resource-scoped token that
[server-storage](/reference/storage/#capability-tokens) accepts instead of the caller's login. A
browser then reaches only the buckets and files of one analysis, for only the requested actions.

```http
POST /analyses/:id/storage/token
Authorization: Bearer <access token>

{ "cap": ["bucket:<bucketId>:read,write", "bucketFile:<fileId>:read"], "lifetime": 60 }
```

| Field | Description |
|-------|-------------|
| `cap` | 1 to 32 entries `type:id:actions` (actions comma-separated). Types `bucket` (`read`, `write`, `delete`) and `bucketFile` (`read`, `delete`). `id` is the **storage** bucket or file id. |
| `lifetime` | Optional, seconds, 1 to 3600 (default 3600). |

The answer is flat (no `{ data, meta }` envelope): `{ "token": "...", "expiresAt": "<ISO date>" }`.

Core decides access first, then exchanges the caller's access token for a capability token at
Authup (RFC 8693), acting as the Hub client (`CLIENT_ID`). Every entry must belong to the analysis in
the path, and the caller must be allowed every requested action:

| Action | Rule |
|--------|------|
| `read` | The file read rule of the bucket's type: `CODE` needs any participation, `TEMP` an approved node, `RESULT` an approved node plus `analysis_result_read` |
| `write` | The file create rule: `CODE` owner and unlocked, `RESULT`/`TEMP` system or participant uploader |
| `delete` | The file delete rule: owner plus a writable bucket |

| Status | Cause |
|--------|-------|
| 200 | Token minted |
| 400 | Malformed entry, unsupported type or action, or an entry outside the analysis (the whole request fails) |
| 401 | No access token, or core refused it |
| 403 | An action is not allowed |
| 404 | Unknown analysis |
| 501 | `AUTHUP_URL` is not configured |
| 502 | Authup refused the exchange (any refusal, including `invalid_grant`) or is unreachable (check the [deployment setup](/guide/deployment/configuration#storage-capability-tokens)) |

## Architecture

The Core API follows the [hexagonal architecture](/getting-started/architecture) with:

- **Domain services** for each entity (validation, permission checks, business logic)
- **AMQP aggregators** consuming events from other services (builder, distributor, storage, authup)
- **AMQP task consumers** for registry and analysis metadata processing
- **TypeORM subscribers** publishing domain events on entity changes

### Read Cache

The lookup of the node or analysis bound to a calling client, made whenever a node or analysis
client reads analyses, their nodes, buckets and files, registry projects or credentials, is cached
for up to 60 seconds (`QueryCache` from
[`@privateaim/server-db-kit`](/reference/shared/server-db-kit#read-cache)). A write to a node or
analysis through its entity (`save`, `remove`) drops the affected entries when its transaction
commits. Raw SQL drops nothing and a criteria `update` or `delete` does not reach every entry, so
such a write can be answered stale until the entry expires. The entries live in Redis when
`REDIS_CONNECTION_STRING` is set (key prefix `hub-core`), else in process memory; see
[Read cache (Redis)](/guide/deployment/configuration#read-cache-redis) for the Redis requirements
and for running several replicas.

## Stuck Builds and Distributions

A build or distribution that stays `starting`/`started` while its analysis has not been
written for 15 minutes is treated as orphaned (e.g. the worker died mid-run). Every 5 minutes —
and once at start — server-core re-runs the build/distribution check for such analyses **when
AMQP is configured**. Without AMQP the reconciler is not scheduled: no external worker can
consume its checks from the local memory bus. If the
image is not there, the check result marks the process `failed`, so it can be started again.
Ordinary status and heartbeat saves do not query Authup for an unchanged, non-null analysis
client binding. Creating an analysis or saving it with a missing/changed binding still provisions
or checks its client. Deleting a client remotely is not repaired by an unrelated status save.
The public analysis update API does not accept `clientId`, so recovery requires administrative
intervention; do not rely on background progress traffic to repair deleted clients.
This fast path covers saves of loaded rows, not arbitrary partial TypeORM saves.

A running worker keeps its analysis fresh with progress events and a 5-minute heartbeat, so a
long build or push is not mistaken for a stuck one; a worker progress event that changes nothing
writes the analysis at most once a minute. The heartbeat stops once a single step has sent no
progress for 2 hours, so a hung build or push makes its analysis stale. That alone does not recover
it: with a single worker, the check waits behind the hung run in the same queue, so recovery needs a
worker restart, a second worker replica, or RabbitMQ's `consumer_timeout` ending the hung delivery.

A distribution whose check can never decide — its analysis has no nodes, no registry, or a node
without a registry project — is reported as still running, so it is failed once stale like a
missing image. A late finish from the worker does not revive a build or distribution that was
already marked `failed` (or reset): only a process still `starting`/`started` can finish.

Master-image builds are not covered: they have no check command, and starting a new build takes
over one that has been stale for 15 minutes. A fresh `starting` **or** `started` build refuses
another BUILD. A takeover renews the claim timestamp even if it was already `starting`.
A dispatch error leaves that fresh claim active: the broker may have accepted the
command despite a missing confirmation. Worker outcomes are still recorded after
the request fails. If nothing was delivered, retry only after the 15-minute stale
threshold; an immediate retry is refused to avoid launching a second build.
Worker start/progress/failure/finish events apply only while the build is active;
late events cannot overwrite a terminal or reset state. Master-image workers do not send the
analysis heartbeat: a healthy Docker step silent for over 15 minutes can still be reclaimed.
Events still have no run identifier, so a previous run's delayed event can affect a later active run.

## Registry project renames

Updates to a node or registry project's `externalName` start an asynchronous
same-registry migration: copy and verify artifacts, provision destination
credentials, then switch the active registry-project binding. Until success,
record reads and credential requests continue to return the source namespace.
The source project and its robot remain available after cutover; consumers
derive image locations from the binding rather than a stored image URL column.
Master-image project renames are rejected.

Pause writers and drain distributions before renaming. Source inventory checks
are not a fence against concurrent external pushes. See
[Registry project renames](/guide/deployment/configuration#registry-project-renames)
for rollout, retries, retained sources and manual retirement requirements.

## Approval Workflows

By default, projects and analyses require administrator approval before execution. This can be disabled for development:

```bash
SKIP_PROJECT_APPROVAL=true
SKIP_ANALYSIS_APPROVAL=true
```

See [Approval Workflows](/guide/user/approval) for details on the approval process.
