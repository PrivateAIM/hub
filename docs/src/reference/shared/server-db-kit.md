# @privateaim/server-db-kit

TypeORM database utilities including data source configuration, subscriber helpers, and migration support.

## Installation

```bash
npm install @privateaim/server-db-kit
```

## Usage

### Data Source Setup

```typescript
import { DataSourceOptionsBuilder } from '@privateaim/server-db-kit';
import { DataSource } from 'typeorm';

const builder = new DataSourceOptionsBuilder();
builder.setEntities([NodeEntity, ProjectEntity]);
builder.setMigrationDirectory('src/adapters/database/migrations');

// DB_TYPE, DB_HOST, DB_PORT, ... (typeorm-extension's env reader)
const dataSource = new DataSource(builder.buildWithEnv());

// or from explicit options
const options = builder.buildWith({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    database: 'hub',
});
```

`buildWithEnv()` throws when no options can be read from the environment. Only `mysql`, `postgres` and
`better-sqlite3` are accepted. For MySQL and PostgreSQL the builder adds the migrations under
`<migration directory>/<type>/`.

Every option set the builder produces for MySQL or PostgreSQL is pinned to UTC
with typeorm-extension's `pinTimezone(options, 'UTC')` (session timezone, reader
and `Date` writer); a setting contradicting the pin throws an `OptionsError`.
TypeORM's own query result cache is always off (`cache: false`, whatever
`DB_CACHE` says): use the read cache below instead.

The builder always registers `PrimaryKeySubscriber`, which mints every empty uuid
primary key as a UUIDv7 on insert. An id you set is kept.

### Database Locks

```typescript
import { withDataSourceLock } from '@privateaim/server-db-kit';

await withDataSourceLock(dataSource, 'server-core:migration', () => synchronizeDatabaseSchema(dataSource));
```

Runs the callback while holding a named, session-scoped advisory lock on a
dedicated query runner (typeorm-extension's `withDatabaseLock`), so concurrent
replicas run it one at a time. It throws a `DatabaseLockError` after 60 s
(`timeout` option) rather than running unlocked. On `better-sqlite3` the callback
runs unlocked and no query runner is created. Keep lock names stable across
releases: a renamed lock is a different mutex.

### Read Cache

```typescript
import { QueryCache } from '@privateaim/server-db-kit';
import { defineQuery } from '@rapiq/core';

const queryCache = new QueryCache({ dataSource, registry, ttl: 60_000, cache: taggedCache });

// after every dataSource.initialize(), which rebuilds the subscribers array
const subscriber = queryCache.createSubscriber({ resolveSchemaName, onError });
if (subscriber) dataSource.subscribers.push(subscriber);

const node = await queryCache.rememberQuery({
    key: `node/clientBinding?${JSON.stringify([clientId, realmId])}`,
    query: defineQuery({ filters: { clientId, realmId } }),
    schema: 'node',
    caseSensitive: ['clientId'],
}, () => repository.findOne({ where: { clientId, realmId } }), { manager: repository.manager });
```

A tag-invalidated read cache over [`@rapiq/cache`](https://www.npmjs.com/package/@rapiq/cache).
A stored value carries the tags its query depends on (collection, scoped column value, record),
and the `CacheInvalidationSubscriber` from `createSubscriber()` bumps the tags of every written
row after its transaction committed. The reader and the subscriber share the schema registry and
one scoped value spelling (`QUERY_CACHE_SCOPED_VALUE_NORMALIZER`, canonical lower-case uuids).

- Without a `cache` every read goes to the database and `createSubscriber()` returns `undefined`.
- A read whose manager (or, on `better-sqlite3`, the shared connection) has an open transaction
  bypasses the cache.
- A failed invalidation makes the process read past the cache for one `ttl`.
- A hit is a plain copy of the stored value, never an entity instance.
- Raw SQL fires no subscriber, and a criteria `update` / `delete` bumps the collection tag only:
  such writes reach a cached value only through its ttl or a collection tag it carries.

### Entity Subscribers

```typescript
import { BaseSubscriber } from '@privateaim/server-db-kit';

const subscriber = new BaseSubscriber<NodeEntity>({
    refType: 'node',
    destinations: (data) => [{ channel: 'nodes' }, { channel: ['nodes', data.id] }],
    publisher,
    eventContext: useEntityEventContext, // from @privateaim/server-kit
});

dataSource.subscribers.push(subscriber);
```

`BaseSubscriber` publishes a `created` event after insert, `updated` (with `dataPrevious`) after update and `deleted`
before remove through an `IEntityEventPublisher`. Without a publisher it does nothing; `setPublisher()` attaches one
later. Columns declared `select: false` are removed from the event payload. The actor and the request of an event come
from `eventContext` (or `setEventContext()`), read when the event is raised; without it the event names nobody.

### Repository adapter

`EntityRepositoryAdapter` is the base of the services' repositories: the `TypeormEntityRepository` of
[`@repoly/typeorm`](https://github.com/tada5hi/repoly/tree/master/packages/typeorm) plus `updateLocked`.

```typescript
import { EntityRepositoryAdapter } from '@privateaim/server-db-kit';

class NodeRepositoryAdapter extends EntityRepositoryAdapter<Node> {
    constructor(repository: Repository<Node>) {
        super(repository, { alias: 'node', target: NodeEntity, entity: 'node' });
    }
}
```

- `updateLocked(id, fn)` reads the row under a write lock, lets the synchronous `fn` check and change it, and saves it in the same
  transaction when `fn` returns `true`. better-sqlite3 has no row locks and runs it unlocked.
- `aggregate(query)` and `count(query)` answer a grouped query and a row count, the `IStatsRepository` of
  `@privateaim/server-kit`'s `StatsService`.
- `transaction(fn)` locks nothing unless you pass `{ lock: 'write' }`.
- A lookup by name is off unless you set `nameProperty`. A malformed id is refused on PostgreSQL and matches nothing elsewhere.
- A constructor that takes more than the TypeORM repository needs an override of `withManager`.

## API

### Exports

| Module | Description |
|--------|-------------|
| `data-source` | `DataSourceOptionsBuilder`: normalized TypeORM data source options (pinned to UTC) |
| `lock` | `withDataSourceLock` — named advisory lock around boot passes |
| `migration-generate` | `readMigrationGenerateConnections` — the `migration generate` servers from `MIGRATION_POSTGRES_URL` / `MIGRATION_MYSQL_URL`; throws when either is unset |
| `query-cache` | `QueryCache` (`IQueryCache`) — tag-invalidated read cache and its invalidation subscriber; `QUERY_CACHE_SCOPED_VALUE_NORMALIZER` |
| `repository` | `EntityRepositoryAdapter`: base of the services' repositories, over `@repoly/typeorm` |
| `subscriber` | `BaseSubscriber`: entity subscriber publishing domain events |
| `transformer` | TypeORM value transformers: `dateToISOStringTransformer`, `bigintNumberTransformer`, `serializedTextTransformer` |

## Dependencies

- `@authup/kit` — Serialization helpers
- `@privateaim/kit` — Core utilities
- `@privateaim/server-kit` — Server foundation
- `@rapiq/cache` — Tag-invalidated result cache
- `@rapiq/core` — Schema registry and query representation
- `typeorm` — ORM
- `typeorm-extension` — TypeORM helpers
