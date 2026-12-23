# server-telemetry

Read before changing apps/server-telemetry, the audit event pipeline or the log writer.

## Architecture

Log aggregation via VictoriaLogs, audit events via TypeORM.

- **Core port:** `LogStore` (`core/services/log-store/types.ts`: `query`, `write`, `delete`), free of TypeORM and VictoriaLogs imports.
- **Adapters:** `VictoriaLogsLogStore` (`adapters/telemetry/victoria-logs.ts`, query-injection guards `isValidLabelKey` / `escapeQueryValue`); `MemoryLogStore` (`adapters/telemetry/memory.ts`, fallback); thin `EventController` / `LogController`.
- **`ComponentsModule`** keeps the event and log consumers (each a hubwire `RemoteWorker`) and the event cleaner in one `IComponent[]`; `teardown()` stops each, then awaits `settled?.()` on each.
- **The service is its own log writer**, so its logger cannot use a `LogComponentDispatcher` (circular). `LogComponentWriteHandler` takes an optional `LogStore` and falls back to `MemoryLogStore`.

**Event retention sweep.** `createEventCleanerComponent` (`app/components/event-cleaner/`) is a hubwire scheduled component (a pass at start, then `'0 1 * * *'`), so a failing pass is logged and never fails boot. It owns only the schedule; the sweep is `IEventRepository.deleteExpired(now, { batchSize })`, so `app/components/` never touches a `DataSource`.

- Retention is stamped at **ingest** by `EventComponentCreateHandler` from `EVENT_RETENTION_DAYS` (default 7, `0` keeps rows forever). Publishers do not stamp; an explicit `expiresAt` or `expiring: false` from the publisher wins.
- `expiring` is the sweep predicate, so the stamp sets it whenever an expiry exists, and clears it when no expiry can be stamped. A row with `expiresAt` but `expiring: false` (the column default), or `expiring: true` without `expiresAt`, is never swept.
- The delete is batched (`EVENT_RETENTION_SWEEP_BATCH_SIZE` = 1000, a constant): select ids, then delete by id, because `DELETE ... LIMIT` is MySQL-only. A batch that removes nothing means another replica owns those rows; the loop stops and the next tick takes the rest. A `batchSize` that is not a positive safe integer falls back to the default, since typeorm ignores a falsy `take` and would restore the unbounded select.
- Select **ids only**: the row's `data` blob sits behind a deserialize transformer, and delete-by-id does not fire `BaseSubscriber.beforeRemove`, so the sweep publishes no `DELETED` event per row.

## Directory layout

```
apps/server-telemetry/src/
├── core/services/log-store/types.ts  # LogStore port
├── adapters/
│   ├── database/                     # EventEntity, EventSubscriber (no decorator), migrations/{postgres,mysql}
│   ├── http/controllers/{event,log}/ # EventController, LogController
│   └── telemetry/                    # victoria-logs.ts, memory.ts
├── app/
│   ├── builder.ts, factory.ts
│   ├── modules/{config,database,http,victoria-logs,components}/
│   └── components/                   # event, log consumers; event-cleaner (scheduled)
├── cli/
└── constants.ts
```

The event repository adapter lives in `app/modules/database/repositories/event/`.

## Module inventory

| Module | Name | Dependencies | Registers |
|--------|------|-------------|-----------|
| ConfigModule | `config` | none | `ConfigInjectionKey` (typed env) |
| TaggedCacheModule | `taggedCache` | `redis`?, `logger`? | `TaggedCache` (used only with a Redis client) |
| DatabaseModule | `database` | `entityEvent`? | `DataSource` |
| VictoriaLogsModule | `victoriaLogs` | `config` | `VictoriaLogsClient`, `LogStore` |
| ComponentsModule | `components` | `config`, `database`, `victoriaLogs`, `messageBus` | nothing (starts event + log consumers and the event-cleaner scheduled component, stops them on teardown) |
| HTTPModule | `http` | `config`, `database`, `victoriaLogs`, `authupClient`?, `taggedCache`? | `Server`, `Router` |

## Telemetry event hardening (#1745, back-port of authup's event-log improvements)

- **Secrets never reach an event.** `BaseSubscriber` (`server-db-kit`) strips every `select: false` column from published payloads, derived from entity metadata. A `select: false` column is present in `data` (the save payload) but absent from `dataPrevious` (loaded without it), so it always diffs as changed; without the strip it reaches the socket rooms and the `events` table. Second layer: `sanitizeEventData` and `EVENT_DATA_SECRET_KEY_REGEX` (`/(password|secret|hash|token|credential)/i`) in `@privateaim/telemetry-kit`'s event validator, which both write paths (HTTP `EventService.create` and the bus handler) run. Consequence: `FRegistryProject` re-reads a rotated secret over HTTP, never off the socket payload.
- **Degrade the field, never the record.** A throwing validator makes `EventComponentCreateHandler` emit `creationFailed` and drop the whole row, so a client-controlled value must not throw: `requestIpAddress` (`getRequestIP(event)` under the app's `TRUST_PROXY`, by default the leftmost `X-Forwarded-For`) is `union([ipv4, ipv6]).catch(null)` on `varchar(45)`; `requestPath` / `requestUserAgent` / `actorName` truncate. Producer-controlled vocabulary (`scope`, `name`, `refType`, `requestMethod`, `actorType`) keeps throwing. Never rewrite `::1` to an IPv4 address. Unless `TRUST_PROXY` names the proxy hops, a client forges the recorded origin.
- **Validator bounds must match the column widths.** No CI leg checks them: sqlite ignores `varchar` length and the pg/mysql suites `synchronize()` from the entity.
- **References are stored at ingest, the own one included.** `event_references` holds one row per entity an event touches (cascade from the event, so the sweep removes them). `EventValidator` drops an invalid or surplus reference (at most `EVENT_REFERENCES_MAX` = 8) and reads a non-array as none, never failing the event; `withOwnReference` then adds the event's own `refType`/`refId` first (none without a `refId`), in both write paths, so events of producers that send no references are found too. A new foreign key goes into `EVENT_REFERENCE_KEYS` (or `EVENT_REFERENCE_EXCLUDED_TYPE_KEYS`) in server-telemetry-kit, an entity without `realmId` into `EVENT_REALM_KEYS`. `GET /events` filters across `references` (`eventReferenceSchema`); a reference filter only narrows within the read scope (`scopeEventRead`). References are compared byte-exactly (`caseSensitive` paths in `EventRepositoryAdapter`), since `lower()` cannot use the `(ref_type, ref_id)` index; the schema-level `filters.caseSensitive` does not reach the adapter.
- **`GET /events/@stats` runs the list's gate.** `EventStatsService` (`core/entities/event/stats/`, port of authup's `core/stats` without rollups, ownership split and route realm) and `EventService` both call `scopeEventRead`; a `post` verdict narrows to nothing (`narrowScopedQuery`), since a count cannot decide per row. The gate runs on the query without its `createdAt` window and before the cache lookup; `meta.total` is the count of that windowless query. The cache keeps an answer for one minute: in Redis when configured (`TaggedEventStatsCache`, no tags, expires by ttl alone), else in process (`LruEventStatsCache`, 500 entries and 50,000 rows over all answers, frozen values; the tagged cache's memory driver has no size limit). It is keyed by actor type, actor id and the **lowered** query, because reach belongs to the request, not to the identity; a `RegExp` in a lowered policy is written out in the key, since JSON reduces it to `{}`. The key is taken before the open upper bound is appended, which moves with every request. A window past `EVENT_RETENTION_DAYS` is refused; only the first day of a day or month window may be partly swept. `eventSchema.groups` / `aggregates` are read only by a decode that names them, so the list ignores both and leaves them out of its `meta.schema`.
- **Retention lives only at ingest** (see Architecture), so no TTL is threaded through the producers' configs. Deliberately no cron-string env key (a parse-failure surface; `expiresAt` already defines retention), no enable flag (omitting the message bus disables publishing) and no retention split by event family.
- **`serializedTextTransformer`** (`server-db-kit`) is the only transformer for serialized `text` columns. A bare `{ to: serialize, from: deserialize }` writes the strings `'null'` / `'undefined'`, which `IS NULL` never matches. Do not "simplify" it: `to({})` stays `'{}'` (test null/undefined, never truthiness), and `serialize` is not `JSON.stringify` (it passes a raw string through unquoted; messenger's base64 payload depends on that).
- **Only `scope` is an enum (`EventScope`).** `name` is scope-relative and its vocabularies already exist as producer enums (`DomainEventName`, `MasterImageBuilderEvent` / `MasterImageSynchronizerEvent`) in kits a Layer-0 kit cannot import; `refType` is the union of three kits' `DomainType`. The type safety sits on `EntityEventMetadata.event` and `SubscriberPublishPayload.type`.
- **Events are append-only; `updated_at` is kept.** `IEventAPI` extends `IEntityAPISlim` (no `update`), and there is no update service method, route or permission. Dropping the column would cost migrations, a breaking type change and a schema edit for no behavioural gain.
- **Indexes back the query surface and the sweep only**: `(name, scope)`, `(refType, refId)`, `(realmId, createdAt)`, `(expiring, expiresAt)` plus single-column indexes. Do not index columns no client can filter on; the table is write-mostly.
- **The actor and the request of an entity event come from an `AsyncLocalStorage` context**, not from `SaveOptions.data` ([architecture](../architecture.md#audit-attribution)). Rejected: threading them through every `save()`, which repoly's contract has no parameter for. Never read `queryRunner.data` into an event: `@rapiq/cache` keeps its pending tags there, and on better-sqlite3 the one shared runner carries it into the next write.
