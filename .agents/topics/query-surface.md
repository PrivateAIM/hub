# Query Surface

Read before changing a rapiq schema (allow-lists, indexes), the depth bound of query inputs, or the indexes backing them.

## rapiq v2 + authup beta.54 Follow-ups

- **The depth-3 bound on query inputs is permanent** (`QueryBuildInput<T, 3>` in
  client-vue). `@authup/client-web-kit` declares
  `EntityListQueryInput<T> = QueryInput<T> | IQuery` with
  `QueryInput<T> = QueryBuildInput<T, 3>` as a design decision: rapiq's default
  depth 5 explodes TypeScript's inferred-type serialization for self-recursive
  entities, and UI queries never use more than three relation segments. Widening
  hub alone brings back the TS7056 emit failure and a variance mismatch against
  authup's components. It is not a workaround for rapiq#821.
- The `Schema<any>[]` registries (`entitySchemas` in each service's
  `core/query/module.ts`, the cache in server-kit's `core/query/describe.ts`) stay
  `any`: rapiq's `Schema<T>` is invariant, so a heterogeneous array has no other
  type until rapiq ships an existential `AnySchema`.
- Filters with operators use the typed helpers; see
  [conventions.md](../conventions.md#query-filters) (ESLint-enforced).

## Indexed query surface + schema drift gate (#1842, #1823)

- **`indexes` declares the query surface, not the table.** Each sequence is
  property-name-spelled and a leftmost prefix of a real PK/unique/`@Index`.
  Entity indexes whose leading column is not queryable (nodes'
  `(externalName, registryId)`, events' `(expiring, expiresAt)`) are not declared.
  Schemas opt into `filters.indexed` (anchor mode) and `sorts.indexed`.
- **Every `filters.allowed` / `sorts.allowed` key must lead a declared
  sequence**, so a key added to an allow-list needs its backing entity index and
  migration in the same change. Each service's `schema-entity-parity.spec.ts`
  checks this with `collectNonLeadingQueryKeys` (`@privateaim/server-test-kit`).
  A key that leads nothing makes rapiq reject the filter (400) or drop the sort
  silently. See [database.md](database.md#column-naming).
- Accepted write cost: the invariant puts indexes on low-cardinality columns no
  known query uses (`analyses.configuration_locked`,
  `analysis_bucket_files.root`, the storage `actor_type` columns). Narrowing
  those allow-lists, and dropping the indexes, is an open follow-up.
- **A `dateToISOStringTransformer` column is filterable only with a `date` type and
  the range-only gate** (`createTimestampFiltersGate`, thrown `FiltersParseError`
  answers 400; a returned `undefined` would drop the leaf and widen the result).
  `filters.throwOnFailure: true` is needed with it: an unparseable date is otherwise
  cast to `in []` before the gate runs and answers an empty 200. It is schema-wide, so
  an unknown bracket key answers 400 on `GET /events` too, unlike on every other list.
  Transformers do not apply to WHERE binds and the stored precision differs per
  database, so equality silently matches wrong rows. The event schema filters
  `createdAt` this way; `updatedAt` stays closed. Sorting on them is fine.
- **A schema with a relation declares `fields` in full.** Without `fields`, an
  `include` projects only the sort key and the page comes back empty. The event
  schema's `references` filter is one correlated `EXISTS`, so `refType` and `refId`
  of one `and` match the same row; `eventReference` is a relation-only schema
  (`sorts: { allowed: [] }`) and its two keys need `(refType, refId)` and `(refId)`.
- **`analyses.analysisNodes` is a relation to filter by only**: in `filters.relations`, never in
  `relations.allowed`. It targets `analysisNodeRelationSchema` (`nodeId`, no further relation), never
  `analysisNodeSchema`: a filter could then repeat `analysisNodes.analysis.` and multiply the rows read by the
  nodes of the analysis each time (measured: seven repetitions with ten nodes take seconds).
- **`projects.projectNodes.approvalStatus` is a key resolver, not a relation of the entity**
  (`ProjectNodeApprovalKeyResolver`): each condition is its own `EXISTS`, a negated one `NOT EXISTS`. A one-to-many
  relation renders the whole filter into one `EXISTS` over a left join, so `ne` matches a project with some *other*
  node and `null` one without nodes. Only the project repository registers it, so `projectNodeRelationSchema`
  refuses (400) the filter from any other entity through `project`; elsewhere it would be an unknown column (500).
- Event sorts allow `createdAt` only (events are append-only, so `updatedAt`
  equals it; `expiresAt` leads no index). `sorts.default: { createdAt: 'DESC' }`
  is the floor sorts fall back to, since a rejected sort fails soft.
- Every schema states its sort allow-list explicitly: under `strict`, a schema
  with only `sorts.default` allows just the default key and drops the rest.
- A `text` column (`analyses.description`) is not filterable: MySQL utf8mb4
  cannot index it within the 3072-byte key bound.
- **MySQL `down()` must not drop an explicit index on an FK column.** Creating it
  makes InnoDB drop the implicit FK index, so `DROP INDEX` then fails
  non-transactionally. Rename it back to the constraint's name instead
  (`ALTER TABLE … RENAME INDEX`). Do not drop and re-add the FK under
  `SET FOREIGN_KEY_CHECKS=0`: a checks-off `ADD FOREIGN KEY` does not validate
  existing rows. When a FK must be dropped and re-added (MySQL has no
  `RENAME CONSTRAINT`), restore `FOREIGN_KEY_CHECKS` in a `finally`, since the
  pooled connection keeps the session setting.
- **Postgres migrations run with `migrationsTransactionMode: 'each'`**
  (server-db-kit `DataSourceOptionsBuilder`). With `'all'`, every pending
  migration shares one transaction and holds each lock (e.g. ACCESS EXCLUSIVE on
  `analyses`) until the whole chain commits at boot.
- **A table rename must re-derive every constraint name** (#1823): typeorm hashes
  them from table and column names, a rename keeps the old strings, and every
  later `migration generate` then emits spurious drops. See
  [database.md](database.md#database-migrations).
- **The drift gate** (`scripts/assert-schema-drift.mjs` in all four server apps,
  `npm run test:schema-drift`, run by the `tests-migrations` CI job) compares the
  migrated schema with the entity metadata, which nothing else does: the suites
  `synchronize()` from the entities. authup's populated round-trip
  (`verify-latest-migration.mjs`) is not ported, because it boots the real app,
  which needs Authup and other infrastructure the migration job lacks. See
  [database.md](database.md#migration-tests).

## Entity statistics

`GET /events/@stats` (server-telemetry) and `GET /{analyses,projects,nodes,analysis-nodes,project-nodes,node-components}/@stats` (server-core) share
`StatsService` (server-kit `core/stats`, port of authup's `core/stats` without rollups, ownership split and
route realm). An entity supplies its schema, decode, scope and repository.

- **The scope is the list's own gate**, never a second implementation. For analyses and
  analysis nodes that is `AnalysisReachService.narrow`, participation included. A `post` verdict narrows to nothing, since a count
  cannot decide per row.
- With a bucket, the gate runs on the query **without** its `createdAt` window, and `meta.total` counts that
  windowless query. Without a bucket, a `createdAt` range is a plain filter the gate sees, and `meta.total` is
  the sum of the rows.
- **The gate runs before the cache lookup**, and the key holds the actor type, the actor id and the **lowered**
  query: reach belongs to the request, not to the identity. A `RegExp` in a lowered policy is written out in the
  key, since JSON reduces it to `{}`. The key is taken before the open upper bound is appended, which moves with
  every request.
- An answer lives one minute: in Redis when configured (`TaggedStatsCache`, no tags, expires by ttl alone), else
  in process (`LruStatsCache`, 500 entries and 50,000 rows over all answers, frozen values; the tagged cache's
  memory driver has no size limit).
- `groups` / `aggregates` of a schema are read only by a decode that names them. A list ignores both and has to
  describe itself with `LIST_QUERY_PARAMETERS`, or its `meta.schema` advertises them.
- The `@stats` decode sets `throwOnFailure`: a dropped filter key would answer a larger count that nobody can
  tell from the right one. Setting it in the schema would also turn it on for the list.
- Group only by closed sets (enums, booleans): the row count is not limited otherwise.
- Declare the `@stats` route ahead of `/:id`, which matches it as an id.
