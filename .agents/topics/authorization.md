# Authorization

Read before changing permission checks, read scoping, record reach, socket subscribe gates, token verification or an Authup upgrade.

## Authorization catalog

HTTP and socket middleware read `GET /authorization` with the service Authup client;
`createAuthupPermissionEvaluator` (`server-kit/src/authup/authorization.ts`) combines it
with the caller's complete introspection grants and identity.

- Never flatten grants to permission names: that loses definition policies, junction
  policies and realm reach.
- Scope restricts what a caller can do, not who it is: `resolveAuthupPolicySubject`
  always places the identity, and places grants only for a token scoped `global` (`[]`
  otherwise, so every permission denies with 403). Identity-based checks (credential
  ownership, messenger mailbox, bucket ownership, socket rooms) still see the real
  caller. Same rule as authup#3723.
- The catalog is cached per process for 60 s through `AuthorizationCatalogCache` of
  `@authup/access`, built by `createAuthupCatalogCache` (one per middleware): a policy edit
  applies within 60 s; a stale catalog is re-read once. Its AuthZEN decision point is opt-in
  (`AUTHUP_DECISION_POINT`, off by default): it forwards record attributes to Authup, and
  `compileReadReach` reads still match nothing on a `post` verdict.
- **An `attributeNames` policy on a read withholds fields, not rows.** Every read serving the
  policy's own resource passes its query and schema (`scopeReadQuery`, `AnalysisReachService.resolve({ query })`,
  `compileReadReach({ read })`), which narrows the query's `fields` IN PLACE: execute that very query.
  A withheld filter or sort key reaches no row; owned and participation rows go in as `ownership` and
  keep every field. A related entity (analysis nodes, bucket files) has no field to withhold, so there
  the grant stays `post`. After such a read a row may lack ANY field, `id` included: never let an
  `undefined` one compare equal. `FakeEntityRepository` ignores projections, so assert omission on a database.
- The service credential needs `permission_read` at `ownOrNull` or wider. Fetch failures
  propagate; there is no name-only fallback.
- Every authup error keeps authup's code and status (`HubError.status`): denial 403,
  dead bearer 401, throttle 429, upstream failure 502; a stale catalog is 500.

## Token verification and read scoping

`createAuthupTokenVerifier` (`server-http-kit/src/middlewares/authup/token-verifier.ts`)
takes one `client` (`{ id, secret, realm }`) and builds from it both the client-credentials
token creator, so vouchly's `TokenVerifier` runs in remote mode (introspection), and the
namespace of its result cache (`cache`, else memory, kept until the token's `exp`; each
HTTP module builds it with `createAuthupTokenCache`, a duplicate of the service Redis client
with authup's bounded `REDIS_TOKEN_CACHE_CLIENT_OPTIONS`, and disconnects it on teardown):
`authup:remote:<baseURL>:client:<realm>:<id>`. The namespace names the introspecting
client because authup answers `active: false` to a client without `token_introspect`
reach into the token's realm; services share entries only when they introspect as the
same client. Do not reintroduce a separate `creator` option: it lets the namespace and
the minting client disagree. The string is a Redis key prefix; changing it drops every
cached entry on rollout.

- **Keep `IntrospectableTokenVerifier`'s non-compact-JWS guard.** vouchly forwards any
  non-empty string to introspection, and an Authup server below beta.70 (authup#3724)
  introspects a malformed token as hub's own credential, i.e. the `system` client. Hub
  requires a beta.70+ server, so the guard is defence in depth (hub upgraded before
  Authup) and saves a round-trip. It covers header and socket alike; no service reads the token from a cookie.
- **No `AUTHUP_URL` → `UnconfiguredTokenVerifier`** (refuses every token, 401).
  beta.70's `TokenVerifier` constructor throws without a base URL, so constructing it
  directly crashes boot.
- **An Authup outage answers 502, never 401.** authup's `TokenVerifier` answers any failed
  introspection or `/jwks` request (unreachable, 5xx, 429, refused service credential,
  failed mint) with an `UpstreamError` (502) and a timeout with `UpstreamTimeoutError`
  (504), so client hooks do not drop a session over an outage; hub adds no wrapper. A
  judged token (inactive, expired, an introspection 400) stays 401.

The evaluator enforces only the data a call supplies: a service using only
`preEvaluate` has only a pre-gate.

`scopeReadQuery(query, actor, { names, compile?, realmAttributeName? })`
(`server-kit/src/core/query/scope.ts`):

- Delegates to `@authup/access`'s `scopeReadQuery`, which pre-evaluates a one-of of the entity's read and write/manage names; holding none is
  403. Holding a write implies read; there is no self-service fallback, by decision.
- Takes the entity `schema` and returns a `ReadScope { query, post, names }`, lowering
  `compile()`: `allow` → unchanged, `conditional` → AND-appended, `deny` →
  `inArray('id', [])`, `post` → the query unnarrowed with `post: true` and `checkFields`
  (`fields.default`, the realm column, `id`).
- **Run every scope through `findManyScoped(repository, scope, actor)`** (#2021). On
  `post` it reads the page ONCE with its projection widened to `checkFields`
  (`widenReadProjection`), keeps the rows `reachesRecordOneOf` allows on those columns
  and their realm, and trims the columns loaded only for the check. A second read of the
  page's rows is rejected: the rows returned and the rows evaluated would be two
  snapshots (CodeRabbit on #2023; authup#3832). A gated column (`select: false`, outside
  `fields.default`) is never a check field, and never shown to the policy even when the
  read asks for it: the verdict would be an oracle on the secret. `id` is not trimmed:
  a joined and paged read projects it anyway. Never answer `post` with the actor's realm, not even as a pre-filter: it
  returns own-realm rows the policy denies and drops reachable global and foreign rows.
  A `post` page may be short or empty and `meta.total` stays the candidate count: a
  reduced total would end a total-driven pager before later pages with reachable rows.
- `compile: false` leaves a capability gate only (the global catalogs: node,
  registry). `realm: false` (master-image(-group), which have no realm column)
  compiles the grant without its `realm_scope`, so its policies narrow the rows;
  a `post` row is evaluated with `realm: false` and no realm check field. Never set it
  on a realm-bearing entity: it drops the realm reach.
- **Managing a realm-less row (registry, master-image(-group), registry project with
  `realmId: null`) needs `assertGlobalManage`, its secret `hasUnboundedReach`.** `preEvaluate`
  and `realm: false` ignore `realm_scope`, and `realm: null` admits `ownOrNull`, which
  authup's `realm_admin` holds for every global permission.
- Forward `realmAttributeName` only when a caller sets it: naming a realm column makes
  authup refuse to lower grant policies, degrading every lowerable policy to `post`.
- Record reads reuse the scope with `eq('id', id)` appended to its query, so list and
  record cannot disagree and an out-of-reach row is a 404, like a missing one. Append it
  after scoping: the id is an address, not a filter, so a grant withholding `id` still reads
  the record (without its `id`), as in authup.

Client side: the Vue store batches verdict fetching and expiry; custom async navigation
resolvers must watch `store.permissionRevision`.

## Authup beta.68 upgrade

Authorization reads the `GET /authorization` catalog and preserves complete introspection
grants (see [Authorization catalog](#authorization-catalog)); `compile()` is not a no-op
under this wiring. Credential requirements:
[deployment configuration](../../docs/src/guide/deployment/configuration.md#authup-upgrade-to-beta-68).

## Authup beta.69 upgrade

Required no hub code change; operator consequences are in
[deployment configuration](../../docs/src/guide/deployment/configuration.md#authup-upgrade-to-beta-69).
The Harbor webhook authenticates with a client **id**, which resolves globally; the
authup aggregators read only `id`/`name` off bus payloads.

## Authup beta.70 upgrade

Hub requires an Authup server ≥ 1.0.0-beta.70
([operator notes](../../docs/src/guide/deployment/configuration.md#authup-upgrade-to-beta-70)).

- **Record reach comes from `@authup/access`**: `evaluateRecord` /
  `evaluateRecordOneOf` / `reachesRecord` / `reachesRecordOneOf` /
  `evaluateRecordUpdate` / `hasUnboundedReach`, passing `actor.permissionEvaluator`.
  Hub has no copies.
- **The plain variants treat an array of names as ALL-of.** Use `*OneOf` for "any of
  these". Never build a `realmMatch` key by hand; the helpers refuse one.
- **The record realm is required and read raw.** `realm: undefined` throws (500), so a
  projection that drops `realmId` fails loudly instead of passing every grant's
  `realm_scope`. Use `?? null` only where a global target is meant
  (bucket/event creates by a realm-less actor).
- **Attributes are passed, never synthesized**: the row goes in as
  `data: { attributes: row }`. Without a row, a grant's attribute policy stays pending
  and denies (the socket room gate passes none), fail-closed.
- **Updates use `evaluateRecordUpdate({ current, next })`**, evaluating stored and
  merged row; snapshot `current` before `repository.merge()`, which mutates the entity.
- **Only authup's `PermissionError` is a denial.** The predicates swallow
  `isPermissionError` only. Test fakes (`createDenyAllActor`, `createScopedActor`,
  server-core's `createPermissionActor`) throw it too; a fake throwing hub's
  `PermissionDeniedError` would propagate where production returns `false`.
  `PermissionDeniedError` is what hub code throws itself.
- `hasUnboundedReach` does not catch: `compile()` returns `deny` for an unheld name.
- **The secret grants (`REGISTRY_PROJECT_SECRET_READ_PERMISSIONS`) are evaluated per secret-bearing
  registry project** (its realm and row), not just pre-gated; otherwise an `own` grant reveals `accountSecret` across every
  readable realm. A sparse fieldset that dropped `realmId` re-reads it.
- `ClientAuthenticationHookOptions.baseURL` is ignored by beta.70 and not passed.

## Authup `IPermissionEvaluator` alignment (completed plan removed; residual work in the roadmap)

Hub's permission port is authup's `IPermissionEvaluator` (`ActorContext.permissionEvaluator`,
`useRequestPermissionEvaluator`, `FakePermissionEvaluator` from `@authup/server-test-kit`);
`compile()` is live, since introspection and `GET /authorization` carry per-grant
`realm_scope` and policies (#1932/#1940/#1941/#1970). Residual storage/realtime work is in
the [roadmap](../plans/000-roadmap.md).

- `tokenVerifier` is required by the HTTP middleware; there is no `dryRun`/fake-identity
  fallback.
- server-messenger authenticates against Authup and fails closed without it.
- **`select: false` secrets are root-only.** A relation fieldset
  (`include=registry&fields[registry]=+accountSecret`) bypasses `select: false` and the
  owning service's gate, so schemas gate such fields with `createRootOnlyFieldsGate`
  (`core/query/fields.ts`).
- **`collectRootFilterValues`** (`@privateaim/server-kit`) is the one guarded reader of
  log filters: a `not(…)`/`or(…)` on `DELETE /logs` must never select the inverse, and a
  repeated field (raw or after the label-prefix strip) answers 400.
- **project-node create and delete require `PROJECT_UPDATE`**; `PROJECT_CREATE` alone does
  not suffice.
- Permission predicates read only a permission denial as "not authorized" and rethrow
  anything else.

## Read authorization on catalogs, registry projects and events

Each read is a `scopeReadQuery` one-of (`[NODE_READ, NODE_CREATE, NODE_UPDATE,
NODE_DELETE]`, `[REGISTRY_READ, REGISTRY_MANAGE, REGISTRY_PROJECT_MANAGE]`, `[EVENT_READ, EVENT_DELETE]`, …);
registry-project and event compile, master-image(-group) compile with `realm: false`,
node and registry do not (#1940). Operator steps:
[deployment configuration](../../docs/src/guide/deployment/configuration.md#reading-nodes-master-images-registries-registry-projects-and-events-requires-read).

- **Relation reads follow authup's model** (server-core `core/query/relations.ts`, `reach.ts`,
  `include.ts`), keyed by target type in `RELATION_TARGET_READ_GATES`, never by path (#2073: a
  path-keyed map let an unlisted path through). Decode (`decodeQuery({ actor })`, every request
  decode passes the actor): the `relations.validate` hook strips a join without the target's read
  one-of, with every key through it; for a realm-scoped target (`reach`, registryProject) a dotted
  filter/sort key is dropped unless the grant compiles `allow`, and a sparse dotted selection
  loads the target's default columns as `ReachCheckField`. After the fetch, every decoded read
  calls `redactUnreachedRelations`: joined rows of a `reach` target the actor's grant does not
  reach are removed (parent kept) and the check columns trimmed. Registry is a catalog: the grant
  alone joins it, as on `/registries`. node/registry-project keep `filters.relations`/
  `sorts.relations` at `[]`. Open: analysis/project family joins (`node`, `masterImage`) are
  ungated; the registry-project socket room broadcasts every realm.
- **Socket subscribe gates match the HTTP read one-of** for node and master-image(-group).
- **`REGISTRY_MANAGE` is in the registry-project read one-of**: it already governs the
  secret, `/nodes/:id/registry/credentials` and the registry admin UI.
- **`REGISTRY_PROJECT_SECRET_READ` is in no read one-of**: it adds the secret to a read another grant
  allows. A policy on `REGISTRY_PROJECT_READ` was rejected as the gate, because a grant without a
  policy would reveal the secret. `PROJECT_LINK` with a caller's `secret` needs a secret grant too,
  since choosing it is knowing it.
- **`/nodes/:id/registry/credentials` does not accept `REGISTRY_PROJECT_SECRET_READ`**: it evaluates
  against the node row, so a policy written for registry projects would read node attributes.
- **A node client's read grant wins over its own-project fallback**: only on a permission
  denial is a node's client narrowed to `id = node.registryProjectId`.
- **Node-client permission sync is a scheduled component** (`createNodeClientComponent`,
  `app/components/node-client/`): at start, then hourly (`0 * * * *`), under the
  `server-core:node-client-sync` lock (a renamed lock is a different mutex). The node
  subscriber alone misses no-op saves (typeorm skips `afterUpdate`), so existing clients
  would 403. A failing node is logged and skipped; boot never blocks.
  `NodeClientService.assignPermissions` throws on a permission missing from Authup.
- **`EntityEventHandler` stamps the owning realm on every event**: the row's `realmId`, or
  for a junction the column named in `EVENT_REALM_KEYS`. Realm scoping of events depends
  on it: a junction without an entry is visible to every `ownOrNull` reader.
  Master-image(-group) events are realm-less.
- **A malformed id answers 400 on every dialect**: `sanitizeError` maps rapiq's
  `AdapterError` `KEY_VALUE_INVALID` and postgres `22P02` to `BadRequestError`.
- `FakeEntityRepository.findMany` applies `query.filters` (`@rapiq/adapter-memory`), so
  specs can assert the scope's effect.

## Permission cleanup

(#1941)

- **One `buildActorContext`, in `@privateaim/server-http-kit`**; no per-service copies.
- **Identities are only `user` or `client`.** The persisted `robot*` columns and
  messenger-kit's `MessagePartyKind.ROBOT` stay: they are a contract with external clients.
- **Socket subscribe failures** (`adapters/socket/error.ts`): a permission denial
  answers `PermissionDeniedError` (403), anything else `InternalError`. client-vue ignores
  subscribe errors.
- **Authorization lives in core**: telemetry's log endpoints via `LogService`,
  server-core's analysis client permissions via `AnalysisClientPermissionService` behind
  `IClientPermissionStore` (Authup adapter in `app/modules/database/`).
- `FProjectForm` hides the node picker without `project_update`.

## Analysis read reach

`GET /analyses` and `/analysis-nodes` pre-gate a one-of over `ANALYSIS_READ` and every
analysis write/lifecycle name, then read through `AnalysisReachService`
(`core/services/analysis-reach/`), one reach for lists and records (#1955). Operator
steps: [deployment configuration](../../docs/src/guide/deployment/configuration.md#reading-analyses-requires-analysis-read-and-reach).

- Reach = the grant's `compile()` verdict OR'd, for users only, with
  `inArray(<analysisId>, ids)` of the analyses the user's realm's nodes take part in
  (`IAnalysisNodeRepository.findAnalysisIds`). Ids are collected first rather than joined
  as a subquery, so lists, records and the in-memory fakes share one path; ceiling: a
  realm in many thousands of analyses.
- **`resolve()` returns an `AnalysisReach`, executed only by the service's `findMany`**
  (never append a condition by hand; combine reaches with `intersectAnalysisReach` /
  `buildAnalysisBucketTypeReach`). A grant that does not lower (`post`) is decided per
  analysis (#2021) on one read of the page, widened to the reach's `checkFields` (the
  analysis id, `analysisBucket.type` for bucket files, the default row when the rows are
  analyses) and trimmed again. The page's distinct analyses are loaded in one query of
  the analysis table (the page rows themselves when they are analyses); each is reached
  iff `reachesRecordOneOf` allows the **analysis row and its realm** or its id is among
  the participation ids. Each row is then matched in memory: the lowered parts of a
  combined reach already hold through `candidates` in the page read, and the bucket type
  picks the row's branch (the branches' types are disjoint). No own-realm narrowing;
  short pages and `meta.total` as for `findManyScoped`.
- **No master-realm bypass**: a master user with `own` grants sees only master's analyses;
  the built-in `admin` role and `system` client hold `any`.
- Node and analysis clients reach by binding only, and the binding counts only when the
  node/analysis is in the client's own realm.
- Node clients get `ANALYSIS_READ` from the node-client sync; new analysis clients get it
  as a default (existing ones are not backfilled).

## Analysis family reach

`/analysis-nodes`, `/analysis-buckets` and
`/analysis-bucket-files` go through `AnalysisReachService` (#1957).

- **The grant is compiled against the analysis (no `realmAttributeName`) and re-rooted
  onto the row's `analysis` relation** with `prefixConditionFields`
  (`@privateaim/server-kit`). Never filter on a family table's own realm column: a bucket
  file's `realmId` is the uploader's, not the owner's.
- Per bucket type (`buildAnalysisBucketTypeReach`): CODE for every participant; TEMP/RESULT
  only through an APPROVED node. RESULT **files** additionally need
  `ANALYSIS_RESULT_READ`'s reach AND'd with the approved-participant reach (so a wider
  result read never surfaces an analysis `/analyses` hides, e.g. via `include=analysis`),
  and are dropped, not refused, without it. The gate sits on files only because
  node-storage-service lists RESULT/TEMP *buckets* to upload.
- The storage aggregator builds its own `AnalysisReachService`; reach is required, since an
  optional one would silently mean an unscoped read.
- **`findMany` adds `<alias>.id` to a sparse fieldset that omits it**
  (`@rapiq/adapter-typeorm`, through repoly): typeorm's paged DISTINCT-ids query over
  a join needs it, else 500.
- client-vue's `FAnalysisTypeBucket` shows the missing-bucket notice and retry only to
  `analysis_update` holders; an empty RESULT/TEMP lookup is normal before approval.

## Analysis log proxies

server-core forwards the analysis log endpoints to telemetry under its **own** credentials,
so `AnalysisLogAccessService` (`core/services/analysis-log-access/`) is the only gate
(#1958).

- **Analysis logs** (read): the analysis read one-of, reached by the grant or by an
  approved node.
- **Analysis-node logs** (read): `ANALYSIS_UPDATE` or `ANALYSIS_APPROVE`; the grant's reach
  covers every node, otherwise only that node itself (its realm's users or its bound
  client) through an APPROVED row. A node never reads another node's logs.
- **Delete** either: `ANALYSIS_UPDATE` through the grant only (`grantOnly` reach option,
  no participation, nothing for a bound client).
- **Write** an analysis-node log: the node's own client, or `ANALYSIS_NODE_LOG_CREATE`
  reaching the node's realm.
- Out of reach → 404; missing capability → 403, checked before any node lookup so an
  unknown node id is indistinguishable; malformed id → 400.
- client-vue's `FAnalysisLogs` / `FAnalysisNodeLogs` treat a refusal as "no logs" and stop
  auto-refreshing.
- **Analysis events** (`GET /analyses/:id/events`, `AnalysisEventService`, #2173), also read under
  server-core's own credentials: the analysis read reach, pending nodes included; a bucket-file
  event only when `IAnalysisBucketAccess.canRead` allows its bucket. Copy fields one by one and
  `data.diff` only through `ANALYSIS_EVENT_DIFF_KEYS`; spreading the stored event leaks the request IP,
  user agent and path.

## Record writes reach through grant `realm_scope`

There is no master-realm-by-name bypass; record writes in server-core, server-storage and
server-telemetry use the `@authup/access` record helpers (#1961). Operator steps:
[deployment configuration](../../docs/src/guide/deployment/configuration.md#writes-take-their-realm-reach-from-realm-scope).

- **The `realmMatch` key (built by the helpers from the record's realm) is what applies
  `realm_scope`.** `attributes` alone apply no reach, and the context field `realmId` is
  the permission's binding realm, not the resource's. Out of reach → 403.
- "Reaches every realm" is `hasUnboundedReach` (compiled verdict `allow`).
- Telemetry logs name no realm, so `GET`/`DELETE /logs` require it: `preEvaluate` alone ignores
  `realm_scope` and would open every realm's logs to a realm-limited grant.
- Analysis commands: `ANALYSIS_EXECUTION_START` for build/distribution start,
  `ANALYSIS_UPDATE` for every other command (it does not cover a start). The mapping is
  `getAnalysisCommandPermissionName` (core-kit), shared with client-vue's
  `FAnalysisCommand` / `FAnalysisWizardLockModal`.
- Node clients hold `ANALYSIS_READ`, `NODE_READ` and `ANALYSIS_NODE_LOG_CREATE` at
  `realm_scope: none`, not `ANALYSIS_UPDATE`; their own node is authorized by binding.
  Analysis-client permissions are created at `none` too.
- **`node.clientId` is server-assigned and unique** (not in `NodeValidator`;
  `1788800000000-MakeNodeClientIdUnique`): a writable clientId lets a node manager point a
  node at any client, whose permissions the node-client sync would then rewrite.
- Realm denials in specs need `createScopedActor` (enforces `realmMatch` via authup's
  `realmScopeMatches`); the other actor factories allow everything.

## Realtime + rate limiter reach through `realm_scope`

No `REALM_MASTER_NAME` check exists outside tests. Operator notes:
[deployment configuration](../../docs/src/guide/deployment/configuration.md#realtime-and-rate-limiting-follow-realm-scope).

- **Namespace gate** (`assertSocketNamespaceReach`, server-core `adapters/socket/reach.ts`):
  the own realm namespace, or the global/a foreign one only with `hasUnboundedReach` over
  all hub permissions. That is any-of (several names compile as a disjunction),
  deliberately loose because each room re-checks.
- **Room gate** (`assertSocketSubscribeReach`): in a realm namespace
  `evaluateRecordOneOf` over the room's names with the namespace realm; in the global one
  `hasUnboundedReach` over **the room's own names**. Using the namespace-wide check here
  would let an `any` grant of one family open another family's every-realm rooms.
- `SOCKET_NAMESPACE_PATTERN` must keep its capture group; without it every connection
  counts as global and realtime dies silently for non-master users.
- client-vue picks the namespace with `resolveEntitySocketRealmId`: global for the
  realm-less catalogs whose events are published only there (master images and groups,
  registries, registry projects), else the requested realm, else the management realm.
  An empty realm id must not fall through to the global namespace.
- Node and analysis clients (grants at `none`) cannot join rooms, even in their own realm
  namespace.
- **Rate limiter** (`server-http-kit/src/middlewares/rate-limit.ts`): a **client** is not
  throttled only if every `PermissionName` has unbounded reach, checked one name per
  `compile()` call (one call with all names is any-of, so a single `any`-scoped
  `node_read` would exempt it). Users are always throttled. A capability request has no
  identity but is keyed and budgeted by its token's subject, never as anonymous: nodes
  share one egress address. A first stage before
  authorization counts, after the response, only a 401 that carried a credential per
  address (never a reservation at the start, so pending long-polls and uploads cannot
  exhaust it); it reads the code the error middleware stores as `errorCode` (an expired
  or inactive token is not counted), so that middleware must stay on the same app.

## Capability tokens (storage)

Resource-scoped tokens (`kind: capability_token`, `cap: type:id:actions`) let a browser reach one
analysis's buckets and files. server-core mints them; server-storage verifies them locally. Operator
steps: [deployment configuration](../../docs/src/guide/deployment/configuration.md#storage-capability-tokens).

- **A capability request carries no identity, permission evaluator or access token** (only
  `useRequestCapability`), so every `ForceLoggedInMiddleware` route answers it 401. Routes admit one
  through `ForceIdentityOrCapabilityMiddleware`; a capability reaches storage only through the
  kind-routed authorization middleware, never as an identity (it also refuses a non-access kind as one).
- **A query token (`?dt=`) is valid only on the two `/stream` routes and only with `exp - iat <= 60`.**
  A URL lands in logs, histories and referrers. Never verify an access token from the query; stream
  responses send `Referrer-Policy: no-referrer`; never log a raw query string.
- **Core decides access before the exchange, and every entry belongs to the one analysis in the path.**
  An entry outside it fails the whole mint (400), never dropped silently. Core reuses the file
  read/create/delete rules of `AnalysisBucketAccess`, so a minted token never exceeds the login rules.
  Every exchange failure is 502, `invalid_grant` included: core already authenticated the caller, so a
  refusal is a delegation problem, and a 401 would sign the user out.
- **Storage judges coverage before fetching or streaming** (a bucket entry covers its files; a file
  entry only itself) and narrows listings with `appendQueryConditions`; a check must not touch the
  stream body (backpressure).
- **An identity storage read scopes on the bucket's realm** through the bucket relation (`BUCKET_READ_PERMISSIONS`, one-of, plus the owner's `actorType`/`actorId`), never on a file's own realm (the uploader's). Unreached is 404, as the list omits it. Any other `post` grant reaches nothing there (`compileReadReach` fails closed, ownership remains); per-row decisions are not ported to storage.
- Verification is Authup's `TokenVerifier` with `capability: { audience: 'storage' }` (signature vs
  `/jwks`, `aud`, `kind`, `exp`); `peekTokenKind` of the unverified payload only picks the verifier.
- **Storage accepts only the core client's exchanges** (`act.sub` = `CAPABILITY_CLIENT_ID`,
  `TrustedActorTokenVerifier`): Authup lets any client with a `storage` exchange capability mint
  tokens, and only server-core judges analysis access before minting. Audience alone is not enough.
