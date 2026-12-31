# Changelog

## [0.28.0](https://github.com/PrivateAIM/hub/compare/v0.27.1...v0.28.0) (2026-12-31)


### ⚠ BREAKING CHANGES

* **server-core:** fix the analysis execution status and add filters ([#2229](https://github.com/PrivateAIM/hub/issues/2229))

### Features

* adopt authup beta.83 with field-level read policies ([#2209](https://github.com/PrivateAIM/hub/issues/2209)) ([02afcc2](https://github.com/PrivateAIM/hub/commit/02afcc2e1315ec6d4d9d8e2029b22f0b69d0b666))
* count projects by approval and complete the status colours and tabs ([#2231](https://github.com/PrivateAIM/hub/issues/2231)) ([5e03d7c](https://github.com/PrivateAIM/hub/commit/5e03d7cea57d9358caa42b8defbe2ba5ee5b1403))
* separate the registry project secret from managing registries ([#2216](https://github.com/PrivateAIM/hub/issues/2216)) ([a3880aa](https://github.com/PrivateAIM/hub/commit/a3880aad9f4ac8ee5b432a08a625d66c4bca3817))
* **server-core:** fix the analysis execution status and add filters ([#2229](https://github.com/PrivateAIM/hub/issues/2229)) ([1b1ba24](https://github.com/PrivateAIM/hub/commit/1b1ba24c7a0aa7835f7b0430826499cb67f9dcbd))
* statistics of analyses, projects and nodes ([#2217](https://github.com/PrivateAIM/hub/issues/2217)) ([99be1e4](https://github.com/PrivateAIM/hub/commit/99be1e4a268ebe4a631b610d33bf20a257702c49))


### Bug Fixes

* **deps:** bump the minorandpatch group with 2 updates ([#2239](https://github.com/PrivateAIM/hub/issues/2239)) ([d716672](https://github.com/PrivateAIM/hub/commit/d7166724732b0da1d5bffc626685ce8bc2defde6))
* require a grant reaching every realm to manage registries and master images ([#2191](https://github.com/PrivateAIM/hub/issues/2191)) ([91def77](https://github.com/PrivateAIM/hub/commit/91def779dd9a845a917353ac625649efd5372a65))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.27.1 to ^0.28.0
    * @privateaim/core-realtime-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/errors bumped from ^0.27.1 to ^0.27.2
    * @privateaim/kit bumped from ^0.27.1 to ^0.28.0
    * @privateaim/server-core-worker-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-db-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-http-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-realtime-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-storage-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-telemetry bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-telemetry-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/storage-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/telemetry-kit bumped from ^0.27.1 to ^0.27.2
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-test-kit bumped from ^0.27.1 to ^0.27.2

## [0.27.1](https://github.com/PrivateAIM/hub/compare/v0.27.0...v0.27.1) (2026-12-21)


### Features

* let participants read the events of an analysis ([#2185](https://github.com/PrivateAIM/hub/issues/2185)) ([174637e](https://github.com/PrivateAIM/hub/commit/174637ecf0097437b2b474fdff6b20cb98179605))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/core-realtime-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/errors bumped from ^0.27.0 to ^0.27.1
    * @privateaim/kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-core-worker-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-db-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-http-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-realtime-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-storage-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-telemetry bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-telemetry-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/storage-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/telemetry-kit bumped from ^0.27.0 to ^0.27.1
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-test-kit bumped from ^0.27.0 to ^0.27.1

## [0.27.0](https://github.com/PrivateAIM/hub/compare/v0.24.3...v0.27.0) (2026-12-21)


### ⚠ BREAKING CHANGES

* **server-core:** GET /analysis-node-events, the AnalysisNodeEvent type and client.analysisNodeEvent are removed.

### Features

* adopt upstream features of rapiq, typeorm-extension, vuecs and authup ([#2184](https://github.com/PrivateAIM/hub/issues/2184)) ([bbace5f](https://github.com/PrivateAIM/hub/commit/bbace5f9330020d3dfd2f2348072f0520f340b6f))
* load the service configs with confinity ([#2183](https://github.com/PrivateAIM/hub/issues/2183)) ([ef77597](https://github.com/PrivateAIM/hub/commit/ef77597c5cf4d404c7df4368b45f3863f7f62bba))
* **server-core:** remove analysis node events ([#2174](https://github.com/PrivateAIM/hub/issues/2174)) ([9b0ec9d](https://github.com/PrivateAIM/hub/commit/9b0ec9d040d64c55b345e014823cb7ab90729e08))


### Bug Fixes

* **deps:** bump all dependencies ([#2182](https://github.com/PrivateAIM/hub/issues/2182)) ([1285591](https://github.com/PrivateAIM/hub/commit/12855918c8610651c09227e705420ec808c484ec))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#2180](https://github.com/PrivateAIM/hub/issues/2180)) ([450b48e](https://github.com/PrivateAIM/hub/commit/450b48ed148b74397f0e06d3cc36c9cbef608ebe))
* require a grant of every realm for telemetry logs and keep the aggregator's approval on unlock ([#2175](https://github.com/PrivateAIM/hub/issues/2175)) ([4fe9aca](https://github.com/PrivateAIM/hub/commit/4fe9aca5c3df432aeb8ce302692525296b3a44c9))
* **server-core:** refuse a distribution to a node without a registry project ([#2176](https://github.com/PrivateAIM/hub/issues/2176)) ([8e1e3f5](https://github.com/PrivateAIM/hub/commit/8e1e3f53c0d69cc888d6ae54b76f8048c03378fc))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/core-realtime-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/errors bumped from ^0.24.3 to ^0.27.0
    * @privateaim/kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-core-worker-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-db-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-http-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-realtime-kit bumped from ^0.26.0 to ^0.27.0
    * @privateaim/server-storage-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-telemetry bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-telemetry-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/storage-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/telemetry-kit bumped from ^0.24.3 to ^0.27.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-test-kit bumped from ^0.24.3 to ^0.27.0

## [0.24.3](https://github.com/PrivateAIM/hub/compare/v0.24.2...v0.24.3) (2026-12-17)


### Bug Fixes

* **deps:** bump authup to v1.0.0-beta.80 ([#2171](https://github.com/PrivateAIM/hub/issues/2171)) ([cc199f7](https://github.com/PrivateAIM/hub/commit/cc199f7eba2af5f8aca226fa12398540abb4a752))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/core-realtime-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/errors bumped from ^0.24.2 to ^0.24.3
    * @privateaim/kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-core-worker-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-db-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-http-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-realtime-kit bumped from ^0.25.0 to ^0.26.0
    * @privateaim/server-storage-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-telemetry bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-telemetry-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/storage-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/telemetry-kit bumped from ^0.24.2 to ^0.24.3
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-test-kit bumped from ^0.24.2 to ^0.24.3

## [0.24.2](https://github.com/PrivateAIM/hub/compare/v0.24.1...v0.24.2) (2026-12-17)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/core-realtime-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/errors bumped from ^0.24.1 to ^0.24.2
    * @privateaim/kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-core-worker-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-db-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-http-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-realtime-kit bumped from ^0.24.1 to ^0.25.0
    * @privateaim/server-storage-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-telemetry bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-telemetry-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/storage-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/telemetry-kit bumped from ^0.24.1 to ^0.24.2
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-test-kit bumped from ^0.24.1 to ^0.24.2

## [0.24.1](https://github.com/PrivateAIM/hub/compare/v0.24.0...v0.24.1) (2026-12-15)


### Features

* event references and statistics ([#2158](https://github.com/PrivateAIM/hub/issues/2158)) ([3344f68](https://github.com/PrivateAIM/hub/commit/3344f689b4794865f56ef36cf285d770c0cad6a5))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/core-realtime-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/errors bumped from ^0.24.0 to ^0.24.1
    * @privateaim/kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-core-worker-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-db-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-http-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-realtime-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-storage-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-telemetry bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-telemetry-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/storage-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/telemetry-kit bumped from ^0.24.0 to ^0.24.1
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-test-kit bumped from ^0.24.0 to ^0.24.1

## [0.24.0](https://github.com/PrivateAIM/hub/compare/v0.23.0...v0.24.0) (2026-12-15)


### Features

* add ValidationError, show stopped nodes, escalate stuck TEMP sweeps ([#2137](https://github.com/PrivateAIM/hub/issues/2137)) ([e74239f](https://github.com/PrivateAIM/hub/commit/e74239f8b9404ade62bac166912defe1368df9c3)), refs [#2136](https://github.com/PrivateAIM/hub/issues/2136)
* adopt tar, typeorm-extension, envix, authup, rapiq, nuxt and vuecs features ([#2150](https://github.com/PrivateAIM/hub/issues/2150)) ([afccfb0](https://github.com/PrivateAIM/hub/commit/afccfb0f972707e1efa44a2b230aa1a7f27f4add))


### Bug Fixes

* adopt hapic, authup, routup and validup features in the HTTP kits ([#2149](https://github.com/PrivateAIM/hub/issues/2149)) ([bd077ba](https://github.com/PrivateAIM/hub/commit/bd077bad479b2033d8f33582957573d56b15f25b))
* **deps:** bump dependencies to authup beta.79, vuecs 4, validup 3 and rapiq 2.12 ([#2147](https://github.com/PrivateAIM/hub/issues/2147)) ([25e5184](https://github.com/PrivateAIM/hub/commit/25e5184925db5ceab37bca42f1585590b96aede4))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/core-realtime-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/errors bumped from ^0.23.0 to ^0.24.0
    * @privateaim/kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-core-worker-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-db-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-http-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-realtime-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-storage-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-telemetry bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-telemetry-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/storage-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/telemetry-kit bumped from ^0.23.0 to ^0.24.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-test-kit bumped from ^0.23.0 to ^0.24.0

## [0.23.0](https://github.com/PrivateAIM/hub/compare/v0.22.0...v0.23.0) (2026-12-09)


### ⚠ BREAKING CHANGES

* **core-kit:** NODE_COMPONENT_NAME_PATTERN is removed. A component name outside NodeComponentName, including kebab-case or snake_case spellings such as message-broker, is rejected with 400.
* a logged-in identity without one of the bucket permissions no longer reads buckets or files it does not own.
* @privateaim/core-http-kit and @privateaim/messenger-http-kit no longer export isClientError or isClientErrorWithStatusCode; import them from hapic.
* @privateaim/core-http-kit and @privateaim/messenger-http-kit no longer export isClientError or isClientErrorWithStatusCode; import them from hapic.
* core-http-kit, storage-kit and telemetry-kit no longer export BaseAPIContext; their API classes extend hapic's BaseAPI.
* requires Authup 1.0.0-beta.75. The provisioned token exchange capability value has to list bucketFile; see the deployment configuration guide for the rollout order.
* All workspaces and service deployments now require Node.js >=26.0.0.
* Node.js >=24.0.0 is required. Import forwarded error helpers from @ebec/core, theme helpers from @authup/client-web-kit-theme, and permission evaluator test helpers from @authup/server-test-kit instead of the PrivateAIM barrels.
* assertRecordReach, reachesRecord, hasUnboundedReach, holdsPermission, isPermissionDenial, buildRecordPolicyData and RecordReach are removed from @privateaim/server-kit. The server-test-kit actor fakes deny with authup's PermissionError instead of PermissionDeniedError.
* the kit *Caller classes are renamed to *Dispatcher and their call* methods to dispatch* (e.g. AnalysisBuilderComponentCaller.callExecute -> AnalysisBuilderComponentDispatcher.dispatchExecute, BucketFileTaskCaller -> BucketFileTaskDispatcher, LogComponentCaller.callWrite -> LogComponentDispatcher.dispatchWrite), with no aliases. They extend hubwire's RemoteDispatcher: their options no longer take hooks and the inherited call() is dispatch(). server-kit removes createDispatchCallerLogHooks and renames createWorkerCallerLogHooks to createRemoteWorkerLogHooks. Consumers of the kits need hubwire installed instead of synergos.
* hub caller subclasses (BucketComponentCaller, LogComponentCaller, AnalysisBuilderComponentCaller, ...) require `messageBus`; server-kit, server-core-worker-kit, server-storage-kit and server-telemetry-kit depend on synergos instead of ergos.
* createMasterRealmActor and createNonMasterRealmActor are removed from @privateaim/server-test-kit (use createAllowAllActor / createScopedActor). hasUnboundedReach and assertRecordReach take Pick<ActorContext, 'permissionEvaluator'>. Master-realm clients without unbounded grants are no longer exempt from rate limiting or admitted to foreign realm namespaces.
* server-kit no longer exports Cache, CacheModule, CacheInjectionKey, CACHE_MODULE_NAME, buildCacheKey, CacheAdapter, MemoryCacheAdapter, RedisCacheAdapter, CacheSetOptions, CacheClearOptions or CacheKeyBuildOptions, and BaseApplicationBuilder.withCache() is gone.
* writes need grants whose realm_scope reaches the record's realm — master-realm users with `own` grants write only in the master realm. analysis_node_log_create must be provisioned in Authup before upgrading. Analysis commands need analysis_execution_start or analysis_update. node.clientId can no longer be set over the API.
* reading analysis logs needs an analysis read permission and an approved node or the grant's reach; reading a node's logs needs analysis_update or analysis_approve; deleting logs needs analysis_update through the grant, not through taking part as a node.
* **server-core:** TaskManager and its types are removed from @privateaim/server-kit; IBucketCaller methods take no metadata argument. Stop old server-core replicas before new ones serve traffic: an old replica holding the ordered storageBucketEvents slot drops replies for creates a new replica sent (recover with the storageCheck command).
* these endpoints now need `analysis_read` (or an analysis write permission) and are narrowed to reach. Downloading or listing result files needs `analysis_result_read`; grant it to roles that read results.
* provision `analysis_read` in Authup before upgrading (until then every node save fails), grant it to roles that view analyses, and grant cross-realm roles - including a non-`system` worker client - their analysis permissions at realm_scope `any`. Master-realm users are no longer able to read every realm's analyses by realm name alone.
* the analysis field buildNodesValid is renamed to distributionNodesValid. Approving an analysis node before its analysis is built answers 400.
* reading nodes, master images, master image groups, registries and registry projects requires the new *_read permissions, and event_read is now realm-scoped. Provision the names in Authup before upgrading, grant them to user roles, and grant node_read to existing node clients. See docs/src/guide/deployment/configuration.md.
* reading nodes, master images, master image groups, registries and registry projects requires the new *_read permissions, and event_read is now realm-scoped. Provision the names in Authup before upgrading, grant them to user roles, and grant node_read to existing node clients. See docs/src/guide/deployment/configuration.md.
* every Hub service requires Authup. Without an Authup client, authenticated routes answer 401 and socket connections are refused; the fake master-realm identity and the dryRun / fakeAbilities options of @privateaim/server-http-kit and @privateaim/server-realtime-kit are removed. server-messenger's service client (CLIENT_ID) needs permission_read, since every request reads the authorization catalog, and callers must send a bearer token.
* **auth:** Hub requires Authup beta.68. Restricted service clients need permission_read with ownOrNull or wider realm reach; the built-in system client already has this access.
* the telemetry event query surface narrowed - filters createdAt/updatedAt are gone (dateToISOStringTransformer never applies to WHERE binds, so they matched wrong rows silently) and sorts allow only createdAt, with createdAt DESC as the new schema default; the analysis filter description is gone (unindexable text column). Multi-key sorts of individually advertised keys decode to the schema's sort default (or no ordering) unless a composite backs them, documented in api.md. En route this fixes masterImage sort handling: the derived allow-list had silently dropped the UI's virtualPath sort, and masterImageGroup rejected every sort key.
* **telemetry-kit,server-db-kit,server-telemetry:** `EventAPI.update()` and `IEventAPI`'s `update` are removed (the route never existed and there is no EVENT_UPDATE permission). `Event['scope']` is now the closed `EventScope` union, and POST /events answers 400 outside it. `EntityEventMetadata.event` and `SubscriberPublishPayload.type` narrow to `DomainEventName`. Entity-event payloads no longer carry `select:false` columns.
* **deps:** the OAuth2 client used by the UI must register `<ui-origin>/login/callback**` as a redirect URI — note the trailing `**`. The post-login destination now rides in the callback URI's query, and Authup matches a registered redirect URI against the full canonical URL including its query string, so an exact `<ui-origin>/login/callback` registration stops matching as soon as a destination is carried. The breakage looks intermittent: a login started from the bare login page carries no `redirect` and still succeeds, so only deep-link logins fail.
* **deps:** the sort vocabulary published under `meta.schema` is renamed from `sort` to `sorts`, with no alias — rapiq's describe() emits only the plural key. The URL query parameter is unchanged (`?sort=-updatedAt` still works), and `sort` remains accepted as a deprecated build-input alias, so only consumers reading `meta.schema.sort` are affected. Schema descriptions additionally gain `indexes`, `filters.caseSensitive`, `filters.indexed` and `sorts.indexed`. For npm consumers, `ListMeta` in @privateaim/client-vue renames its `sort` key to `sorts`, and `HubError.issues` in @privateaim/errors is now `ReadonlyArray<Issue>` sourced from @ebec/core rather than a mutable `Issue[]` from validup — build the array before constructing the error and pass it through the constructor options.
* every entity field in HTTP request and response bodies, and in the rapiq query vocabulary (`fields`, `filter`, `sort`, `include`), is renamed from snake_case to camelCase, with no aliases. Telemetry log label keys `ref_type`/`ref_id` become `refType`/`refId`. Affects all `@privateaim/*` packages and the node-facing flat endpoints. Database columns are unchanged.
* `AuthupClientInjectionKey` is retyped to `IAuthupClient` consumers via the contract types; `Options.isServer` is removed from `@privateaim/client-vue` (it was declared but never read); and `installSocketManager` is now gated behind a new `realtime` install option, so consumers must pass `realtime: true` to keep the socket manager. `IEntityAPI` / `IEntityAPISlim` are now constrained to `ObjectLiteral`.
* entity record endpoints return { data, meta } instead of the bare record, so consumers must unwrap data; old clients against a new server break. The kit response types are renamed with no deprecated aliases: SingleResourceResponse -> EntityRecordResponse, CollectionResourceResponse -> EntityCollectionResponse, DomainAPI -> IEntityAPI, DomainAPISlim -> IEntityAPISlim.
* **client-ui:** the Bootstrap-compat CSS classes (.btn*, .alert*, .row/.col, .navbar*, .badge, .is-valid, .form-group, .form-switch, .text-*/.bg-* aliases, .dropdown*) are removed; use the @vuecs components / Tailwind utilities instead.
* **ui:** vuecs new majors + Tailwind v4 + repo-wide validup 0.5 + authup beta.48 ([#1668](https://github.com/PrivateAIM/hub/issues/1668))
* **deps:** bump routup and plugins to v6 ([#1624](https://github.com/PrivateAIM/hub/issues/1624))
* **errors:** introduce @privateaim/errors + sweep @ebec/http ([#1607](https://github.com/PrivateAIM/hub/issues/1607))

### Features

* add a tag-invalidated read cache for client binding lookups ([#2024](https://github.com/PrivateAIM/hub/issues/2024)) ([cffdfcb](https://github.com/PrivateAIM/hub/commit/cffdfcb717e315aaf89c0159cf7d3ea0c00e552b))
* add storage capability tokens for analysis buckets ([#2017](https://github.com/PrivateAIM/hub/issues/2017)) ([55142a8](https://github.com/PrivateAIM/hub/commit/55142a8fe2f4ceb1f732d6364e505d08e52c4632))
* adopt authup 1.0.0-beta.70 ([#1970](https://github.com/PrivateAIM/hub/issues/1970)) ([5cdba0f](https://github.com/PrivateAIM/hub/commit/5cdba0f8c1b5762b22c3808f21a9055f4d70531a))
* adopt docken, routup, rapiq, vuecs and hapic upstream features ([#2092](https://github.com/PrivateAIM/hub/issues/2092)) ([308a8f7](https://github.com/PrivateAIM/hub/commit/308a8f779a9b16bff7e9823f5800667ae457b9b1))
* adopt hapic and routup features, keep plugin error statuses, handle aborts ([#2033](https://github.com/PrivateAIM/hub/issues/2033)) ([d702cee](https://github.com/PrivateAIM/hub/commit/d702cee7250ef0aa80f4b9b495e3d38d1e94b8fa))
* adopt typeorm-extension 4.2.0 (UTC timestamps, boot migration locks) ([#1934](https://github.com/PrivateAIM/hub/issues/1934)) ([eddee85](https://github.com/PrivateAIM/hub/commit/eddee85bb9a63ca96a39d557823a57fefa1fbee5))
* align hub with authup's permission evaluator and close authorization gaps ([#1932](https://github.com/PrivateAIM/hub/issues/1932)) ([ec2d560](https://github.com/PrivateAIM/hub/commit/ec2d56054e96c470ba1495fd90441c7f8d837636))
* **analysis:** auto-generate url-friendly name and add display_name ([#1656](https://github.com/PrivateAIM/hub/issues/1656)) ([2d56b10](https://github.com/PrivateAIM/hub/commit/2d56b10f56c590a92f4f8f20a170269ea54d6619))
* authup beta.75, camelCase capability types, per-row post reads ([#2023](https://github.com/PrivateAIM/hub/issues/2023)) ([9dabc2b](https://github.com/PrivateAIM/hub/commit/9dabc2b951b0617194b1b1cecfc9a57826947cb8))
* authup beta.76, outbound timeouts, health probes and one-read post decisions ([#2026](https://github.com/PrivateAIM/hub/issues/2026)) ([3d27fe6](https://github.com/PrivateAIM/hub/commit/3d27fe670dd7c25423ded2c131220a5c64f54ac7))
* **auth:** upgrade Authup to beta.68 and use its authorization catalog ([#1903](https://github.com/PrivateAIM/hub/issues/1903)) ([f7e0baa](https://github.com/PrivateAIM/hub/commit/f7e0baa3848f586fd642fe4622574a771b5bafaa))
* back every queryable key with a real index and gate schema drift ([#1873](https://github.com/PrivateAIM/hub/issues/1873)) ([cdf83ce](https://github.com/PrivateAIM/hub/commit/cdf83ce24f4c58a247ae461cb80905261a409754))
* bucket uniqueness, transient worker retries, queue-only registry dispatch, dead routings and cache removal ([#1962](https://github.com/PrivateAIM/hub/issues/1962)) ([f9568e3](https://github.com/PrivateAIM/hub/commit/f9568e38374e0b56185d6b3b6d674e81edd49b6f))
* bump authup to 1.0.0-beta.77 and adopt new upstream features ([#2063](https://github.com/PrivateAIM/hub/issues/2063)) ([39985d0](https://github.com/PrivateAIM/hub/commit/39985d0c00bbff785bb4467eccbd36934b7fc22e))
* clear analysis temp bucket once all nodes are idle ([#1860](https://github.com/PrivateAIM/hub/issues/1860)) ([#1939](https://github.com/PrivateAIM/hub/issues/1939)) ([5094f2e](https://github.com/PrivateAIM/hub/commit/5094f2e288a48b1970f439d6c265baf89f0f004d))
* **client-ui:** modernize @vuecs/@authup/hapic stack & retire Bootstrap-compat layer ([#1726](https://github.com/PrivateAIM/hub/issues/1726)) ([dc47bf7](https://github.com/PrivateAIM/hub/commit/dc47bf79ad0abac55191c33297f1539d52527188))
* contract-first HTTP clients + a ./testing FakeClient subpath ([#1804](https://github.com/PrivateAIM/hub/issues/1804)) ([a3c826d](https://github.com/PrivateAIM/hub/commit/a3c826df69bba0af1993638fea5ee62995a1a8af))
* **core-kit:** restrict node component names to a fixed set ([#2106](https://github.com/PrivateAIM/hub/issues/2106)) ([db8bcee](https://github.com/PrivateAIM/hub/commit/db8bceef9f33b399bb5bc793b3c9ca517ce6c2fa))
* **deps:** bump authup to v1.0.0-beta.69 ([#1923](https://github.com/PrivateAIM/hub/issues/1923)) ([09f55fa](https://github.com/PrivateAIM/hub/commit/09f55fa3ee0c01285ce16472aecbddfcd9738afe))
* enforce storage read access and drop the cookie and download proxy ([#2019](https://github.com/PrivateAIM/hub/issues/2019)) ([ab16e77](https://github.com/PrivateAIM/hub/commit/ab16e778ae48ec69730ec3d2f3406ae391c85ea2))
* extract core types to server-kit package ([#1563](https://github.com/PrivateAIM/hub/issues/1563)) ([b754cf7](https://github.com/PrivateAIM/hub/commit/b754cf7024ad1890378ad59b1518d8e640f6ff4c))
* log entity references as labels instead of inline UUIDs ([#1655](https://github.com/PrivateAIM/hub/issues/1655)) ([449d38f](https://github.com/PrivateAIM/hub/commit/449d38f73b182d57baf455987f79f27606cda22a))
* migrate to routup v5 with web API handlers ([#1587](https://github.com/PrivateAIM/hub/issues/1587)) ([01c5881](https://github.com/PrivateAIM/hub/commit/01c5881294c4a2768b4842b0ab3ce9bc1345f732))
* node & analysis client credentials — read + write/rotate behind a core port ([#1696](https://github.com/PrivateAIM/hub/issues/1696)) ([a91ad0b](https://github.com/PrivateAIM/hub/commit/a91ad0b70763ec3b54bec7fd6298ab4a47611560))
* node status reporting with adapter snapshots and component self-reports ([#2072](https://github.com/PrivateAIM/hub/issues/2072)) ([e3914ea](https://github.com/PrivateAIM/hub/commit/e3914ea09d3eafe0c37c2179e68e8c63bb5dbc3e))
* project-anchored analyses, title-row add action and breadcrumbs ([#1825](https://github.com/PrivateAIM/hub/issues/1825)) ([61b71fa](https://github.com/PrivateAIM/hub/commit/61b71fa8a146d46aad624eb260e107e16fa176a8))
* realtime namespaces and rate-limit exemption reach through realm_scope ([#1964](https://github.com/PrivateAIM/hub/issues/1964)) ([e42cd06](https://github.com/PrivateAIM/hub/commit/e42cd0637fad827f72a222077c9fc2c2549f093a))
* record data/meta envelope, meta.schema discovery and dependency bump ([#1801](https://github.com/PrivateAIM/hub/issues/1801)) ([a509e93](https://github.com/PrivateAIM/hub/commit/a509e932c7f650b58ce237a13993026cb102121c)), closes [#1793](https://github.com/PrivateAIM/hub/issues/1793) [#1794](https://github.com/PrivateAIM/hub/issues/1794)
* record writes reach through grant realm_scope ([#1961](https://github.com/PrivateAIM/hub/issues/1961)) ([eba3ef8](https://github.com/PrivateAIM/hub/commit/eba3ef8f25c39cebea8f8285628f88fdb0b81718))
* redesign analysis & project list views ([#1821](https://github.com/PrivateAIM/hub/issues/1821)) ([c22e39e](https://github.com/PrivateAIM/hub/commit/c22e39ed392854aa7e70c8d0a62cbb844e974e63))
* redesign the master-image admin page with search, status filters and failure details ([#2069](https://github.com/PrivateAIM/hub/issues/2069)) ([ff51110](https://github.com/PrivateAIM/hub/commit/ff511100dcf6dd53aec2b59e6cee65d2b7ec6566))
* require analysis_read and participation reach for analysis reads ([#1955](https://github.com/PrivateAIM/hub/issues/1955)) ([9e798d6](https://github.com/PrivateAIM/hub/commit/9e798d647fa957854bb6f22c92956a4c40aa952b))
* require read permissions for catalogs, registry projects and events ([#1940](https://github.com/PrivateAIM/hub/issues/1940)) ([476cb60](https://github.com/PrivateAIM/hub/commit/476cb60c14eb84a4731cd902404827637195e873))
* scope analysis buckets, files and node events to analysis reach ([#1957](https://github.com/PrivateAIM/hub/issues/1957)) ([da20dd5](https://github.com/PrivateAIM/hub/commit/da20dd5965de1d21f829965f141eb89924268848))
* scope the analysis log proxies to analysis reach ([#1958](https://github.com/PrivateAIM/hub/issues/1958)) ([26a7f79](https://github.com/PrivateAIM/hub/commit/26a7f79a6e1fe364aca6e43666ee004a537c748d))
* **server-core:** allow filtering analyses by clientId ([#1930](https://github.com/PrivateAIM/hub/issues/1930)) ([3b942b3](https://github.com/PrivateAIM/hub/commit/3b942b368e335323c13f8a73229e0143ef9a60f2))
* **server-core:** analysis client capabilities API + node-side credential delivery ([#1695](https://github.com/PrivateAIM/hub/issues/1695)) ([155bd21](https://github.com/PrivateAIM/hub/commit/155bd216aee5b410d88266a77b7c610c8fabc5c6))
* **server-core:** auto-assign approved project nodes on analysis creation ([#1661](https://github.com/PrivateAIM/hub/issues/1661)) ([a435889](https://github.com/PrivateAIM/hub/commit/a43588987abf022e16777dd3fac15390bdebb973))
* **server-core:** call metadata recalculator on analysis create ([#1568](https://github.com/PrivateAIM/hub/issues/1568)) ([95bc34b](https://github.com/PrivateAIM/hub/commit/95bc34b8a2c9a3b676b66da9bf1f6007f03a4be4))
* **server-core:** node registry credentials read route ([#1718](https://github.com/PrivateAIM/hub/issues/1718)) ([eee921f](https://github.com/PrivateAIM/hub/commit/eee921f1e139f46ed17a524ebe68f57f7df7c90a))
* **server-core:** provision a dedicated Authup client per analysis ([#1693](https://github.com/PrivateAIM/hub/issues/1693)) ([451b89c](https://github.com/PrivateAIM/hub/commit/451b89cb3f361ee63e2354ca238f3ee2f04157ac))
* **server-core:** reconcile stuck analysis builds and distributions, judge staleness in core ([#1960](https://github.com/PrivateAIM/hub/issues/1960)) ([bb6cf17](https://github.com/PrivateAIM/hub/commit/bb6cf177d51d93905a8686edd639af1542e15c88))
* **server-core:** sweep stale analysis TEMP buckets ([#2115](https://github.com/PrivateAIM/hub/issues/2115)) ([c9e1142](https://github.com/PrivateAIM/hub/commit/c9e1142c6a5fafe9acc43429181e21d158e681a9))
* **server-http-kit:** accept a permission evaluator factory in the authorization middleware ([#2131](https://github.com/PrivateAIM/hub/issues/2131)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))
* squash unreleased migrations and add ref_type/ref_id to buckets ([#1886](https://github.com/PrivateAIM/hub/issues/1886)) ([bbad96a](https://github.com/PrivateAIM/hub/commit/bbad96ac3cf5822c466c27cab9083cbc8d9c2412))
* stip node client of analysis/project approval permissions ([#1734](https://github.com/PrivateAIM/hub/issues/1734)) ([f245eec](https://github.com/PrivateAIM/hub/commit/f245eec33d0823de046b7225f4cfa92c7966a0fc))
* trusted proxy hops, two-stage rate limiting, swagger-ui 5 ([#2034](https://github.com/PrivateAIM/hub/issues/2034)) ([cfeace3](https://github.com/PrivateAIM/hub/commit/cfeace3c55898195d1c3026d384c7bb666a7bf93))
* typed controller signatures, validators in kit packages, swagger via @trapi/cli ([#1590](https://github.com/PrivateAIM/hub/issues/1590)) ([74a35c8](https://github.com/PrivateAIM/hub/commit/74a35c8bed92036a00b581868589c40a192278aa))
* **ui:** vuecs new majors + Tailwind v4 + repo-wide validup 0.5 + authup beta.48 ([#1668](https://github.com/PrivateAIM/hub/issues/1668)) ([3b39672](https://github.com/PrivateAIM/hub/commit/3b396724ae9ac76b7f80909ec8f64d5ada2fa1c6))


### Bug Fixes

* analysis-node subscriber ([dfcf021](https://github.com/PrivateAIM/hub/commit/dfcf0210fd3e5e10375437c8fa841e74989c4d2e))
* **analysis:** make build & distribution check a reliable reconciliation path ([#1669](https://github.com/PrivateAIM/hub/issues/1669)) ([133704b](https://github.com/PrivateAIM/hub/commit/133704b6986e183d742dc9da899c276a0917b47e))
* **build:** add rootDir to service tsconfig.build.json files ([9128c63](https://github.com/PrivateAIM/hub/commit/9128c633160849e9ca20fcd165b64be80a004b64))
* **build:** replace __dirname with import.meta.dirname and enable tsdown shims ([b08de35](https://github.com/PrivateAIM/hub/commit/b08de35f59d325fda2222a3290b75561936e88e1))
* bump authup to v1.0.0-beta.36 ([76fb047](https://github.com/PrivateAIM/hub/commit/76fb047dfd551e4e3eddb23986693a19e68f8d3c))
* camelCase rename follow-ups — validator mount-key guard, entity-manager fallback, typedPages ([#1816](https://github.com/PrivateAIM/hub/issues/1816)) ([328c404](https://github.com/PrivateAIM/hub/commit/328c404d4c111296b29521bf98b33561c37fb73a)), closes [#1807](https://github.com/PrivateAIM/hub/issues/1807)
* chunk bulk entity removes so entity events stay bounded ([#2101](https://github.com/PrivateAIM/hub/issues/2101)) ([8b968c2](https://github.com/PrivateAIM/hub/commit/8b968c26e007ee09e49817588bb3ed59688d37d6)), closes [#2100](https://github.com/PrivateAIM/hub/issues/2100)
* **client-vue:** keep list filters on search and realtime inserts ([#2052](https://github.com/PrivateAIM/hub/issues/2052)) ([f0077bf](https://github.com/PrivateAIM/hub/commit/f0077bf1c6cd84fe49102c4222fda0a157136289))
* close five regressions of the v0.18.0 to beta.70 range ([#1973](https://github.com/PrivateAIM/hub/issues/1973)) ([41b6800](https://github.com/PrivateAIM/hub/commit/41b68001144e2f6743133c662e2d4af3035d0f79))
* connect every new node to a registry, and let node admins manage that connection ([#1859](https://github.com/PrivateAIM/hub/issues/1859)) ([0be5ce6](https://github.com/PrivateAIM/hub/commit/0be5ce63f7a3a50d70ef3d23351ae4409d47b87b))
* create permissions on start-up ([7d9db61](https://github.com/PrivateAIM/hub/commit/7d9db6113b354fa127dba9e7d7db0d615e51e730))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.34 ([ab6e812](https://github.com/PrivateAIM/hub/commit/ab6e81246850e6378e364afaf036d4b4155b1673))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.35 and align admin pages ([a2d742e](https://github.com/PrivateAIM/hub/commit/a2d742e33638ddc577e44bfffcf85b2698579527))
* **deps:** bump [@authup](https://github.com/authup) packages to v1.0.0-beta.52 ([#1746](https://github.com/PrivateAIM/hub/issues/1746)) ([6e18df7](https://github.com/PrivateAIM/hub/commit/6e18df7c3c5b3626d75e24b781248e890f7e278c))
* **deps:** bump @authup/* to 1.0.0-beta.71 ([#1976](https://github.com/PrivateAIM/hub/issues/1976)) ([ee40202](https://github.com/PrivateAIM/hub/commit/ee40202d44f716dacfb61ada6473fe73f23b9ac8))
* **deps:** bump @authup/* to 1.0.0-beta.72 ([#1984](https://github.com/PrivateAIM/hub/issues/1984)) ([52836fc](https://github.com/PrivateAIM/hub/commit/52836fc9e782eba57b78901ef272ef0ee69a2574))
* **deps:** bump @authup/* to 1.0.0-beta.74 ([e3e3b6f](https://github.com/PrivateAIM/hub/commit/e3e3b6fccb61f34960197835465f8a12f608163c))
* **deps:** bump authup to beta.59, rapiq to beta.16 and the vuecs packages ([9e53ad1](https://github.com/PrivateAIM/hub/commit/9e53ad11fe49dc3dc6ad827998dc02ef26304378))
* **deps:** bump authup to beta.62, rapiq to 2.2 and the ebec/hapic/validup/ilingo stack ([#1843](https://github.com/PrivateAIM/hub/issues/1843)) ([8115fb0](https://github.com/PrivateAIM/hub/commit/8115fb00e148d42bd861c858e324d4b9f32028e6))
* **deps:** bump authup to beta.63 and align the toolchain ([#1851](https://github.com/PrivateAIM/hub/issues/1851)) ([80830e6](https://github.com/PrivateAIM/hub/commit/80830e651ccfb46d0d5e362857eb87dba2df9671))
* **deps:** bump authup to beta.65 and follow the FHS provisioning move ([#1882](https://github.com/PrivateAIM/hub/issues/1882)) ([0cb7565](https://github.com/PrivateAIM/hub/commit/0cb756505154ef48b604665e74231d1dcf733a6f))
* **deps:** bump dotenv from 17.4.2 to 18.0.7 in the majorprod group ([#1942](https://github.com/PrivateAIM/hub/issues/1942)) ([a68562a](https://github.com/PrivateAIM/hub/commit/a68562a09178dcbf79f2b3b3158e1d22cb088a91))
* **deps:** bump ilingo, validup, trapi and authup to their latest versions ([9461ec8](https://github.com/PrivateAIM/hub/commit/9461ec8f7024c6bfdb4a26baef2fc7491eb00680))
* **deps:** bump minorandpatch group and dev majors except typescript ([#1977](https://github.com/PrivateAIM/hub/issues/1977)) ([17d5922](https://github.com/PrivateAIM/hub/commit/17d5922db81fb29dc46c7b40133eb903e14596aa))
* **deps:** bump the minorandpatch group ([#2032](https://github.com/PrivateAIM/hub/issues/2032)) ([4d18c34](https://github.com/PrivateAIM/hub/commit/4d18c345d40bde4ba22081572fc1c6af6cd877ab))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1653](https://github.com/PrivateAIM/hub/issues/1653)) ([db03012](https://github.com/PrivateAIM/hub/commit/db030128f7d4b766f2202a3afe70ae9bc7f09c5a))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1626](https://github.com/PrivateAIM/hub/issues/1626)) ([73580a8](https://github.com/PrivateAIM/hub/commit/73580a804599727c9436652f08d5689e7063f9d5))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1829](https://github.com/PrivateAIM/hub/issues/1829)) ([32e641f](https://github.com/PrivateAIM/hub/commit/32e641f3a15d909c9a95676690464daba154b7da))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1589](https://github.com/PrivateAIM/hub/issues/1589)) ([3358afc](https://github.com/PrivateAIM/hub/commit/3358afc590f01884ac0f6c3faaa6ef9423e47422))
* **deps:** bump the minorandpatch group across 1 directory with 17 updates ([#1774](https://github.com/PrivateAIM/hub/issues/1774)) ([d5e87e2](https://github.com/PrivateAIM/hub/commit/d5e87e229430405ca94c4ab91ae914ec482133a0))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#2097](https://github.com/PrivateAIM/hub/issues/2097)) ([53c6333](https://github.com/PrivateAIM/hub/commit/53c6333e893564d1bc3c8387699c574962dabfb3))
* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1736](https://github.com/PrivateAIM/hub/issues/1736)) ([e3e5658](https://github.com/PrivateAIM/hub/commit/e3e5658d4d711b5afad3aef8a1491a8b1fc9cc19))
* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#1592](https://github.com/PrivateAIM/hub/issues/1592)) ([727fea3](https://github.com/PrivateAIM/hub/commit/727fea3427c2932883edd249a73b251685d76aa0))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1552](https://github.com/PrivateAIM/hub/issues/1552)) ([577f530](https://github.com/PrivateAIM/hub/commit/577f5305c6358470e5bf9d26faeb1d2f3b64a3dd))
* **deps:** bump the minorandpatch group with 10 updates ([1cfa8c3](https://github.com/PrivateAIM/hub/commit/1cfa8c3e312a7434ff5a0ef2f3f90964e4e7225b))
* **deps:** bump the minorandpatch group with 2 updates ([#2047](https://github.com/PrivateAIM/hub/issues/2047)) ([1a0b6ca](https://github.com/PrivateAIM/hub/commit/1a0b6ca4b8a7f8c73417f56c89f359bccbe09ed2))
* **deps:** bump the minorandpatch group with 30 updates ([#1931](https://github.com/PrivateAIM/hub/issues/1931)) ([bee4598](https://github.com/PrivateAIM/hub/commit/bee45988faa2fb11c7ecd46a27360009a03eda66))
* **deps:** bump the minorandpatch group with 7 updates ([#2020](https://github.com/PrivateAIM/hub/issues/2020)) ([30a13e4](https://github.com/PrivateAIM/hub/commit/30a13e4ae41d408cab2333bc020a654d6eb9fd1a))
* **deps:** bump the minorandpatch group with 8 updates ([#1862](https://github.com/PrivateAIM/hub/issues/1862)) ([450bc71](https://github.com/PrivateAIM/hub/commit/450bc71ca82f0cccee979d61995cd7d371178e95))
* **deps:** bump the minorandpatch group with 9 updates ([#2000](https://github.com/PrivateAIM/hub/issues/2000)) ([f393377](https://github.com/PrivateAIM/hub/commit/f393377ef14004e4d015f480faaabfb465a45d8b))
* destroy DataSource on error paths in migration CLI and DatabaseModule ([#1741](https://github.com/PrivateAIM/hub/issues/1741)) ([efd11a9](https://github.com/PrivateAIM/hub/commit/efd11a998f3d1c26789f92652b367ee8134232d1))
* enable node.client to access account_secret of registryProject entity ([1cbe079](https://github.com/PrivateAIM/hub/commit/1cbe079386e5d32584956a65252bd36da1944ec1))
* gate distribution, not the build, on node approval ([#1946](https://github.com/PrivateAIM/hub/issues/1946)) ([67ca4a9](https://github.com/PrivateAIM/hub/commit/67ca4a979896e2c97a101a3b54264e83e73c9c52))
* gate relation reads by target type and require explicit migration generate servers ([#2116](https://github.com/PrivateAIM/hub/issues/2116)) ([f03cbcc](https://github.com/PrivateAIM/hub/commit/f03cbcc8dfd6cfc2a4026278212372d16a70051a))
* guarantee that metadata component is called ([#1534](https://github.com/PrivateAIM/hub/issues/1534)) ([3a0d520](https://github.com/PrivateAIM/hub/commit/3a0d520336b47e995f7205ed8c02ef09743c8e79))
* harden node authority, build claims and service shutdown ([#1996](https://github.com/PrivateAIM/hub/issues/1996)) ([027d1a0](https://github.com/PrivateAIM/hub/commit/027d1a0b9c761a119d67a0641b5911d837672ade))
* migration path + build-/distribution-status aggregation ([#1529](https://github.com/PrivateAIM/hub/issues/1529)) ([6ad6c1d](https://github.com/PrivateAIM/hub/commit/6ad6c1d11d6e9dd3be154b234a1bfae8fc906ff1))
* pass queueRouter to all callers subclasses and fix DatabaseModul… ([#1541](https://github.com/PrivateAIM/hub/issues/1541)) ([558f1da](https://github.com/PrivateAIM/hub/commit/558f1dafab2da1a82a5919ed47bf4c5620404971))
* pass skipProjectApproval and skipAnalysisApproval to controllers ([9af7ecf](https://github.com/PrivateAIM/hub/commit/9af7ecf039ccb5950eb657fde55ccad525b28b10))
* pickEntityAPI leaked the excluded keys at runtime ([a3c826d](https://github.com/PrivateAIM/hub/commit/a3c826df69bba0af1993638fea5ee62995a1a8af))
* properly init nodeClientService to node repository ([7f19abf](https://github.com/PrivateAIM/hub/commit/7f19abf6dae15605f93e2c37704287278f31c511))
* **realtime:** deliver realtime updates for analysis & project node lists ([#1684](https://github.com/PrivateAIM/hub/issues/1684)) ([adccc77](https://github.com/PrivateAIM/hub/commit/adccc773dd808af360f8b1c1f05b4351fc4cdcbf))
* refuse fractional and suffixed integer env vars ([#2114](https://github.com/PrivateAIM/hub/issues/2114)) ([b3b8999](https://github.com/PrivateAIM/hub/commit/b3b8999dceb7bda4e296d4bea0cbc25a8ea0ce43))
* release prep, squash unreleased migrations, boot-time node-client permission sync, non-retrying log writes ([#1948](https://github.com/PrivateAIM/hub/issues/1948)) ([d4e94d9](https://github.com/PrivateAIM/hub/commit/d4e94d9999e2d96842abaf319dd0adad9b4787f5))
* render correct registry host for node registry credentials ([#1757](https://github.com/PrivateAIM/hub/issues/1757)) ([79ea47e](https://github.com/PrivateAIM/hub/commit/79ea47e475e2fca0e79ea72aace0f9f5b5d290d1))
* **server-core,server-storage,server-telemetry,server-messenger:** migrate tsdown bundle to unbundle ([0c700d1](https://github.com/PrivateAIM/hub/commit/0c700d13cd9212dd2dcdceb21bd105b1ee54986b))
* **server-core:** authorize analysis bucket and bucket-file writes ([#1944](https://github.com/PrivateAIM/hub/issues/1944)) ([8fce9bb](https://github.com/PrivateAIM/hub/commit/8fce9bb5f1e3ecc2d97f58cf1a1fb9f063e8f094))
* **server-core:** derive project analysis count from rows to prevent negative values ([#1699](https://github.com/PrivateAIM/hub/issues/1699)) ([dd0faa2](https://github.com/PrivateAIM/hub/commit/dd0faa2ff6c0bda49e533117716b4a8bc8fb403a)), closes [#1689](https://github.com/PrivateAIM/hub/issues/1689)
* **server-core:** field projections + bump rapiq beta.9 / authup beta.56 (restore json columns) ([#1780](https://github.com/PrivateAIM/hub/issues/1780)) ([0765653](https://github.com/PrivateAIM/hub/commit/07656537a16d55a9b1e9158f378cde40e97cde99))
* **server-core:** race-safe process-status transitions ([#1954](https://github.com/PrivateAIM/hub/issues/1954)) ([68e802b](https://github.com/PrivateAIM/hub/commit/68e802b3244c446e00bb013530032133e9555bd1))
* **server-core:** register TypeORM subscribers after DataSource.initialize() ([971abfe](https://github.com/PrivateAIM/hub/commit/971abfe1ac4dc3e963d76656ea4623bb65770a01))
* **server-core:** resolve RegistryComponentCaller lazily so Harbor provisioning actually runs ([#1894](https://github.com/PrivateAIM/hub/issues/1894)) ([62c4b2b](https://github.com/PrivateAIM/hub/commit/62c4b2bf0fa83cb879613e419f8274ae66a69d5c)), closes [#1893](https://github.com/PrivateAIM/hub/issues/1893)
* **server-http-kit:** honor cookiePrefix in the authup cookie fallback ([#1891](https://github.com/PrivateAIM/hub/issues/1891)) ([a0d37a6](https://github.com/PrivateAIM/hub/commit/a0d37a6f1a11ebc0849d75a0de7903fc4a543f93)), closes [#1890](https://github.com/PrivateAIM/hub/issues/1890)
* **server-kit,server-core,server-core-worker:** bounded command retries and awaited result events (plan 018, phase 1) ([#1935](https://github.com/PrivateAIM/hub/issues/1935)) ([54c4174](https://github.com/PrivateAIM/hub/commit/54c417400910c67a3bbddcbadcf24516814a14ab))
* **server-messenger:** end SSE streams and parked long-polls on shutdown ([#2036](https://github.com/PrivateAIM/hub/issues/2036)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))
* set progress to max 100 ([fc78d15](https://github.com/PrivateAIM/hub/commit/fc78d158cd2b5334b73575c5db02c4cc85a21ba7))
* stop disabling TLS certificate verification ([#2130](https://github.com/PrivateAIM/hub/issues/2130)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))
* stop registry deletion from destroying nodes and analyses; fix registry projects sidebar ([#1786](https://github.com/PrivateAIM/hub/issues/1786)) ([1ad6338](https://github.com/PrivateAIM/hub/commit/1ad63387cc6f1f9cf59c0e33cc661f2980d1cc0d))
* **telemetry-kit,server-db-kit,server-telemetry:** harden the telemetry event system ([#1866](https://github.com/PrivateAIM/hub/issues/1866)) ([dd579e9](https://github.com/PrivateAIM/hub/commit/dd579e934bbdaa1408324983fe15795df1babc64))
* trust only the core client's capability tokens and fix three audit findings ([#2035](https://github.com/PrivateAIM/hub/issues/2035)) ([7c96e60](https://github.com/PrivateAIM/hub/commit/7c96e60ca83270311c2747a05f6d9ac50d396249))
* widen build_size / bucket file size to bigint ([#1631](https://github.com/PrivateAIM/hub/issues/1631)) ([24922c0](https://github.com/PrivateAIM/hub/commit/24922c03db23c917fc0e7a7e35c27ff397ae3871))


### Performance Improvements

* lookup and foreign key indexes, plus fixes found in the index audit ([#1945](https://github.com/PrivateAIM/hub/issues/1945)) ([cf8af59](https://github.com/PrivateAIM/hub/commit/cf8af594aab41a08afc5cf4d6eb1e11ffb9ea731))


### Miscellaneous Chores

* **deps:** bump routup and plugins to v6 ([#1624](https://github.com/PrivateAIM/hub/issues/1624)) ([e49dbd2](https://github.com/PrivateAIM/hub/commit/e49dbd22963e12232def70254eb93ff291422fc0))


### Code Refactoring

* camelCase entity properties, domain types & HTTP API ([#1806](https://github.com/PrivateAIM/hub/issues/1806)) ([de57704](https://github.com/PrivateAIM/hub/commit/de57704372da5578f13003e4360e92cb89f052e2))
* components and message bus come from synergos ([#1965](https://github.com/PrivateAIM/hub/issues/1965)) ([dbbbbfb](https://github.com/PrivateAIM/hub/commit/dbbbbfb55bfdce82ee892cd15707b13eb88d75f9))
* **errors:** introduce @privateaim/errors + sweep @ebec/http ([#1607](https://github.com/PrivateAIM/hub/issues/1607)) ([954e06f](https://github.com/PrivateAIM/hub/commit/954e06fbf8facb49f897b32be84bb93c51a85622))
* migrate from synergos to hubwire 0.2 ([#1968](https://github.com/PrivateAIM/hub/issues/1968)) ([a051e5f](https://github.com/PrivateAIM/hub/commit/a051e5ffddbdc7ccae58d119a0d92d93842d6e12))
* one buildActorContext, no robot identity, authorization in core ([#1941](https://github.com/PrivateAIM/hub/issues/1941)) ([ee1bde7](https://github.com/PrivateAIM/hub/commit/ee1bde741f64966e4273fa8548a8405d6c05a6ef))
* **server-core:** remove TaskManager, correlate bucket replies by their refs ([#1959](https://github.com/PrivateAIM/hub/issues/1959)) ([710729c](https://github.com/PrivateAIM/hub/commit/710729c47b57e2f43196629e17727b5eac598732))


### Build System

* require Node 26 across workspaces and CI ([3b1989e](https://github.com/PrivateAIM/hub/commit/3b1989eb5bdb44ca91c95092d0de38f8d3700153))
* upgrade eslint config to v3 and require Node 24 ([652d794](https://github.com/PrivateAIM/hub/commit/652d794c872bf59177512a2a8ad10f26bb5545f1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.22.0 to ^0.23.0
    * @privateaim/core-realtime-kit bumped from ^0.20.0 to ^0.23.0
    * @privateaim/errors bumped from ^0.21.2 to ^0.23.0
    * @privateaim/kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/server-core-worker-kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/server-db-kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/server-http-kit bumped from ^0.21.3 to ^0.23.0
    * @privateaim/server-kit bumped from ^0.21.3 to ^0.23.0
    * @privateaim/server-realtime-kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/server-storage-kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/server-telemetry bumped from ^0.21.3 to ^0.23.0
    * @privateaim/server-telemetry-kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/storage-kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/telemetry-kit bumped from ^0.21.2 to ^0.23.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.22.0 to ^0.23.0
    * @privateaim/server-test-kit bumped from ^0.21.2 to ^0.23.0

## [0.22.0](https://github.com/PrivateAIM/hub/compare/v0.21.2...v0.22.0) (2026-12-04)


### ⚠ BREAKING CHANGES

* **core-kit:** NODE_COMPONENT_NAME_PATTERN is removed. A component name outside NodeComponentName, including kebab-case or snake_case spellings such as message-broker, is rejected with 400.

### Features

* **core-kit:** restrict node component names to a fixed set ([#2106](https://github.com/PrivateAIM/hub/issues/2106)) ([db8bcee](https://github.com/PrivateAIM/hub/commit/db8bceef9f33b399bb5bc793b3c9ca517ce6c2fa))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.21.1 to ^0.22.0
    * @privateaim/core-realtime-kit bumped from ^0.20.1 to ^0.20.0
    * @privateaim/errors bumped from ^0.21.1 to ^0.21.2
    * @privateaim/kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-core-worker-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-db-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-http-kit bumped from ^0.21.2 to ^0.21.3
    * @privateaim/server-kit bumped from ^0.21.2 to ^0.21.3
    * @privateaim/server-realtime-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-storage-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-telemetry bumped from ^0.21.2 to ^0.21.3
    * @privateaim/server-telemetry-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/storage-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/telemetry-kit bumped from ^0.21.1 to ^0.21.2
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.21.1 to ^0.22.0
    * @privateaim/server-test-kit bumped from ^0.21.1 to ^0.21.2

## [0.21.2](https://github.com/PrivateAIM/hub/compare/v0.21.1...v0.21.2) (2026-12-03)


### Features

* adopt docken, routup, rapiq, vuecs and hapic upstream features ([#2092](https://github.com/PrivateAIM/hub/issues/2092)) ([308a8f7](https://github.com/PrivateAIM/hub/commit/308a8f779a9b16bff7e9823f5800667ae457b9b1))


### Bug Fixes

* chunk bulk entity removes so entity events stay bounded ([#2101](https://github.com/PrivateAIM/hub/issues/2101)) ([8b968c2](https://github.com/PrivateAIM/hub/commit/8b968c26e007ee09e49817588bb3ed59688d37d6)), closes [#2100](https://github.com/PrivateAIM/hub/issues/2100)
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#2097](https://github.com/PrivateAIM/hub/issues/2097)) ([53c6333](https://github.com/PrivateAIM/hub/commit/53c6333e893564d1bc3c8387699c574962dabfb3))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/core-realtime-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/errors bumped from ^0.21.0 to ^0.21.1
    * @privateaim/kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-core-worker-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-db-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-http-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-realtime-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-storage-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-telemetry bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-telemetry-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/storage-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/telemetry-kit bumped from ^0.21.0 to ^0.21.1
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-test-kit bumped from ^0.21.0 to ^0.21.1

## [0.21.1](https://github.com/PrivateAIM/hub/compare/v0.21.0...v0.21.1) (2026-12-01)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/core-realtime-kit bumped from ^0.20.1 to ^0.20.0
    * @privateaim/errors bumped from ^0.20.1 to ^0.21.0
    * @privateaim/kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/server-core-worker-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/server-db-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/server-http-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-realtime-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/server-storage-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/server-telemetry bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-telemetry-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/storage-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/telemetry-kit bumped from ^0.20.1 to ^0.21.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/server-test-kit bumped from ^0.20.1 to ^0.21.0

## [0.21.0](https://github.com/PrivateAIM/hub/compare/v0.20.0...v0.21.0) (2026-12-01)


### ⚠ BREAKING CHANGES

* a logged-in identity without one of the bucket permissions no longer reads buckets or files it does not own.

### Features

* bump authup to 1.0.0-beta.77 and adopt new upstream features ([#2063](https://github.com/PrivateAIM/hub/issues/2063)) ([39985d0](https://github.com/PrivateAIM/hub/commit/39985d0c00bbff785bb4467eccbd36934b7fc22e))
* enforce storage read access and drop the cookie and download proxy ([#2019](https://github.com/PrivateAIM/hub/issues/2019)) ([ab16e77](https://github.com/PrivateAIM/hub/commit/ab16e778ae48ec69730ec3d2f3406ae391c85ea2))
* node status reporting with adapter snapshots and component self-reports ([#2072](https://github.com/PrivateAIM/hub/issues/2072)) ([e3914ea](https://github.com/PrivateAIM/hub/commit/e3914ea09d3eafe0c37c2179e68e8c63bb5dbc3e))
* redesign the master-image admin page with search, status filters and failure details ([#2069](https://github.com/PrivateAIM/hub/issues/2069)) ([ff51110](https://github.com/PrivateAIM/hub/commit/ff511100dcf6dd53aec2b59e6cee65d2b7ec6566))


### Bug Fixes

* **client-vue:** keep list filters on search and realtime inserts ([#2052](https://github.com/PrivateAIM/hub/issues/2052)) ([f0077bf](https://github.com/PrivateAIM/hub/commit/f0077bf1c6cd84fe49102c4222fda0a157136289))
* **deps:** bump the minorandpatch group with 2 updates ([#2047](https://github.com/PrivateAIM/hub/issues/2047)) ([1a0b6ca](https://github.com/PrivateAIM/hub/commit/1a0b6ca4b8a7f8c73417f56c89f359bccbe09ed2))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/core-realtime-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/errors bumped from ^0.20.0 to ^0.20.1
    * @privateaim/kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/server-core-worker-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/server-db-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/server-http-kit bumped from ^0.20.0 to ^0.21.0
    * @privateaim/server-kit bumped from ^0.20.0 to ^0.21.0
    * @privateaim/server-realtime-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/server-storage-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/server-telemetry bumped from ^0.20.0 to ^0.21.0
    * @privateaim/server-telemetry-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/storage-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/telemetry-kit bumped from ^0.20.0 to ^0.20.1
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/server-test-kit bumped from ^0.20.0 to ^0.20.1

## [0.20.0](https://github.com/PrivateAIM/hub/compare/v0.19.2...v0.20.0) (2026-11-19)


### ⚠ BREAKING CHANGES

* @privateaim/core-http-kit and @privateaim/messenger-http-kit no longer export isClientError or isClientErrorWithStatusCode; import them from hapic.
* @privateaim/core-http-kit and @privateaim/messenger-http-kit no longer export isClientError or isClientErrorWithStatusCode; import them from hapic.
* core-http-kit, storage-kit and telemetry-kit no longer export BaseAPIContext; their API classes extend hapic's BaseAPI.
* requires Authup 1.0.0-beta.75. The provisioned token exchange capability value has to list bucketFile; see the deployment configuration guide for the rollout order.
* All workspaces and service deployments now require Node.js >=26.0.0.
* Node.js >=24.0.0 is required. Import forwarded error helpers from @ebec/core, theme helpers from @authup/client-web-kit-theme, and permission evaluator test helpers from @authup/server-test-kit instead of the PrivateAIM barrels.

### Features

* add a tag-invalidated read cache for client binding lookups ([#2024](https://github.com/PrivateAIM/hub/issues/2024)) ([cffdfcb](https://github.com/PrivateAIM/hub/commit/cffdfcb717e315aaf89c0159cf7d3ea0c00e552b))
* add storage capability tokens for analysis buckets ([#2017](https://github.com/PrivateAIM/hub/issues/2017)) ([55142a8](https://github.com/PrivateAIM/hub/commit/55142a8fe2f4ceb1f732d6364e505d08e52c4632))
* adopt hapic and routup features, keep plugin error statuses, handle aborts ([#2033](https://github.com/PrivateAIM/hub/issues/2033)) ([d702cee](https://github.com/PrivateAIM/hub/commit/d702cee7250ef0aa80f4b9b495e3d38d1e94b8fa))
* authup beta.75, camelCase capability types, per-row post reads ([#2023](https://github.com/PrivateAIM/hub/issues/2023)) ([9dabc2b](https://github.com/PrivateAIM/hub/commit/9dabc2b951b0617194b1b1cecfc9a57826947cb8))
* authup beta.76, outbound timeouts, health probes and one-read post decisions ([#2026](https://github.com/PrivateAIM/hub/issues/2026)) ([3d27fe6](https://github.com/PrivateAIM/hub/commit/3d27fe670dd7c25423ded2c131220a5c64f54ac7))
* trusted proxy hops, two-stage rate limiting, swagger-ui 5 ([#2034](https://github.com/PrivateAIM/hub/issues/2034)) ([cfeace3](https://github.com/PrivateAIM/hub/commit/cfeace3c55898195d1c3026d384c7bb666a7bf93))


### Bug Fixes

* **deps:** bump @authup/* to 1.0.0-beta.74 ([e3e3b6f](https://github.com/PrivateAIM/hub/commit/e3e3b6fccb61f34960197835465f8a12f608163c))
* **deps:** bump the minorandpatch group ([#2032](https://github.com/PrivateAIM/hub/issues/2032)) ([4d18c34](https://github.com/PrivateAIM/hub/commit/4d18c345d40bde4ba22081572fc1c6af6cd877ab))
* **deps:** bump the minorandpatch group with 7 updates ([#2020](https://github.com/PrivateAIM/hub/issues/2020)) ([30a13e4](https://github.com/PrivateAIM/hub/commit/30a13e4ae41d408cab2333bc020a654d6eb9fd1a))
* **deps:** bump the minorandpatch group with 9 updates ([#2000](https://github.com/PrivateAIM/hub/issues/2000)) ([f393377](https://github.com/PrivateAIM/hub/commit/f393377ef14004e4d015f480faaabfb465a45d8b))
* harden node authority, build claims and service shutdown ([#1996](https://github.com/PrivateAIM/hub/issues/1996)) ([027d1a0](https://github.com/PrivateAIM/hub/commit/027d1a0b9c761a119d67a0641b5911d837672ade))
* trust only the core client's capability tokens and fix three audit findings ([#2035](https://github.com/PrivateAIM/hub/issues/2035)) ([7c96e60](https://github.com/PrivateAIM/hub/commit/7c96e60ca83270311c2747a05f6d9ac50d396249))


### Build System

* require Node 26 across workspaces and CI ([3b1989e](https://github.com/PrivateAIM/hub/commit/3b1989eb5bdb44ca91c95092d0de38f8d3700153))
* upgrade eslint config to v3 and require Node 24 ([652d794](https://github.com/PrivateAIM/hub/commit/652d794c872bf59177512a2a8ad10f26bb5545f1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/core-realtime-kit bumped from ^0.18.3 to ^0.20.0
    * @privateaim/errors bumped from ^0.19.1 to ^0.20.0
    * @privateaim/kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-core-worker-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-db-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-http-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-realtime-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-storage-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-telemetry bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-telemetry-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/storage-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/telemetry-kit bumped from ^0.19.2 to ^0.20.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-test-kit bumped from ^0.19.2 to ^0.20.0

## [0.19.2](https://github.com/PrivateAIM/hub/compare/v0.19.1...v0.19.2) (2026-10-27)


### Bug Fixes

* **deps:** bump @authup/* to 1.0.0-beta.72 ([#1984](https://github.com/PrivateAIM/hub/issues/1984)) ([52836fc](https://github.com/PrivateAIM/hub/commit/52836fc9e782eba57b78901ef272ef0ee69a2574))
* **deps:** bump the minorandpatch group with 10 updates ([1cfa8c3](https://github.com/PrivateAIM/hub/commit/1cfa8c3e312a7434ff5a0ef2f3f90964e4e7225b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/core-realtime-kit bumped from ^0.18.2 to ^0.18.3
    * @privateaim/errors bumped from ^0.19.0 to ^0.19.1
    * @privateaim/kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-core-worker-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-db-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-http-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-realtime-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-storage-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-telemetry bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-telemetry-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/storage-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/telemetry-kit bumped from ^0.19.1 to ^0.19.2
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-test-kit bumped from ^0.19.1 to ^0.19.2

## [0.19.1](https://github.com/PrivateAIM/hub/compare/v0.19.0...v0.19.1) (2026-10-20)


### Bug Fixes

* **deps:** bump @authup/* to 1.0.0-beta.71 ([#1976](https://github.com/PrivateAIM/hub/issues/1976)) ([ee40202](https://github.com/PrivateAIM/hub/commit/ee40202d44f716dacfb61ada6473fe73f23b9ac8))
* **deps:** bump minorandpatch group and dev majors except typescript ([#1977](https://github.com/PrivateAIM/hub/issues/1977)) ([17d5922](https://github.com/PrivateAIM/hub/commit/17d5922db81fb29dc46c7b40133eb903e14596aa))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/core-realtime-kit bumped from ^0.18.1 to ^0.18.2
    * @privateaim/errors bumped from ^0.18.1 to ^0.19.0
    * @privateaim/kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-core-worker-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-db-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-http-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-realtime-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-storage-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-telemetry bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-telemetry-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/storage-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/telemetry-kit bumped from ^0.19.0 to ^0.19.1
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-test-kit bumped from ^0.19.0 to ^0.19.1

## [0.19.0](https://github.com/PrivateAIM/hub/compare/v0.18.0...v0.19.0) (2026-10-19)


### ⚠ BREAKING CHANGES

* assertRecordReach, reachesRecord, hasUnboundedReach, holdsPermission, isPermissionDenial, buildRecordPolicyData and RecordReach are removed from @privateaim/server-kit. The server-test-kit actor fakes deny with authup's PermissionError instead of PermissionDeniedError.
* the kit *Caller classes are renamed to *Dispatcher and their call* methods to dispatch* (e.g. AnalysisBuilderComponentCaller.callExecute -> AnalysisBuilderComponentDispatcher.dispatchExecute, BucketFileTaskCaller -> BucketFileTaskDispatcher, LogComponentCaller.callWrite -> LogComponentDispatcher.dispatchWrite), with no aliases. They extend hubwire's RemoteDispatcher: their options no longer take hooks and the inherited call() is dispatch(). server-kit removes createDispatchCallerLogHooks and renames createWorkerCallerLogHooks to createRemoteWorkerLogHooks. Consumers of the kits need hubwire installed instead of synergos.
* hub caller subclasses (BucketComponentCaller, LogComponentCaller, AnalysisBuilderComponentCaller, ...) require `messageBus`; server-kit, server-core-worker-kit, server-storage-kit and server-telemetry-kit depend on synergos instead of ergos.
* createMasterRealmActor and createNonMasterRealmActor are removed from @privateaim/server-test-kit (use createAllowAllActor / createScopedActor). hasUnboundedReach and assertRecordReach take Pick<ActorContext, 'permissionEvaluator'>. Master-realm clients without unbounded grants are no longer exempt from rate limiting or admitted to foreign realm namespaces.
* server-kit no longer exports Cache, CacheModule, CacheInjectionKey, CACHE_MODULE_NAME, buildCacheKey, CacheAdapter, MemoryCacheAdapter, RedisCacheAdapter, CacheSetOptions, CacheClearOptions or CacheKeyBuildOptions, and BaseApplicationBuilder.withCache() is gone.
* writes need grants whose realm_scope reaches the record's realm — master-realm users with `own` grants write only in the master realm. analysis_node_log_create must be provisioned in Authup before upgrading. Analysis commands need analysis_execution_start or analysis_update. node.clientId can no longer be set over the API.
* reading analysis logs needs an analysis read permission and an approved node or the grant's reach; reading a node's logs needs analysis_update or analysis_approve; deleting logs needs analysis_update through the grant, not through taking part as a node.
* **server-core:** TaskManager and its types are removed from @privateaim/server-kit; IBucketCaller methods take no metadata argument. Stop old server-core replicas before new ones serve traffic: an old replica holding the ordered storageBucketEvents slot drops replies for creates a new replica sent (recover with the storageCheck command).
* these endpoints now need `analysis_read` (or an analysis write permission) and are narrowed to reach. Downloading or listing result files needs `analysis_result_read`; grant it to roles that read results.
* provision `analysis_read` in Authup before upgrading (until then every node save fails), grant it to roles that view analyses, and grant cross-realm roles - including a non-`system` worker client - their analysis permissions at realm_scope `any`. Master-realm users are no longer able to read every realm's analyses by realm name alone.

### Features

* adopt authup 1.0.0-beta.70 ([#1970](https://github.com/PrivateAIM/hub/issues/1970)) ([5cdba0f](https://github.com/PrivateAIM/hub/commit/5cdba0f8c1b5762b22c3808f21a9055f4d70531a))
* bucket uniqueness, transient worker retries, queue-only registry dispatch, dead routings and cache removal ([#1962](https://github.com/PrivateAIM/hub/issues/1962)) ([f9568e3](https://github.com/PrivateAIM/hub/commit/f9568e38374e0b56185d6b3b6d674e81edd49b6f))
* realtime namespaces and rate-limit exemption reach through realm_scope ([#1964](https://github.com/PrivateAIM/hub/issues/1964)) ([e42cd06](https://github.com/PrivateAIM/hub/commit/e42cd0637fad827f72a222077c9fc2c2549f093a))
* record writes reach through grant realm_scope ([#1961](https://github.com/PrivateAIM/hub/issues/1961)) ([eba3ef8](https://github.com/PrivateAIM/hub/commit/eba3ef8f25c39cebea8f8285628f88fdb0b81718))
* require analysis_read and participation reach for analysis reads ([#1955](https://github.com/PrivateAIM/hub/issues/1955)) ([9e798d6](https://github.com/PrivateAIM/hub/commit/9e798d647fa957854bb6f22c92956a4c40aa952b))
* scope analysis buckets, files and node events to analysis reach ([#1957](https://github.com/PrivateAIM/hub/issues/1957)) ([da20dd5](https://github.com/PrivateAIM/hub/commit/da20dd5965de1d21f829965f141eb89924268848))
* scope the analysis log proxies to analysis reach ([#1958](https://github.com/PrivateAIM/hub/issues/1958)) ([26a7f79](https://github.com/PrivateAIM/hub/commit/26a7f79a6e1fe364aca6e43666ee004a537c748d))
* **server-core:** reconcile stuck analysis builds and distributions, judge staleness in core ([#1960](https://github.com/PrivateAIM/hub/issues/1960)) ([bb6cf17](https://github.com/PrivateAIM/hub/commit/bb6cf177d51d93905a8686edd639af1542e15c88))


### Bug Fixes

* **server-core:** race-safe process-status transitions ([#1954](https://github.com/PrivateAIM/hub/issues/1954)) ([68e802b](https://github.com/PrivateAIM/hub/commit/68e802b3244c446e00bb013530032133e9555bd1))


### Code Refactoring

* components and message bus come from synergos ([#1965](https://github.com/PrivateAIM/hub/issues/1965)) ([dbbbbfb](https://github.com/PrivateAIM/hub/commit/dbbbbfb55bfdce82ee892cd15707b13eb88d75f9))
* migrate from synergos to hubwire 0.2 ([#1968](https://github.com/PrivateAIM/hub/issues/1968)) ([a051e5f](https://github.com/PrivateAIM/hub/commit/a051e5ffddbdc7ccae58d119a0d92d93842d6e12))
* **server-core:** remove TaskManager, correlate bucket replies by their refs ([#1959](https://github.com/PrivateAIM/hub/issues/1959)) ([710729c](https://github.com/PrivateAIM/hub/commit/710729c47b57e2f43196629e17727b5eac598732))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/core-realtime-kit bumped from ^0.18.0 to ^0.18.1
    * @privateaim/errors bumped from ^0.18.0 to ^0.18.1
    * @privateaim/kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-core-worker-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-db-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-http-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-realtime-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-storage-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-telemetry bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-telemetry-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/storage-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/telemetry-kit bumped from ^0.18.0 to ^0.19.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-test-kit bumped from ^0.18.0 to ^0.19.0

## [0.18.0](https://github.com/PrivateAIM/hub/compare/v0.17.0...v0.18.0) (2026-10-15)


### ⚠ BREAKING CHANGES

* the analysis field buildNodesValid is renamed to distributionNodesValid. Approving an analysis node before its analysis is built answers 400.
* reading nodes, master images, master image groups, registries and registry projects requires the new *_read permissions, and event_read is now realm-scoped. Provision the names in Authup before upgrading, grant them to user roles, and grant node_read to existing node clients. See docs/src/guide/deployment/configuration.md.
* reading nodes, master images, master image groups, registries and registry projects requires the new *_read permissions, and event_read is now realm-scoped. Provision the names in Authup before upgrading, grant them to user roles, and grant node_read to existing node clients. See docs/src/guide/deployment/configuration.md.
* every Hub service requires Authup. Without an Authup client, authenticated routes answer 401 and socket connections are refused; the fake master-realm identity and the dryRun / fakeAbilities options of @privateaim/server-http-kit and @privateaim/server-realtime-kit are removed. server-messenger's service client (CLIENT_ID) needs permission_read, since every request reads the authorization catalog, and callers must send a bearer token.

### Features

* adopt typeorm-extension 4.2.0 (UTC timestamps, boot migration locks) ([#1934](https://github.com/PrivateAIM/hub/issues/1934)) ([eddee85](https://github.com/PrivateAIM/hub/commit/eddee85bb9a63ca96a39d557823a57fefa1fbee5))
* align hub with authup's permission evaluator and close authorization gaps ([#1932](https://github.com/PrivateAIM/hub/issues/1932)) ([ec2d560](https://github.com/PrivateAIM/hub/commit/ec2d56054e96c470ba1495fd90441c7f8d837636))
* clear analysis temp bucket once all nodes are idle ([#1860](https://github.com/PrivateAIM/hub/issues/1860)) ([#1939](https://github.com/PrivateAIM/hub/issues/1939)) ([5094f2e](https://github.com/PrivateAIM/hub/commit/5094f2e288a48b1970f439d6c265baf89f0f004d))
* **deps:** bump authup to v1.0.0-beta.69 ([#1923](https://github.com/PrivateAIM/hub/issues/1923)) ([09f55fa](https://github.com/PrivateAIM/hub/commit/09f55fa3ee0c01285ce16472aecbddfcd9738afe))
* require read permissions for catalogs, registry projects and events ([#1940](https://github.com/PrivateAIM/hub/issues/1940)) ([476cb60](https://github.com/PrivateAIM/hub/commit/476cb60c14eb84a4731cd902404827637195e873))
* **server-core:** allow filtering analyses by clientId ([#1930](https://github.com/PrivateAIM/hub/issues/1930)) ([3b942b3](https://github.com/PrivateAIM/hub/commit/3b942b368e335323c13f8a73229e0143ef9a60f2))


### Bug Fixes

* **deps:** bump dotenv from 17.4.2 to 18.0.7 in the majorprod group ([#1942](https://github.com/PrivateAIM/hub/issues/1942)) ([a68562a](https://github.com/PrivateAIM/hub/commit/a68562a09178dcbf79f2b3b3158e1d22cb088a91))
* **deps:** bump the minorandpatch group with 30 updates ([#1931](https://github.com/PrivateAIM/hub/issues/1931)) ([bee4598](https://github.com/PrivateAIM/hub/commit/bee45988faa2fb11c7ecd46a27360009a03eda66))
* gate distribution, not the build, on node approval ([#1946](https://github.com/PrivateAIM/hub/issues/1946)) ([67ca4a9](https://github.com/PrivateAIM/hub/commit/67ca4a979896e2c97a101a3b54264e83e73c9c52))
* release prep, squash unreleased migrations, boot-time node-client permission sync, non-retrying log writes ([#1948](https://github.com/PrivateAIM/hub/issues/1948)) ([d4e94d9](https://github.com/PrivateAIM/hub/commit/d4e94d9999e2d96842abaf319dd0adad9b4787f5))
* **server-core,server-storage,server-telemetry,server-messenger:** migrate tsdown bundle to unbundle ([0c700d1](https://github.com/PrivateAIM/hub/commit/0c700d13cd9212dd2dcdceb21bd105b1ee54986b))
* **server-core:** authorize analysis bucket and bucket-file writes ([#1944](https://github.com/PrivateAIM/hub/issues/1944)) ([8fce9bb](https://github.com/PrivateAIM/hub/commit/8fce9bb5f1e3ecc2d97f58cf1a1fb9f063e8f094))
* **server-kit,server-core,server-core-worker:** bounded command retries and awaited result events (plan 018, phase 1) ([#1935](https://github.com/PrivateAIM/hub/issues/1935)) ([54c4174](https://github.com/PrivateAIM/hub/commit/54c417400910c67a3bbddcbadcf24516814a14ab))


### Performance Improvements

* lookup and foreign key indexes, plus fixes found in the index audit ([#1945](https://github.com/PrivateAIM/hub/issues/1945)) ([cf8af59](https://github.com/PrivateAIM/hub/commit/cf8af594aab41a08afc5cf4d6eb1e11ffb9ea731))


### Code Refactoring

* one buildActorContext, no robot identity, authorization in core ([#1941](https://github.com/PrivateAIM/hub/issues/1941)) ([ee1bde7](https://github.com/PrivateAIM/hub/commit/ee1bde741f64966e4273fa8548a8405d6c05a6ef))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/core-realtime-kit bumped from ^0.10.26 to ^0.18.0
    * @privateaim/errors bumped from ^0.8.42 to ^0.18.0
    * @privateaim/kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/server-core-worker-kit bumped from ^0.14.1 to ^0.18.0
    * @privateaim/server-db-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/server-http-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/server-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/server-realtime-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/server-storage-kit bumped from ^0.14.1 to ^0.18.0
    * @privateaim/server-telemetry bumped from ^0.17.0 to ^0.18.0
    * @privateaim/server-telemetry-kit bumped from ^0.16.1 to ^0.18.0
    * @privateaim/storage-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/telemetry-kit bumped from ^0.17.0 to ^0.18.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/server-test-kit bumped from ^0.17.0 to ^0.18.0

## [0.17.0](https://github.com/PrivateAIM/hub/compare/v0.16.1...v0.17.0) (2026-09-25)


### ⚠ BREAKING CHANGES

* **auth:** Hub requires Authup beta.68. Restricted service clients need permission_read with ownOrNull or wider realm reach; the built-in system client already has this access.

### Features

* **auth:** upgrade Authup to beta.68 and use its authorization catalog ([#1903](https://github.com/PrivateAIM/hub/issues/1903)) ([f7e0baa](https://github.com/PrivateAIM/hub/commit/f7e0baa3848f586fd642fe4622574a771b5bafaa))


### Bug Fixes

* **server-core:** resolve RegistryComponentCaller lazily so Harbor provisioning actually runs ([#1894](https://github.com/PrivateAIM/hub/issues/1894)) ([62c4b2b](https://github.com/PrivateAIM/hub/commit/62c4b2bf0fa83cb879613e419f8274ae66a69d5c)), closes [#1893](https://github.com/PrivateAIM/hub/issues/1893)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/core-realtime-kit bumped from ^0.10.25 to ^0.10.26
    * @privateaim/kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/server-core-worker-kit bumped from ^0.14.0 to ^0.14.1
    * @privateaim/server-db-kit bumped from ^0.16.1 to ^0.17.0
    * @privateaim/server-http-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/server-kit bumped from ^0.16.1 to ^0.17.0
    * @privateaim/server-realtime-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/server-storage-kit bumped from ^0.14.0 to ^0.14.1
    * @privateaim/server-telemetry bumped from ^0.16.1 to ^0.17.0
    * @privateaim/server-telemetry-kit bumped from ^0.16.0 to ^0.16.1
    * @privateaim/storage-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/telemetry-kit bumped from ^0.16.1 to ^0.17.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/server-test-kit bumped from ^0.16.1 to ^0.17.0

## [0.16.1](https://github.com/PrivateAIM/hub/compare/v0.16.0...v0.16.1) (2026-09-11)


### Bug Fixes

* **server-http-kit:** honor cookiePrefix in the authup cookie fallback ([#1891](https://github.com/PrivateAIM/hub/issues/1891)) ([a0d37a6](https://github.com/PrivateAIM/hub/commit/a0d37a6f1a11ebc0849d75a0de7903fc4a543f93)), closes [#1890](https://github.com/PrivateAIM/hub/issues/1890)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/core-realtime-kit bumped from ^0.10.24 to ^0.10.25
    * @privateaim/kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/server-core-worker-kit bumped from ^0.13.4 to ^0.14.0
    * @privateaim/server-db-kit bumped from ^0.16.0 to ^0.16.1
    * @privateaim/server-http-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/server-kit bumped from ^0.16.0 to ^0.16.1
    * @privateaim/server-realtime-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/server-storage-kit bumped from ^0.13.4 to ^0.14.0
    * @privateaim/server-telemetry bumped from ^0.16.0 to ^0.16.1
    * @privateaim/server-telemetry-kit bumped from ^0.15.0 to ^0.16.0
    * @privateaim/storage-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/telemetry-kit bumped from ^0.16.0 to ^0.16.1
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/server-test-kit bumped from ^0.16.0 to ^0.16.1

## [0.16.0](https://github.com/PrivateAIM/hub/compare/v0.15.0...v0.16.0) (2026-09-11)


### ⚠ BREAKING CHANGES

* the telemetry event query surface narrowed - filters createdAt/updatedAt are gone (dateToISOStringTransformer never applies to WHERE binds, so they matched wrong rows silently) and sorts allow only createdAt, with createdAt DESC as the new schema default; the analysis filter description is gone (unindexable text column). Multi-key sorts of individually advertised keys decode to the schema's sort default (or no ordering) unless a composite backs them, documented in api.md. En route this fixes masterImage sort handling: the derived allow-list had silently dropped the UI's virtualPath sort, and masterImageGroup rejected every sort key.
* **telemetry-kit,server-db-kit,server-telemetry:** `EventAPI.update()` and `IEventAPI`'s `update` are removed (the route never existed and there is no EVENT_UPDATE permission). `Event['scope']` is now the closed `EventScope` union, and POST /events answers 400 outside it. `EntityEventMetadata.event` and `SubscriberPublishPayload.type` narrow to `DomainEventName`. Entity-event payloads no longer carry `select:false` columns.

### Features

* back every queryable key with a real index and gate schema drift ([#1873](https://github.com/PrivateAIM/hub/issues/1873)) ([cdf83ce](https://github.com/PrivateAIM/hub/commit/cdf83ce24f4c58a247ae461cb80905261a409754))
* squash unreleased migrations and add ref_type/ref_id to buckets ([#1886](https://github.com/PrivateAIM/hub/issues/1886)) ([bbad96a](https://github.com/PrivateAIM/hub/commit/bbad96ac3cf5822c466c27cab9083cbc8d9c2412))


### Bug Fixes

* connect every new node to a registry, and let node admins manage that connection ([#1859](https://github.com/PrivateAIM/hub/issues/1859)) ([0be5ce6](https://github.com/PrivateAIM/hub/commit/0be5ce63f7a3a50d70ef3d23351ae4409d47b87b))
* **deps:** bump authup to beta.65 and follow the FHS provisioning move ([#1882](https://github.com/PrivateAIM/hub/issues/1882)) ([0cb7565](https://github.com/PrivateAIM/hub/commit/0cb756505154ef48b604665e74231d1dcf733a6f))
* **deps:** bump the minorandpatch group with 8 updates ([#1862](https://github.com/PrivateAIM/hub/issues/1862)) ([450bc71](https://github.com/PrivateAIM/hub/commit/450bc71ca82f0cccee979d61995cd7d371178e95))
* **telemetry-kit,server-db-kit,server-telemetry:** harden the telemetry event system ([#1866](https://github.com/PrivateAIM/hub/issues/1866)) ([dd579e9](https://github.com/PrivateAIM/hub/commit/dd579e934bbdaa1408324983fe15795df1babc64))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/core-realtime-kit bumped from ^0.10.23 to ^0.10.24
    * @privateaim/kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/server-core-worker-kit bumped from ^0.13.3 to ^0.13.4
    * @privateaim/server-db-kit bumped from ^0.15.0 to ^0.16.0
    * @privateaim/server-http-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/server-kit bumped from ^0.15.0 to ^0.16.0
    * @privateaim/server-realtime-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/server-storage-kit bumped from ^0.13.3 to ^0.13.4
    * @privateaim/server-telemetry bumped from ^0.15.0 to ^0.16.0
    * @privateaim/server-telemetry-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/storage-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/telemetry-kit bumped from ^0.15.0 to ^0.16.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/server-test-kit bumped from ^0.15.0 to ^0.16.0

## [0.15.0](https://github.com/PrivateAIM/hub/compare/v0.14.0...v0.15.0) (2026-08-26)


### ⚠ BREAKING CHANGES

* **deps:** the OAuth2 client used by the UI must register `<ui-origin>/login/callback**` as a redirect URI — note the trailing `**`. The post-login destination now rides in the callback URI's query, and Authup matches a registered redirect URI against the full canonical URL including its query string, so an exact `<ui-origin>/login/callback` registration stops matching as soon as a destination is carried. The breakage looks intermittent: a login started from the bare login page carries no `redirect` and still succeeds, so only deep-link logins fail.

### Bug Fixes

* **deps:** bump authup to beta.63 and align the toolchain ([#1851](https://github.com/PrivateAIM/hub/issues/1851)) ([80830e6](https://github.com/PrivateAIM/hub/commit/80830e651ccfb46d0d5e362857eb87dba2df9671))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/core-realtime-kit bumped from ^0.10.22 to ^0.10.23
    * @privateaim/kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-core-worker-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-db-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-http-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-realtime-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-storage-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-telemetry bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-telemetry-kit bumped from ^0.13.4 to ^0.14.0
    * @privateaim/storage-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/telemetry-kit bumped from ^0.14.0 to ^0.15.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-test-kit bumped from ^0.14.0 to ^0.15.0

## [0.14.0](https://github.com/PrivateAIM/hub/compare/v0.13.3...v0.14.0) (2026-08-18)


### ⚠ BREAKING CHANGES

* **deps:** the sort vocabulary published under `meta.schema` is renamed from `sort` to `sorts`, with no alias — rapiq's describe() emits only the plural key. The URL query parameter is unchanged (`?sort=-updatedAt` still works), and `sort` remains accepted as a deprecated build-input alias, so only consumers reading `meta.schema.sort` are affected. Schema descriptions additionally gain `indexes`, `filters.caseSensitive`, `filters.indexed` and `sorts.indexed`. For npm consumers, `ListMeta` in @privateaim/client-vue renames its `sort` key to `sorts`, and `HubError.issues` in @privateaim/errors is now `ReadonlyArray<Issue>` sourced from @ebec/core rather than a mutable `Issue[]` from validup — build the array before constructing the error and pass it through the constructor options.

### Bug Fixes

* **deps:** bump authup to beta.62, rapiq to 2.2 and the ebec/hapic/validup/ilingo stack ([#1843](https://github.com/PrivateAIM/hub/issues/1843)) ([8115fb0](https://github.com/PrivateAIM/hub/commit/8115fb00e148d42bd861c858e324d4b9f32028e6))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1829](https://github.com/PrivateAIM/hub/issues/1829)) ([32e641f](https://github.com/PrivateAIM/hub/commit/32e641f3a15d909c9a95676690464daba154b7da))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/core-realtime-kit bumped from ^0.10.21 to ^0.10.22
    * @privateaim/kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-core-worker-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-db-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-http-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-realtime-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-storage-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-telemetry bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-telemetry-kit bumped from ^0.13.3 to ^0.13.4
    * @privateaim/storage-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/telemetry-kit bumped from ^0.13.3 to ^0.14.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-test-kit bumped from ^0.13.3 to ^0.14.0

## [0.13.3](https://github.com/PrivateAIM/hub/compare/v0.13.2...v0.13.3) (2026-08-13)


### Features

* project-anchored analyses, title-row add action and breadcrumbs ([#1825](https://github.com/PrivateAIM/hub/issues/1825)) ([61b71fa](https://github.com/PrivateAIM/hub/commit/61b71fa8a146d46aad624eb260e107e16fa176a8))
* redesign analysis & project list views ([#1821](https://github.com/PrivateAIM/hub/issues/1821)) ([c22e39e](https://github.com/PrivateAIM/hub/commit/c22e39ed392854aa7e70c8d0a62cbb844e974e63))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/core-realtime-kit bumped from ^0.10.20 to ^0.10.21
    * @privateaim/kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-core-worker-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-db-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-http-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-realtime-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-storage-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-telemetry bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-telemetry-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/storage-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/telemetry-kit bumped from ^0.13.2 to ^0.13.3
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-test-kit bumped from ^0.13.2 to ^0.13.3

## [0.13.2](https://github.com/PrivateAIM/hub/compare/v0.13.1...v0.13.2) (2026-08-05)


### Bug Fixes

* camelCase rename follow-ups — validator mount-key guard, entity-manager fallback, typedPages ([#1816](https://github.com/PrivateAIM/hub/issues/1816)) ([328c404](https://github.com/PrivateAIM/hub/commit/328c404d4c111296b29521bf98b33561c37fb73a)), closes [#1807](https://github.com/PrivateAIM/hub/issues/1807)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/core-realtime-kit bumped from ^0.10.19 to ^0.10.20
    * @privateaim/kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-core-worker-kit bumped from ^0.12.8 to ^0.13.0
    * @privateaim/server-db-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-http-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-realtime-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-storage-kit bumped from ^0.12.8 to ^0.13.0
    * @privateaim/server-telemetry bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-telemetry-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/storage-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/telemetry-kit bumped from ^0.13.1 to ^0.13.2
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-test-kit bumped from ^0.13.1 to ^0.13.2

## [0.13.1](https://github.com/PrivateAIM/hub/compare/v0.13.0...v0.13.1) (2026-08-05)


### Bug Fixes

* **deps:** bump authup to beta.59, rapiq to beta.16 and the vuecs packages ([9e53ad1](https://github.com/PrivateAIM/hub/commit/9e53ad11fe49dc3dc6ad827998dc02ef26304378))
* **deps:** bump ilingo, validup, trapi and authup to their latest versions ([9461ec8](https://github.com/PrivateAIM/hub/commit/9461ec8f7024c6bfdb4a26baef2fc7491eb00680))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/core-realtime-kit bumped from ^0.10.18 to ^0.10.19
    * @privateaim/kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-core-worker-kit bumped from ^0.12.7 to ^0.12.8
    * @privateaim/server-db-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-http-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-realtime-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-storage-kit bumped from ^0.12.7 to ^0.12.8
    * @privateaim/server-telemetry bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-telemetry-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/storage-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/telemetry-kit bumped from ^0.13.0 to ^0.13.1
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-test-kit bumped from ^0.13.0 to ^0.13.1

## [0.13.0](https://github.com/PrivateAIM/hub/compare/v0.12.7...v0.13.0) (2026-07-30)


### ⚠ BREAKING CHANGES

* every entity field in HTTP request and response bodies, and in the rapiq query vocabulary (`fields`, `filter`, `sort`, `include`), is renamed from snake_case to camelCase, with no aliases. Telemetry log label keys `ref_type`/`ref_id` become `refType`/`refId`. Affects all `@privateaim/*` packages and the node-facing flat endpoints. Database columns are unchanged.
* `AuthupClientInjectionKey` is retyped to `IAuthupClient` consumers via the contract types; `Options.isServer` is removed from `@privateaim/client-vue` (it was declared but never read); and `installSocketManager` is now gated behind a new `realtime` install option, so consumers must pass `realtime: true` to keep the socket manager. `IEntityAPI` / `IEntityAPISlim` are now constrained to `ObjectLiteral`.
* entity record endpoints return { data, meta } instead of the bare record, so consumers must unwrap data; old clients against a new server break. The kit response types are renamed with no deprecated aliases: SingleResourceResponse -> EntityRecordResponse, CollectionResourceResponse -> EntityCollectionResponse, DomainAPI -> IEntityAPI, DomainAPISlim -> IEntityAPISlim.

### Features

* contract-first HTTP clients + a ./testing FakeClient subpath ([#1804](https://github.com/PrivateAIM/hub/issues/1804)) ([a3c826d](https://github.com/PrivateAIM/hub/commit/a3c826df69bba0af1993638fea5ee62995a1a8af))
* record data/meta envelope, meta.schema discovery and dependency bump ([#1801](https://github.com/PrivateAIM/hub/issues/1801)) ([a509e93](https://github.com/PrivateAIM/hub/commit/a509e932c7f650b58ce237a13993026cb102121c)), closes [#1793](https://github.com/PrivateAIM/hub/issues/1793) [#1794](https://github.com/PrivateAIM/hub/issues/1794)


### Bug Fixes

* pickEntityAPI leaked the excluded keys at runtime ([a3c826d](https://github.com/PrivateAIM/hub/commit/a3c826df69bba0af1993638fea5ee62995a1a8af))


### Code Refactoring

* camelCase entity properties, domain types & HTTP API ([#1806](https://github.com/PrivateAIM/hub/issues/1806)) ([de57704](https://github.com/PrivateAIM/hub/commit/de57704372da5578f13003e4360e92cb89f052e2))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/core-realtime-kit bumped from ^0.10.17 to ^0.10.18
    * @privateaim/kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/server-core-worker-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-db-kit bumped from ^0.12.6 to ^0.13.0
    * @privateaim/server-http-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/server-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/server-realtime-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/server-storage-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-telemetry bumped from ^0.12.7 to ^0.13.0
    * @privateaim/server-telemetry-kit bumped from ^0.12.6 to ^0.13.0
    * @privateaim/storage-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/telemetry-kit bumped from ^0.12.7 to ^0.13.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/server-test-kit bumped from ^0.12.7 to ^0.13.0

## [0.12.7](https://github.com/PrivateAIM/hub/compare/v0.12.6...v0.12.7) (2026-07-29)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/core-realtime-kit bumped from ^0.10.16 to ^0.10.17
    * @privateaim/kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-core-worker-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-db-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-http-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-realtime-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-storage-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-telemetry bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-telemetry-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/storage-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/telemetry-kit bumped from ^0.12.6 to ^0.12.7
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-test-kit bumped from ^0.12.6 to ^0.12.7

## [0.12.6](https://github.com/PrivateAIM/hub/compare/v0.12.5...v0.12.6) (2026-07-26)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/core-realtime-kit bumped from ^0.10.15 to ^0.10.16
    * @privateaim/kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-core-worker-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-db-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-http-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-realtime-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-storage-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-telemetry bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-telemetry-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/storage-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/telemetry-kit bumped from ^0.12.5 to ^0.12.6
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-test-kit bumped from ^0.12.5 to ^0.12.6

## [0.12.5](https://github.com/PrivateAIM/hub/compare/v0.12.4...v0.12.5) (2026-07-26)


### Bug Fixes

* stop registry deletion from destroying nodes and analyses; fix registry projects sidebar ([#1786](https://github.com/PrivateAIM/hub/issues/1786)) ([1ad6338](https://github.com/PrivateAIM/hub/commit/1ad63387cc6f1f9cf59c0e33cc661f2980d1cc0d))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/core-realtime-kit bumped from ^0.10.14 to ^0.10.15
    * @privateaim/kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-core-worker-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-db-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-http-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-realtime-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-storage-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-telemetry bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-telemetry-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/storage-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/telemetry-kit bumped from ^0.12.4 to ^0.12.5
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-test-kit bumped from ^0.12.4 to ^0.12.5

## [0.12.4](https://github.com/PrivateAIM/hub/compare/v0.12.3...v0.12.4) (2026-07-24)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 17 updates ([#1774](https://github.com/PrivateAIM/hub/issues/1774)) ([d5e87e2](https://github.com/PrivateAIM/hub/commit/d5e87e229430405ca94c4ab91ae914ec482133a0))
* **server-core:** field projections + bump rapiq beta.9 / authup beta.56 (restore json columns) ([#1780](https://github.com/PrivateAIM/hub/issues/1780)) ([0765653](https://github.com/PrivateAIM/hub/commit/07656537a16d55a9b1e9158f378cde40e97cde99))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/core-realtime-kit bumped from ^0.10.13 to ^0.10.14
    * @privateaim/kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-core-worker-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-db-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-http-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-realtime-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-storage-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-telemetry bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-telemetry-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/storage-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/telemetry-kit bumped from ^0.12.3 to ^0.12.4
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-test-kit bumped from ^0.12.3 to ^0.12.4

## [0.12.3](https://github.com/PrivateAIM/hub/compare/v0.12.2...v0.12.3) (2026-07-23)


### Bug Fixes

* render correct registry host for node registry credentials ([#1757](https://github.com/PrivateAIM/hub/issues/1757)) ([79ea47e](https://github.com/PrivateAIM/hub/commit/79ea47e475e2fca0e79ea72aace0f9f5b5d290d1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/core-realtime-kit bumped from ^0.10.12 to ^0.10.13
    * @privateaim/kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-core-worker-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-db-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-http-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-realtime-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-storage-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-telemetry bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-telemetry-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/storage-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/telemetry-kit bumped from ^0.12.2 to ^0.12.3
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-test-kit bumped from ^0.12.2 to ^0.12.3

## [0.12.2](https://github.com/PrivateAIM/hub/compare/v0.12.1...v0.12.2) (2026-07-13)


### Bug Fixes

* **deps:** bump [@authup](https://github.com/authup) packages to v1.0.0-beta.52 ([#1746](https://github.com/PrivateAIM/hub/issues/1746)) ([6e18df7](https://github.com/PrivateAIM/hub/commit/6e18df7c3c5b3626d75e24b781248e890f7e278c))
* destroy DataSource on error paths in migration CLI and DatabaseModule ([#1741](https://github.com/PrivateAIM/hub/issues/1741)) ([efd11a9](https://github.com/PrivateAIM/hub/commit/efd11a998f3d1c26789f92652b367ee8134232d1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/core-realtime-kit bumped from ^0.10.11 to ^0.10.12
    * @privateaim/kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-core-worker-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-db-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-http-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-realtime-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-storage-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-telemetry bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-telemetry-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/storage-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/telemetry-kit bumped from ^0.12.1 to ^0.12.2
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-test-kit bumped from ^0.12.1 to ^0.12.2

## [0.12.1](https://github.com/PrivateAIM/hub/compare/v0.12.0...v0.12.1) (2026-07-03)


### Features

* stip node client of analysis/project approval permissions ([#1734](https://github.com/PrivateAIM/hub/issues/1734)) ([f245eec](https://github.com/PrivateAIM/hub/commit/f245eec33d0823de046b7225f4cfa92c7966a0fc))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1736](https://github.com/PrivateAIM/hub/issues/1736)) ([e3e5658](https://github.com/PrivateAIM/hub/commit/e3e5658d4d711b5afad3aef8a1491a8b1fc9cc19))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/core-realtime-kit bumped from ^0.10.10 to ^0.10.11
    * @privateaim/kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-core-worker-kit bumped from ^0.11.6 to ^0.12.0
    * @privateaim/server-db-kit bumped from ^0.11.6 to ^0.12.0
    * @privateaim/server-http-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-realtime-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-storage-kit bumped from ^0.11.6 to ^0.12.0
    * @privateaim/server-telemetry bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-telemetry-kit bumped from ^0.11.6 to ^0.12.0
    * @privateaim/storage-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/telemetry-kit bumped from ^0.12.0 to ^0.12.1
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-test-kit bumped from ^0.12.0 to ^0.12.1

## [0.12.0](https://github.com/PrivateAIM/hub/compare/v0.11.5...v0.12.0) (2026-06-29)


### ⚠ BREAKING CHANGES

* **client-ui:** the Bootstrap-compat CSS classes (.btn*, .alert*, .row/.col, .navbar*, .badge, .is-valid, .form-group, .form-switch, .text-*/.bg-* aliases, .dropdown*) are removed; use the @vuecs components / Tailwind utilities instead.

### Features

* **client-ui:** modernize @vuecs/@authup/hapic stack & retire Bootstrap-compat layer ([#1726](https://github.com/PrivateAIM/hub/issues/1726)) ([dc47bf7](https://github.com/PrivateAIM/hub/commit/dc47bf79ad0abac55191c33297f1539d52527188))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/core-realtime-kit bumped from ^0.10.9 to ^0.10.10
    * @privateaim/kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/server-core-worker-kit bumped from ^0.11.5 to ^0.11.6
    * @privateaim/server-db-kit bumped from ^0.11.5 to ^0.11.6
    * @privateaim/server-http-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/server-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/server-realtime-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/server-storage-kit bumped from ^0.11.5 to ^0.11.6
    * @privateaim/server-telemetry bumped from ^0.11.5 to ^0.12.0
    * @privateaim/server-telemetry-kit bumped from ^0.11.5 to ^0.11.6
    * @privateaim/storage-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/telemetry-kit bumped from ^0.11.5 to ^0.12.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/server-test-kit bumped from ^0.11.5 to ^0.12.0

## [0.11.5](https://github.com/PrivateAIM/hub/compare/v0.11.4...v0.11.5) (2026-06-24)


### Features

* **server-core:** node registry credentials read route ([#1718](https://github.com/PrivateAIM/hub/issues/1718)) ([eee921f](https://github.com/PrivateAIM/hub/commit/eee921f1e139f46ed17a524ebe68f57f7df7c90a))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/core-realtime-kit bumped from ^0.10.8 to ^0.10.9
    * @privateaim/kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-core-worker-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-db-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-http-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-realtime-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-storage-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-telemetry bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-telemetry-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/storage-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/telemetry-kit bumped from ^0.11.4 to ^0.11.5
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-test-kit bumped from ^0.11.4 to ^0.11.5

## [0.11.4](https://github.com/PrivateAIM/hub/compare/v0.11.3...v0.11.4) (2026-06-22)


### Features

* node & analysis client credentials — read + write/rotate behind a core port ([#1696](https://github.com/PrivateAIM/hub/issues/1696)) ([a91ad0b](https://github.com/PrivateAIM/hub/commit/a91ad0b70763ec3b54bec7fd6298ab4a47611560))
* **server-core:** analysis client capabilities API + node-side credential delivery ([#1695](https://github.com/PrivateAIM/hub/issues/1695)) ([155bd21](https://github.com/PrivateAIM/hub/commit/155bd216aee5b410d88266a77b7c610c8fabc5c6))
* **server-core:** provision a dedicated Authup client per analysis ([#1693](https://github.com/PrivateAIM/hub/issues/1693)) ([451b89c](https://github.com/PrivateAIM/hub/commit/451b89cb3f361ee63e2354ca238f3ee2f04157ac))


### Bug Fixes

* **server-core:** derive project analysis count from rows to prevent negative values ([#1699](https://github.com/PrivateAIM/hub/issues/1699)) ([dd0faa2](https://github.com/PrivateAIM/hub/commit/dd0faa2ff6c0bda49e533117716b4a8bc8fb403a)), closes [#1689](https://github.com/PrivateAIM/hub/issues/1689)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/core-realtime-kit bumped from ^0.10.7 to ^0.10.8
    * @privateaim/kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-core-worker-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-db-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-http-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-realtime-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-storage-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-telemetry bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-telemetry-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/storage-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/telemetry-kit bumped from ^0.11.3 to ^0.11.4
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-test-kit bumped from ^0.11.3 to ^0.11.4

## [0.11.3](https://github.com/PrivateAIM/hub/compare/v0.11.2...v0.11.3) (2026-06-16)


### Bug Fixes

* **realtime:** deliver realtime updates for analysis & project node lists ([#1684](https://github.com/PrivateAIM/hub/issues/1684)) ([adccc77](https://github.com/PrivateAIM/hub/commit/adccc773dd808af360f8b1c1f05b4351fc4cdcbf))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/core-realtime-kit bumped from ^0.10.6 to ^0.10.7
    * @privateaim/kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-core-worker-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-db-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-http-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-realtime-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-storage-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-telemetry bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-telemetry-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/storage-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/telemetry-kit bumped from ^0.11.2 to ^0.11.3
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-test-kit bumped from ^0.11.2 to ^0.11.3

## [0.11.2](https://github.com/PrivateAIM/hub/compare/v0.11.1...v0.11.2) (2026-06-15)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/core-realtime-kit bumped from ^0.10.5 to ^0.10.6
    * @privateaim/kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-core-worker-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-db-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-http-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-realtime-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-storage-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-telemetry bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-telemetry-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/storage-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/telemetry-kit bumped from ^0.11.1 to ^0.11.2
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-test-kit bumped from ^0.11.1 to ^0.11.2

## [0.11.1](https://github.com/PrivateAIM/hub/compare/v0.11.0...v0.11.1) (2026-06-15)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/core-realtime-kit bumped from ^0.10.4 to ^0.10.5
    * @privateaim/kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-core-worker-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-db-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-http-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-realtime-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-storage-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-telemetry bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-telemetry-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/storage-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/telemetry-kit bumped from ^0.11.0 to ^0.11.1
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-test-kit bumped from ^0.11.0 to ^0.11.1

## [0.11.0](https://github.com/PrivateAIM/hub/compare/v0.10.3...v0.11.0) (2026-06-15)


### ⚠ BREAKING CHANGES

* **ui:** vuecs new majors + Tailwind v4 + repo-wide validup 0.5 + authup beta.48 ([#1668](https://github.com/PrivateAIM/hub/issues/1668))

### Features

* **ui:** vuecs new majors + Tailwind v4 + repo-wide validup 0.5 + authup beta.48 ([#1668](https://github.com/PrivateAIM/hub/issues/1668)) ([3b39672](https://github.com/PrivateAIM/hub/commit/3b396724ae9ac76b7f80909ec8f64d5ada2fa1c6))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/core-realtime-kit bumped from ^0.10.3 to ^0.10.4
    * @privateaim/kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-core-worker-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-db-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-http-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-realtime-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-storage-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-telemetry bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-telemetry-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/storage-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/telemetry-kit bumped from ^0.10.3 to ^0.11.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-test-kit bumped from ^0.10.3 to ^0.11.0

## [0.10.3](https://github.com/PrivateAIM/hub/compare/v0.10.2...v0.10.3) (2026-06-12)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/core-realtime-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-core-worker-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-db-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-http-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-realtime-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-storage-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-telemetry bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-telemetry-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/storage-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/telemetry-kit bumped from ^0.10.2 to ^0.10.3
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-test-kit bumped from ^0.10.2 to ^0.10.3

## [0.10.2](https://github.com/PrivateAIM/hub/compare/v0.10.1...v0.10.2) (2026-06-11)


### Bug Fixes

* **analysis:** make build & distribution check a reliable reconciliation path ([#1669](https://github.com/PrivateAIM/hub/issues/1669)) ([133704b](https://github.com/PrivateAIM/hub/commit/133704b6986e183d742dc9da899c276a0917b47e))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/core-realtime-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-core-worker-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-db-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-http-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-realtime-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-storage-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-telemetry bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-telemetry-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/storage-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/telemetry-kit bumped from ^0.10.1 to ^0.10.2
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-test-kit bumped from ^0.10.1 to ^0.10.2

## [0.10.1](https://github.com/PrivateAIM/hub/compare/v0.10.0...v0.10.1) (2026-06-02)


### Features

* **analysis:** auto-generate url-friendly name and add display_name ([#1656](https://github.com/PrivateAIM/hub/issues/1656)) ([2d56b10](https://github.com/PrivateAIM/hub/commit/2d56b10f56c590a92f4f8f20a170269ea54d6619))
* log entity references as labels instead of inline UUIDs ([#1655](https://github.com/PrivateAIM/hub/issues/1655)) ([449d38f](https://github.com/PrivateAIM/hub/commit/449d38f73b182d57baf455987f79f27606cda22a))
* **server-core:** auto-assign approved project nodes on analysis creation ([#1661](https://github.com/PrivateAIM/hub/issues/1661)) ([a435889](https://github.com/PrivateAIM/hub/commit/a43588987abf022e16777dd3fac15390bdebb973))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1653](https://github.com/PrivateAIM/hub/issues/1653)) ([db03012](https://github.com/PrivateAIM/hub/commit/db030128f7d4b766f2202a3afe70ae9bc7f09c5a))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/core-realtime-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-core-worker-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-db-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-http-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-realtime-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-storage-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-telemetry bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-telemetry-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/storage-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/telemetry-kit bumped from ^0.10.0 to ^0.10.1
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-test-kit bumped from ^0.10.0 to ^0.10.1

## [0.10.0](https://github.com/PrivateAIM/hub/compare/v0.9.0...v0.10.0) (2026-05-21)


### ⚠ BREAKING CHANGES

* **deps:** bump routup and plugins to v6 ([#1624](https://github.com/PrivateAIM/hub/issues/1624))
* **errors:** introduce @privateaim/errors + sweep @ebec/http ([#1607](https://github.com/PrivateAIM/hub/issues/1607))

### Features

* extract core types to server-kit package ([#1563](https://github.com/PrivateAIM/hub/issues/1563)) ([b754cf7](https://github.com/PrivateAIM/hub/commit/b754cf7024ad1890378ad59b1518d8e640f6ff4c))
* migrate to routup v5 with web API handlers ([#1587](https://github.com/PrivateAIM/hub/issues/1587)) ([01c5881](https://github.com/PrivateAIM/hub/commit/01c5881294c4a2768b4842b0ab3ce9bc1345f732))
* **server-core:** call metadata recalculator on analysis create ([#1568](https://github.com/PrivateAIM/hub/issues/1568)) ([95bc34b](https://github.com/PrivateAIM/hub/commit/95bc34b8a2c9a3b676b66da9bf1f6007f03a4be4))
* typed controller signatures, validators in kit packages, swagger via @trapi/cli ([#1590](https://github.com/PrivateAIM/hub/issues/1590)) ([74a35c8](https://github.com/PrivateAIM/hub/commit/74a35c8bed92036a00b581868589c40a192278aa))


### Bug Fixes

* analysis-node subscriber ([dfcf021](https://github.com/PrivateAIM/hub/commit/dfcf0210fd3e5e10375437c8fa841e74989c4d2e))
* **build:** add rootDir to service tsconfig.build.json files ([9128c63](https://github.com/PrivateAIM/hub/commit/9128c633160849e9ca20fcd165b64be80a004b64))
* **build:** replace __dirname with import.meta.dirname and enable tsdown shims ([b08de35](https://github.com/PrivateAIM/hub/commit/b08de35f59d325fda2222a3290b75561936e88e1))
* bump authup to v1.0.0-beta.36 ([76fb047](https://github.com/PrivateAIM/hub/commit/76fb047dfd551e4e3eddb23986693a19e68f8d3c))
* create permissions on start-up ([7d9db61](https://github.com/PrivateAIM/hub/commit/7d9db6113b354fa127dba9e7d7db0d615e51e730))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.34 ([ab6e812](https://github.com/PrivateAIM/hub/commit/ab6e81246850e6378e364afaf036d4b4155b1673))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.35 and align admin pages ([a2d742e](https://github.com/PrivateAIM/hub/commit/a2d742e33638ddc577e44bfffcf85b2698579527))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1626](https://github.com/PrivateAIM/hub/issues/1626)) ([73580a8](https://github.com/PrivateAIM/hub/commit/73580a804599727c9436652f08d5689e7063f9d5))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1589](https://github.com/PrivateAIM/hub/issues/1589)) ([3358afc](https://github.com/PrivateAIM/hub/commit/3358afc590f01884ac0f6c3faaa6ef9423e47422))
* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#1592](https://github.com/PrivateAIM/hub/issues/1592)) ([727fea3](https://github.com/PrivateAIM/hub/commit/727fea3427c2932883edd249a73b251685d76aa0))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1552](https://github.com/PrivateAIM/hub/issues/1552)) ([577f530](https://github.com/PrivateAIM/hub/commit/577f5305c6358470e5bf9d26faeb1d2f3b64a3dd))
* enable node.client to access account_secret of registryProject entity ([1cbe079](https://github.com/PrivateAIM/hub/commit/1cbe079386e5d32584956a65252bd36da1944ec1))
* guarantee that metadata component is called ([#1534](https://github.com/PrivateAIM/hub/issues/1534)) ([3a0d520](https://github.com/PrivateAIM/hub/commit/3a0d520336b47e995f7205ed8c02ef09743c8e79))
* migration path + build-/distribution-status aggregation ([#1529](https://github.com/PrivateAIM/hub/issues/1529)) ([6ad6c1d](https://github.com/PrivateAIM/hub/commit/6ad6c1d11d6e9dd3be154b234a1bfae8fc906ff1))
* pass queueRouter to all callers subclasses and fix DatabaseModul… ([#1541](https://github.com/PrivateAIM/hub/issues/1541)) ([558f1da](https://github.com/PrivateAIM/hub/commit/558f1dafab2da1a82a5919ed47bf4c5620404971))
* pass skipProjectApproval and skipAnalysisApproval to controllers ([9af7ecf](https://github.com/PrivateAIM/hub/commit/9af7ecf039ccb5950eb657fde55ccad525b28b10))
* properly init nodeClientService to node repository ([7f19abf](https://github.com/PrivateAIM/hub/commit/7f19abf6dae15605f93e2c37704287278f31c511))
* **server-core:** register TypeORM subscribers after DataSource.initialize() ([971abfe](https://github.com/PrivateAIM/hub/commit/971abfe1ac4dc3e963d76656ea4623bb65770a01))
* set progress to max 100 ([fc78d15](https://github.com/PrivateAIM/hub/commit/fc78d158cd2b5334b73575c5db02c4cc85a21ba7))
* widen build_size / bucket file size to bigint ([#1631](https://github.com/PrivateAIM/hub/issues/1631)) ([24922c0](https://github.com/PrivateAIM/hub/commit/24922c03db23c917fc0e7a7e35c27ff397ae3871))


### Miscellaneous Chores

* **deps:** bump routup and plugins to v6 ([#1624](https://github.com/PrivateAIM/hub/issues/1624)) ([e49dbd2](https://github.com/PrivateAIM/hub/commit/e49dbd22963e12232def70254eb93ff291422fc0))


### Code Refactoring

* **errors:** introduce @privateaim/errors + sweep @ebec/http ([#1607](https://github.com/PrivateAIM/hub/issues/1607)) ([954e06f](https://github.com/PrivateAIM/hub/commit/954e06fbf8facb49f897b32be84bb93c51a85622))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/core-realtime-kit bumped from ^0.7.45 to ^0.7.46
    * @privateaim/kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/server-core-worker-kit bumped from ^0.7.45 to ^0.7.46
    * @privateaim/server-db-kit bumped from ^0.8.44 to ^0.8.45
    * @privateaim/server-http-kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/server-kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/server-realtime-kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/server-telemetry bumped from ^0.9.0 to ^0.10.0
    * @privateaim/server-telemetry-kit bumped from ^0.8.44 to ^0.8.45
    * @privateaim/storage-kit bumped from ^0.8.44 to ^0.8.45
    * @privateaim/telemetry-kit bumped from ^0.8.44 to ^0.8.45
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.44 to ^0.8.45

## [0.9.0](https://github.com/PrivateAIM/hub/compare/v0.8.43...v0.9.0) (2026-05-20)


### ⚠ BREAKING CHANGES

* **deps:** bump routup and plugins to v6 ([#1624](https://github.com/PrivateAIM/hub/issues/1624))
* **errors:** introduce @privateaim/errors + sweep @ebec/http ([#1607](https://github.com/PrivateAIM/hub/issues/1607))

### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1626](https://github.com/PrivateAIM/hub/issues/1626)) ([73580a8](https://github.com/PrivateAIM/hub/commit/73580a804599727c9436652f08d5689e7063f9d5))


### Miscellaneous Chores

* **deps:** bump routup and plugins to v6 ([#1624](https://github.com/PrivateAIM/hub/issues/1624)) ([e49dbd2](https://github.com/PrivateAIM/hub/commit/e49dbd22963e12232def70254eb93ff291422fc0))


### Code Refactoring

* **errors:** introduce @privateaim/errors + sweep @ebec/http ([#1607](https://github.com/PrivateAIM/hub/issues/1607)) ([954e06f](https://github.com/PrivateAIM/hub/commit/954e06fbf8facb49f897b32be84bb93c51a85622))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/core-realtime-kit bumped from ^0.7.44 to ^0.7.45
    * @privateaim/kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/server-core-worker-kit bumped from ^0.7.44 to ^0.7.45
    * @privateaim/server-db-kit bumped from ^0.8.43 to ^0.8.44
    * @privateaim/server-http-kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/server-kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/server-realtime-kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/server-telemetry bumped from ^0.8.43 to ^0.9.0
    * @privateaim/server-telemetry-kit bumped from ^0.8.43 to ^0.8.44
    * @privateaim/storage-kit bumped from ^0.8.43 to ^0.8.44
    * @privateaim/telemetry-kit bumped from ^0.8.43 to ^0.8.44
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.43 to ^0.8.44

## [0.8.43](https://github.com/PrivateAIM/hub/compare/v0.8.42...v0.8.43) (2026-05-11)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/core-realtime-kit bumped from ^0.7.43 to ^0.7.44
    * @privateaim/kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/server-core-worker-kit bumped from ^0.7.43 to ^0.7.44
    * @privateaim/server-db-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/server-http-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/server-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/server-realtime-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/server-telemetry bumped from ^0.8.42 to ^0.8.43
    * @privateaim/server-telemetry-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/storage-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/telemetry-kit bumped from ^0.8.42 to ^0.8.43
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.42 to ^0.8.43

## [0.8.42](https://github.com/PrivateAIM/hub/compare/v0.8.41...v0.8.42) (2026-05-10)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/core-realtime-kit bumped from ^0.7.42 to ^0.7.43
    * @privateaim/kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/server-core-worker-kit bumped from ^0.7.42 to ^0.7.43
    * @privateaim/server-db-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/server-http-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/server-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/server-realtime-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/server-telemetry bumped from ^0.8.41 to ^0.8.42
    * @privateaim/server-telemetry-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/storage-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/telemetry-kit bumped from ^0.8.41 to ^0.8.42
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.41 to ^0.8.42

## [0.8.41](https://github.com/PrivateAIM/hub/compare/v0.8.40...v0.8.41) (2026-05-10)


### Features

* migrate to routup v5 with web API handlers ([#1587](https://github.com/PrivateAIM/hub/issues/1587)) ([01c5881](https://github.com/PrivateAIM/hub/commit/01c5881294c4a2768b4842b0ab3ce9bc1345f732))
* typed controller signatures, validators in kit packages, swagger via @trapi/cli ([#1590](https://github.com/PrivateAIM/hub/issues/1590)) ([74a35c8](https://github.com/PrivateAIM/hub/commit/74a35c8bed92036a00b581868589c40a192278aa))


### Bug Fixes

* **build:** add rootDir to service tsconfig.build.json files ([9128c63](https://github.com/PrivateAIM/hub/commit/9128c633160849e9ca20fcd165b64be80a004b64))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1589](https://github.com/PrivateAIM/hub/issues/1589)) ([3358afc](https://github.com/PrivateAIM/hub/commit/3358afc590f01884ac0f6c3faaa6ef9423e47422))
* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#1592](https://github.com/PrivateAIM/hub/issues/1592)) ([727fea3](https://github.com/PrivateAIM/hub/commit/727fea3427c2932883edd249a73b251685d76aa0))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/core-realtime-kit bumped from ^0.7.41 to ^0.7.42
    * @privateaim/kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/server-core-worker-kit bumped from ^0.7.41 to ^0.7.42
    * @privateaim/server-db-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/server-http-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/server-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/server-realtime-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/server-telemetry bumped from ^0.8.40 to ^0.8.41
    * @privateaim/server-telemetry-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/storage-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/telemetry-kit bumped from ^0.8.40 to ^0.8.41
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.40 to ^0.8.41

## [0.8.40](https://github.com/PrivateAIM/hub/compare/v0.8.39...v0.8.40) (2026-04-29)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/core-realtime-kit bumped from ^0.7.40 to ^0.7.41
    * @privateaim/kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/server-core-worker-kit bumped from ^0.7.40 to ^0.7.41
    * @privateaim/server-db-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/server-http-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/server-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/server-realtime-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/server-telemetry bumped from ^0.8.39 to ^0.8.40
    * @privateaim/server-telemetry-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/storage-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/telemetry-kit bumped from ^0.8.39 to ^0.8.40
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.39 to ^0.8.40

## [0.8.39](https://github.com/PrivateAIM/hub/compare/v0.8.38...v0.8.39) (2026-04-29)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/core-realtime-kit bumped from ^0.7.39 to ^0.7.40
    * @privateaim/kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/server-core-worker-kit bumped from ^0.7.39 to ^0.7.40
    * @privateaim/server-db-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/server-http-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/server-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/server-realtime-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/server-telemetry bumped from ^0.8.38 to ^0.8.39
    * @privateaim/server-telemetry-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/storage-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/telemetry-kit bumped from ^0.8.38 to ^0.8.39
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.38 to ^0.8.39

## [0.8.38](https://github.com/PrivateAIM/hub/compare/v0.8.37...v0.8.38) (2026-04-23)


### Features

* extract core types to server-kit package ([#1563](https://github.com/PrivateAIM/hub/issues/1563)) ([b754cf7](https://github.com/PrivateAIM/hub/commit/b754cf7024ad1890378ad59b1518d8e640f6ff4c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/core-realtime-kit bumped from ^0.7.38 to ^0.7.39
    * @privateaim/kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/server-core-worker-kit bumped from ^0.7.38 to ^0.7.39
    * @privateaim/server-db-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/server-http-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/server-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/server-realtime-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/server-telemetry bumped from ^0.8.37 to ^0.8.38
    * @privateaim/server-telemetry-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/storage-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/telemetry-kit bumped from ^0.8.37 to ^0.8.38
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.37 to ^0.8.38

## [0.8.37](https://github.com/PrivateAIM/hub/compare/v0.8.36...v0.8.37) (2026-04-22)


### Bug Fixes

* analysis-node subscriber ([dfcf021](https://github.com/PrivateAIM/hub/commit/dfcf0210fd3e5e10375437c8fa841e74989c4d2e))
* bump authup to v1.0.0-beta.36 ([76fb047](https://github.com/PrivateAIM/hub/commit/76fb047dfd551e4e3eddb23986693a19e68f8d3c))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1552](https://github.com/PrivateAIM/hub/issues/1552)) ([577f530](https://github.com/PrivateAIM/hub/commit/577f5305c6358470e5bf9d26faeb1d2f3b64a3dd))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/core-realtime-kit bumped from ^0.7.37 to ^0.7.38
    * @privateaim/kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/server-core-worker-kit bumped from ^0.7.37 to ^0.7.38
    * @privateaim/server-db-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/server-http-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/server-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/server-realtime-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/server-telemetry bumped from ^0.8.36 to ^0.8.37
    * @privateaim/server-telemetry-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/storage-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/telemetry-kit bumped from ^0.8.36 to ^0.8.37
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.36 to ^0.8.37

## [0.8.36](https://github.com/PrivateAIM/hub/compare/v0.8.35...v0.8.36) (2026-04-21)


### Bug Fixes

* enable node.client to access account_secret of registryProject entity ([1cbe079](https://github.com/PrivateAIM/hub/commit/1cbe079386e5d32584956a65252bd36da1944ec1))
* pass skipProjectApproval and skipAnalysisApproval to controllers ([9af7ecf](https://github.com/PrivateAIM/hub/commit/9af7ecf039ccb5950eb657fde55ccad525b28b10))
* properly init nodeClientService to node repository ([7f19abf](https://github.com/PrivateAIM/hub/commit/7f19abf6dae15605f93e2c37704287278f31c511))
* set progress to max 100 ([fc78d15](https://github.com/PrivateAIM/hub/commit/fc78d158cd2b5334b73575c5db02c4cc85a21ba7))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/core-realtime-kit bumped from ^0.7.36 to ^0.7.37
    * @privateaim/kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/server-core-worker-kit bumped from ^0.7.36 to ^0.7.37
    * @privateaim/server-db-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/server-http-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/server-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/server-realtime-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/server-telemetry bumped from ^0.8.35 to ^0.8.36
    * @privateaim/server-telemetry-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/storage-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/telemetry-kit bumped from ^0.8.35 to ^0.8.36
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.35 to ^0.8.36

## [0.8.35](https://github.com/PrivateAIM/hub/compare/v0.8.34...v0.8.35) (2026-04-19)


### Bug Fixes

* pass queueRouter to all callers subclasses and fix DatabaseModul… ([#1541](https://github.com/PrivateAIM/hub/issues/1541)) ([558f1da](https://github.com/PrivateAIM/hub/commit/558f1dafab2da1a82a5919ed47bf4c5620404971))
* **server-core:** register TypeORM subscribers after DataSource.initialize() ([971abfe](https://github.com/PrivateAIM/hub/commit/971abfe1ac4dc3e963d76656ea4623bb65770a01))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/core-realtime-kit bumped from ^0.7.35 to ^0.7.36
    * @privateaim/kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/server-core-worker-kit bumped from ^0.7.35 to ^0.7.36
    * @privateaim/server-db-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/server-http-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/server-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/server-realtime-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/server-telemetry bumped from ^0.8.34 to ^0.8.35
    * @privateaim/server-telemetry-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/storage-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/telemetry-kit bumped from ^0.8.34 to ^0.8.35
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.34 to ^0.8.35

## [0.8.34](https://github.com/PrivateAIM/hub/compare/v0.8.33...v0.8.34) (2026-04-16)


### Bug Fixes

* guarantee that metadata component is called ([#1534](https://github.com/PrivateAIM/hub/issues/1534)) ([3a0d520](https://github.com/PrivateAIM/hub/commit/3a0d520336b47e995f7205ed8c02ef09743c8e79))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/core-realtime-kit bumped from ^0.7.34 to ^0.7.35
    * @privateaim/kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/server-core-worker-kit bumped from ^0.7.34 to ^0.7.35
    * @privateaim/server-db-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/server-http-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/server-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/server-realtime-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/server-telemetry bumped from ^0.8.33 to ^0.8.34
    * @privateaim/server-telemetry-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/storage-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/telemetry-kit bumped from ^0.8.33 to ^0.8.34
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.33 to ^0.8.34

## [0.8.33](https://github.com/PrivateAIM/hub/compare/v0.8.32...v0.8.33) (2026-04-16)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/core-realtime-kit bumped from ^0.7.33 to ^0.7.34
    * @privateaim/kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/server-core-worker-kit bumped from ^0.7.33 to ^0.7.34
    * @privateaim/server-db-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/server-http-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/server-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/server-realtime-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/server-telemetry bumped from ^0.8.32 to ^0.8.33
    * @privateaim/server-telemetry-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/storage-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/telemetry-kit bumped from ^0.8.32 to ^0.8.33
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.32 to ^0.8.33

## [0.8.32](https://github.com/PrivateAIM/hub/compare/v0.8.31...v0.8.32) (2026-04-16)


### Bug Fixes

* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.34 ([ab6e812](https://github.com/PrivateAIM/hub/commit/ab6e81246850e6378e364afaf036d4b4155b1673))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.35 and align admin pages ([a2d742e](https://github.com/PrivateAIM/hub/commit/a2d742e33638ddc577e44bfffcf85b2698579527))
* migration path + build-/distribution-status aggregation ([#1529](https://github.com/PrivateAIM/hub/issues/1529)) ([6ad6c1d](https://github.com/PrivateAIM/hub/commit/6ad6c1d11d6e9dd3be154b234a1bfae8fc906ff1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/core-realtime-kit bumped from ^0.7.32 to ^0.7.33
    * @privateaim/kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/server-core-worker-kit bumped from ^0.7.32 to ^0.7.33
    * @privateaim/server-db-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/server-http-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/server-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/server-realtime-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/server-telemetry bumped from ^0.8.31 to ^0.8.32
    * @privateaim/server-telemetry-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/storage-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/telemetry-kit bumped from ^0.8.31 to ^0.8.32
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.31 to ^0.8.32

## [0.8.31](https://github.com/PrivateAIM/hub/compare/v0.8.30...v0.8.31) (2026-03-03)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/core-realtime-kit bumped from ^0.7.31 to ^0.7.32
    * @privateaim/kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/server-core-worker-kit bumped from ^0.7.31 to ^0.7.32
    * @privateaim/server-db-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/server-http-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/server-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/server-realtime-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/server-telemetry bumped from ^0.8.30 to ^0.8.31
    * @privateaim/server-telemetry-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/storage-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/telemetry-kit bumped from ^0.8.30 to ^0.8.31
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.30 to ^0.8.31

## [0.8.30](https://github.com/PrivateAIM/hub/compare/v0.8.29...v0.8.30) (2026-03-02)


### Features

* support client identity for messenger/realtime communication ([#1464](https://github.com/PrivateAIM/hub/issues/1464)) ([5987458](https://github.com/PrivateAIM/hub/commit/59874581dbbc1101b79dd728b5786d5350074866))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/core-realtime-kit bumped from ^0.7.30 to ^0.7.31
    * @privateaim/kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/server-core-worker-kit bumped from ^0.7.30 to ^0.7.31
    * @privateaim/server-db-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/server-http-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/server-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/server-realtime-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/server-telemetry bumped from ^0.8.29 to ^0.8.30
    * @privateaim/server-telemetry-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/storage-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/telemetry-kit bumped from ^0.8.29 to ^0.8.30
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.29 to ^0.8.30

## [0.8.29](https://github.com/PrivateAIM/hub/compare/v0.8.28...v0.8.29) (2026-03-02)


### Features

* replace robot- with client-authentication/authorization ([#1445](https://github.com/PrivateAIM/hub/issues/1445)) ([f55dc66](https://github.com/PrivateAIM/hub/commit/f55dc668df66f6efa7a0bb2285c91b1d5f2ae9ef))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/core-realtime-kit bumped from ^0.7.29 to ^0.7.30
    * @privateaim/kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/server-core-worker-kit bumped from ^0.7.29 to ^0.7.30
    * @privateaim/server-db-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/server-http-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/server-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/server-realtime-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/server-telemetry bumped from ^0.8.28 to ^0.8.29
    * @privateaim/server-telemetry-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/storage-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/telemetry-kit bumped from ^0.8.28 to ^0.8.29
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.28 to ^0.8.29

## [0.8.28](https://github.com/PrivateAIM/hub/compare/v0.8.27...v0.8.28) (2026-02-26)


### Features

* database migration capabilities ([#1437](https://github.com/PrivateAIM/hub/issues/1437)) ([ada0c8c](https://github.com/PrivateAIM/hub/commit/ada0c8c82c50d7ff999c60d7d6b8a6aea10064f0))
* explicit master image build trigger ([#1447](https://github.com/PrivateAIM/hub/issues/1447)) ([7909f52](https://github.com/PrivateAIM/hub/commit/7909f52ef32a3fc1345cea80f1e91938cdd7fe89))
* master image card with progress & build_status ([#1431](https://github.com/PrivateAIM/hub/issues/1431)) ([f3b1b2d](https://github.com/PrivateAIM/hub/commit/f3b1b2d286064c1ddc8ee85b2b6b7dd8826179a3))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1441](https://github.com/PrivateAIM/hub/issues/1441)) ([57c0a94](https://github.com/PrivateAIM/hub/commit/57c0a94c2e93bb13493306333490fa43b92d73fc))
* **deps:** bump the minorandpatch group across 1 directory with 15 updates ([#1415](https://github.com/PrivateAIM/hub/issues/1415)) ([ae2e03c](https://github.com/PrivateAIM/hub/commit/ae2e03cea61aa74820128bc22039d5f23f51466f))
* **deps:** bump the minorandpatch group with 6 updates ([#1449](https://github.com/PrivateAIM/hub/issues/1449)) ([042a8f5](https://github.com/PrivateAIM/hub/commit/042a8f5444a826d4a2c450c3186e876c41cb5a2b))
* don't call analysis-metadata component through message broker ([f74b79b](https://github.com/PrivateAIM/hub/commit/f74b79babd1c44a1c6eb3456cc1005055f3267de))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/core-realtime-kit bumped from ^0.7.28 to ^0.7.29
    * @privateaim/kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/server-core-worker-kit bumped from ^0.7.28 to ^0.7.29
    * @privateaim/server-db-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/server-http-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/server-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/server-realtime-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/server-telemetry bumped from ^0.8.27 to ^0.8.28
    * @privateaim/server-telemetry-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/storage-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/telemetry-kit bumped from ^0.8.27 to ^0.8.28
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.27 to ^0.8.28

## [0.8.27](https://github.com/PrivateAIM/hub/compare/v0.8.26...v0.8.27) (2026-02-12)


### Features

* refactor process-status enums ([#1410](https://github.com/PrivateAIM/hub/issues/1410)) ([cf7a594](https://github.com/PrivateAIM/hub/commit/cf7a5947c06fbf1d6afbe1412a2e8dd992023ef4))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/core-realtime-kit bumped from ^0.7.27 to ^0.7.28
    * @privateaim/kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/server-core-worker-kit bumped from ^0.7.27 to ^0.7.28
    * @privateaim/server-db-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/server-http-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/server-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/server-realtime-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/server-telemetry bumped from ^0.8.26 to ^0.8.27
    * @privateaim/server-telemetry-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/storage-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/telemetry-kit bumped from ^0.8.26 to ^0.8.27
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.26 to ^0.8.27

## [0.8.26](https://github.com/PrivateAIM/hub/compare/v0.8.25...v0.8.26) (2026-02-11)


### Bug Fixes

* allow filtering nodes by client_id ([65f0ad3](https://github.com/PrivateAIM/hub/commit/65f0ad30da1d6dfc42ae131db5d68b9d0bce5e3f))
* permit client for project & analysis-bucket-file creation ([c203c48](https://github.com/PrivateAIM/hub/commit/c203c481c80b7117542a57412b082de9f64f39c3))
* set node default client to confidential ([0dd5c24](https://github.com/PrivateAIM/hub/commit/0dd5c2424d2eb0e954ee316893f4c029f69b692b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/core-realtime-kit bumped from ^0.7.26 to ^0.7.27
    * @privateaim/kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/server-core-worker-kit bumped from ^0.7.26 to ^0.7.27
    * @privateaim/server-db-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/server-http-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/server-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/server-realtime-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/server-telemetry bumped from ^0.8.25 to ^0.8.26
    * @privateaim/server-telemetry-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/storage-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/telemetry-kit bumped from ^0.8.25 to ^0.8.26
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.25 to ^0.8.26

## [0.8.25](https://github.com/PrivateAIM/hub/compare/v0.8.24...v0.8.25) (2026-02-09)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/core-realtime-kit bumped from ^0.7.25 to ^0.7.26
    * @privateaim/kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/server-core-worker-kit bumped from ^0.7.25 to ^0.7.26
    * @privateaim/server-db-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/server-http-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/server-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/server-realtime-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/server-telemetry bumped from ^0.8.24 to ^0.8.25
    * @privateaim/server-telemetry-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/storage-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/telemetry-kit bumped from ^0.8.24 to ^0.8.25
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.24 to ^0.8.25

## [0.8.24](https://github.com/PrivateAIM/hub/compare/v0.8.23...v0.8.24) (2026-02-09)


### Features

* analysis storage manager component + http endpoint integration ([#1401](https://github.com/PrivateAIM/hub/issues/1401)) ([3ee2e02](https://github.com/PrivateAIM/hub/commit/3ee2e025c725fdafe3359fe502bc05a1757b81f2))


### Bug Fixes

* add missing client_id in node read response(s) ([07f2eff](https://github.com/PrivateAIM/hub/commit/07f2eff1099c803672933b78d2454a787aad5b10))
* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#1399](https://github.com/PrivateAIM/hub/issues/1399)) ([e14f030](https://github.com/PrivateAIM/hub/commit/e14f03035b67cdb0058ac6194a312ea24bbfb038))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/core-realtime-kit bumped from ^0.7.24 to ^0.7.25
    * @privateaim/kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/server-core-worker-kit bumped from ^0.7.24 to ^0.7.25
    * @privateaim/server-db-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/server-http-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/server-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/server-realtime-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/server-telemetry bumped from ^0.8.23 to ^0.8.24
    * @privateaim/server-telemetry-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/storage-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/telemetry-kit bumped from ^0.8.23 to ^0.8.24
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.23 to ^0.8.24

## [0.8.23](https://github.com/PrivateAIM/hub/compare/v0.8.22...v0.8.23) (2026-02-02)


### Features

* support additional labels for analysis-node-logs creation ([#1388](https://github.com/PrivateAIM/hub/issues/1388)) ([5d6ffb5](https://github.com/PrivateAIM/hub/commit/5d6ffb5ac9acafc18260ef36945f73ac65fcf3ff))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 19 updates ([#1392](https://github.com/PrivateAIM/hub/issues/1392)) ([23060bf](https://github.com/PrivateAIM/hub/commit/23060bfce24100d17d4d83c7ee45ed6d85073c6b))
* don't throw in registry component ([78a638b](https://github.com/PrivateAIM/hub/commit/78a638bcf17884a88e2f0df6ea0aaf0f3ea41742))
* initializing event component + reading event batches ([482e9e6](https://github.com/PrivateAIM/hub/commit/482e9e65f2aba1811bec26c4fcebe4d4bc91234b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/core-realtime-kit bumped from ^0.7.23 to ^0.7.24
    * @privateaim/kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/server-core-worker-kit bumped from ^0.7.23 to ^0.7.24
    * @privateaim/server-db-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/server-http-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/server-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/server-realtime-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/server-telemetry bumped from ^0.8.22 to ^0.8.23
    * @privateaim/server-telemetry-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/storage-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/telemetry-kit bumped from ^0.8.22 to ^0.8.23
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.22 to ^0.8.23

## [0.8.22](https://github.com/PrivateAIM/hub/compare/v0.8.21...v0.8.22) (2026-01-27)


### Features

* add aggregation column nodes_approved + build_nodes_valid ([#1308](https://github.com/PrivateAIM/hub/issues/1308)) ([2ef0d57](https://github.com/PrivateAIM/hub/commit/2ef0d5701c66b6f4b45a162c7b9413efd8764d1f))
* add and aggregate execution_progress attribute ([#1277](https://github.com/PrivateAIM/hub/issues/1277)) ([1c8458d](https://github.com/PrivateAIM/hub/commit/1c8458d64bb3441807d13815add9f6b7d18584a8))
* analysis builds with local base images  ([#1304](https://github.com/PrivateAIM/hub/issues/1304)) ([44acb7e](https://github.com/PrivateAIM/hub/commit/44acb7eb3624ea4a7230ddd1bc2ce46884bf8d08))
* analysis-distributor  ([#1285](https://github.com/PrivateAIM/hub/issues/1285)) ([5da60be](https://github.com/PrivateAIM/hub/commit/5da60be91c4ae27ea16369b5d7e3d09782118826))
* bucket-file aggregation with analysis-bucket-file management ([#1324](https://github.com/PrivateAIM/hub/issues/1324)) ([00d5aa8](https://github.com/PrivateAIM/hub/commit/00d5aa8bc16a66d7a761ef60b2b4ec27983e5c9a))
* build/push progress analysis & master images ([#1345](https://github.com/PrivateAIM/hub/issues/1345)) ([ca9919f](https://github.com/PrivateAIM/hub/commit/ca9919f92e05a4f407dc8bb849c971068522e53e))
* check handlers for analysis building and distribution ([#1318](https://github.com/PrivateAIM/hub/issues/1318)) ([a43ba20](https://github.com/PrivateAIM/hub/commit/a43ba203223ee5ffc00e63c3ff1d8829970590b2))
* component caller(s) implementation ([#1295](https://github.com/PrivateAIM/hub/issues/1295)) ([3b21fe1](https://github.com/PrivateAIM/hub/commit/3b21fe1b2cf3d47332722578cff67359442d84eb))
* create socket handlers for master-image(-group) ([#1321](https://github.com/PrivateAIM/hub/issues/1321)) ([f266417](https://github.com/PrivateAIM/hub/commit/f2664177c6db6ee334ab6a06ed905b6fb71e90a8))
* master-image component(s) ([#1300](https://github.com/PrivateAIM/hub/issues/1300)) ([94cd580](https://github.com/PrivateAIM/hub/commit/94cd58057082ba9c48dae52346bfe5a8cabb28d8))
* migrate to esm & replace jest with vitest ([#1368](https://github.com/PrivateAIM/hub/issues/1368)) ([5a4d9d1](https://github.com/PrivateAIM/hub/commit/5a4d9d1ce118f65740aa49caf948208eac299032))
* only recompute necessary data in metadata component ([9ded46e](https://github.com/PrivateAIM/hub/commit/9ded46e2c6225c296b6c573c1e86b484a416b00d))
* refactor registry component ([#1312](https://github.com/PrivateAIM/hub/issues/1312)) ([685bc44](https://github.com/PrivateAIM/hub/commit/685bc4447f6663361a004052e913c1a297e5d5b5))
* remove node-robot assignment to subscriber ([86cb7fa](https://github.com/PrivateAIM/hub/commit/86cb7fa878d8fd2b64bf937863ec9e46b4a3ded1))
* rename run_status to execution_status ([e039cb7](https://github.com/PrivateAIM/hub/commit/e039cb7a6c436e279053b08c8de933d126637608))
* replace AnalysisXXXStatus with ProcessStatus ([#1276](https://github.com/PrivateAIM/hub/issues/1276)) ([f4826cf](https://github.com/PrivateAIM/hub/commit/f4826cf0938d0171565a1aae880c5d724fbc107b))
* replace robot with client entity ([#1349](https://github.com/PrivateAIM/hub/issues/1349)) ([f4025bc](https://github.com/PrivateAIM/hub/commit/f4025bcf891783f12b609892e75feeb3f1abbef3))
* split analysis-server in builder,configurator & distributor ([ab3c46f](https://github.com/PrivateAIM/hub/commit/ab3c46f3e5e2f2983c634af4e4ff3cf6899f8dbc))
* storage components + component/handler refactoring ([#1289](https://github.com/PrivateAIM/hub/issues/1289)) ([c22db47](https://github.com/PrivateAIM/hub/commit/c22db471bb2a7e71f33a299926f38fde551efc39))
* store analysis build hash, size & os ([#1374](https://github.com/PrivateAIM/hub/issues/1374)) ([6110ba6](https://github.com/PrivateAIM/hub/commit/6110ba6c94b3321c1477173c35afdea8b04ad33d))
* task manager/tracker ([#1293](https://github.com/PrivateAIM/hub/issues/1293)) ([a618c3c](https://github.com/PrivateAIM/hub/commit/a618c3c544e798df9ed169153ab573b593e59445))


### Bug Fixes

* change order of vault registration ([a3d55f3](https://github.com/PrivateAIM/hub/commit/a3d55f3e90a419d1a92e87f9c40cc7f7adcedca1))
* **deps:** bump pg in the minorandpatch group across 1 directory ([#1373](https://github.com/PrivateAIM/hub/issues/1373)) ([19abc3c](https://github.com/PrivateAIM/hub/commit/19abc3c600ffc7d38ab763e0aec13ac4e15a7930))
* **deps:** bump the majorprod group across 1 directory with 3 updates ([#1371](https://github.com/PrivateAIM/hub/issues/1371)) ([6cba140](https://github.com/PrivateAIM/hub/commit/6cba140f60b261f349968d294714f3b36badf084))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1343](https://github.com/PrivateAIM/hub/issues/1343)) ([015daa8](https://github.com/PrivateAIM/hub/commit/015daa8d7403b906eeb175d7ab83dd9df665dc6a))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1292](https://github.com/PrivateAIM/hub/issues/1292)) ([acdc7cb](https://github.com/PrivateAIM/hub/commit/acdc7cb8aa12e85818d69638c29ab79c74fbcbb6))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1329](https://github.com/PrivateAIM/hub/issues/1329)) ([7b394da](https://github.com/PrivateAIM/hub/commit/7b394da159d8e52cc37fe489832307a234f3ddb0))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1331](https://github.com/PrivateAIM/hub/issues/1331)) ([2802bc3](https://github.com/PrivateAIM/hub/commit/2802bc319b84453f8bb351ba1723d9a58bba9830))
* entity subscriber & analysis-metadata component (trigger) ([#1280](https://github.com/PrivateAIM/hub/issues/1280)) ([b565e9e](https://github.com/PrivateAIM/hub/commit/b565e9e58e4eca147944214ded6aa8387afab0c0))
* only apply component metadata call delay for queue caller ([3617753](https://github.com/PrivateAIM/hub/commit/361775383241fda9943cfd9d83acd0e0fa597416))
* restrict call response to direct component caller ([004d1ee](https://github.com/PrivateAIM/hub/commit/004d1ee9169dac95fd5e332b7acc0fa5528967e9))
* update node if robot assignment had affect ([cf6f3b1](https://github.com/PrivateAIM/hub/commit/cf6f3b113b880adb59925afb953f19208022f35e))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/core-realtime-kit bumped from ^0.7.22 to ^0.7.23
    * @privateaim/kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/server-core-worker-kit bumped from ^0.7.22 to ^0.7.23
    * @privateaim/server-db-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/server-http-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/server-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/server-realtime-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/server-telemetry bumped from ^0.8.21 to ^0.8.22
    * @privateaim/server-telemetry-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/storage-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/telemetry-kit bumped from ^0.8.21 to ^0.8.22
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.21 to ^0.8.22

## [0.8.21](https://github.com/PrivateAIM/hub/compare/v0.8.20...v0.8.21) (2025-11-04)


### Features

* redesign analysis view and configuration ([#1254](https://github.com/PrivateAIM/hub/issues/1254)) ([b06fb94](https://github.com/PrivateAIM/hub/commit/b06fb945739afd1a82c1afc77ef493c318f243ac))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/core-realtime-kit bumped from ^0.7.21 to ^0.7.22
    * @privateaim/kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/telemetry-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/server-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/server-db-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/server-http-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/server-core-worker-kit bumped from ^0.7.21 to ^0.7.22
    * @privateaim/server-realtime-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/server-telemetry bumped from ^0.8.20 to ^0.8.21
    * @privateaim/server-telemetry-kit bumped from ^0.8.20 to ^0.8.21
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.20 to ^0.8.21

## [0.8.20](https://github.com/PrivateAIM/hub/compare/v0.8.19...v0.8.20) (2025-10-29)


### Features

* analysis aggregated configuration columns  ([#1267](https://github.com/PrivateAIM/hub/issues/1267)) ([e60c460](https://github.com/PrivateAIM/hub/commit/e60c460c1f701f8b73450e7c618d00de27f8462a))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1246](https://github.com/PrivateAIM/hub/issues/1246)) ([bc898f9](https://github.com/PrivateAIM/hub/commit/bc898f9e40b52d6a93b815f9a07fb517219d051f))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#1231](https://github.com/PrivateAIM/hub/issues/1231)) ([dddccd3](https://github.com/PrivateAIM/hub/commit/dddccd358e8caa9512bd8945dd8f1efc7155b20e))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#1249](https://github.com/PrivateAIM/hub/issues/1249)) ([2fad46d](https://github.com/PrivateAIM/hub/commit/2fad46d04dd4201326d802e0b9365877b95d5f21))
* rename component setup fn to initialize ([cf124f8](https://github.com/PrivateAIM/hub/commit/cf124f88d7752150dd9fc5b2a33c20b99ae02b46))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/core-realtime-kit bumped from ^0.7.20 to ^0.7.21
    * @privateaim/kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/telemetry-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/server-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/server-db-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/server-http-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/server-core-worker-kit bumped from ^0.7.20 to ^0.7.21
    * @privateaim/server-realtime-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/server-telemetry bumped from ^0.8.19 to ^0.8.20
    * @privateaim/server-telemetry-kit bumped from ^0.8.19 to ^0.8.20
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.19 to ^0.8.20

## [0.8.19](https://github.com/PrivateAIM/hub/compare/v0.8.18...v0.8.19) (2025-09-24)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#1204](https://github.com/PrivateAIM/hub/issues/1204)) ([72923d8](https://github.com/PrivateAIM/hub/commit/72923d81911880e176907e893c62241fe7f849f3))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/core-realtime-kit bumped from ^0.7.19 to ^0.7.20
    * @privateaim/kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/telemetry-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/server-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/server-db-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/server-http-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/server-core-worker-kit bumped from ^0.7.19 to ^0.7.20
    * @privateaim/server-realtime-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/server-telemetry bumped from ^0.8.18 to ^0.8.19
    * @privateaim/server-telemetry-kit bumped from ^0.8.18 to ^0.8.19
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.18 to ^0.8.19

## [0.8.18](https://github.com/PrivateAIM/hub/compare/v0.8.17...v0.8.18) (2025-09-16)


### Features

* set expire date for analysis-node run events ([5f6d3b3](https://github.com/PrivateAIM/hub/commit/5f6d3b3ed06dfb23d66042b61696f6140978a22c))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1194](https://github.com/PrivateAIM/hub/issues/1194)) ([46336b8](https://github.com/PrivateAIM/hub/commit/46336b8d8f320705bf216bab81ed61d940ff2895))
* do not transmit nested event payload ([#1200](https://github.com/PrivateAIM/hub/issues/1200)) ([8180ddc](https://github.com/PrivateAIM/hub/commit/8180ddc6440963e32ce83769ed4c007d36b9533c))
* minor adjustment to pass error objects for logging ([d2083b3](https://github.com/PrivateAIM/hub/commit/d2083b3157b5a81e2fa771cbe0d2034517a4e97c))
* socket resources nsp pattern + project master-image requirement ([2d7be7f](https://github.com/PrivateAIM/hub/commit/2d7be7f333e6c06074f2ba9c5489f6685a6ab2ec))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/core-realtime-kit bumped from ^0.7.18 to ^0.7.19
    * @privateaim/kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/telemetry-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/server-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/server-db-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/server-http-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/server-core-worker-kit bumped from ^0.7.18 to ^0.7.19
    * @privateaim/server-realtime-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/server-telemetry bumped from ^0.8.17 to ^0.8.18
    * @privateaim/server-telemetry-kit bumped from ^0.8.17 to ^0.8.18
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.17 to ^0.8.18

## [0.8.17](https://github.com/PrivateAIM/hub/compare/v0.8.16...v0.8.17) (2025-09-01)


### Features

* add log flags ref_type + ref_id & support loki distributor url reading ([e34f7bf](https://github.com/PrivateAIM/hub/commit/e34f7bf6ed24347ba46a439f5382db6b0c89a9df))
* enhance debugging domain event publisher ([ae294a6](https://github.com/PrivateAIM/hub/commit/ae294a6151c830ae710b07c081cd3b4112631730))
* enhance logger abstraction ([d3fdca6](https://github.com/PrivateAIM/hub/commit/d3fdca6c1c18daffb76cc053be2420560999ce52))
* refactor domain event publisher & register amqp ([0f98ecf](https://github.com/PrivateAIM/hub/commit/0f98ecf3c24239d9050fd4a7c2e0bd6843cb3dc8))
* remove analysis-node index property ([75110f4](https://github.com/PrivateAIM/hub/commit/75110f40a59237f8116245a08fdf39f03d1c7562))
* unified socket server creation flow ([#1172](https://github.com/PrivateAIM/hub/issues/1172)) ([1ae9835](https://github.com/PrivateAIM/hub/commit/1ae9835fcc45897347ac4bd255cce6cbf077b284))
* use zod for analysis-node-logs validation ([7ab535e](https://github.com/PrivateAIM/hub/commit/7ab535e86c636de153ac66d72862200e966c8904))


### Bug Fixes

* add missing attributes for analysis-node-log submission ([b0ddabd](https://github.com/PrivateAIM/hub/commit/b0ddabd4fd8a744ad15cac877454988958319261))
* change info log messages to debug ([c24d5ee](https://github.com/PrivateAIM/hub/commit/c24d5ee682fb6cc17e64b13f5a4bb58dfd0f2713))
* database base subscriber types ([f30c44e](https://github.com/PrivateAIM/hub/commit/f30c44eb7f891400de96104c2ea95b6d8fc5a438))
* **deps:** bump the minorandpatch group across 1 directory with 6 updates ([#1173](https://github.com/PrivateAIM/hub/issues/1173)) ([47fa968](https://github.com/PrivateAIM/hub/commit/47fa968c35135638d3c55a6e58cd94ca8a0079b9))
* **server-core:** align socket connect & disconnect messages ([dcbca9a](https://github.com/PrivateAIM/hub/commit/dcbca9a524a45ea1c57f3b80c53a93ea0f03d417))
* **server-core:** cleanup env creation/usage ([a54896a](https://github.com/PrivateAIM/hub/commit/a54896a2606a5bd8fa146831c0fed65a233a8dd2))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/core-realtime-kit bumped from ^0.7.17 to ^0.7.18
    * @privateaim/kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/telemetry-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/server-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/server-db-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/server-http-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/server-core-worker-kit bumped from ^0.7.17 to ^0.7.18
    * @privateaim/server-realtime-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/server-telemetry bumped from ^0.8.16 to ^0.8.17
    * @privateaim/server-telemetry-kit bumped from ^0.8.16 to ^0.8.17
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.16 to ^0.8.17

## [0.8.16](https://github.com/PrivateAIM/hub/compare/v0.8.15...v0.8.16) (2025-08-26)


### Features

* authenticate hook for telemetry client ([2d1a04c](https://github.com/PrivateAIM/hub/commit/2d1a04cc0c74bea22b2187e592bdf761d6fc598a))
* event components ([b4529ee](https://github.com/PrivateAIM/hub/commit/b4529eec406d03ac83c9843f06997c3e4abc4eff))
* initial server-db-kit package & event subscriber ([ab0f7c2](https://github.com/PrivateAIM/hub/commit/ab0f7c2ba4e87b6c3794f941dfd90a08aefd3730))
* initial server-telmetry package with http api & db ([31dbfdc](https://github.com/PrivateAIM/hub/commit/31dbfdcd7c5a0d833aa5021c44da00fb8685e55e))
* integrated telemetry service (kit + service) in server-core package ([2af7e01](https://github.com/PrivateAIM/hub/commit/2af7e0145e89884d3473568e3bbcee2911e2bb73))
* merge server-core & server-core-realtime package ([5298c48](https://github.com/PrivateAIM/hub/commit/5298c48705aa3cc9a2a7ff9e452a8ae1b26e57d8))
* minor subscriber & event publish refactoring ([1ffdd68](https://github.com/PrivateAIM/hub/commit/1ffdd6853283409e83d1d9bb89a67e2964e3cb35))
* move log-store, loki setup etc. to telemetry service ([#1151](https://github.com/PrivateAIM/hub/issues/1151)) ([8b38b0e](https://github.com/PrivateAIM/hub/commit/8b38b0ee0fafafb121eb4efb0aaf548c27edcde4))
* rename server-analysis-manager to server-core-worker service ([#1166](https://github.com/PrivateAIM/hub/issues/1166)) ([fd5aa52](https://github.com/PrivateAIM/hub/commit/fd5aa52083d77c4083017b4447043818ea18a200))
* store actor & request with event ([#1133](https://github.com/PrivateAIM/hub/issues/1133)) ([7310c8c](https://github.com/PrivateAIM/hub/commit/7310c8c48058734510fba08413ddf5a9fcb8137c))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1162](https://github.com/PrivateAIM/hub/issues/1162)) ([2aa8123](https://github.com/PrivateAIM/hub/commit/2aa8123394aafdd3dbc1eb5284a2bdc5fcc659a9))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1132](https://github.com/PrivateAIM/hub/issues/1132)) ([f1d5add](https://github.com/PrivateAIM/hub/commit/f1d5adddfef56889d1c6aab8cefd4bfd6993eb2a))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#1149](https://github.com/PrivateAIM/hub/issues/1149)) ([6ad2f9a](https://github.com/PrivateAIM/hub/commit/6ad2f9aa8f9a9e93e3624ec8d6bf2517c122822a))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#1167](https://github.com/PrivateAIM/hub/issues/1167)) ([9f12a16](https://github.com/PrivateAIM/hub/commit/9f12a16ccb268989579e0a6464c3e9c189bf042f))
* domain subscriber + queue event create task submission ([94c61ea](https://github.com/PrivateAIM/hub/commit/94c61ead90db550f50edbd9217fb1956230e9609))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/core-realtime-kit bumped from ^0.7.16 to ^0.7.17
    * @privateaim/kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/telemetry-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/server-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/server-db-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/server-http-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/server-core-worker-kit bumped from ^0.7.16 to ^0.7.17
    * @privateaim/server-realtime-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/server-telemetry bumped from ^0.8.15 to ^0.8.16
    * @privateaim/server-telemetry-kit bumped from ^0.8.15 to ^0.8.16
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.15 to ^0.8.16

## [0.8.15](https://github.com/PrivateAIM/hub/compare/v0.8.14...v0.8.15) (2025-07-30)


### Features

* align analysis-logs & initital log render view ([5fd2365](https://github.com/PrivateAIM/hub/commit/5fd236552dd8489d7ab00bf6f59751824ce554fd))
* event (re-) modelling ([#1125](https://github.com/PrivateAIM/hub/issues/1125)) ([621f704](https://github.com/PrivateAIM/hub/commit/621f7041794d0bf6d530445a9c3e7c9b66a373ba))
* migrated to authup v1.0.0-beta.27 ([f96db78](https://github.com/PrivateAIM/hub/commit/f96db782a5b74e3aa8ab1ada270af770f3c92631))


### Bug Fixes

* return missing properties in analysis-node-log create process ([3c997da](https://github.com/PrivateAIM/hub/commit/3c997dadead2b8cb472f8d8685d27766b4bbc0c7))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.14 to ^0.8.15
    * @privateaim/kit bumped from ^0.8.14 to ^0.8.15
    * @privateaim/server-kit bumped from ^0.8.14 to ^0.8.15
    * @privateaim/server-core-realtime bumped from ^0.8.14 to ^0.8.15
    * @privateaim/server-http-kit bumped from ^0.8.14 to ^0.8.15
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.15 to ^0.7.16
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.14 to ^0.8.15

## [0.8.14](https://github.com/PrivateAIM/hub/compare/v0.8.13...v0.8.14) (2025-07-10)


### Features

* analysis-node-event entity, subscriber & client ([#1096](https://github.com/PrivateAIM/hub/issues/1096)) ([6351376](https://github.com/PrivateAIM/hub/commit/635137696684b181962055dff5afa66b80567e26))
* cleanup authup aggregator handlers ([#1095](https://github.com/PrivateAIM/hub/issues/1095)) ([c313003](https://github.com/PrivateAIM/hub/commit/c3130035d3794142a91a1797529388701c70bdc5))
* enable custom url for loki compactor & querier ([2c0d7da](https://github.com/PrivateAIM/hub/commit/2c0d7dab59e18a3ba4bbe645366e9576d00fe845))
* move domains to database directory ([#1106](https://github.com/PrivateAIM/hub/issues/1106)) ([4aa9171](https://github.com/PrivateAIM/hub/commit/4aa9171b629da289aeb54b5ecd1573d1bbe6b881))
* remodel analysis-node-logs ([#1092](https://github.com/PrivateAIM/hub/issues/1092)) ([4fc553d](https://github.com/PrivateAIM/hub/commit/4fc553d62fa7496b464b39d78a3942e492046eac))
* reogranize analysis-node-log handler logic to different stores (db & loki) ([eb2d74e](https://github.com/PrivateAIM/hub/commit/eb2d74e429cffc29f2197efb2f6e8cedb7dad666))
* submit & receive logs with loki ([#1100](https://github.com/PrivateAIM/hub/issues/1100)) ([83698d4](https://github.com/PrivateAIM/hub/commit/83698d43549cc3a34410bd01910288ba1b263201))


### Bug Fixes

* add missing env reads for loki components ([fd095ae](https://github.com/PrivateAIM/hub/commit/fd095aee13f50bfdf43d7f95e4d2abd870c68dc6))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1114](https://github.com/PrivateAIM/hub/issues/1114)) ([1b644a8](https://github.com/PrivateAIM/hub/commit/1b644a8df5200356bc91c624379917c8dd409fdc))
* **deps:** bump the minorandpatch group across 1 directory with 19 updates ([#1099](https://github.com/PrivateAIM/hub/issues/1099)) ([30b0ab6](https://github.com/PrivateAIM/hub/commit/30b0ab6b748b287380eb84ac0c8aae4ee22e0be7))
* **deps:** bump the minorandpatch group across 1 directory with 24 updates ([#1084](https://github.com/PrivateAIM/hub/issues/1084)) ([92a3f43](https://github.com/PrivateAIM/hub/commit/92a3f43eb47795a7fff756939a036f2e771bd3cd))
* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#1091](https://github.com/PrivateAIM/hub/issues/1091)) ([5da2ab0](https://github.com/PrivateAIM/hub/commit/5da2ab0af1133b1c8408317486fb6394cdb2452e))
* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#1105](https://github.com/PrivateAIM/hub/issues/1105)) ([c4f9255](https://github.com/PrivateAIM/hub/commit/c4f9255832f6473ea1d3fc1793ff9ec2aefacf4c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.13 to ^0.8.14
    * @privateaim/kit bumped from ^0.8.13 to ^0.8.14
    * @privateaim/server-kit bumped from ^0.8.13 to ^0.8.14
    * @privateaim/server-core-realtime bumped from ^0.8.13 to ^0.8.14
    * @privateaim/server-http-kit bumped from ^0.8.13 to ^0.8.14
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.14 to ^0.7.15
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.13 to ^0.8.14

## [0.8.13](https://github.com/PrivateAIM/hub/compare/v0.8.12...v0.8.13) (2025-05-05)


### Features

* allow including master_image relation in master_image_event_logs endpoint ([#1058](https://github.com/PrivateAIM/hub/issues/1058)) ([f84e278](https://github.com/PrivateAIM/hub/commit/f84e278bd8169bcacaa06d5ce3ddba51649d09c5))
* cleanup authup aggregator handlers ([#1059](https://github.com/PrivateAIM/hub/issues/1059)) ([14682ed](https://github.com/PrivateAIM/hub/commit/14682ed4f52b7ea259d2cc8e214f4348073b9a10))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1052](https://github.com/PrivateAIM/hub/issues/1052)) ([d29805f](https://github.com/PrivateAIM/hub/commit/d29805f3b0306b97a56cdd9882ac90e5d66800a6))
* response for non existent analysis-bucket(-file) ([#1057](https://github.com/PrivateAIM/hub/issues/1057)) ([ebe143e](https://github.com/PrivateAIM/hub/commit/ebe143e70e1b8e4541bf9ef280c4c92cd9eee365))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.12 to ^0.8.13
    * @privateaim/kit bumped from ^0.8.12 to ^0.8.13
    * @privateaim/server-kit bumped from ^0.8.12 to ^0.8.13
    * @privateaim/server-core-realtime bumped from ^0.8.12 to ^0.8.13
    * @privateaim/server-http-kit bumped from ^0.8.12 to ^0.8.13
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.13 to ^0.7.14
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.12 to ^0.8.13

## [0.8.12](https://github.com/PrivateAIM/hub/compare/v0.8.11...v0.8.12) (2025-04-25)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.11 to ^0.8.12
    * @privateaim/kit bumped from ^0.8.11 to ^0.8.12
    * @privateaim/server-kit bumped from ^0.8.11 to ^0.8.12
    * @privateaim/server-core-realtime bumped from ^0.8.11 to ^0.8.12
    * @privateaim/server-http-kit bumped from ^0.8.11 to ^0.8.12
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.12 to ^0.7.13
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.11 to ^0.8.12

## [0.8.11](https://github.com/PrivateAIM/hub/compare/v0.8.10...v0.8.11) (2025-04-24)


### Bug Fixes

* **deps:** bump the minorandpatch group with 4 updates ([#1039](https://github.com/PrivateAIM/hub/issues/1039)) ([c2f6c6e](https://github.com/PrivateAIM/hub/commit/c2f6c6e0803044d7a024560d4e41b9e2119c415e))
* realtime updates & simplified analysis wizard file event management ([6c4521e](https://github.com/PrivateAIM/hub/commit/6c4521ea33908002c246e16bef8833f51828e07f))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.10 to ^0.8.11
    * @privateaim/kit bumped from ^0.8.10 to ^0.8.11
    * @privateaim/server-kit bumped from ^0.8.10 to ^0.8.11
    * @privateaim/server-core-realtime bumped from ^0.8.10 to ^0.8.11
    * @privateaim/server-http-kit bumped from ^0.8.10 to ^0.8.11
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.11 to ^0.7.12
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.10 to ^0.8.11

## [0.8.10](https://github.com/PrivateAIM/hub/compare/v0.8.9...v0.8.10) (2025-04-23)


### Features

* introduce safe publish method for domain-event-publisher ([cff0b35](https://github.com/PrivateAIM/hub/commit/cff0b3567ad11fb4a8ee42c58082122185c50c6c))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 4 updates ([#1036](https://github.com/PrivateAIM/hub/issues/1036)) ([e52ea50](https://github.com/PrivateAIM/hub/commit/e52ea50288486db487ce0c5f4d2cd0b027c18861))
* use remove for deleting master image event logs ([3548c23](https://github.com/PrivateAIM/hub/commit/3548c239734811039bc1b6590f3313f1d11a9e7f))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.9 to ^0.8.10
    * @privateaim/kit bumped from ^0.8.9 to ^0.8.10
    * @privateaim/server-kit bumped from ^0.8.9 to ^0.8.10
    * @privateaim/server-core-realtime bumped from ^0.8.9 to ^0.8.10
    * @privateaim/server-http-kit bumped from ^0.8.9 to ^0.8.10
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.10 to ^0.7.11
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.9 to ^0.8.10

## [0.8.9](https://github.com/PrivateAIM/hub/compare/v0.8.8...v0.8.9) (2025-04-17)


### Features

* master-image-log-cleaner component ([bd5ec72](https://github.com/PrivateAIM/hub/commit/bd5ec722f5c35a3168c5ad01a12066651c1f901f))
* restructure domain event handling ([2ad7318](https://github.com/PrivateAIM/hub/commit/2ad7318930bd342d571105982fc92996443326fa))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 2 updates ([#1033](https://github.com/PrivateAIM/hub/issues/1033)) ([b228557](https://github.com/PrivateAIM/hub/commit/b228557eb213761ab97d2d9f8e618b86c50ab155))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.8 to ^0.8.9
    * @privateaim/kit bumped from ^0.8.8 to ^0.8.9
    * @privateaim/server-kit bumped from ^0.8.8 to ^0.8.9
    * @privateaim/server-core-realtime bumped from ^0.8.8 to ^0.8.9
    * @privateaim/server-http-kit bumped from ^0.8.8 to ^0.8.9
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.9 to ^0.7.10
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.8 to ^0.8.9

## [0.8.8](https://github.com/PrivateAIM/hub/compare/v0.8.7...v0.8.8) (2025-04-15)


### Features

* migrated to authup v1.0.0-beta.25 ([a5f6b65](https://github.com/PrivateAIM/hub/commit/a5f6b65499ee3a8c4b4bbdcda47979fa73ee5c48))
* reusable client authentication hook ([0a608cd](https://github.com/PrivateAIM/hub/commit/0a608cd94984314166c15fa11684e022b5ceb53e))


### Bug Fixes

* **deps:** bump amqp-extension from 4.0.0-beta.3 to 4.0.0 ([#1018](https://github.com/PrivateAIM/hub/issues/1018)) ([6f969f1](https://github.com/PrivateAIM/hub/commit/6f969f17c64f61da85799fd1193d7343d0130ac5))
* **deps:** bump dotenv from 16.4.7 to 16.5.0 in the minorandpatch group ([#1028](https://github.com/PrivateAIM/hub/issues/1028)) ([181ae0f](https://github.com/PrivateAIM/hub/commit/181ae0f6cfab14df972f0ab4a6cfb41afe244038))
* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#1012](https://github.com/PrivateAIM/hub/issues/1012)) ([81c35b2](https://github.com/PrivateAIM/hub/commit/81c35b2f93816245deecd81df242604b6e096b44))
* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#1019](https://github.com/PrivateAIM/hub/issues/1019)) ([a82d65d](https://github.com/PrivateAIM/hub/commit/a82d65da5e08edce3d97e7432c22d8a028853217))
* negation in project-node update handler ([f685c88](https://github.com/PrivateAIM/hub/commit/f685c88599c77768d2c41049c20dba56455acaaf))
* rename env record authupApiURL to authupURL ([de8e390](https://github.com/PrivateAIM/hub/commit/de8e390c8e0bd92bc44b700b4a344173fa6f8083))
* use the right validation group in update handler routes ([a56d41e](https://github.com/PrivateAIM/hub/commit/a56d41e606f1e08f40f32e6b98799bb9cc55153f))
* validation group in registry validator ([4f87227](https://github.com/PrivateAIM/hub/commit/4f87227f423e98dfa83049028849bf86324ad4a2))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.7 to ^0.8.8
    * @privateaim/kit bumped from ^0.8.7 to ^0.8.8
    * @privateaim/server-kit bumped from ^0.8.7 to ^0.8.8
    * @privateaim/server-core-realtime bumped from ^0.8.7 to ^0.8.8
    * @privateaim/server-http-kit bumped from ^0.8.7 to ^0.8.8
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.8 to ^0.7.9
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.7 to ^0.8.8

## [0.8.7](https://github.com/PrivateAIM/hub/compare/v0.8.6...v0.8.7) (2025-03-12)


### Features

* entity, interface, subscriber, ... for analysis-node-log object ([#1004](https://github.com/PrivateAIM/hub/issues/1004)) ([5f261e3](https://github.com/PrivateAIM/hub/commit/5f261e3d7ea701644d92df3ab98c346baaefead8))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 2 updates ([#1003](https://github.com/PrivateAIM/hub/issues/1003)) ([3bb511a](https://github.com/PrivateAIM/hub/commit/3bb511a285a0a5cff086a1b7ee2d5acf7e487a26))
* remove step property in analysis logs ([6737e26](https://github.com/PrivateAIM/hub/commit/6737e263a6f9fb019568fc51a77af6c7ace5452a))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.6 to ^0.8.7
    * @privateaim/kit bumped from ^0.8.6 to ^0.8.7
    * @privateaim/server-kit bumped from ^0.8.6 to ^0.8.7
    * @privateaim/server-core-realtime bumped from ^0.8.6 to ^0.8.7
    * @privateaim/server-http-kit bumped from ^0.8.6 to ^0.8.7
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.7 to ^0.7.8
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.6 to ^0.8.7

## [0.8.6](https://github.com/PrivateAIM/hub/compare/v0.8.5...v0.8.6) (2025-03-04)


### Features

* add analysis incoming view on project page ([488303a](https://github.com/PrivateAIM/hub/commit/488303a2d3c77b1af978090ed7bc34d6d3dc6e2e))
* command-arguments editor in analysis wizard ([#994](https://github.com/PrivateAIM/hub/issues/994)) ([e8e450f](https://github.com/PrivateAIM/hub/commit/e8e450f5e14e108cedf17844f258d898c44cbdcc))
* enable sorting {analysis,project}-node by analysis name ([6e0f243](https://github.com/PrivateAIM/hub/commit/6e0f2438282ba4561d3c3a6ebf0c5bdd1c2b85d6))
* enable sorting {analysis,project}-node by node name ([5cd32c0](https://github.com/PrivateAIM/hub/commit/5cd32c040ff7b1c16ed76c0b73f07403b2666aa2))
* master-images command arguments extension ([#991](https://github.com/PrivateAIM/hub/issues/991)) ([7b8d860](https://github.com/PrivateAIM/hub/commit/7b8d86086af5afcc450833f8b07301346ce32a80))
* refactor command precondition + change order in build_start command ([#981](https://github.com/PrivateAIM/hub/issues/981)) ([85aa834](https://github.com/PrivateAIM/hub/commit/85aa8348dd91a4394ed700d5f57f5de28f80f827))


### Bug Fixes

* analysis update handler ([41a5b86](https://github.com/PrivateAIM/hub/commit/41a5b86438c5f56ac4fd50e4a7f40c8353006e52))
* change unique constraint for master_image virtual_path field ([c87fa19](https://github.com/PrivateAIM/hub/commit/c87fa19e991e1c685bac5a4321e2c7a62905473d))
* change unique constraint for master_image_group virtual_path field ([24e8667](https://github.com/PrivateAIM/hub/commit/24e866731e0fb92b11151641f64918c895b3f437))
* clean master image logs before synchronization ([76f1a69](https://github.com/PrivateAIM/hub/commit/76f1a6941db485b11a03519330571771f7170289))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#973](https://github.com/PrivateAIM/hub/issues/973)) ([6c3b98e](https://github.com/PrivateAIM/hub/commit/6c3b98e665d641005d223e348ff0970b453dbf0e))
* **deps:** bump the minorandpatch group across 1 directory with 4 updates ([#997](https://github.com/PrivateAIM/hub/issues/997)) ([949ba29](https://github.com/PrivateAIM/hub/commit/949ba29f66ef6840b9e92b2504b26b7a7a7036e0))
* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#985](https://github.com/PrivateAIM/hub/issues/985)) ([ad6992c](https://github.com/PrivateAIM/hub/commit/ad6992c95cc0cf79a88abb5d47f5fdd62c0d4222))
* read handler ([2292a1b](https://github.com/PrivateAIM/hub/commit/2292a1b524fe9c31c4d99a0a667b90d8f55c891a))
* reset image_command_arguments after master image change ([c904823](https://github.com/PrivateAIM/hub/commit/c904823cea8a6269259e60a29b9c1e2192aef4dd))
* sorting of nodes (in admin view) ([8205c44](https://github.com/PrivateAIM/hub/commit/8205c449866f0e61f4b1a39ec3c21b41656749bd))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.5 to ^0.8.6
    * @privateaim/kit bumped from ^0.8.5 to ^0.8.6
    * @privateaim/server-kit bumped from ^0.8.5 to ^0.8.6
    * @privateaim/server-core-realtime bumped from ^0.8.5 to ^0.8.6
    * @privateaim/server-http-kit bumped from ^0.8.5 to ^0.8.6
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.6 to ^0.7.7
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.5 to ^0.8.6

## [0.8.5](https://github.com/PrivateAIM/hub/compare/v0.8.4...v0.8.5) (2025-01-22)


### Features

* add public_key property to node entity ([69fe08e](https://github.com/PrivateAIM/hub/commit/69fe08e4732852d4cbd977a9bcb145f7fa0cfc15))
* allow node registry_id to be undefined ([a049c7a](https://github.com/PrivateAIM/hub/commit/a049c7ac5a69416ab643a908290e1047a5f7addb))
* bump authup dependencies & adjusted code base ([90f7131](https://github.com/PrivateAIM/hub/commit/90f7131723e4e00dad04cb5ababa3e3f232e9c24))
* implement basic master image event log (db-) entity ([d2fdb7f](https://github.com/PrivateAIM/hub/commit/d2fdb7fed7bf1380e0350f74edb47738a1f81550))
* implemented node-robot service to automatically assign permissions ([5b422bd](https://github.com/PrivateAIM/hub/commit/5b422bd3c0a0edfc0695dbe60a0b49b37a661045))
* initial hybrid cache (redis or memory) implementation ([b1cd569](https://github.com/PrivateAIM/hub/commit/b1cd569ff52d222f61d4b87abc921cb769de8264))
* migrate to new http create validator syntax ([38ca70e](https://github.com/PrivateAIM/hub/commit/38ca70ee1b060a7d1bd22c87bddcdde21b6fbadc))
* refactor http controller validation ([#880](https://github.com/PrivateAIM/hub/issues/880)) ([6e11074](https://github.com/PrivateAIM/hub/commit/6e110742f946d4d0e827f4beb497ba2612568b9a))
* refactoring of master-image workflow ([#845](https://github.com/PrivateAIM/hub/issues/845)) ([7d2b866](https://github.com/PrivateAIM/hub/commit/7d2b8662b24dcf411d3ae8232152fecf53167382))


### Bug Fixes

* analysis-node update operation ([ba6cc10](https://github.com/PrivateAIM/hub/commit/ba6cc10c99688ca25eecd4c06242dcea60b8281c))
* **deps:** bump @authup/core-kit from 1.0.0-beta.22 to 1.0.0-beta.23 ([#896](https://github.com/PrivateAIM/hub/issues/896)) ([e0dcfed](https://github.com/PrivateAIM/hub/commit/e0dcfed47320bd53fadbca11a05ca677ed0ef7ff))
* **deps:** bump @authup/kit from 1.0.0-beta.22 to 1.0.0-beta.23 ([#901](https://github.com/PrivateAIM/hub/issues/901)) ([00a447c](https://github.com/PrivateAIM/hub/commit/00a447ce40ab17b67b0809b41c4233e424303a7c))
* **deps:** bump authup to v1.0.0-beta.24 ([#963](https://github.com/PrivateAIM/hub/issues/963)) ([90c40c0](https://github.com/PrivateAIM/hub/commit/90c40c0d55018557ee8bb381aad7e3cfbcd29b83))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#962](https://github.com/PrivateAIM/hub/issues/962)) ([caf2001](https://github.com/PrivateAIM/hub/commit/caf2001c0e4dad30f24e4d66ce51ca8c89aba818))
* **deps:** bump the minorandpatch group across 1 directory with 31 updates ([#945](https://github.com/PrivateAIM/hub/issues/945)) ([448e9b8](https://github.com/PrivateAIM/hub/commit/448e9b86bf80f83c4aa8bb32ee0a75190a1d5cb8))
* **deps:** bump the minorandpatch group across 1 directory with 4 updates ([#906](https://github.com/PrivateAIM/hub/issues/906)) ([e11bc5f](https://github.com/PrivateAIM/hub/commit/e11bc5f3b565347af3180e8e29b4e3b79ace5961))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#954](https://github.com/PrivateAIM/hub/issues/954)) ([aa26580](https://github.com/PrivateAIM/hub/commit/aa2658002e869c736ba7079018b198b324b927e7))
* do not throw error if permission for node-robot permission creation does not exist ([eac34b5](https://github.com/PrivateAIM/hub/commit/eac34b540b5422fc78658c4aad016fa66ed16bf0))
* enable self permission owner check for analysis permission ([#965](https://github.com/PrivateAIM/hub/issues/965)) ([a37f421](https://github.com/PrivateAIM/hub/commit/a37f421821b76468280d3c7b309a431aca1180ce))
* minor adjustment to set synchronization state ([a716ec7](https://github.com/PrivateAIM/hub/commit/a716ec714d1d9954e4bb7eb164aa56efed60d592))
* minor fix for node-robot permission creation ([ff45808](https://github.com/PrivateAIM/hub/commit/ff45808de43d93fd2c35d9cd35c8285a767becf8))
* move http controllers ([f71c275](https://github.com/PrivateAIM/hub/commit/f71c275afadcd5d48afe76f57b2a361227b294a5))
* set robot_id after creation for node ([234770a](https://github.com/PrivateAIM/hub/commit/234770a14568071707bbe14cee4ec3b65cc92b5e))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.4 to ^0.8.5
    * @privateaim/kit bumped from ^0.8.4 to ^0.8.5
    * @privateaim/server-kit bumped from ^0.8.4 to ^0.8.5
    * @privateaim/server-core-realtime bumped from ^0.8.4 to ^0.8.5
    * @privateaim/server-http-kit bumped from ^0.8.4 to ^0.8.5
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.5 to ^0.7.6
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.4 to ^0.8.5

## [0.8.4](https://github.com/PrivateAIM/hub/compare/v0.8.3...v0.8.4) (2024-10-24)


### Features

* bump authup & implement async policy & permission evaluation ([#807](https://github.com/PrivateAIM/hub/issues/807)) ([d065562](https://github.com/PrivateAIM/hub/commit/d065562585076e26553ad5a39f4a5789f7e18f24))
* bump authup & vuecs packages + refactored navigation ([c4db8d5](https://github.com/PrivateAIM/hub/commit/c4db8d51588b3d701815e2ba2f9b80e594f3663f))
* delete project-node relation on analysis-node deletion (if possible) ([#794](https://github.com/PrivateAIM/hub/issues/794)) ([0e953e3](https://github.com/PrivateAIM/hub/commit/0e953e39bdd16329ebd3026395262ba3dd6631bb))
* enforce uniqueness for project name attribute ([#793](https://github.com/PrivateAIM/hub/issues/793)) ([0681249](https://github.com/PrivateAIM/hub/commit/0681249654e601c7cc4eec39a76ce8c2600ef7e9))
* initial implementation of database-integrity service ([077fdd3](https://github.com/PrivateAIM/hub/commit/077fdd3aa5e29b285655289ff70c1c85f7d8219c))


### Bug Fixes

* building and scanning master image command arguments ([95041ea](https://github.com/PrivateAIM/hub/commit/95041ea8a037171080cdb2e9e0f5024baf53080b))
* **deps:** bump locter from 2.1.1 to 2.1.2 ([#795](https://github.com/PrivateAIM/hub/issues/795)) ([fdb8cba](https://github.com/PrivateAIM/hub/commit/fdb8cba0c5a991a57ed9a26a324b9f2fed6caf5c))
* **deps:** bump locter from 2.1.2 to 2.1.4 ([#816](https://github.com/PrivateAIM/hub/issues/816)) ([0af403a](https://github.com/PrivateAIM/hub/commit/0af403a0eef7bca9c4f316e6598607c2897a8065))
* **deps:** bump typeorm-extension from 3.6.1 to 3.6.2 ([#810](https://github.com/PrivateAIM/hub/issues/810)) ([c9af9ae](https://github.com/PrivateAIM/hub/commit/c9af9aea537c4a51aae13f1059c1565180045a83))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.3 to ^0.8.4
    * @privateaim/kit bumped from ^0.8.3 to ^0.8.4
    * @privateaim/server-kit bumped from ^0.8.3 to ^0.8.4
    * @privateaim/server-core-realtime bumped from ^0.8.3 to ^0.8.4
    * @privateaim/server-http-kit bumped from ^0.8.3 to ^0.8.4
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.4 to ^0.7.5
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.3 to ^0.8.4

## [0.8.3](https://github.com/PrivateAIM/hub/compare/v0.8.2...v0.8.3) (2024-09-19)


### Features

* add additional created_at/updated_at of child relations ([7db1a89](https://github.com/PrivateAIM/hub/commit/7db1a89aca1098e2fc716e6a626afaf816153422))
* permit node authority to update run_status if permission is granted ([06d1ba7](https://github.com/PrivateAIM/hub/commit/06d1ba787040fc86226bd1ca3d34271a6487ad1a))


### Bug Fixes

* **deps:** bump @routup/basic from 1.4.0 to 1.4.1 ([#752](https://github.com/PrivateAIM/hub/issues/752)) ([c190870](https://github.com/PrivateAIM/hub/commit/c1908702123c9d6d471d3f62543e91f5f645154d))
* **deps:** bump @routup/decorators from 3.4.0 to 3.4.1 ([#751](https://github.com/PrivateAIM/hub/issues/751)) ([89de8dc](https://github.com/PrivateAIM/hub/commit/89de8dc84d72f3322317df613ae06419b4909b72))
* **deps:** bump @routup/swagger from 2.4.0 to 2.4.1 ([#756](https://github.com/PrivateAIM/hub/issues/756)) ([91a19cd](https://github.com/PrivateAIM/hub/commit/91a19cdd32536ca9cbad23170e685a868431b094))
* **deps:** bump pg from 8.12.0 to 8.13.0 ([#753](https://github.com/PrivateAIM/hub/issues/753)) ([9f6e01e](https://github.com/PrivateAIM/hub/commit/9f6e01e9e85c86364d65be7afb66710595ada868))
* **deps:** bump routup from 4.0.0 to 4.0.1 ([#754](https://github.com/PrivateAIM/hub/issues/754)) ([beaf196](https://github.com/PrivateAIM/hub/commit/beaf196efdcab56695622a164b88eb4024848703))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.2 to ^0.8.3
    * @privateaim/kit bumped from ^0.8.2 to ^0.8.3
    * @privateaim/server-kit bumped from ^0.8.2 to ^0.8.3
    * @privateaim/server-core-realtime bumped from ^0.8.2 to ^0.8.3
    * @privateaim/server-http-kit bumped from ^0.8.2 to ^0.8.3
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.3 to ^0.7.4
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.2 to ^0.8.3

## [0.8.2](https://github.com/PrivateAIM/hub/compare/v0.8.1...v0.8.2) (2024-08-28)


### Bug Fixes

* **deps:** bump locter from 2.1.0 to 2.1.1 ([#685](https://github.com/PrivateAIM/hub/issues/685)) ([e5e0860](https://github.com/PrivateAIM/hub/commit/e5e086024d7a9157c1833aa656bcc91a0574e4a9))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.1 to ^0.8.2
    * @privateaim/kit bumped from ^0.8.1 to ^0.8.2
    * @privateaim/server-kit bumped from ^0.8.1 to ^0.8.2
    * @privateaim/server-core-realtime bumped from ^0.8.1 to ^0.8.2
    * @privateaim/server-http-kit bumped from ^0.8.1 to ^0.8.2
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.2 to ^0.7.3
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.1 to ^0.8.2

## [0.8.1](https://github.com/PrivateAIM/hub/compare/v0.8.0...v0.8.1) (2024-08-19)


### Features

* add authup policy aggregator ([adb2235](https://github.com/PrivateAIM/hub/commit/adb22356c177dea09a7e722786f92e13f57481bd))
* add description column to analysis entity ([438297b](https://github.com/PrivateAIM/hub/commit/438297beacbb264d3a8034f5a4a79fef7dff1d33))
* add error log formatting ([976c4cd](https://github.com/PrivateAIM/hub/commit/976c4cdf0648368b3164ba97a36cac13f99c203e))
* add memory-cache & track master images synchronization progress ([bd43978](https://github.com/PrivateAIM/hub/commit/bd439781941e1130f812a30e721227e2893670ea))
* allow specifying branch for syncing master-images ([#587](https://github.com/PrivateAIM/hub/issues/587)) ([b6ff9a5](https://github.com/PrivateAIM/hub/commit/b6ff9a54e8b42fcf7dfd2c1cf0e318973c0e13ec))
* extended and modified project columns (nodes, robot_id, user_id, description) ([#642](https://github.com/PrivateAIM/hub/issues/642)) ([afe9491](https://github.com/PrivateAIM/hub/commit/afe9491c84f98193fe5158fe2c51ec06a247921f))
* master image workflow to sync, build & push image/groups ([#574](https://github.com/PrivateAIM/hub/issues/574)) ([146e66f](https://github.com/PrivateAIM/hub/commit/146e66f2408ddd1363e1077a0bd189b87d5b411e))


### Bug Fixes

* add missing rethrow statement ([d73935a](https://github.com/PrivateAIM/hub/commit/d73935aedbf347e6cf280a49cb1b2986c43cad8d))
* always run db schema synchronization ([b3ba492](https://github.com/PrivateAIM/hub/commit/b3ba4926bc69af70fa94f4004d8c64b40101f116))
* analysis-manager aggregator handler ([8fe18e4](https://github.com/PrivateAIM/hub/commit/8fe18e46d29586cd75f0cf936108b4edc9411392))
* analysis-permisison permission_id field validation ([051ab7e](https://github.com/PrivateAIM/hub/commit/051ab7e2b5b8d10672d66d94635b233eb85d48b3))
* apply schema check again ([7e820e6](https://github.com/PrivateAIM/hub/commit/7e820e665e91c8a61b2684c4d47474cacac1a11a))
* change order when blocking master image sync process ([8e9efc1](https://github.com/PrivateAIM/hub/commit/8e9efc1c707ea3582fe802a8e1073b0c496d5acb))
* **deps:** bump express-validator from 7.1.0 to 7.2.0 ([#654](https://github.com/PrivateAIM/hub/issues/654)) ([1b1d70e](https://github.com/PrivateAIM/hub/commit/1b1d70e759c94d05fc1ae7098f308275735ce971))
* **deps:** bump mysql2 from 3.10.2 to 3.11.0 ([#610](https://github.com/PrivateAIM/hub/issues/610)) ([3786b07](https://github.com/PrivateAIM/hub/commit/3786b079bc2d65cdf87b982e4d937cb283f78aad))
* **deps:** bump typeorm-extension from 3.5.1 to 3.6.0 ([#619](https://github.com/PrivateAIM/hub/issues/619)) ([7af46a3](https://github.com/PrivateAIM/hub/commit/7af46a317755cb8e1d5c26779d5d9157964ba51d))
* **deps:** bump typeorm-extension from 3.6.0 to 3.6.1 ([#652](https://github.com/PrivateAIM/hub/issues/652)) ([c862af7](https://github.com/PrivateAIM/hub/commit/c862af75dec7d42e3da9c50761e7ab61225a1c8f))
* enhance logging for registry component ([b1a8bb3](https://github.com/PrivateAIM/hub/commit/b1a8bb3b80aa4d00398a3624677d4401f701b134))
* harbor reigstry robot permission assignment ([2a0a8f7](https://github.com/PrivateAIM/hub/commit/2a0a8f75df581d7cbbf3654456f3211efa654b19))
* master images synchronization process ([604a375](https://github.com/PrivateAIM/hub/commit/604a375b525e73d17c208731dd7256ea30412d57))
* naming in project read handlers ([fb03369](https://github.com/PrivateAIM/hub/commit/fb0336995dfe5482762b6f6a019b25106722cd89))
* reenable db check in start command ([c83f34f](https://github.com/PrivateAIM/hub/commit/c83f34f101b225356b515da23948d56a36107585))
* set project description column to varchar ([dea15b0](https://github.com/PrivateAIM/hub/commit/dea15b027a02153f6300690be9d0d8ba8fab3add))
* temporarily disable registry project manage restriction ([8f8d8dd](https://github.com/PrivateAIM/hub/commit/8f8d8dd88ea917cf3b967232107487170bcdbaf9))


### Reverts

* "fix: set project description column to varchar" ([705454c](https://github.com/PrivateAIM/hub/commit/705454cc51d3fd943cbcb32b9c4eff64758ae7aa))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.8.0 to ^0.8.1
    * @privateaim/kit bumped from ^0.8.0 to ^0.8.1
    * @privateaim/server-kit bumped from ^0.8.0 to ^0.8.1
    * @privateaim/server-core-realtime bumped from ^0.8.0 to ^0.8.1
    * @privateaim/server-http-kit bumped from ^0.8.0 to ^0.8.1
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.1 to ^0.7.2
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.0 to ^0.8.1

## [0.8.0](https://github.com/PrivateAIM/hub/compare/v0.7.0...v0.8.0) (2024-07-02)


### Features

* add missing analysis-permission validation steps ([30cba38](https://github.com/PrivateAIM/hub/commit/30cba3846cd7579b9482b7cd8f622d4cb39f5529))
* add missing policies fetch for analysis-permission get-many handler ([62fc56c](https://github.com/PrivateAIM/hub/commit/62fc56c324aaf0cee10b59045d987d544cbf61df))
* simplified and adjusted permission usage across codespace ([1839f5e](https://github.com/PrivateAIM/hub/commit/1839f5eb768f120e268e57e0a496fef5eb0eca41))


### Bug Fixes

* analysis-permission test-suite ([5604d85](https://github.com/PrivateAIM/hub/commit/5604d8599a634c5f6e84040f58a5ccb29f3c2431))
* **deps:** bump @hapic/harbor from 2.3.3 to 2.3.4 ([#537](https://github.com/PrivateAIM/hub/issues/537)) ([f8f805f](https://github.com/PrivateAIM/hub/commit/f8f805f2a7c30168dc503671f9927bf9689858ec))
* **deps:** bump @hapic/vault from 2.3.3 to 2.3.4 ([#538](https://github.com/PrivateAIM/hub/issues/538)) ([ed2c1fd](https://github.com/PrivateAIM/hub/commit/ed2c1fd0a18482bbc05b5f6f0e9f43bb667abc91))
* **deps:** bump @routup/basic from 1.3.2 to 1.4.0 ([#523](https://github.com/PrivateAIM/hub/issues/523)) ([409a594](https://github.com/PrivateAIM/hub/commit/409a59460fbce2934ba489e7fde579063e2fc6d4))
* **deps:** bump @routup/decorators from 3.3.2 to 3.4.0 ([#531](https://github.com/PrivateAIM/hub/issues/531)) ([295f692](https://github.com/PrivateAIM/hub/commit/295f6926b8492aa58856ec2e0ea469e9b19388d3))
* **deps:** bump @routup/prometheus from 2.3.0 to 2.4.0 ([#525](https://github.com/PrivateAIM/hub/issues/525)) ([b98e5f1](https://github.com/PrivateAIM/hub/commit/b98e5f1020f2363c5074f98408e4786cdde24e0d))
* **deps:** bump @routup/swagger from 2.3.6 to 2.4.0 ([#530](https://github.com/PrivateAIM/hub/issues/530)) ([cef8d2c](https://github.com/PrivateAIM/hub/commit/cef8d2c2de5d29c0cc7cf84abf8ef980b05c5fe9))
* **deps:** bump authup to v1.0.0.beta-19 ([3410786](https://github.com/PrivateAIM/hub/commit/34107860d7f810cea7b2024b0f303cd70d32a5fe))
* **deps:** bump mysql2 from 3.10.0 to 3.10.1 ([#461](https://github.com/PrivateAIM/hub/issues/461)) ([f415417](https://github.com/PrivateAIM/hub/commit/f4154174a7049dea2624b99988ea013790167142))
* **deps:** bump mysql2 from 3.10.1 to 3.10.2 ([#529](https://github.com/PrivateAIM/hub/issues/529)) ([1c73408](https://github.com/PrivateAIM/hub/commit/1c73408e5ca2ca1107a985628a7b421d28ff41ce))
* **deps:** bump routup to v4.x ([787bb7c](https://github.com/PrivateAIM/hub/commit/787bb7cb6951f32fed29ac77467dcdec76683672))
* read analysis-permission read handler ([b1794b1](https://github.com/PrivateAIM/hub/commit/b1794b1934f14932772576ab484f68a2cae31c4c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.7.0 to ^0.8.0
    * @privateaim/kit bumped from ^0.7.0 to ^0.8.0
    * @privateaim/server-kit bumped from ^0.7.0 to ^0.8.0
    * @privateaim/server-core-realtime bumped from ^0.7.0 to ^0.8.0
    * @privateaim/server-http-kit bumped from ^0.7.0 to ^0.8.0
    * @privateaim/server-analysis-manager-kit bumped from ^0.7.0 to ^0.7.1
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.7.0 to ^0.8.0

## [0.7.0](https://github.com/PrivateAIM/hub/compare/v0.6.0...v0.7.0) (2024-06-26)


### Features

* adjusted code references for core -&gt; core-kit package renaming ([321b8ac](https://github.com/PrivateAIM/hub/commit/321b8acb33e4fdd93252c72da34fac34cc86cd9f))
* adjusted permission names ([3f5e863](https://github.com/PrivateAIM/hub/commit/3f5e8637937f52c73280fe911dd5c150d446da4f))
* allow referencing custom robot account to node ([a3277a2](https://github.com/PrivateAIM/hub/commit/a3277a2aa7a8ae2cc44db27afd29694a630d5a89))
* allow specifying node type ([#242](https://github.com/PrivateAIM/hub/issues/242)) ([29e14fa](https://github.com/PrivateAIM/hub/commit/29e14fad131825abeebde769c863b9bd4c92c843))
* analysis-bucket implementation  ([#433](https://github.com/PrivateAIM/hub/issues/433)) ([15329f4](https://github.com/PrivateAIM/hub/commit/15329f42c5f6ebbe4772715ff2e308e41ae9e91a))
* analysis-manager-kit package implementation ([#393](https://github.com/PrivateAIM/hub/issues/393)) ([d9faf4a](https://github.com/PrivateAIM/hub/commit/d9faf4a4580634a62ed58ec994369be1369e33ee))
* auto approval for aggregator nodes ([94b4f30](https://github.com/PrivateAIM/hub/commit/94b4f30464ef48ab34411c3d38eced4845d367a7))
* better restrictions for linking files to an analysis ([45a6d8a](https://github.com/PrivateAIM/hub/commit/45a6d8a8b9699dbf6c5a418dec91a3cfb8b1e3e0))
* bump authup to v1.0.0-beta.5 ([13aeab2](https://github.com/PrivateAIM/hub/commit/13aeab2eb8a00069512eee17fc129d56a58309bc))
* cleanup component error handling ([e8869ef](https://github.com/PrivateAIM/hub/commit/e8869efddf658f695fb4c0e6cf8b9596306c123a))
* enable mysql8 usage ([78d9e0b](https://github.com/PrivateAIM/hub/commit/78d9e0bdbad2fc389676af675a7fdd2b61f5e388))
* enable possibility to unlock analysis configuration ([#245](https://github.com/PrivateAIM/hub/issues/245)) ([1053362](https://github.com/PrivateAIM/hub/commit/105336254714a1e64d340eb66c10ec1681890559))
* extract utils and common consts, fns, ... to kit package ([258bbb2](https://github.com/PrivateAIM/hub/commit/258bbb21bfbf671a7cfad3e91740a1737eaf3f71))
* initial analysis-permission implementation ([#502](https://github.com/PrivateAIM/hub/issues/502)) ([63cfdbe](https://github.com/PrivateAIM/hub/commit/63cfdbe4c97302dd37b9e2ce22da2592ffb8edbd))
* initial core -&gt; core-kit package renaming ([9ac9709](https://github.com/PrivateAIM/hub/commit/9ac970999922bc76e3f88381f4d3351a51147a46))
* initial user interface draft ([#148](https://github.com/PrivateAIM/hub/issues/148)) ([600a3cf](https://github.com/PrivateAIM/hub/commit/600a3cf3ad42ca60a610eb2eb3d1a912c42bd12f))
* integrated authup middleware in server-kit package ([#259](https://github.com/PrivateAIM/hub/issues/259)) ([a4b6871](https://github.com/PrivateAIM/hub/commit/a4b6871ffa7f43f49cceac3044b41bf622aa75d3))
* lock analysis-node creation after analyis is locked ([e353a27](https://github.com/PrivateAIM/hub/commit/e353a275daaba1f1972c6cd724bb04f1d85d4af5))
* migrated to authup version v1.0.0-beta.18 ([06928f6](https://github.com/PrivateAIM/hub/commit/06928f681120b423f962a7869f8f6b12708d3047))
* minor cleanup in vue components ([8753567](https://github.com/PrivateAIM/hub/commit/8753567023992d2b4bbf6efcc2468ee06fd31604))
* move http request validation logic to kit package ([#104](https://github.com/PrivateAIM/hub/issues/104)) ([5c26e44](https://github.com/PrivateAIM/hub/commit/5c26e44fdd1df48c5c35756495df08423481770d))
* move redis singleton management to kit package ([285b073](https://github.com/PrivateAIM/hub/commit/285b073eede72ea342f1f4e75e5f00593c51fafd))
* move service factories/singletons to server-kit-package ([#387](https://github.com/PrivateAIM/hub/issues/387)) ([669d352](https://github.com/PrivateAIM/hub/commit/669d3526893c8bc2d2dd8fe78f423783c5d7e317))
* queue-router for components & aggregators ([#396](https://github.com/PrivateAIM/hub/issues/396)) ([0da6066](https://github.com/PrivateAIM/hub/commit/0da6066e378cc97ee8d7b98558e5281dda66cbc9))
* realtime library/service split ([#474](https://github.com/PrivateAIM/hub/issues/474)) ([43c2dfa](https://github.com/PrivateAIM/hub/commit/43c2dfad654cc61ca9784914cbad56c684434088))
* refactor analysis configuration ([#200](https://github.com/PrivateAIM/hub/issues/200)) ([e7bfc3f](https://github.com/PrivateAIM/hub/commit/e7bfc3f23d5b9ce6fc6d9e8d0a144fe54ea03335))
* refactor analysis file management ([#176](https://github.com/PrivateAIM/hub/issues/176)) ([0ea979a](https://github.com/PrivateAIM/hub/commit/0ea979a2eed3cb557e82c6c96f83b367b0f89f0f))
* refactor analysis-file for new context ([#144](https://github.com/PrivateAIM/hub/issues/144)) ([6a6383c](https://github.com/PrivateAIM/hub/commit/6a6383cf5d920463626f9d6d4798d59597e31d88))
* refactor service singleton management ([#131](https://github.com/PrivateAIM/hub/issues/131)) ([7b9195f](https://github.com/PrivateAIM/hub/commit/7b9195fe0c5eca7a3dfcd356edac55b47ba15278))
* refactor third-party configuration ([#26](https://github.com/PrivateAIM/hub/issues/26)) ([c5e929c](https://github.com/PrivateAIM/hub/commit/c5e929cd8fc2741436001c59a983a64da3f427c6))
* refactored amqp usage & extended docker-compose file ([4a557dc](https://github.com/PrivateAIM/hub/commit/4a557dc4558e575e7d4f1a9ce317dba417a3ef21))
* remove permission & role presets ([ea679aa](https://github.com/PrivateAIM/hub/commit/ea679aad29bdf773fc445af66637b518287a96f1))
* renamed database subscribers ([88405cc](https://github.com/PrivateAIM/hub/commit/88405cceca74218a6485abff0e2fae0b8429e3a1))
* restrict analyis-node management after an analysis has been locked ([#244](https://github.com/PrivateAIM/hub/issues/244)) ([11cc582](https://github.com/PrivateAIM/hub/commit/11cc5824e677368aecac6afe00493886b7a3182b))
* run tests in parallel ([#506](https://github.com/PrivateAIM/hub/issues/506)) ([5739ce4](https://github.com/PrivateAIM/hub/commit/5739ce4133693ced649b1412dfd6f535a6a0e1fa))
* server-http-kit package with validation, authup & request utils/helpers ([#375](https://github.com/PrivateAIM/hub/issues/375)) ([7762a2f](https://github.com/PrivateAIM/hub/commit/7762a2f81ea8dfcd77fc8c7f8d64bb91ad2bcd4f))
* service health endpoint & docker health check ([aa4ef27](https://github.com/PrivateAIM/hub/commit/aa4ef27a0ec56373204f2cc0c3eccf5011519883))
* setup default harbor service on startup if defined ([#170](https://github.com/PrivateAIM/hub/issues/170)) ([e9d9d68](https://github.com/PrivateAIM/hub/commit/e9d9d688548fa1b6fa0e68f8ce024b497335a6b9))
* simplified authentication & authorization management ([0b19929](https://github.com/PrivateAIM/hub/commit/0b199297766780a4c5cfcd8eda02cefb9f226958))
* simplified logger usage across packages ([39ea90f](https://github.com/PrivateAIM/hub/commit/39ea90ffa6296f91ffb0f89a567036b0054f0135))
* simplified test suite class + http client for server-storage tests ([94a9537](https://github.com/PrivateAIM/hub/commit/94a953774617e196d86af6f5b781bf862fa991b2))
* split builder command-exection/event-split ([#412](https://github.com/PrivateAIM/hub/issues/412)) ([13d0d57](https://github.com/PrivateAIM/hub/commit/13d0d575abb45538d79ffef91357e1528c5afb11))
* swagger docs generation & serving for storage service ([2a2a582](https://github.com/PrivateAIM/hub/commit/2a2a582f5afb2c706b08d5da537778587070020f))
* sync master-images on start up ([#169](https://github.com/PrivateAIM/hub/issues/169)) ([a4a916e](https://github.com/PrivateAIM/hub/commit/a4a916ece8e1022d8c2db3bb3de6b0a6d7df37da))
* tar use new onReadEntry in favor of deprecated onentry fn ([9294bc0](https://github.com/PrivateAIM/hub/commit/9294bc01db06c194a112e6ac51df4defc94363f7))
* trigger analysis action in controller instead of subscriber ([026c56a](https://github.com/PrivateAIM/hub/commit/026c56acf6950b473dfe3e5b777c70b659e5b0a9))
* updated authup, vuecs & ilingo ([66a5f7b](https://github.com/PrivateAIM/hub/commit/66a5f7ba1454fc5e432cd687a509ebf3bf4c4ab4))
* use http-client for test-suites ([#508](https://github.com/PrivateAIM/hub/issues/508)) ([83fb96b](https://github.com/PrivateAIM/hub/commit/83fb96bbec6cddc5b8030048a60c5a80153a0d0a))
* use kit package for singleton management of the logger ([61bbe21](https://github.com/PrivateAIM/hub/commit/61bbe215202ba1366d0b44bdd81a6b9b24a4a531))
* view for downloading results + refactored entities/types ([#188](https://github.com/PrivateAIM/hub/issues/188)) ([084040e](https://github.com/PrivateAIM/hub/commit/084040eec1e74b10ec40c577d5f8e3a5fcedf250))


### Bug Fixes

* analysis build command execution ([c793150](https://github.com/PrivateAIM/hub/commit/c7931509d3da05ada66bdc8f547ec961260d63ce))
* analysis-bucket-file delete operation & auth plugin nuxt-app access ([86e3a2d](https://github.com/PrivateAIM/hub/commit/86e3a2da2b780c1080c83b761f3b0a189c3580de))
* auto approve project request for aggregator node ([8a82fe0](https://github.com/PrivateAIM/hub/commit/8a82fe0083683dd90e2c4d23f6f4f68088bbded8))
* change action order of analysis subscriber ([9fbd6fe](https://github.com/PrivateAIM/hub/commit/9fbd6fe72dccdc75b44b542115f170c799beb22b))
* cleanup analysis controller ([1554ba8](https://github.com/PrivateAIM/hub/commit/1554ba812fa4e809cc9668346ab945e26f784ada))
* consuming and publishing with queue-router ([1a461e7](https://github.com/PrivateAIM/hub/commit/1a461e7ce539cf19f5866783f3a58319318de137))
* **deps:** bump @authup/core from 1.0.0-beta.1 to 1.0.0-beta.3 ([#53](https://github.com/PrivateAIM/hub/issues/53)) ([95df3be](https://github.com/PrivateAIM/hub/commit/95df3be641bed869a10f69bcb3065eb36ada178e))
* **deps:** bump @authup/core from 1.0.0-beta.3 to 1.0.0-beta.4 ([#92](https://github.com/PrivateAIM/hub/issues/92)) ([b950c83](https://github.com/PrivateAIM/hub/commit/b950c838b0de3e647452145182f906472af2fd12))
* **deps:** bump @authup/core from 1.0.0-beta.5 to 1.0.0-beta.7 ([#155](https://github.com/PrivateAIM/hub/issues/155)) ([e0da3b4](https://github.com/PrivateAIM/hub/commit/e0da3b4ccabc30e8871cd01f373f3437a0f1928a))
* **deps:** bump @authup/core from 1.0.0-beta.7 to 1.0.0-beta.8 ([#210](https://github.com/PrivateAIM/hub/issues/210)) ([6e8adf2](https://github.com/PrivateAIM/hub/commit/6e8adf2c80dba69eb66a76250e1fc1acc1bb71dd))
* **deps:** bump @authup/core from 1.0.0-beta.8 to 1.0.0-beta.9 ([#277](https://github.com/PrivateAIM/hub/issues/277)) ([f9a8f59](https://github.com/PrivateAIM/hub/commit/f9a8f59a60990f8ffe6da044c18150a56f2e196c))
* **deps:** bump @authup/server-adapter from 1.0.0-beta.3 to 1.0.0-beta.4 ([#94](https://github.com/PrivateAIM/hub/issues/94)) ([a387911](https://github.com/PrivateAIM/hub/commit/a387911dfb8afe8d2f53a2b82f4c8f6b5f70f9a3))
* **deps:** bump @authup/server-adapter from 1.0.0-beta.5 to 1.0.0-beta.7 ([#157](https://github.com/PrivateAIM/hub/issues/157)) ([0aa827b](https://github.com/PrivateAIM/hub/commit/0aa827b7752e3903dad305e5aeb91d754df2d908))
* **deps:** bump @authup/server-adapter from 1.0.0-beta.7 to 1.0.0-beta.8 ([#207](https://github.com/PrivateAIM/hub/issues/207)) ([d7133b5](https://github.com/PrivateAIM/hub/commit/d7133b5cba04eef3150535b6860849a9ed6a584a))
* **deps:** bump @authup/server-adapter from 1.0.0-beta.8 to 1.0.0-beta.9 ([#274](https://github.com/PrivateAIM/hub/issues/274)) ([ce80e33](https://github.com/PrivateAIM/hub/commit/ce80e331524a0d50632e99909587028c6d18b88a))
* **deps:** bump @hapic/harbor from 2.3.2 to 2.3.3 ([#215](https://github.com/PrivateAIM/hub/issues/215)) ([9c83112](https://github.com/PrivateAIM/hub/commit/9c831124847f8a8ac0244f6cebbd437a231ef690))
* **deps:** bump @hapic/vault from 2.3.2 to 2.3.3 ([#213](https://github.com/PrivateAIM/hub/issues/213)) ([94565fc](https://github.com/PrivateAIM/hub/commit/94565fcbd5026ed84cc3c255f1c2ae900c1312cd))
* **deps:** bump @routup/swagger from 2.3.4 to 2.3.5 ([#95](https://github.com/PrivateAIM/hub/issues/95)) ([7b38e6f](https://github.com/PrivateAIM/hub/commit/7b38e6f64510a2b3c919ee72791f34c6d180e6f7))
* **deps:** bump @routup/swagger from 2.3.5 to 2.3.6 ([#248](https://github.com/PrivateAIM/hub/issues/248)) ([6699b8e](https://github.com/PrivateAIM/hub/commit/6699b8ee14b4939f0cc1a0a1dd41e6e106da948b))
* **deps:** bump amqp-extension from 3.0.0 to 3.1.0 ([#149](https://github.com/PrivateAIM/hub/issues/149)) ([bad4cda](https://github.com/PrivateAIM/hub/commit/bad4cda509d374efcd56242410d5458b52af1415))
* **deps:** bump amqp-extension from 3.1.0 to 3.1.1 ([#158](https://github.com/PrivateAIM/hub/issues/158)) ([d4afe51](https://github.com/PrivateAIM/hub/commit/d4afe51fac465990dacc8760490ffc483b601832))
* **deps:** bump amqp-extension from 3.1.1 to 3.2.0 ([#168](https://github.com/PrivateAIM/hub/issues/168)) ([70ea6ca](https://github.com/PrivateAIM/hub/commit/70ea6ca2cecf63b006906c24e6c28d2b5bbd3aae))
* **deps:** bump amqp-extension from 3.2.0 to 3.3.0 ([#196](https://github.com/PrivateAIM/hub/issues/196)) ([5c8d663](https://github.com/PrivateAIM/hub/commit/5c8d663145e0fc55c172242477dfdfb04e4f1472))
* **deps:** bump amqp-extension from 4.0.0-beta.1 to 4.0.0-beta.2 ([#450](https://github.com/PrivateAIM/hub/issues/450)) ([b65538a](https://github.com/PrivateAIM/hub/commit/b65538ac7e6a0b28ad87b966a01425c8bd86ea3d))
* **deps:** bump amqp-extension from 4.0.0-beta.2 to 4.0.0-beta.3 ([#457](https://github.com/PrivateAIM/hub/issues/457)) ([2585ea2](https://github.com/PrivateAIM/hub/commit/2585ea2b22b969c21e82b3b92b2e795198dd5f44))
* **deps:** bump dotenv from 16.3.1 to 16.4.4 ([#78](https://github.com/PrivateAIM/hub/issues/78)) ([c800a59](https://github.com/PrivateAIM/hub/commit/c800a59ce393ff770975b1281180e3c2644949d5))
* **deps:** bump dotenv from 16.4.4 to 16.4.5 ([#98](https://github.com/PrivateAIM/hub/issues/98)) ([4588390](https://github.com/PrivateAIM/hub/commit/458839089cdf27c40dde9c65db822463a0ca5f3a))
* **deps:** bump express-validator from 7.0.1 to 7.1.0 ([#384](https://github.com/PrivateAIM/hub/issues/384)) ([572a429](https://github.com/PrivateAIM/hub/commit/572a42981fb9dcfcaed8fa784c18afa1a897eddc))
* **deps:** bump hapic from 2.5.0 to 2.5.1 ([#214](https://github.com/PrivateAIM/hub/issues/214)) ([eb3e30c](https://github.com/PrivateAIM/hub/commit/eb3e30c6cf3fb81d30ef9b2c802698a5818505a2))
* **deps:** bump locter from 2.0.2 to 2.1.0 ([#229](https://github.com/PrivateAIM/hub/issues/229)) ([bca1800](https://github.com/PrivateAIM/hub/commit/bca18001da52146e80452d3d4fc286c26f03b9b3))
* **deps:** bump mysql2 from 3.9.3 to 3.9.4 ([#268](https://github.com/PrivateAIM/hub/issues/268)) ([c1b16a3](https://github.com/PrivateAIM/hub/commit/c1b16a3ebd6af2ebcd462988c1b9b74df12ebe14))
* **deps:** bump mysql2 from 3.9.4 to 3.9.7 ([#309](https://github.com/PrivateAIM/hub/issues/309)) ([6f4dd4e](https://github.com/PrivateAIM/hub/commit/6f4dd4e7ec1696f034ecbe34edb09609ec54d501))
* **deps:** bump mysql2 from 3.9.8 to 3.10.0 ([#411](https://github.com/PrivateAIM/hub/issues/411)) ([b44e278](https://github.com/PrivateAIM/hub/commit/b44e2782e338fd1d7164d43f1bc5414d29178e61))
* **deps:** bump pg from 8.11.3 to 8.11.4 ([#225](https://github.com/PrivateAIM/hub/issues/225)) ([75ab55e](https://github.com/PrivateAIM/hub/commit/75ab55ef6df1492378c1f80bdc385011deb6c4b4))
* **deps:** bump pg from 8.11.4 to 8.11.5 ([#234](https://github.com/PrivateAIM/hub/issues/234)) ([f7da9c9](https://github.com/PrivateAIM/hub/commit/f7da9c98cb2c73a00d588c99d72008d8c97c7719))
* **deps:** bump pg from 8.11.5 to 8.12.0 ([#424](https://github.com/PrivateAIM/hub/issues/424)) ([37dca53](https://github.com/PrivateAIM/hub/commit/37dca53caef6e7ccb06d621bd540390dd8c1f017))
* **deps:** bump redis-extension from 1.3.0 to 1.5.0 ([#293](https://github.com/PrivateAIM/hub/issues/293)) ([0f98e66](https://github.com/PrivateAIM/hub/commit/0f98e66e56df460d40edf640cff15c1094a3fa04))
* **deps:** bump reflect-metadata from 0.2.1 to 0.2.2 ([#217](https://github.com/PrivateAIM/hub/issues/217)) ([66e557d](https://github.com/PrivateAIM/hub/commit/66e557d914c2a50f014c5060fb153f211b2700d6))
* **deps:** bump routup from 3.2.0 to 3.3.0 ([#226](https://github.com/PrivateAIM/hub/issues/226)) ([9fbe635](https://github.com/PrivateAIM/hub/commit/9fbe635a7464074bebce9ada07afebde1655ed39))
* **deps:** bump tar from 6.2.0 to 6.2.1 ([#203](https://github.com/PrivateAIM/hub/issues/203)) ([3299460](https://github.com/PrivateAIM/hub/commit/3299460e5a20e2f91094fb24437895d996cfa215))
* **deps:** bump tar from 7.0.1 to 7.1.0 ([#343](https://github.com/PrivateAIM/hub/issues/343)) ([002a7a7](https://github.com/PrivateAIM/hub/commit/002a7a70fc85f0794739a51e9980a64ba8b73946))
* **deps:** bump tar from 7.1.0 to 7.2.0 ([#407](https://github.com/PrivateAIM/hub/issues/407)) ([38c3c9b](https://github.com/PrivateAIM/hub/commit/38c3c9bbcf2861af557abc3808d0afaa4866c626))
* **deps:** bump tar from 7.2.0 to 7.4.0 ([#471](https://github.com/PrivateAIM/hub/issues/471)) ([c2ca2e6](https://github.com/PrivateAIM/hub/commit/c2ca2e6877d5230efeba311d4b4de8e97bbadadf))
* **deps:** bump tar to v7 ([68e4120](https://github.com/PrivateAIM/hub/commit/68e41201e834b25b878c666a27e93b8bc811cb23))
* **deps:** bump typeorm-extension from 3.5.0 to 3.5.1 ([#271](https://github.com/PrivateAIM/hub/issues/271)) ([f4be3b9](https://github.com/PrivateAIM/hub/commit/f4be3b90b316e530306d16d8aee79a22c2955f7c))
* **deps:** bump winston from 3.11.0 to 3.12.0 ([#138](https://github.com/PrivateAIM/hub/issues/138)) ([b8b5248](https://github.com/PrivateAIM/hub/commit/b8b5248f4f44b859c367822c21638c8ee9cbefa0))
* **deps:** bump winston from 3.12.0 to 3.13.0 ([#204](https://github.com/PrivateAIM/hub/issues/204)) ([f6d55e9](https://github.com/PrivateAIM/hub/commit/f6d55e957d3330b7c79582fffdc7cd7f345d0a00))
* **deps:** bump zod from 3.22.4 to 3.23.4 ([#318](https://github.com/PrivateAIM/hub/issues/318)) ([d8ac5c9](https://github.com/PrivateAIM/hub/commit/d8ac5c9d51a8a6f603534f755fea0c27e7004cc7))
* **deps:** bump zod from 3.23.4 to 3.23.5 ([#331](https://github.com/PrivateAIM/hub/issues/331)) ([105eb98](https://github.com/PrivateAIM/hub/commit/105eb98011e434e21cdf10330ed4a25949c17809))
* **deps:** bump zod from 3.23.5 to 3.23.7 ([#354](https://github.com/PrivateAIM/hub/issues/354)) ([19400b6](https://github.com/PrivateAIM/hub/commit/19400b6866b4616a5f450be471e37bbe85c0a05c))
* don't require node to be associated to a registry ([d62c3df](https://github.com/PrivateAIM/hub/commit/d62c3dfb2fc7749e4ec7d25085f671da6b92674a))
* http node read handler ([19c41b7](https://github.com/PrivateAIM/hub/commit/19c41b7184460b4bf9c30652fa0944fb4431deea))
* imports of ability manager ([d46fd8b](https://github.com/PrivateAIM/hub/commit/d46fd8b04d2b30224322aaaba391dbc075ac3089))
* minor issues in client components & applied linting rules ([b88e168](https://github.com/PrivateAIM/hub/commit/b88e168e0bf3f93e01887f91e9fdff7fe621aafd))
* minor modifications to logging mechanism ([b1a543a](https://github.com/PrivateAIM/hub/commit/b1a543afd20b2438fa6ba7dc09ae05b13638dfb0))
* node robot create util ([97c08ba](https://github.com/PrivateAIM/hub/commit/97c08ba3ac3a22df60081796dffebcf881d62340))
* pick random registry for analysis if none is defined ([b519a32](https://github.com/PrivateAIM/hub/commit/b519a321d6999e8764a5211ca6b22d26de72b27c))
* project-node read endpoint ([6c46153](https://github.com/PrivateAIM/hub/commit/6c46153114eec1f6aaa9e9fd1dae0bc69519ef89))
* reenable authup robot aggregator ([a684e57](https://github.com/PrivateAIM/hub/commit/a684e5764bb6e483211968a63b655b09070dacb1))
* remove minio driver from core service ([affb432](https://github.com/PrivateAIM/hub/commit/affb4326e407d185d98575c5aa9d8b6ec8bce172))
* remove node email attribute ([66ee923](https://github.com/PrivateAIM/hub/commit/66ee923c424468e79eba39766ce5fd8443d79811))
* restriction for analysis-node collection endpoint ([73412f9](https://github.com/PrivateAIM/hub/commit/73412f95d1b13ccacf45bfa4e99dcdcc1ea4dfef))
* sanitize root property of analysis-file ([d7989fd](https://github.com/PrivateAIM/hub/commit/d7989fd435ec08ed7e0de2ce862111b31b448206))
* separate redis instance for publishing events ([bf95ef3](https://github.com/PrivateAIM/hub/commit/bf95ef36901e5bc2d6167b540fd6440a3db10a1b))
* uri in project-node api client & fixed docker-compose ([5fe5091](https://github.com/PrivateAIM/hub/commit/5fe509118ece00fd2b4ffccd7493a7400ca615f1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.6.0 to ^0.7.0
    * @privateaim/kit bumped from ^0.6.0 to ^0.7.0
    * @privateaim/server-kit bumped from ^0.6.0 to ^0.7.0
    * @privateaim/server-core-realtime bumped from ^0.6.0 to ^0.7.0
    * @privateaim/server-http-kit bumped from ^0.6.0 to ^0.7.0
    * @privateaim/server-analysis-manager-kit bumped from ^0.6.0 to ^0.7.0
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.6.0 to ^0.7.0

## [0.6.0](https://github.com/PrivateAIM/hub/compare/server-core-v0.5.0...server-core-v0.6.0) (2024-06-25)


### Features

* adjusted code references for core -&gt; core-kit package renaming ([321b8ac](https://github.com/PrivateAIM/hub/commit/321b8acb33e4fdd93252c72da34fac34cc86cd9f))
* initial core -&gt; core-kit package renaming ([9ac9709](https://github.com/PrivateAIM/hub/commit/9ac970999922bc76e3f88381f4d3351a51147a46))
* migrated to authup version v1.0.0-beta.18 ([06928f6](https://github.com/PrivateAIM/hub/commit/06928f681120b423f962a7869f8f6b12708d3047))
* realtime library/service split ([#474](https://github.com/PrivateAIM/hub/issues/474)) ([43c2dfa](https://github.com/PrivateAIM/hub/commit/43c2dfad654cc61ca9784914cbad56c684434088))
* tar use new onReadEntry in favor of deprecated onentry fn ([9294bc0](https://github.com/PrivateAIM/hub/commit/9294bc01db06c194a112e6ac51df4defc94363f7))


### Bug Fixes

* analysis-bucket-file delete operation & auth plugin nuxt-app access ([86e3a2d](https://github.com/PrivateAIM/hub/commit/86e3a2da2b780c1080c83b761f3b0a189c3580de))
* **deps:** bump amqp-extension from 4.0.0-beta.2 to 4.0.0-beta.3 ([#457](https://github.com/PrivateAIM/hub/issues/457)) ([2585ea2](https://github.com/PrivateAIM/hub/commit/2585ea2b22b969c21e82b3b92b2e795198dd5f44))
* **deps:** bump tar from 7.2.0 to 7.4.0 ([#471](https://github.com/PrivateAIM/hub/issues/471)) ([c2ca2e6](https://github.com/PrivateAIM/hub/commit/c2ca2e6877d5230efeba311d4b4de8e97bbadadf))
* http node read handler ([19c41b7](https://github.com/PrivateAIM/hub/commit/19c41b7184460b4bf9c30652fa0944fb4431deea))
* project-node read endpoint ([6c46153](https://github.com/PrivateAIM/hub/commit/6c46153114eec1f6aaa9e9fd1dae0bc69519ef89))
* reenable authup robot aggregator ([a684e57](https://github.com/PrivateAIM/hub/commit/a684e5764bb6e483211968a63b655b09070dacb1))
* remove node email attribute ([66ee923](https://github.com/PrivateAIM/hub/commit/66ee923c424468e79eba39766ce5fd8443d79811))
* restriction for analysis-node collection endpoint ([73412f9](https://github.com/PrivateAIM/hub/commit/73412f95d1b13ccacf45bfa4e99dcdcc1ea4dfef))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core-kit bumped from ^0.5.0 to ^0.6.0
    * @privateaim/kit bumped from ^0.5.0 to ^0.6.0
    * @privateaim/server-kit bumped from ^0.5.0 to ^0.6.0
    * @privateaim/server-core-realtime bumped from ^0.5.0 to ^0.6.0
    * @privateaim/server-http-kit bumped from ^0.5.0 to ^0.6.0
    * @privateaim/server-analysis-manager-kit bumped from ^0.5.0 to ^0.6.0

## [0.5.0](https://github.com/PrivateAIM/hub/compare/server-core-v0.4.0...server-core-v0.5.0) (2024-06-12)


### Features

* analysis-bucket implementation  ([#433](https://github.com/PrivateAIM/hub/issues/433)) ([15329f4](https://github.com/PrivateAIM/hub/commit/15329f42c5f6ebbe4772715ff2e308e41ae9e91a))
* analysis-manager-kit package implementation ([#393](https://github.com/PrivateAIM/hub/issues/393)) ([d9faf4a](https://github.com/PrivateAIM/hub/commit/d9faf4a4580634a62ed58ec994369be1369e33ee))
* cleanup component error handling ([e8869ef](https://github.com/PrivateAIM/hub/commit/e8869efddf658f695fb4c0e6cf8b9596306c123a))
* extract utils and common consts, fns, ... to kit package ([258bbb2](https://github.com/PrivateAIM/hub/commit/258bbb21bfbf671a7cfad3e91740a1737eaf3f71))
* move redis singleton management to kit package ([285b073](https://github.com/PrivateAIM/hub/commit/285b073eede72ea342f1f4e75e5f00593c51fafd))
* move service factories/singletons to server-kit-package ([#387](https://github.com/PrivateAIM/hub/issues/387)) ([669d352](https://github.com/PrivateAIM/hub/commit/669d3526893c8bc2d2dd8fe78f423783c5d7e317))
* queue-router for components & aggregators ([#396](https://github.com/PrivateAIM/hub/issues/396)) ([0da6066](https://github.com/PrivateAIM/hub/commit/0da6066e378cc97ee8d7b98558e5281dda66cbc9))
* server-http-kit package with validation, authup & request utils/helpers ([#375](https://github.com/PrivateAIM/hub/issues/375)) ([7762a2f](https://github.com/PrivateAIM/hub/commit/7762a2f81ea8dfcd77fc8c7f8d64bb91ad2bcd4f))
* split builder command-exection/event-split ([#412](https://github.com/PrivateAIM/hub/issues/412)) ([13d0d57](https://github.com/PrivateAIM/hub/commit/13d0d575abb45538d79ffef91357e1528c5afb11))
* use kit package for singleton management of the logger ([61bbe21](https://github.com/PrivateAIM/hub/commit/61bbe215202ba1366d0b44bdd81a6b9b24a4a531))


### Bug Fixes

* consuming and publishing with queue-router ([1a461e7](https://github.com/PrivateAIM/hub/commit/1a461e7ce539cf19f5866783f3a58319318de137))
* **deps:** bump amqp-extension from 4.0.0-beta.1 to 4.0.0-beta.2 ([#450](https://github.com/PrivateAIM/hub/issues/450)) ([b65538a](https://github.com/PrivateAIM/hub/commit/b65538ac7e6a0b28ad87b966a01425c8bd86ea3d))
* **deps:** bump express-validator from 7.0.1 to 7.1.0 ([#384](https://github.com/PrivateAIM/hub/issues/384)) ([572a429](https://github.com/PrivateAIM/hub/commit/572a42981fb9dcfcaed8fa784c18afa1a897eddc))
* **deps:** bump mysql2 from 3.9.8 to 3.10.0 ([#411](https://github.com/PrivateAIM/hub/issues/411)) ([b44e278](https://github.com/PrivateAIM/hub/commit/b44e2782e338fd1d7164d43f1bc5414d29178e61))
* **deps:** bump pg from 8.11.5 to 8.12.0 ([#424](https://github.com/PrivateAIM/hub/issues/424)) ([37dca53](https://github.com/PrivateAIM/hub/commit/37dca53caef6e7ccb06d621bd540390dd8c1f017))
* **deps:** bump tar from 7.1.0 to 7.2.0 ([#407](https://github.com/PrivateAIM/hub/issues/407)) ([38c3c9b](https://github.com/PrivateAIM/hub/commit/38c3c9bbcf2861af557abc3808d0afaa4866c626))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core bumped from ^0.4.0 to ^0.5.0
    * @privateaim/kit bumped from ^0.4.0 to ^0.5.0
    * @privateaim/server-kit bumped from ^0.4.0 to ^0.5.0
    * @privateaim/server-http-kit bumped from ^0.4.0 to ^0.5.0
    * @privateaim/server-analysis-manager-kit bumped from ^0.4.0 to ^0.5.0

## [0.4.0](https://github.com/PrivateAIM/hub/compare/server-core-v0.4.0...server-core-v0.4.0) (2024-06-12)


### Features

* analysis-bucket implementation  ([#433](https://github.com/PrivateAIM/hub/issues/433)) ([15329f4](https://github.com/PrivateAIM/hub/commit/15329f42c5f6ebbe4772715ff2e308e41ae9e91a))
* analysis-manager-kit package implementation ([#393](https://github.com/PrivateAIM/hub/issues/393)) ([d9faf4a](https://github.com/PrivateAIM/hub/commit/d9faf4a4580634a62ed58ec994369be1369e33ee))
* cleanup component error handling ([e8869ef](https://github.com/PrivateAIM/hub/commit/e8869efddf658f695fb4c0e6cf8b9596306c123a))
* extract utils and common consts, fns, ... to kit package ([258bbb2](https://github.com/PrivateAIM/hub/commit/258bbb21bfbf671a7cfad3e91740a1737eaf3f71))
* move redis singleton management to kit package ([285b073](https://github.com/PrivateAIM/hub/commit/285b073eede72ea342f1f4e75e5f00593c51fafd))
* move service factories/singletons to server-kit-package ([#387](https://github.com/PrivateAIM/hub/issues/387)) ([669d352](https://github.com/PrivateAIM/hub/commit/669d3526893c8bc2d2dd8fe78f423783c5d7e317))
* queue-router for components & aggregators ([#396](https://github.com/PrivateAIM/hub/issues/396)) ([0da6066](https://github.com/PrivateAIM/hub/commit/0da6066e378cc97ee8d7b98558e5281dda66cbc9))
* server-http-kit package with validation, authup & request utils/helpers ([#375](https://github.com/PrivateAIM/hub/issues/375)) ([7762a2f](https://github.com/PrivateAIM/hub/commit/7762a2f81ea8dfcd77fc8c7f8d64bb91ad2bcd4f))
* split builder command-exection/event-split ([#412](https://github.com/PrivateAIM/hub/issues/412)) ([13d0d57](https://github.com/PrivateAIM/hub/commit/13d0d575abb45538d79ffef91357e1528c5afb11))
* use kit package for singleton management of the logger ([61bbe21](https://github.com/PrivateAIM/hub/commit/61bbe215202ba1366d0b44bdd81a6b9b24a4a531))


### Bug Fixes

* consuming and publishing with queue-router ([1a461e7](https://github.com/PrivateAIM/hub/commit/1a461e7ce539cf19f5866783f3a58319318de137))
* **deps:** bump amqp-extension from 4.0.0-beta.1 to 4.0.0-beta.2 ([#450](https://github.com/PrivateAIM/hub/issues/450)) ([b65538a](https://github.com/PrivateAIM/hub/commit/b65538ac7e6a0b28ad87b966a01425c8bd86ea3d))
* **deps:** bump express-validator from 7.0.1 to 7.1.0 ([#384](https://github.com/PrivateAIM/hub/issues/384)) ([572a429](https://github.com/PrivateAIM/hub/commit/572a42981fb9dcfcaed8fa784c18afa1a897eddc))
* **deps:** bump mysql2 from 3.9.8 to 3.10.0 ([#411](https://github.com/PrivateAIM/hub/issues/411)) ([b44e278](https://github.com/PrivateAIM/hub/commit/b44e2782e338fd1d7164d43f1bc5414d29178e61))
* **deps:** bump pg from 8.11.5 to 8.12.0 ([#424](https://github.com/PrivateAIM/hub/issues/424)) ([37dca53](https://github.com/PrivateAIM/hub/commit/37dca53caef6e7ccb06d621bd540390dd8c1f017))
* **deps:** bump tar from 7.1.0 to 7.2.0 ([#407](https://github.com/PrivateAIM/hub/issues/407)) ([38c3c9b](https://github.com/PrivateAIM/hub/commit/38c3c9bbcf2861af557abc3808d0afaa4866c626))

## [0.4.0](https://github.com/PrivateAIM/hub/compare/server-core-v0.3.0...server-core-v0.4.0) (2024-05-15)


### Features

* adjusted permission names ([3f5e863](https://github.com/PrivateAIM/hub/commit/3f5e8637937f52c73280fe911dd5c150d446da4f))
* allow referencing custom robot account to node ([a3277a2](https://github.com/PrivateAIM/hub/commit/a3277a2aa7a8ae2cc44db27afd29694a630d5a89))
* allow specifying node type ([#242](https://github.com/PrivateAIM/hub/issues/242)) ([29e14fa](https://github.com/PrivateAIM/hub/commit/29e14fad131825abeebde769c863b9bd4c92c843))
* auto approval for aggregator nodes ([94b4f30](https://github.com/PrivateAIM/hub/commit/94b4f30464ef48ab34411c3d38eced4845d367a7))
* better restrictions for linking files to an analysis ([45a6d8a](https://github.com/PrivateAIM/hub/commit/45a6d8a8b9699dbf6c5a418dec91a3cfb8b1e3e0))
* enable mysql8 usage ([78d9e0b](https://github.com/PrivateAIM/hub/commit/78d9e0bdbad2fc389676af675a7fdd2b61f5e388))
* enable possibility to unlock analysis configuration ([#245](https://github.com/PrivateAIM/hub/issues/245)) ([1053362](https://github.com/PrivateAIM/hub/commit/105336254714a1e64d340eb66c10ec1681890559))
* integrated authup middleware in server-kit package ([#259](https://github.com/PrivateAIM/hub/issues/259)) ([a4b6871](https://github.com/PrivateAIM/hub/commit/a4b6871ffa7f43f49cceac3044b41bf622aa75d3))
* lock analysis-node creation after analyis is locked ([e353a27](https://github.com/PrivateAIM/hub/commit/e353a275daaba1f1972c6cd724bb04f1d85d4af5))
* refactor analysis configuration ([#200](https://github.com/PrivateAIM/hub/issues/200)) ([e7bfc3f](https://github.com/PrivateAIM/hub/commit/e7bfc3f23d5b9ce6fc6d9e8d0a144fe54ea03335))
* refactor analysis file management ([#176](https://github.com/PrivateAIM/hub/issues/176)) ([0ea979a](https://github.com/PrivateAIM/hub/commit/0ea979a2eed3cb557e82c6c96f83b367b0f89f0f))
* renamed database subscribers ([88405cc](https://github.com/PrivateAIM/hub/commit/88405cceca74218a6485abff0e2fae0b8429e3a1))
* restrict analyis-node management after an analysis has been locked ([#244](https://github.com/PrivateAIM/hub/issues/244)) ([11cc582](https://github.com/PrivateAIM/hub/commit/11cc5824e677368aecac6afe00493886b7a3182b))
* setup default harbor service on startup if defined ([#170](https://github.com/PrivateAIM/hub/issues/170)) ([e9d9d68](https://github.com/PrivateAIM/hub/commit/e9d9d688548fa1b6fa0e68f8ce024b497335a6b9))
* simplified authentication & authorization management ([0b19929](https://github.com/PrivateAIM/hub/commit/0b199297766780a4c5cfcd8eda02cefb9f226958))
* simplified logger usage across packages ([39ea90f](https://github.com/PrivateAIM/hub/commit/39ea90ffa6296f91ffb0f89a567036b0054f0135))
* trigger analysis action in controller instead of subscriber ([026c56a](https://github.com/PrivateAIM/hub/commit/026c56acf6950b473dfe3e5b777c70b659e5b0a9))
* updated authup, vuecs & ilingo ([66a5f7b](https://github.com/PrivateAIM/hub/commit/66a5f7ba1454fc5e432cd687a509ebf3bf4c4ab4))
* view for downloading results + refactored entities/types ([#188](https://github.com/PrivateAIM/hub/issues/188)) ([084040e](https://github.com/PrivateAIM/hub/commit/084040eec1e74b10ec40c577d5f8e3a5fcedf250))


### Bug Fixes

* analysis build command execution ([c793150](https://github.com/PrivateAIM/hub/commit/c7931509d3da05ada66bdc8f547ec961260d63ce))
* auto approve project request for aggregator node ([8a82fe0](https://github.com/PrivateAIM/hub/commit/8a82fe0083683dd90e2c4d23f6f4f68088bbded8))
* change action order of analysis subscriber ([9fbd6fe](https://github.com/PrivateAIM/hub/commit/9fbd6fe72dccdc75b44b542115f170c799beb22b))
* **deps:** bump @authup/core from 1.0.0-beta.7 to 1.0.0-beta.8 ([#210](https://github.com/PrivateAIM/hub/issues/210)) ([6e8adf2](https://github.com/PrivateAIM/hub/commit/6e8adf2c80dba69eb66a76250e1fc1acc1bb71dd))
* **deps:** bump @authup/core from 1.0.0-beta.8 to 1.0.0-beta.9 ([#277](https://github.com/PrivateAIM/hub/issues/277)) ([f9a8f59](https://github.com/PrivateAIM/hub/commit/f9a8f59a60990f8ffe6da044c18150a56f2e196c))
* **deps:** bump @authup/server-adapter from 1.0.0-beta.7 to 1.0.0-beta.8 ([#207](https://github.com/PrivateAIM/hub/issues/207)) ([d7133b5](https://github.com/PrivateAIM/hub/commit/d7133b5cba04eef3150535b6860849a9ed6a584a))
* **deps:** bump @authup/server-adapter from 1.0.0-beta.8 to 1.0.0-beta.9 ([#274](https://github.com/PrivateAIM/hub/issues/274)) ([ce80e33](https://github.com/PrivateAIM/hub/commit/ce80e331524a0d50632e99909587028c6d18b88a))
* **deps:** bump @hapic/harbor from 2.3.2 to 2.3.3 ([#215](https://github.com/PrivateAIM/hub/issues/215)) ([9c83112](https://github.com/PrivateAIM/hub/commit/9c831124847f8a8ac0244f6cebbd437a231ef690))
* **deps:** bump @hapic/vault from 2.3.2 to 2.3.3 ([#213](https://github.com/PrivateAIM/hub/issues/213)) ([94565fc](https://github.com/PrivateAIM/hub/commit/94565fcbd5026ed84cc3c255f1c2ae900c1312cd))
* **deps:** bump @routup/swagger from 2.3.5 to 2.3.6 ([#248](https://github.com/PrivateAIM/hub/issues/248)) ([6699b8e](https://github.com/PrivateAIM/hub/commit/6699b8ee14b4939f0cc1a0a1dd41e6e106da948b))
* **deps:** bump amqp-extension from 3.2.0 to 3.3.0 ([#196](https://github.com/PrivateAIM/hub/issues/196)) ([5c8d663](https://github.com/PrivateAIM/hub/commit/5c8d663145e0fc55c172242477dfdfb04e4f1472))
* **deps:** bump hapic from 2.5.0 to 2.5.1 ([#214](https://github.com/PrivateAIM/hub/issues/214)) ([eb3e30c](https://github.com/PrivateAIM/hub/commit/eb3e30c6cf3fb81d30ef9b2c802698a5818505a2))
* **deps:** bump locter from 2.0.2 to 2.1.0 ([#229](https://github.com/PrivateAIM/hub/issues/229)) ([bca1800](https://github.com/PrivateAIM/hub/commit/bca18001da52146e80452d3d4fc286c26f03b9b3))
* **deps:** bump mysql2 from 3.9.3 to 3.9.4 ([#268](https://github.com/PrivateAIM/hub/issues/268)) ([c1b16a3](https://github.com/PrivateAIM/hub/commit/c1b16a3ebd6af2ebcd462988c1b9b74df12ebe14))
* **deps:** bump mysql2 from 3.9.4 to 3.9.7 ([#309](https://github.com/PrivateAIM/hub/issues/309)) ([6f4dd4e](https://github.com/PrivateAIM/hub/commit/6f4dd4e7ec1696f034ecbe34edb09609ec54d501))
* **deps:** bump pg from 8.11.3 to 8.11.4 ([#225](https://github.com/PrivateAIM/hub/issues/225)) ([75ab55e](https://github.com/PrivateAIM/hub/commit/75ab55ef6df1492378c1f80bdc385011deb6c4b4))
* **deps:** bump pg from 8.11.4 to 8.11.5 ([#234](https://github.com/PrivateAIM/hub/issues/234)) ([f7da9c9](https://github.com/PrivateAIM/hub/commit/f7da9c98cb2c73a00d588c99d72008d8c97c7719))
* **deps:** bump redis-extension from 1.3.0 to 1.5.0 ([#293](https://github.com/PrivateAIM/hub/issues/293)) ([0f98e66](https://github.com/PrivateAIM/hub/commit/0f98e66e56df460d40edf640cff15c1094a3fa04))
* **deps:** bump reflect-metadata from 0.2.1 to 0.2.2 ([#217](https://github.com/PrivateAIM/hub/issues/217)) ([66e557d](https://github.com/PrivateAIM/hub/commit/66e557d914c2a50f014c5060fb153f211b2700d6))
* **deps:** bump routup from 3.2.0 to 3.3.0 ([#226](https://github.com/PrivateAIM/hub/issues/226)) ([9fbe635](https://github.com/PrivateAIM/hub/commit/9fbe635a7464074bebce9ada07afebde1655ed39))
* **deps:** bump tar from 6.2.0 to 6.2.1 ([#203](https://github.com/PrivateAIM/hub/issues/203)) ([3299460](https://github.com/PrivateAIM/hub/commit/3299460e5a20e2f91094fb24437895d996cfa215))
* **deps:** bump tar from 7.0.1 to 7.1.0 ([#343](https://github.com/PrivateAIM/hub/issues/343)) ([002a7a7](https://github.com/PrivateAIM/hub/commit/002a7a70fc85f0794739a51e9980a64ba8b73946))
* **deps:** bump tar to v7 ([68e4120](https://github.com/PrivateAIM/hub/commit/68e41201e834b25b878c666a27e93b8bc811cb23))
* **deps:** bump typeorm-extension from 3.5.0 to 3.5.1 ([#271](https://github.com/PrivateAIM/hub/issues/271)) ([f4be3b9](https://github.com/PrivateAIM/hub/commit/f4be3b90b316e530306d16d8aee79a22c2955f7c))
* **deps:** bump winston from 3.12.0 to 3.13.0 ([#204](https://github.com/PrivateAIM/hub/issues/204)) ([f6d55e9](https://github.com/PrivateAIM/hub/commit/f6d55e957d3330b7c79582fffdc7cd7f345d0a00))
* **deps:** bump zod from 3.22.4 to 3.23.4 ([#318](https://github.com/PrivateAIM/hub/issues/318)) ([d8ac5c9](https://github.com/PrivateAIM/hub/commit/d8ac5c9d51a8a6f603534f755fea0c27e7004cc7))
* **deps:** bump zod from 3.23.4 to 3.23.5 ([#331](https://github.com/PrivateAIM/hub/issues/331)) ([105eb98](https://github.com/PrivateAIM/hub/commit/105eb98011e434e21cdf10330ed4a25949c17809))
* **deps:** bump zod from 3.23.5 to 3.23.7 ([#354](https://github.com/PrivateAIM/hub/issues/354)) ([19400b6](https://github.com/PrivateAIM/hub/commit/19400b6866b4616a5f450be471e37bbe85c0a05c))
* imports of ability manager ([d46fd8b](https://github.com/PrivateAIM/hub/commit/d46fd8b04d2b30224322aaaba391dbc075ac3089))
* minor issues in client components & applied linting rules ([b88e168](https://github.com/PrivateAIM/hub/commit/b88e168e0bf3f93e01887f91e9fdff7fe621aafd))
* minor modifications to logging mechanism ([b1a543a](https://github.com/PrivateAIM/hub/commit/b1a543afd20b2438fa6ba7dc09ae05b13638dfb0))
* node robot create util ([97c08ba](https://github.com/PrivateAIM/hub/commit/97c08ba3ac3a22df60081796dffebcf881d62340))
* pick random registry for analysis if none is defined ([b519a32](https://github.com/PrivateAIM/hub/commit/b519a321d6999e8764a5211ca6b22d26de72b27c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core bumped from ^0.3.0 to ^0.4.0
    * @privateaim/server-kit bumped from ^0.3.0 to ^0.4.0
    * @privateaim/server-analysis-manager bumped from ^0.3.0 to ^0.4.0

## [0.3.0](https://github.com/PrivateAIM/hub/compare/server-core-v0.2.0...server-core-v0.3.0) (2024-03-11)


### Features

* initial user interface draft ([#148](https://github.com/PrivateAIM/hub/issues/148)) ([600a3cf](https://github.com/PrivateAIM/hub/commit/600a3cf3ad42ca60a610eb2eb3d1a912c42bd12f))
* minor cleanup in vue components ([8753567](https://github.com/PrivateAIM/hub/commit/8753567023992d2b4bbf6efcc2468ee06fd31604))
* refactor analysis-file for new context ([#144](https://github.com/PrivateAIM/hub/issues/144)) ([6a6383c](https://github.com/PrivateAIM/hub/commit/6a6383cf5d920463626f9d6d4798d59597e31d88))
* swagger docs generation & serving for storage service ([2a2a582](https://github.com/PrivateAIM/hub/commit/2a2a582f5afb2c706b08d5da537778587070020f))
* sync master-images on start up ([#169](https://github.com/PrivateAIM/hub/issues/169)) ([a4a916e](https://github.com/PrivateAIM/hub/commit/a4a916ece8e1022d8c2db3bb3de6b0a6d7df37da))


### Bug Fixes

* **deps:** bump @authup/core from 1.0.0-beta.5 to 1.0.0-beta.7 ([#155](https://github.com/PrivateAIM/hub/issues/155)) ([e0da3b4](https://github.com/PrivateAIM/hub/commit/e0da3b4ccabc30e8871cd01f373f3437a0f1928a))
* **deps:** bump @authup/server-adapter from 1.0.0-beta.5 to 1.0.0-beta.7 ([#157](https://github.com/PrivateAIM/hub/issues/157)) ([0aa827b](https://github.com/PrivateAIM/hub/commit/0aa827b7752e3903dad305e5aeb91d754df2d908))
* **deps:** bump amqp-extension from 3.0.0 to 3.1.0 ([#149](https://github.com/PrivateAIM/hub/issues/149)) ([bad4cda](https://github.com/PrivateAIM/hub/commit/bad4cda509d374efcd56242410d5458b52af1415))
* **deps:** bump amqp-extension from 3.1.0 to 3.1.1 ([#158](https://github.com/PrivateAIM/hub/issues/158)) ([d4afe51](https://github.com/PrivateAIM/hub/commit/d4afe51fac465990dacc8760490ffc483b601832))
* **deps:** bump amqp-extension from 3.1.1 to 3.2.0 ([#168](https://github.com/PrivateAIM/hub/issues/168)) ([70ea6ca](https://github.com/PrivateAIM/hub/commit/70ea6ca2cecf63b006906c24e6c28d2b5bbd3aae))
* **deps:** bump winston from 3.11.0 to 3.12.0 ([#138](https://github.com/PrivateAIM/hub/issues/138)) ([b8b5248](https://github.com/PrivateAIM/hub/commit/b8b5248f4f44b859c367822c21638c8ee9cbefa0))
* don't require node to be associated to a registry ([d62c3df](https://github.com/PrivateAIM/hub/commit/d62c3dfb2fc7749e4ec7d25085f671da6b92674a))
* sanitize root property of analysis-file ([d7989fd](https://github.com/PrivateAIM/hub/commit/d7989fd435ec08ed7e0de2ce862111b31b448206))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core bumped from ^0.2.0 to ^0.3.0
    * @privateaim/server-kit bumped from ^0.2.0 to ^0.3.0
    * @privateaim/server-analysis-manager bumped from ^0.2.0 to ^0.3.0

## [0.2.0](https://github.com/PrivateAIM/hub/compare/server-core-v0.1.0...server-core-v0.2.0) (2024-02-28)


### Features

* bump authup to v1.0.0-beta.5 ([13aeab2](https://github.com/PrivateAIM/hub/commit/13aeab2eb8a00069512eee17fc129d56a58309bc))
* move http request validation logic to kit package ([#104](https://github.com/PrivateAIM/hub/issues/104)) ([5c26e44](https://github.com/PrivateAIM/hub/commit/5c26e44fdd1df48c5c35756495df08423481770d))
* refactor service singleton management ([#131](https://github.com/PrivateAIM/hub/issues/131)) ([7b9195f](https://github.com/PrivateAIM/hub/commit/7b9195fe0c5eca7a3dfcd356edac55b47ba15278))
* refactored amqp usage & extended docker-compose file ([4a557dc](https://github.com/PrivateAIM/hub/commit/4a557dc4558e575e7d4f1a9ce317dba417a3ef21))
* remove permission & role presets ([ea679aa](https://github.com/PrivateAIM/hub/commit/ea679aad29bdf773fc445af66637b518287a96f1))


### Bug Fixes

* cleanup analysis controller ([1554ba8](https://github.com/PrivateAIM/hub/commit/1554ba812fa4e809cc9668346ab945e26f784ada))
* **deps:** bump dotenv from 16.4.4 to 16.4.5 ([#98](https://github.com/PrivateAIM/hub/issues/98)) ([4588390](https://github.com/PrivateAIM/hub/commit/458839089cdf27c40dde9c65db822463a0ca5f3a))
* remove minio driver from core service ([affb432](https://github.com/PrivateAIM/hub/commit/affb4326e407d185d98575c5aa9d8b6ec8bce172))
* uri in project-node api client & fixed docker-compose ([5fe5091](https://github.com/PrivateAIM/hub/commit/5fe509118ece00fd2b4ffccd7493a7400ca615f1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core bumped from ^0.1.0 to ^0.2.0
    * @privateaim/server-kit bumped from ^0.1.0 to ^0.2.0
    * @privateaim/server-analysis-manager bumped from ^0.1.0 to ^0.2.0

## 0.1.0 (2024-02-19)


### Features

* refactor third-party configuration ([#26](https://github.com/PrivateAIM/hub/issues/26)) ([c5e929c](https://github.com/PrivateAIM/hub/commit/c5e929cd8fc2741436001c59a983a64da3f427c6))
* service health endpoint & docker health check ([aa4ef27](https://github.com/PrivateAIM/hub/commit/aa4ef27a0ec56373204f2cc0c3eccf5011519883))


### Bug Fixes

* **deps:** bump @authup/core from 1.0.0-beta.1 to 1.0.0-beta.3 ([#53](https://github.com/PrivateAIM/hub/issues/53)) ([95df3be](https://github.com/PrivateAIM/hub/commit/95df3be641bed869a10f69bcb3065eb36ada178e))
* **deps:** bump @authup/core from 1.0.0-beta.3 to 1.0.0-beta.4 ([#92](https://github.com/PrivateAIM/hub/issues/92)) ([b950c83](https://github.com/PrivateAIM/hub/commit/b950c838b0de3e647452145182f906472af2fd12))
* **deps:** bump @authup/server-adapter from 1.0.0-beta.3 to 1.0.0-beta.4 ([#94](https://github.com/PrivateAIM/hub/issues/94)) ([a387911](https://github.com/PrivateAIM/hub/commit/a387911dfb8afe8d2f53a2b82f4c8f6b5f70f9a3))
* **deps:** bump @routup/swagger from 2.3.4 to 2.3.5 ([#95](https://github.com/PrivateAIM/hub/issues/95)) ([7b38e6f](https://github.com/PrivateAIM/hub/commit/7b38e6f64510a2b3c919ee72791f34c6d180e6f7))
* **deps:** bump dotenv from 16.3.1 to 16.4.4 ([#78](https://github.com/PrivateAIM/hub/issues/78)) ([c800a59](https://github.com/PrivateAIM/hub/commit/c800a59ce393ff770975b1281180e3c2644949d5))
* separate redis instance for publishing events ([bf95ef3](https://github.com/PrivateAIM/hub/commit/bf95ef36901e5bc2d6167b540fd6440a3db10a1b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/core bumped from ^0.0.0 to ^0.1.0
    * @privateaim/server-kit bumped from ^0.0.0 to ^0.1.0
    * @privateaim/server-analysis-manager bumped from ^0.0.0 to ^0.1.0
