# Changelog

## [0.27.2](https://github.com/PrivateAIM/hub/compare/v0.27.1...v0.27.2) (2026-12-31)


### Features

* adopt authup beta.83 with field-level read policies ([#2209](https://github.com/PrivateAIM/hub/issues/2209)) ([02afcc2](https://github.com/PrivateAIM/hub/commit/02afcc2e1315ec6d4d9d8e2029b22f0b69d0b666))


### Bug Fixes

* **deps:** bump the minorandpatch group with 2 updates ([#2239](https://github.com/PrivateAIM/hub/issues/2239)) ([d716672](https://github.com/PrivateAIM/hub/commit/d7166724732b0da1d5bffc626685ce8bc2defde6))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.27.1 to ^0.27.2
    * @privateaim/kit bumped from ^0.27.1 to ^0.28.0
    * @privateaim/messenger-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-db-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-http-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-telemetry-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/telemetry-kit bumped from ^0.27.1 to ^0.27.2
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/server-test-kit bumped from ^0.27.1 to ^0.27.2

## [0.27.1](https://github.com/PrivateAIM/hub/compare/v0.27.0...v0.27.1) (2026-12-21)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.27.0 to ^0.27.1
    * @privateaim/kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/messenger-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-db-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-http-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-telemetry-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/telemetry-kit bumped from ^0.27.0 to ^0.27.1
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/server-test-kit bumped from ^0.27.0 to ^0.27.1

## [0.27.0](https://github.com/PrivateAIM/hub/compare/v0.26.0...v0.27.0) (2026-12-21)


### ⚠ BREAKING CHANGES

* **server-messenger:** server-messenger has no Socket.IO endpoint. Move every node to the node messenger (flame-node chart 1.6.0 or later) before upgrading; the Java node-message-broker can no longer send or receive messages. @privateaim/messenger-kit drops the CTS*/STC* events, types and validators, STSEvents, MessagePendingEvents, EventCallback, EventTarget, isEventCallback and isEventTarget.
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

* adopt authup 1.0.0-beta.70 ([#1970](https://github.com/PrivateAIM/hub/issues/1970)) ([5cdba0f](https://github.com/PrivateAIM/hub/commit/5cdba0f8c1b5762b22c3808f21a9055f4d70531a))
* adopt docken, routup, rapiq, vuecs and hapic upstream features ([#2092](https://github.com/PrivateAIM/hub/issues/2092)) ([308a8f7](https://github.com/PrivateAIM/hub/commit/308a8f779a9b16bff7e9823f5800667ae457b9b1))
* adopt hapic and routup features, keep plugin error statuses, handle aborts ([#2033](https://github.com/PrivateAIM/hub/issues/2033)) ([d702cee](https://github.com/PrivateAIM/hub/commit/d702cee7250ef0aa80f4b9b495e3d38d1e94b8fa))
* adopt tar, typeorm-extension, envix, authup, rapiq, nuxt and vuecs features ([#2150](https://github.com/PrivateAIM/hub/issues/2150)) ([afccfb0](https://github.com/PrivateAIM/hub/commit/afccfb0f972707e1efa44a2b230aa1a7f27f4add))
* adopt typeorm-extension 4.2.0 (UTC timestamps, boot migration locks) ([#1934](https://github.com/PrivateAIM/hub/issues/1934)) ([eddee85](https://github.com/PrivateAIM/hub/commit/eddee85bb9a63ca96a39d557823a57fefa1fbee5))
* adopt upstream features of rapiq, typeorm-extension, vuecs and authup ([#2184](https://github.com/PrivateAIM/hub/issues/2184)) ([bbace5f](https://github.com/PrivateAIM/hub/commit/bbace5f9330020d3dfd2f2348072f0520f340b6f))
* align hub with authup's permission evaluator and close authorization gaps ([#1932](https://github.com/PrivateAIM/hub/issues/1932)) ([ec2d560](https://github.com/PrivateAIM/hub/commit/ec2d56054e96c470ba1495fd90441c7f8d837636))
* **analysis:** auto-generate url-friendly name and add display_name ([#1656](https://github.com/PrivateAIM/hub/issues/1656)) ([2d56b10](https://github.com/PrivateAIM/hub/commit/2d56b10f56c590a92f4f8f20a170269ea54d6619))
* authup beta.75, camelCase capability types, per-row post reads ([#2023](https://github.com/PrivateAIM/hub/issues/2023)) ([9dabc2b](https://github.com/PrivateAIM/hub/commit/9dabc2b951b0617194b1b1cecfc9a57826947cb8))
* authup beta.76, outbound timeouts, health probes and one-read post decisions ([#2026](https://github.com/PrivateAIM/hub/issues/2026)) ([3d27fe6](https://github.com/PrivateAIM/hub/commit/3d27fe670dd7c25423ded2c131220a5c64f54ac7))
* **auth:** upgrade Authup to beta.68 and use its authorization catalog ([#1903](https://github.com/PrivateAIM/hub/issues/1903)) ([f7e0baa](https://github.com/PrivateAIM/hub/commit/f7e0baa3848f586fd642fe4622574a771b5bafaa))
* back every queryable key with a real index and gate schema drift ([#1873](https://github.com/PrivateAIM/hub/issues/1873)) ([cdf83ce](https://github.com/PrivateAIM/hub/commit/cdf83ce24f4c58a247ae461cb80905261a409754))
* bump authup to 1.0.0-beta.77 and adopt new upstream features ([#2063](https://github.com/PrivateAIM/hub/issues/2063)) ([39985d0](https://github.com/PrivateAIM/hub/commit/39985d0c00bbff785bb4467eccbd36934b7fc22e))
* **client-ui:** modernize @vuecs/@authup/hapic stack & retire Bootstrap-compat layer ([#1726](https://github.com/PrivateAIM/hub/issues/1726)) ([dc47bf7](https://github.com/PrivateAIM/hub/commit/dc47bf79ad0abac55191c33297f1539d52527188))
* contract-first HTTP clients + a ./testing FakeClient subpath ([#1804](https://github.com/PrivateAIM/hub/issues/1804)) ([a3c826d](https://github.com/PrivateAIM/hub/commit/a3c826df69bba0af1993638fea5ee62995a1a8af))
* **deps:** bump authup to v1.0.0-beta.69 ([#1923](https://github.com/PrivateAIM/hub/issues/1923)) ([09f55fa](https://github.com/PrivateAIM/hub/commit/09f55fa3ee0c01285ce16472aecbddfcd9738afe))
* enforce storage read access and drop the cookie and download proxy ([#2019](https://github.com/PrivateAIM/hub/issues/2019)) ([ab16e77](https://github.com/PrivateAIM/hub/commit/ab16e778ae48ec69730ec3d2f3406ae391c85ea2))
* load the service configs with confinity ([#2183](https://github.com/PrivateAIM/hub/issues/2183)) ([ef77597](https://github.com/PrivateAIM/hub/commit/ef77597c5cf4d404c7df4368b45f3863f7f62bba))
* log entity references as labels instead of inline UUIDs ([#1655](https://github.com/PrivateAIM/hub/issues/1655)) ([449d38f](https://github.com/PrivateAIM/hub/commit/449d38f73b182d57baf455987f79f27606cda22a))
* message broker rewrite — Phase 1 (durable mailbox + REST API) ([#1715](https://github.com/PrivateAIM/hub/issues/1715)) ([dda1103](https://github.com/PrivateAIM/hub/commit/dda1103e52734cd0a03b4b32940e4c8ae2484565))
* message broker rewrite (push wakeup + long-poll) ([#1717](https://github.com/PrivateAIM/hub/issues/1717)) ([ca809d9](https://github.com/PrivateAIM/hub/commit/ca809d91ba77851271dcff640ca2abf34a49bee0))
* migrate to routup v5 with web API handlers ([#1587](https://github.com/PrivateAIM/hub/issues/1587)) ([01c5881](https://github.com/PrivateAIM/hub/commit/01c5881294c4a2768b4842b0ab3ce9bc1345f732))
* mint entity ids as UUIDv7 and page the mailbox pull by message id ([#2155](https://github.com/PrivateAIM/hub/issues/2155)) ([8500a52](https://github.com/PrivateAIM/hub/commit/8500a524d708a62b96c3d077e60c40f5fdcde3d8))
* record data/meta envelope, meta.schema discovery and dependency bump ([#1801](https://github.com/PrivateAIM/hub/issues/1801)) ([a509e93](https://github.com/PrivateAIM/hub/commit/a509e932c7f650b58ce237a13993026cb102121c)), refs [#1793](https://github.com/PrivateAIM/hub/issues/1793) [#1794](https://github.com/PrivateAIM/hub/issues/1794)
* **server-http-kit:** accept a permission evaluator factory in the authorization middleware ([#2131](https://github.com/PrivateAIM/hub/issues/2131)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))
* **server-messenger:** remove the socket.io relay, presence and wakeup ([#2164](https://github.com/PrivateAIM/hub/issues/2164)) ([b680c78](https://github.com/PrivateAIM/hub/commit/b680c787f78cda2467163b3c192bb640f29a15a1))
* trusted proxy hops, two-stage rate limiting, swagger-ui 5 ([#2034](https://github.com/PrivateAIM/hub/issues/2034)) ([cfeace3](https://github.com/PrivateAIM/hub/commit/cfeace3c55898195d1c3026d384c7bb666a7bf93))
* **ui:** vuecs new majors + Tailwind v4 + repo-wide validup 0.5 + authup beta.48 ([#1668](https://github.com/PrivateAIM/hub/issues/1668)) ([3b39672](https://github.com/PrivateAIM/hub/commit/3b396724ae9ac76b7f80909ec8f64d5ada2fa1c6))


### Bug Fixes

* bound json bodies at 1 MiB and cap messenger messages ([#2122](https://github.com/PrivateAIM/hub/issues/2122)) ([6f48bad](https://github.com/PrivateAIM/hub/commit/6f48badf64f412af2e3bdc973e8d4959d08f42b6))
* **build:** add rootDir to service tsconfig.build.json files ([9128c63](https://github.com/PrivateAIM/hub/commit/9128c633160849e9ca20fcd165b64be80a004b64))
* **build:** replace __dirname with import.meta.dirname and enable tsdown shims ([b08de35](https://github.com/PrivateAIM/hub/commit/b08de35f59d325fda2222a3290b75561936e88e1))
* bump authup to v1.0.0-beta.36 ([76fb047](https://github.com/PrivateAIM/hub/commit/76fb047dfd551e4e3eddb23986693a19e68f8d3c))
* camelCase rename follow-ups — validator mount-key guard, entity-manager fallback, typedPages ([#1816](https://github.com/PrivateAIM/hub/issues/1816)) ([328c404](https://github.com/PrivateAIM/hub/commit/328c404d4c111296b29521bf98b33561c37fb73a)), refs [#1807](https://github.com/PrivateAIM/hub/issues/1807)
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.34 ([ab6e812](https://github.com/PrivateAIM/hub/commit/ab6e81246850e6378e364afaf036d4b4155b1673))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.35 and align admin pages ([a2d742e](https://github.com/PrivateAIM/hub/commit/a2d742e33638ddc577e44bfffcf85b2698579527))
* **deps:** bump [@authup](https://github.com/authup) packages to v1.0.0-beta.52 ([#1746](https://github.com/PrivateAIM/hub/issues/1746)) ([6e18df7](https://github.com/PrivateAIM/hub/commit/6e18df7c3c5b3626d75e24b781248e890f7e278c))
* **deps:** bump @authup/* to 1.0.0-beta.71 ([#1976](https://github.com/PrivateAIM/hub/issues/1976)) ([ee40202](https://github.com/PrivateAIM/hub/commit/ee40202d44f716dacfb61ada6473fe73f23b9ac8))
* **deps:** bump @authup/* to 1.0.0-beta.72 ([#1984](https://github.com/PrivateAIM/hub/issues/1984)) ([52836fc](https://github.com/PrivateAIM/hub/commit/52836fc9e782eba57b78901ef272ef0ee69a2574))
* **deps:** bump @authup/* to 1.0.0-beta.74 ([e3e3b6f](https://github.com/PrivateAIM/hub/commit/e3e3b6fccb61f34960197835465f8a12f608163c))
* **deps:** bump all dependencies ([#2182](https://github.com/PrivateAIM/hub/issues/2182)) ([1285591](https://github.com/PrivateAIM/hub/commit/12855918c8610651c09227e705420ec808c484ec))
* **deps:** bump authup to beta.59, rapiq to beta.16 and the vuecs packages ([9e53ad1](https://github.com/PrivateAIM/hub/commit/9e53ad11fe49dc3dc6ad827998dc02ef26304378))
* **deps:** bump authup to beta.62, rapiq to 2.2 and the ebec/hapic/validup/ilingo stack ([#1843](https://github.com/PrivateAIM/hub/issues/1843)) ([8115fb0](https://github.com/PrivateAIM/hub/commit/8115fb00e148d42bd861c858e324d4b9f32028e6))
* **deps:** bump authup to beta.63 and align the toolchain ([#1851](https://github.com/PrivateAIM/hub/issues/1851)) ([80830e6](https://github.com/PrivateAIM/hub/commit/80830e651ccfb46d0d5e362857eb87dba2df9671))
* **deps:** bump authup to beta.65 and follow the FHS provisioning move ([#1882](https://github.com/PrivateAIM/hub/issues/1882)) ([0cb7565](https://github.com/PrivateAIM/hub/commit/0cb756505154ef48b604665e74231d1dcf733a6f))
* **deps:** bump authup to v1.0.0-beta.80 ([#2171](https://github.com/PrivateAIM/hub/issues/2171)) ([cc199f7](https://github.com/PrivateAIM/hub/commit/cc199f7eba2af5f8aca226fa12398540abb4a752))
* **deps:** bump dependencies to authup beta.79, vuecs 4, validup 3 and rapiq 2.12 ([#2147](https://github.com/PrivateAIM/hub/issues/2147)) ([25e5184](https://github.com/PrivateAIM/hub/commit/25e5184925db5ceab37bca42f1585590b96aede4))
* **deps:** bump dotenv from 17.4.2 to 18.0.7 in the majorprod group ([#1942](https://github.com/PrivateAIM/hub/issues/1942)) ([a68562a](https://github.com/PrivateAIM/hub/commit/a68562a09178dcbf79f2b3b3158e1d22cb088a91))
* **deps:** bump ilingo, validup, trapi and authup to their latest versions ([9461ec8](https://github.com/PrivateAIM/hub/commit/9461ec8f7024c6bfdb4a26baef2fc7491eb00680))
* **deps:** bump minorandpatch group and dev majors except typescript ([#1977](https://github.com/PrivateAIM/hub/issues/1977)) ([17d5922](https://github.com/PrivateAIM/hub/commit/17d5922db81fb29dc46c7b40133eb903e14596aa))
* **deps:** bump the minorandpatch group ([#2032](https://github.com/PrivateAIM/hub/issues/2032)) ([4d18c34](https://github.com/PrivateAIM/hub/commit/4d18c345d40bde4ba22081572fc1c6af6cd877ab))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1653](https://github.com/PrivateAIM/hub/issues/1653)) ([db03012](https://github.com/PrivateAIM/hub/commit/db030128f7d4b766f2202a3afe70ae9bc7f09c5a))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1829](https://github.com/PrivateAIM/hub/issues/1829)) ([32e641f](https://github.com/PrivateAIM/hub/commit/32e641f3a15d909c9a95676690464daba154b7da))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1589](https://github.com/PrivateAIM/hub/issues/1589)) ([3358afc](https://github.com/PrivateAIM/hub/commit/3358afc590f01884ac0f6c3faaa6ef9423e47422))
* **deps:** bump the minorandpatch group across 1 directory with 17 updates ([#1774](https://github.com/PrivateAIM/hub/issues/1774)) ([d5e87e2](https://github.com/PrivateAIM/hub/commit/d5e87e229430405ca94c4ab91ae914ec482133a0))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#2097](https://github.com/PrivateAIM/hub/issues/2097)) ([53c6333](https://github.com/PrivateAIM/hub/commit/53c6333e893564d1bc3c8387699c574962dabfb3))
* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1736](https://github.com/PrivateAIM/hub/issues/1736)) ([e3e5658](https://github.com/PrivateAIM/hub/commit/e3e5658d4d711b5afad3aef8a1491a8b1fc9cc19))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#2180](https://github.com/PrivateAIM/hub/issues/2180)) ([450b48e](https://github.com/PrivateAIM/hub/commit/450b48ed148b74397f0e06d3cc36c9cbef608ebe))
* **deps:** bump the minorandpatch group with 10 updates ([1cfa8c3](https://github.com/PrivateAIM/hub/commit/1cfa8c3e312a7434ff5a0ef2f3f90964e4e7225b))
* **deps:** bump the minorandpatch group with 2 updates ([#2047](https://github.com/PrivateAIM/hub/issues/2047)) ([1a0b6ca](https://github.com/PrivateAIM/hub/commit/1a0b6ca4b8a7f8c73417f56c89f359bccbe09ed2))
* **deps:** bump the minorandpatch group with 30 updates ([#1931](https://github.com/PrivateAIM/hub/issues/1931)) ([bee4598](https://github.com/PrivateAIM/hub/commit/bee45988faa2fb11c7ecd46a27360009a03eda66))
* **deps:** bump the minorandpatch group with 7 updates ([#2020](https://github.com/PrivateAIM/hub/issues/2020)) ([30a13e4](https://github.com/PrivateAIM/hub/commit/30a13e4ae41d408cab2333bc020a654d6eb9fd1a))
* **deps:** bump the minorandpatch group with 8 updates ([#1862](https://github.com/PrivateAIM/hub/issues/1862)) ([450bc71](https://github.com/PrivateAIM/hub/commit/450bc71ca82f0cccee979d61995cd7d371178e95))
* **deps:** bump the minorandpatch group with 9 updates ([#2000](https://github.com/PrivateAIM/hub/issues/2000)) ([f393377](https://github.com/PrivateAIM/hub/commit/f393377ef14004e4d015f480faaabfb465a45d8b))
* destroy DataSource on error paths in migration CLI and DatabaseModule ([#1741](https://github.com/PrivateAIM/hub/issues/1741)) ([efd11a9](https://github.com/PrivateAIM/hub/commit/efd11a998f3d1c26789f92652b367ee8134232d1))
* gate relation reads by target type and require explicit migration generate servers ([#2116](https://github.com/PrivateAIM/hub/issues/2116)) ([f03cbcc](https://github.com/PrivateAIM/hub/commit/f03cbcc8dfd6cfc2a4026278212372d16a70051a))
* harden node authority, build claims and service shutdown ([#1996](https://github.com/PrivateAIM/hub/issues/1996)) ([027d1a0](https://github.com/PrivateAIM/hub/commit/027d1a0b9c761a119d67a0641b5911d837672ade))
* pickEntityAPI leaked the excluded keys at runtime ([a3c826d](https://github.com/PrivateAIM/hub/commit/a3c826df69bba0af1993638fea5ee62995a1a8af))
* refuse fractional and suffixed integer env vars ([#2114](https://github.com/PrivateAIM/hub/issues/2114)) ([b3b8999](https://github.com/PrivateAIM/hub/commit/b3b8999dceb7bda4e296d4bea0cbc25a8ea0ce43))
* **server-core,server-storage,server-telemetry,server-messenger:** migrate tsdown bundle to unbundle ([0c700d1](https://github.com/PrivateAIM/hub/commit/0c700d13cd9212dd2dcdceb21bd105b1ee54986b))
* **server-core:** field projections + bump rapiq beta.9 / authup beta.56 (restore json columns) ([#1780](https://github.com/PrivateAIM/hub/issues/1780)) ([0765653](https://github.com/PrivateAIM/hub/commit/07656537a16d55a9b1e9158f378cde40e97cde99))
* **server-http-kit:** honor cookiePrefix in the authup cookie fallback ([#1891](https://github.com/PrivateAIM/hub/issues/1891)) ([a0d37a6](https://github.com/PrivateAIM/hub/commit/a0d37a6f1a11ebc0849d75a0de7903fc4a543f93)), refs [#1890](https://github.com/PrivateAIM/hub/issues/1890)
* **server-messenger:** end SSE streams and parked long-polls on shutdown ([#2036](https://github.com/PrivateAIM/hub/issues/2036)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))
* **server-telemetry,server-messenger:** batch the expiry sweeps behind the repository ports ([#1848](https://github.com/PrivateAIM/hub/issues/1848)) ([a205843](https://github.com/PrivateAIM/hub/commit/a205843e6fa797e051682fe617a7e54046f36206))
* stop disabling TLS certificate verification ([#2130](https://github.com/PrivateAIM/hub/issues/2130)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))
* **telemetry-kit,server-db-kit,server-telemetry:** harden the telemetry event system ([#1866](https://github.com/PrivateAIM/hub/issues/1866)) ([dd579e9](https://github.com/PrivateAIM/hub/commit/dd579e934bbdaa1408324983fe15795df1babc64))
* trust only the core client's capability tokens and fix three audit findings ([#2035](https://github.com/PrivateAIM/hub/issues/2035)) ([7c96e60](https://github.com/PrivateAIM/hub/commit/7c96e60ca83270311c2747a05f6d9ac50d396249))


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


### Build System

* require Node 26 across workspaces and CI ([3b1989e](https://github.com/PrivateAIM/hub/commit/3b1989eb5bdb44ca91c95092d0de38f8d3700153))
* upgrade eslint config to v3 and require Node 24 ([652d794](https://github.com/PrivateAIM/hub/commit/652d794c872bf59177512a2a8ad10f26bb5545f1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.24.3 to ^0.27.0
    * @privateaim/kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/messenger-kit bumped from ^0.20.0 to ^0.27.0
    * @privateaim/server-db-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-http-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-telemetry-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/telemetry-kit bumped from ^0.24.3 to ^0.27.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/server-test-kit bumped from ^0.24.3 to ^0.27.0

## [0.26.0](https://github.com/PrivateAIM/hub/compare/v0.25.0...v0.26.0) (2026-12-17)


### ⚠ BREAKING CHANGES

* **server-messenger:** server-messenger has no Socket.IO endpoint. Move every node to the node messenger (flame-node chart 1.6.0 or later) before upgrading; the Java node-message-broker can no longer send or receive messages. @privateaim/messenger-kit drops the CTS*/STC* events, types and validators, STSEvents, MessagePendingEvents, EventCallback, EventTarget, isEventCallback and isEventTarget.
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

* adopt authup 1.0.0-beta.70 ([#1970](https://github.com/PrivateAIM/hub/issues/1970)) ([5cdba0f](https://github.com/PrivateAIM/hub/commit/5cdba0f8c1b5762b22c3808f21a9055f4d70531a))
* adopt docken, routup, rapiq, vuecs and hapic upstream features ([#2092](https://github.com/PrivateAIM/hub/issues/2092)) ([308a8f7](https://github.com/PrivateAIM/hub/commit/308a8f779a9b16bff7e9823f5800667ae457b9b1))
* adopt hapic and routup features, keep plugin error statuses, handle aborts ([#2033](https://github.com/PrivateAIM/hub/issues/2033)) ([d702cee](https://github.com/PrivateAIM/hub/commit/d702cee7250ef0aa80f4b9b495e3d38d1e94b8fa))
* adopt tar, typeorm-extension, envix, authup, rapiq, nuxt and vuecs features ([#2150](https://github.com/PrivateAIM/hub/issues/2150)) ([afccfb0](https://github.com/PrivateAIM/hub/commit/afccfb0f972707e1efa44a2b230aa1a7f27f4add))
* adopt typeorm-extension 4.2.0 (UTC timestamps, boot migration locks) ([#1934](https://github.com/PrivateAIM/hub/issues/1934)) ([eddee85](https://github.com/PrivateAIM/hub/commit/eddee85bb9a63ca96a39d557823a57fefa1fbee5))
* align hub with authup's permission evaluator and close authorization gaps ([#1932](https://github.com/PrivateAIM/hub/issues/1932)) ([ec2d560](https://github.com/PrivateAIM/hub/commit/ec2d56054e96c470ba1495fd90441c7f8d837636))
* **analysis:** auto-generate url-friendly name and add display_name ([#1656](https://github.com/PrivateAIM/hub/issues/1656)) ([2d56b10](https://github.com/PrivateAIM/hub/commit/2d56b10f56c590a92f4f8f20a170269ea54d6619))
* authup beta.75, camelCase capability types, per-row post reads ([#2023](https://github.com/PrivateAIM/hub/issues/2023)) ([9dabc2b](https://github.com/PrivateAIM/hub/commit/9dabc2b951b0617194b1b1cecfc9a57826947cb8))
* authup beta.76, outbound timeouts, health probes and one-read post decisions ([#2026](https://github.com/PrivateAIM/hub/issues/2026)) ([3d27fe6](https://github.com/PrivateAIM/hub/commit/3d27fe670dd7c25423ded2c131220a5c64f54ac7))
* **auth:** upgrade Authup to beta.68 and use its authorization catalog ([#1903](https://github.com/PrivateAIM/hub/issues/1903)) ([f7e0baa](https://github.com/PrivateAIM/hub/commit/f7e0baa3848f586fd642fe4622574a771b5bafaa))
* back every queryable key with a real index and gate schema drift ([#1873](https://github.com/PrivateAIM/hub/issues/1873)) ([cdf83ce](https://github.com/PrivateAIM/hub/commit/cdf83ce24f4c58a247ae461cb80905261a409754))
* bump authup to 1.0.0-beta.77 and adopt new upstream features ([#2063](https://github.com/PrivateAIM/hub/issues/2063)) ([39985d0](https://github.com/PrivateAIM/hub/commit/39985d0c00bbff785bb4467eccbd36934b7fc22e))
* **client-ui:** modernize @vuecs/@authup/hapic stack & retire Bootstrap-compat layer ([#1726](https://github.com/PrivateAIM/hub/issues/1726)) ([dc47bf7](https://github.com/PrivateAIM/hub/commit/dc47bf79ad0abac55191c33297f1539d52527188))
* contract-first HTTP clients + a ./testing FakeClient subpath ([#1804](https://github.com/PrivateAIM/hub/issues/1804)) ([a3c826d](https://github.com/PrivateAIM/hub/commit/a3c826df69bba0af1993638fea5ee62995a1a8af))
* **deps:** bump authup to v1.0.0-beta.69 ([#1923](https://github.com/PrivateAIM/hub/issues/1923)) ([09f55fa](https://github.com/PrivateAIM/hub/commit/09f55fa3ee0c01285ce16472aecbddfcd9738afe))
* enforce storage read access and drop the cookie and download proxy ([#2019](https://github.com/PrivateAIM/hub/issues/2019)) ([ab16e77](https://github.com/PrivateAIM/hub/commit/ab16e778ae48ec69730ec3d2f3406ae391c85ea2))
* log entity references as labels instead of inline UUIDs ([#1655](https://github.com/PrivateAIM/hub/issues/1655)) ([449d38f](https://github.com/PrivateAIM/hub/commit/449d38f73b182d57baf455987f79f27606cda22a))
* message broker rewrite — Phase 1 (durable mailbox + REST API) ([#1715](https://github.com/PrivateAIM/hub/issues/1715)) ([dda1103](https://github.com/PrivateAIM/hub/commit/dda1103e52734cd0a03b4b32940e4c8ae2484565))
* message broker rewrite (push wakeup + long-poll) ([#1717](https://github.com/PrivateAIM/hub/issues/1717)) ([ca809d9](https://github.com/PrivateAIM/hub/commit/ca809d91ba77851271dcff640ca2abf34a49bee0))
* migrate to routup v5 with web API handlers ([#1587](https://github.com/PrivateAIM/hub/issues/1587)) ([01c5881](https://github.com/PrivateAIM/hub/commit/01c5881294c4a2768b4842b0ab3ce9bc1345f732))
* mint entity ids as UUIDv7 and page the mailbox pull by message id ([#2155](https://github.com/PrivateAIM/hub/issues/2155)) ([8500a52](https://github.com/PrivateAIM/hub/commit/8500a524d708a62b96c3d077e60c40f5fdcde3d8))
* record data/meta envelope, meta.schema discovery and dependency bump ([#1801](https://github.com/PrivateAIM/hub/issues/1801)) ([a509e93](https://github.com/PrivateAIM/hub/commit/a509e932c7f650b58ce237a13993026cb102121c)), refs [#1793](https://github.com/PrivateAIM/hub/issues/1793) [#1794](https://github.com/PrivateAIM/hub/issues/1794)
* **server-http-kit:** accept a permission evaluator factory in the authorization middleware ([#2131](https://github.com/PrivateAIM/hub/issues/2131)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))
* **server-messenger:** remove the socket.io relay, presence and wakeup ([#2164](https://github.com/PrivateAIM/hub/issues/2164)) ([b680c78](https://github.com/PrivateAIM/hub/commit/b680c787f78cda2467163b3c192bb640f29a15a1))
* trusted proxy hops, two-stage rate limiting, swagger-ui 5 ([#2034](https://github.com/PrivateAIM/hub/issues/2034)) ([cfeace3](https://github.com/PrivateAIM/hub/commit/cfeace3c55898195d1c3026d384c7bb666a7bf93))
* **ui:** vuecs new majors + Tailwind v4 + repo-wide validup 0.5 + authup beta.48 ([#1668](https://github.com/PrivateAIM/hub/issues/1668)) ([3b39672](https://github.com/PrivateAIM/hub/commit/3b396724ae9ac76b7f80909ec8f64d5ada2fa1c6))


### Bug Fixes

* bound json bodies at 1 MiB and cap messenger messages ([#2122](https://github.com/PrivateAIM/hub/issues/2122)) ([6f48bad](https://github.com/PrivateAIM/hub/commit/6f48badf64f412af2e3bdc973e8d4959d08f42b6))
* **build:** add rootDir to service tsconfig.build.json files ([9128c63](https://github.com/PrivateAIM/hub/commit/9128c633160849e9ca20fcd165b64be80a004b64))
* **build:** replace __dirname with import.meta.dirname and enable tsdown shims ([b08de35](https://github.com/PrivateAIM/hub/commit/b08de35f59d325fda2222a3290b75561936e88e1))
* bump authup to v1.0.0-beta.36 ([76fb047](https://github.com/PrivateAIM/hub/commit/76fb047dfd551e4e3eddb23986693a19e68f8d3c))
* camelCase rename follow-ups — validator mount-key guard, entity-manager fallback, typedPages ([#1816](https://github.com/PrivateAIM/hub/issues/1816)) ([328c404](https://github.com/PrivateAIM/hub/commit/328c404d4c111296b29521bf98b33561c37fb73a)), refs [#1807](https://github.com/PrivateAIM/hub/issues/1807)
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
* **deps:** bump authup to v1.0.0-beta.80 ([#2171](https://github.com/PrivateAIM/hub/issues/2171)) ([cc199f7](https://github.com/PrivateAIM/hub/commit/cc199f7eba2af5f8aca226fa12398540abb4a752))
* **deps:** bump dependencies to authup beta.79, vuecs 4, validup 3 and rapiq 2.12 ([#2147](https://github.com/PrivateAIM/hub/issues/2147)) ([25e5184](https://github.com/PrivateAIM/hub/commit/25e5184925db5ceab37bca42f1585590b96aede4))
* **deps:** bump dotenv from 17.4.2 to 18.0.7 in the majorprod group ([#1942](https://github.com/PrivateAIM/hub/issues/1942)) ([a68562a](https://github.com/PrivateAIM/hub/commit/a68562a09178dcbf79f2b3b3158e1d22cb088a91))
* **deps:** bump ilingo, validup, trapi and authup to their latest versions ([9461ec8](https://github.com/PrivateAIM/hub/commit/9461ec8f7024c6bfdb4a26baef2fc7491eb00680))
* **deps:** bump minorandpatch group and dev majors except typescript ([#1977](https://github.com/PrivateAIM/hub/issues/1977)) ([17d5922](https://github.com/PrivateAIM/hub/commit/17d5922db81fb29dc46c7b40133eb903e14596aa))
* **deps:** bump the minorandpatch group ([#2032](https://github.com/PrivateAIM/hub/issues/2032)) ([4d18c34](https://github.com/PrivateAIM/hub/commit/4d18c345d40bde4ba22081572fc1c6af6cd877ab))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1653](https://github.com/PrivateAIM/hub/issues/1653)) ([db03012](https://github.com/PrivateAIM/hub/commit/db030128f7d4b766f2202a3afe70ae9bc7f09c5a))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1829](https://github.com/PrivateAIM/hub/issues/1829)) ([32e641f](https://github.com/PrivateAIM/hub/commit/32e641f3a15d909c9a95676690464daba154b7da))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1589](https://github.com/PrivateAIM/hub/issues/1589)) ([3358afc](https://github.com/PrivateAIM/hub/commit/3358afc590f01884ac0f6c3faaa6ef9423e47422))
* **deps:** bump the minorandpatch group across 1 directory with 17 updates ([#1774](https://github.com/PrivateAIM/hub/issues/1774)) ([d5e87e2](https://github.com/PrivateAIM/hub/commit/d5e87e229430405ca94c4ab91ae914ec482133a0))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#2097](https://github.com/PrivateAIM/hub/issues/2097)) ([53c6333](https://github.com/PrivateAIM/hub/commit/53c6333e893564d1bc3c8387699c574962dabfb3))
* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1736](https://github.com/PrivateAIM/hub/issues/1736)) ([e3e5658](https://github.com/PrivateAIM/hub/commit/e3e5658d4d711b5afad3aef8a1491a8b1fc9cc19))
* **deps:** bump the minorandpatch group with 10 updates ([1cfa8c3](https://github.com/PrivateAIM/hub/commit/1cfa8c3e312a7434ff5a0ef2f3f90964e4e7225b))
* **deps:** bump the minorandpatch group with 2 updates ([#2047](https://github.com/PrivateAIM/hub/issues/2047)) ([1a0b6ca](https://github.com/PrivateAIM/hub/commit/1a0b6ca4b8a7f8c73417f56c89f359bccbe09ed2))
* **deps:** bump the minorandpatch group with 30 updates ([#1931](https://github.com/PrivateAIM/hub/issues/1931)) ([bee4598](https://github.com/PrivateAIM/hub/commit/bee45988faa2fb11c7ecd46a27360009a03eda66))
* **deps:** bump the minorandpatch group with 7 updates ([#2020](https://github.com/PrivateAIM/hub/issues/2020)) ([30a13e4](https://github.com/PrivateAIM/hub/commit/30a13e4ae41d408cab2333bc020a654d6eb9fd1a))
* **deps:** bump the minorandpatch group with 8 updates ([#1862](https://github.com/PrivateAIM/hub/issues/1862)) ([450bc71](https://github.com/PrivateAIM/hub/commit/450bc71ca82f0cccee979d61995cd7d371178e95))
* **deps:** bump the minorandpatch group with 9 updates ([#2000](https://github.com/PrivateAIM/hub/issues/2000)) ([f393377](https://github.com/PrivateAIM/hub/commit/f393377ef14004e4d015f480faaabfb465a45d8b))
* destroy DataSource on error paths in migration CLI and DatabaseModule ([#1741](https://github.com/PrivateAIM/hub/issues/1741)) ([efd11a9](https://github.com/PrivateAIM/hub/commit/efd11a998f3d1c26789f92652b367ee8134232d1))
* gate relation reads by target type and require explicit migration generate servers ([#2116](https://github.com/PrivateAIM/hub/issues/2116)) ([f03cbcc](https://github.com/PrivateAIM/hub/commit/f03cbcc8dfd6cfc2a4026278212372d16a70051a))
* harden node authority, build claims and service shutdown ([#1996](https://github.com/PrivateAIM/hub/issues/1996)) ([027d1a0](https://github.com/PrivateAIM/hub/commit/027d1a0b9c761a119d67a0641b5911d837672ade))
* pickEntityAPI leaked the excluded keys at runtime ([a3c826d](https://github.com/PrivateAIM/hub/commit/a3c826df69bba0af1993638fea5ee62995a1a8af))
* refuse fractional and suffixed integer env vars ([#2114](https://github.com/PrivateAIM/hub/issues/2114)) ([b3b8999](https://github.com/PrivateAIM/hub/commit/b3b8999dceb7bda4e296d4bea0cbc25a8ea0ce43))
* **server-core,server-storage,server-telemetry,server-messenger:** migrate tsdown bundle to unbundle ([0c700d1](https://github.com/PrivateAIM/hub/commit/0c700d13cd9212dd2dcdceb21bd105b1ee54986b))
* **server-core:** field projections + bump rapiq beta.9 / authup beta.56 (restore json columns) ([#1780](https://github.com/PrivateAIM/hub/issues/1780)) ([0765653](https://github.com/PrivateAIM/hub/commit/07656537a16d55a9b1e9158f378cde40e97cde99))
* **server-http-kit:** honor cookiePrefix in the authup cookie fallback ([#1891](https://github.com/PrivateAIM/hub/issues/1891)) ([a0d37a6](https://github.com/PrivateAIM/hub/commit/a0d37a6f1a11ebc0849d75a0de7903fc4a543f93)), refs [#1890](https://github.com/PrivateAIM/hub/issues/1890)
* **server-messenger:** end SSE streams and parked long-polls on shutdown ([#2036](https://github.com/PrivateAIM/hub/issues/2036)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))
* **server-telemetry,server-messenger:** batch the expiry sweeps behind the repository ports ([#1848](https://github.com/PrivateAIM/hub/issues/1848)) ([a205843](https://github.com/PrivateAIM/hub/commit/a205843e6fa797e051682fe617a7e54046f36206))
* stop disabling TLS certificate verification ([#2130](https://github.com/PrivateAIM/hub/issues/2130)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))
* **telemetry-kit,server-db-kit,server-telemetry:** harden the telemetry event system ([#1866](https://github.com/PrivateAIM/hub/issues/1866)) ([dd579e9](https://github.com/PrivateAIM/hub/commit/dd579e934bbdaa1408324983fe15795df1babc64))
* trust only the core client's capability tokens and fix three audit findings ([#2035](https://github.com/PrivateAIM/hub/issues/2035)) ([7c96e60](https://github.com/PrivateAIM/hub/commit/7c96e60ca83270311c2747a05f6d9ac50d396249))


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


### Build System

* require Node 26 across workspaces and CI ([3b1989e](https://github.com/PrivateAIM/hub/commit/3b1989eb5bdb44ca91c95092d0de38f8d3700153))
* upgrade eslint config to v3 and require Node 24 ([652d794](https://github.com/PrivateAIM/hub/commit/652d794c872bf59177512a2a8ad10f26bb5545f1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.24.2 to ^0.24.3
    * @privateaim/kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/messenger-kit bumped from ^0.25.0 to ^0.20.0
    * @privateaim/server-db-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-http-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-telemetry-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/telemetry-kit bumped from ^0.24.2 to ^0.24.3
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/server-test-kit bumped from ^0.24.2 to ^0.24.3

## [0.25.0](https://github.com/PrivateAIM/hub/compare/v0.24.1...v0.25.0) (2026-12-17)


### ⚠ BREAKING CHANGES

* **server-messenger:** server-messenger has no Socket.IO endpoint. Move every node to the node messenger (flame-node chart 1.6.0 or later) before upgrading; the Java node-message-broker can no longer send or receive messages. @privateaim/messenger-kit drops the CTS*/STC* events, types and validators, STSEvents, MessagePendingEvents, EventCallback, EventTarget, isEventCallback and isEventTarget.

### Features

* **server-messenger:** remove the socket.io relay, presence and wakeup ([#2164](https://github.com/PrivateAIM/hub/issues/2164)) ([b680c78](https://github.com/PrivateAIM/hub/commit/b680c787f78cda2467163b3c192bb640f29a15a1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.24.1 to ^0.24.2
    * @privateaim/kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/messenger-kit bumped from ^0.24.1 to ^0.25.0
    * @privateaim/server-db-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-http-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-telemetry-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/telemetry-kit bumped from ^0.24.1 to ^0.24.2
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/server-test-kit bumped from ^0.24.1 to ^0.24.2

## [0.24.1](https://github.com/PrivateAIM/hub/compare/v0.24.0...v0.24.1) (2026-12-15)


### Features

* mint entity ids as UUIDv7 and page the mailbox pull by message id ([#2155](https://github.com/PrivateAIM/hub/issues/2155)) ([8500a52](https://github.com/PrivateAIM/hub/commit/8500a524d708a62b96c3d077e60c40f5fdcde3d8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.24.0 to ^0.24.1
    * @privateaim/kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/messenger-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-db-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-http-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-realtime-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-telemetry-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/telemetry-kit bumped from ^0.24.0 to ^0.24.1
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/server-test-kit bumped from ^0.24.0 to ^0.24.1

## [0.24.0](https://github.com/PrivateAIM/hub/compare/v0.23.0...v0.24.0) (2026-12-15)


### Features

* adopt tar, typeorm-extension, envix, authup, rapiq, nuxt and vuecs features ([#2150](https://github.com/PrivateAIM/hub/issues/2150)) ([afccfb0](https://github.com/PrivateAIM/hub/commit/afccfb0f972707e1efa44a2b230aa1a7f27f4add))


### Bug Fixes

* **deps:** bump dependencies to authup beta.79, vuecs 4, validup 3 and rapiq 2.12 ([#2147](https://github.com/PrivateAIM/hub/issues/2147)) ([25e5184](https://github.com/PrivateAIM/hub/commit/25e5184925db5ceab37bca42f1585590b96aede4))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.23.0 to ^0.24.0
    * @privateaim/kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/messenger-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-db-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-http-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-realtime-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-telemetry-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/telemetry-kit bumped from ^0.23.0 to ^0.24.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/server-test-kit bumped from ^0.23.0 to ^0.24.0

## [0.23.0](https://github.com/PrivateAIM/hub/compare/v0.21.3...v0.23.0) (2026-12-09)


### Features

* **server-http-kit:** accept a permission evaluator factory in the authorization middleware ([#2131](https://github.com/PrivateAIM/hub/issues/2131)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))


### Bug Fixes

* bound json bodies at 1 MiB and cap messenger messages ([#2122](https://github.com/PrivateAIM/hub/issues/2122)) ([6f48bad](https://github.com/PrivateAIM/hub/commit/6f48badf64f412af2e3bdc973e8d4959d08f42b6))
* gate relation reads by target type and require explicit migration generate servers ([#2116](https://github.com/PrivateAIM/hub/issues/2116)) ([f03cbcc](https://github.com/PrivateAIM/hub/commit/f03cbcc8dfd6cfc2a4026278212372d16a70051a))
* refuse fractional and suffixed integer env vars ([#2114](https://github.com/PrivateAIM/hub/issues/2114)) ([b3b8999](https://github.com/PrivateAIM/hub/commit/b3b8999dceb7bda4e296d4bea0cbc25a8ea0ce43))
* **server-messenger:** end SSE streams and parked long-polls on shutdown ([#2036](https://github.com/PrivateAIM/hub/issues/2036)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))
* stop disabling TLS certificate verification ([#2130](https://github.com/PrivateAIM/hub/issues/2130)) ([55e14d8](https://github.com/PrivateAIM/hub/commit/55e14d83ca0de00b0d02ff55b1e51e1ebfd0a2bc))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.21.2 to ^0.23.0
    * @privateaim/kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/messenger-kit bumped from ^0.20.0 to ^0.23.0
    * @privateaim/server-db-kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/server-http-kit bumped from ^0.21.3 to ^0.23.0
    * @privateaim/server-kit bumped from ^0.21.3 to ^0.23.0
    * @privateaim/server-realtime-kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/server-telemetry-kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/telemetry-kit bumped from ^0.21.2 to ^0.23.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.20.0 to ^0.23.0
    * @privateaim/server-test-kit bumped from ^0.21.2 to ^0.23.0

## [0.21.3](https://github.com/PrivateAIM/hub/compare/v0.21.2...v0.21.3) (2026-12-04)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.21.1 to ^0.21.2
    * @privateaim/kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/messenger-kit bumped from ^0.20.1 to ^0.20.0
    * @privateaim/server-db-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-http-kit bumped from ^0.21.2 to ^0.21.3
    * @privateaim/server-kit bumped from ^0.21.2 to ^0.21.3
    * @privateaim/server-realtime-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-telemetry-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/telemetry-kit bumped from ^0.21.1 to ^0.21.2
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.20.1 to ^0.20.0
    * @privateaim/server-test-kit bumped from ^0.21.1 to ^0.21.2

## [0.21.2](https://github.com/PrivateAIM/hub/compare/v0.21.1...v0.21.2) (2026-12-03)


### Features

* adopt docken, routup, rapiq, vuecs and hapic upstream features ([#2092](https://github.com/PrivateAIM/hub/issues/2092)) ([308a8f7](https://github.com/PrivateAIM/hub/commit/308a8f779a9b16bff7e9823f5800667ae457b9b1))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#2097](https://github.com/PrivateAIM/hub/issues/2097)) ([53c6333](https://github.com/PrivateAIM/hub/commit/53c6333e893564d1bc3c8387699c574962dabfb3))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.21.0 to ^0.21.1
    * @privateaim/kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/messenger-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/server-db-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-http-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/server-realtime-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-telemetry-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/telemetry-kit bumped from ^0.21.0 to ^0.21.1
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/server-test-kit bumped from ^0.21.0 to ^0.21.1

## [0.21.1](https://github.com/PrivateAIM/hub/compare/v0.21.0...v0.21.1) (2026-12-01)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.20.1 to ^0.21.0
    * @privateaim/kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/messenger-kit bumped from ^0.20.1 to ^0.20.0
    * @privateaim/server-db-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/server-http-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/server-realtime-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/server-telemetry-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/telemetry-kit bumped from ^0.20.1 to ^0.21.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.20.1 to ^0.20.0
    * @privateaim/server-test-kit bumped from ^0.20.1 to ^0.21.0

## [0.21.0](https://github.com/PrivateAIM/hub/compare/v0.20.0...v0.21.0) (2026-12-01)


### ⚠ BREAKING CHANGES

* a logged-in identity without one of the bucket permissions no longer reads buckets or files it does not own.

### Features

* bump authup to 1.0.0-beta.77 and adopt new upstream features ([#2063](https://github.com/PrivateAIM/hub/issues/2063)) ([39985d0](https://github.com/PrivateAIM/hub/commit/39985d0c00bbff785bb4467eccbd36934b7fc22e))
* enforce storage read access and drop the cookie and download proxy ([#2019](https://github.com/PrivateAIM/hub/issues/2019)) ([ab16e77](https://github.com/PrivateAIM/hub/commit/ab16e778ae48ec69730ec3d2f3406ae391c85ea2))


### Bug Fixes

* **deps:** bump the minorandpatch group with 2 updates ([#2047](https://github.com/PrivateAIM/hub/issues/2047)) ([1a0b6ca](https://github.com/PrivateAIM/hub/commit/1a0b6ca4b8a7f8c73417f56c89f359bccbe09ed2))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.20.0 to ^0.20.1
    * @privateaim/kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/messenger-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/server-db-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/server-http-kit bumped from ^0.20.0 to ^0.21.0
    * @privateaim/server-kit bumped from ^0.20.0 to ^0.21.0
    * @privateaim/server-realtime-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/server-telemetry-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/telemetry-kit bumped from ^0.20.0 to ^0.20.1
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.20.0 to ^0.20.1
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
    * @privateaim/errors bumped from ^0.19.1 to ^0.20.0
    * @privateaim/kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/messenger-kit bumped from ^0.18.0 to ^0.20.0
    * @privateaim/server-db-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-http-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-realtime-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/server-telemetry-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/telemetry-kit bumped from ^0.19.2 to ^0.20.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.18.0 to ^0.20.0
    * @privateaim/server-test-kit bumped from ^0.19.2 to ^0.20.0

## [0.19.2](https://github.com/PrivateAIM/hub/compare/v0.19.1...v0.19.2) (2026-10-27)


### Bug Fixes

* **deps:** bump @authup/* to 1.0.0-beta.72 ([#1984](https://github.com/PrivateAIM/hub/issues/1984)) ([52836fc](https://github.com/PrivateAIM/hub/commit/52836fc9e782eba57b78901ef272ef0ee69a2574))
* **deps:** bump the minorandpatch group with 10 updates ([1cfa8c3](https://github.com/PrivateAIM/hub/commit/1cfa8c3e312a7434ff5a0ef2f3f90964e4e7225b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.19.0 to ^0.19.1
    * @privateaim/kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/messenger-kit bumped from ^0.17.1 to ^0.18.0
    * @privateaim/server-db-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-http-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-realtime-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/server-telemetry-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/telemetry-kit bumped from ^0.19.1 to ^0.19.2
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.17.1 to ^0.18.0
    * @privateaim/server-test-kit bumped from ^0.19.1 to ^0.19.2

## [0.19.1](https://github.com/PrivateAIM/hub/compare/v0.19.0...v0.19.1) (2026-10-20)


### Bug Fixes

* **deps:** bump @authup/* to 1.0.0-beta.71 ([#1976](https://github.com/PrivateAIM/hub/issues/1976)) ([ee40202](https://github.com/PrivateAIM/hub/commit/ee40202d44f716dacfb61ada6473fe73f23b9ac8))
* **deps:** bump minorandpatch group and dev majors except typescript ([#1977](https://github.com/PrivateAIM/hub/issues/1977)) ([17d5922](https://github.com/PrivateAIM/hub/commit/17d5922db81fb29dc46c7b40133eb903e14596aa))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.18.1 to ^0.19.0
    * @privateaim/kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/messenger-kit bumped from ^0.17.0 to ^0.17.1
    * @privateaim/server-db-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-http-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-realtime-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/server-telemetry-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/telemetry-kit bumped from ^0.19.0 to ^0.19.1
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.17.0 to ^0.17.1
    * @privateaim/server-test-kit bumped from ^0.19.0 to ^0.19.1

## [0.19.0](https://github.com/PrivateAIM/hub/compare/v0.18.0...v0.19.0) (2026-10-19)


### ⚠ BREAKING CHANGES

* assertRecordReach, reachesRecord, hasUnboundedReach, holdsPermission, isPermissionDenial, buildRecordPolicyData and RecordReach are removed from @privateaim/server-kit. The server-test-kit actor fakes deny with authup's PermissionError instead of PermissionDeniedError.
* the kit *Caller classes are renamed to *Dispatcher and their call* methods to dispatch* (e.g. AnalysisBuilderComponentCaller.callExecute -> AnalysisBuilderComponentDispatcher.dispatchExecute, BucketFileTaskCaller -> BucketFileTaskDispatcher, LogComponentCaller.callWrite -> LogComponentDispatcher.dispatchWrite), with no aliases. They extend hubwire's RemoteDispatcher: their options no longer take hooks and the inherited call() is dispatch(). server-kit removes createDispatchCallerLogHooks and renames createWorkerCallerLogHooks to createRemoteWorkerLogHooks. Consumers of the kits need hubwire installed instead of synergos.
* hub caller subclasses (BucketComponentCaller, LogComponentCaller, AnalysisBuilderComponentCaller, ...) require `messageBus`; server-kit, server-core-worker-kit, server-storage-kit and server-telemetry-kit depend on synergos instead of ergos.

### Features

* adopt authup 1.0.0-beta.70 ([#1970](https://github.com/PrivateAIM/hub/issues/1970)) ([5cdba0f](https://github.com/PrivateAIM/hub/commit/5cdba0f8c1b5762b22c3808f21a9055f4d70531a))


### Code Refactoring

* components and message bus come from synergos ([#1965](https://github.com/PrivateAIM/hub/issues/1965)) ([dbbbbfb](https://github.com/PrivateAIM/hub/commit/dbbbbfb55bfdce82ee892cd15707b13eb88d75f9))
* migrate from synergos to hubwire 0.2 ([#1968](https://github.com/PrivateAIM/hub/issues/1968)) ([a051e5f](https://github.com/PrivateAIM/hub/commit/a051e5ffddbdc7ccae58d119a0d92d93842d6e12))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.18.0 to ^0.18.1
    * @privateaim/kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/messenger-kit bumped from ^0.16.2 to ^0.17.0
    * @privateaim/server-db-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-http-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-realtime-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/server-telemetry-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/telemetry-kit bumped from ^0.18.0 to ^0.19.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.16.2 to ^0.17.0
    * @privateaim/server-test-kit bumped from ^0.18.0 to ^0.19.0

## [0.18.0](https://github.com/PrivateAIM/hub/compare/v0.17.0...v0.18.0) (2026-10-15)


### ⚠ BREAKING CHANGES

* reading nodes, master images, master image groups, registries and registry projects requires the new *_read permissions, and event_read is now realm-scoped. Provision the names in Authup before upgrading, grant them to user roles, and grant node_read to existing node clients. See docs/src/guide/deployment/configuration.md.
* every Hub service requires Authup. Without an Authup client, authenticated routes answer 401 and socket connections are refused; the fake master-realm identity and the dryRun / fakeAbilities options of @privateaim/server-http-kit and @privateaim/server-realtime-kit are removed. server-messenger's service client (CLIENT_ID) needs permission_read, since every request reads the authorization catalog, and callers must send a bearer token.

### Features

* adopt typeorm-extension 4.2.0 (UTC timestamps, boot migration locks) ([#1934](https://github.com/PrivateAIM/hub/issues/1934)) ([eddee85](https://github.com/PrivateAIM/hub/commit/eddee85bb9a63ca96a39d557823a57fefa1fbee5))
* align hub with authup's permission evaluator and close authorization gaps ([#1932](https://github.com/PrivateAIM/hub/issues/1932)) ([ec2d560](https://github.com/PrivateAIM/hub/commit/ec2d56054e96c470ba1495fd90441c7f8d837636))
* **deps:** bump authup to v1.0.0-beta.69 ([#1923](https://github.com/PrivateAIM/hub/issues/1923)) ([09f55fa](https://github.com/PrivateAIM/hub/commit/09f55fa3ee0c01285ce16472aecbddfcd9738afe))


### Bug Fixes

* **deps:** bump dotenv from 17.4.2 to 18.0.7 in the majorprod group ([#1942](https://github.com/PrivateAIM/hub/issues/1942)) ([a68562a](https://github.com/PrivateAIM/hub/commit/a68562a09178dcbf79f2b3b3158e1d22cb088a91))
* **deps:** bump the minorandpatch group with 30 updates ([#1931](https://github.com/PrivateAIM/hub/issues/1931)) ([bee4598](https://github.com/PrivateAIM/hub/commit/bee45988faa2fb11c7ecd46a27360009a03eda66))
* **server-core,server-storage,server-telemetry,server-messenger:** migrate tsdown bundle to unbundle ([0c700d1](https://github.com/PrivateAIM/hub/commit/0c700d13cd9212dd2dcdceb21bd105b1ee54986b))


### Performance Improvements

* lookup and foreign key indexes, plus fixes found in the index audit ([#1945](https://github.com/PrivateAIM/hub/issues/1945)) ([cf8af59](https://github.com/PrivateAIM/hub/commit/cf8af594aab41a08afc5cf4d6eb1e11ffb9ea731))


### Code Refactoring

* one buildActorContext, no robot identity, authorization in core ([#1941](https://github.com/PrivateAIM/hub/issues/1941)) ([ee1bde7](https://github.com/PrivateAIM/hub/commit/ee1bde741f64966e4273fa8548a8405d6c05a6ef))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/errors bumped from ^0.8.42 to ^0.18.0
    * @privateaim/kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/messenger-kit bumped from ^0.16.1 to ^0.16.2
    * @privateaim/server-db-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/server-http-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/server-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/server-realtime-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/server-telemetry-kit bumped from ^0.16.1 to ^0.18.0
    * @privateaim/telemetry-kit bumped from ^0.17.0 to ^0.18.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.16.1 to ^0.16.2
    * @privateaim/server-test-kit bumped from ^0.17.0 to ^0.18.0

## [0.17.0](https://github.com/PrivateAIM/hub/compare/v0.16.1...v0.17.0) (2026-09-25)


### ⚠ BREAKING CHANGES

* **auth:** Hub requires Authup beta.68. Restricted service clients need permission_read with ownOrNull or wider realm reach; the built-in system client already has this access.

### Features

* **auth:** upgrade Authup to beta.68 and use its authorization catalog ([#1903](https://github.com/PrivateAIM/hub/issues/1903)) ([f7e0baa](https://github.com/PrivateAIM/hub/commit/f7e0baa3848f586fd642fe4622574a771b5bafaa))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/messenger-kit bumped from ^0.16.0 to ^0.16.1
    * @privateaim/server-db-kit bumped from ^0.16.1 to ^0.17.0
    * @privateaim/server-http-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/server-kit bumped from ^0.16.1 to ^0.17.0
    * @privateaim/server-realtime-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/server-telemetry-kit bumped from ^0.16.0 to ^0.16.1
    * @privateaim/telemetry-kit bumped from ^0.16.1 to ^0.17.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.16.0 to ^0.16.1
    * @privateaim/server-test-kit bumped from ^0.16.1 to ^0.17.0

## [0.16.1](https://github.com/PrivateAIM/hub/compare/v0.16.0...v0.16.1) (2026-09-11)


### Bug Fixes

* **server-http-kit:** honor cookiePrefix in the authup cookie fallback ([#1891](https://github.com/PrivateAIM/hub/issues/1891)) ([a0d37a6](https://github.com/PrivateAIM/hub/commit/a0d37a6f1a11ebc0849d75a0de7903fc4a543f93)), closes [#1890](https://github.com/PrivateAIM/hub/issues/1890)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/messenger-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/server-db-kit bumped from ^0.16.0 to ^0.16.1
    * @privateaim/server-http-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/server-kit bumped from ^0.16.0 to ^0.16.1
    * @privateaim/server-realtime-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/server-telemetry-kit bumped from ^0.15.0 to ^0.16.0
    * @privateaim/telemetry-kit bumped from ^0.16.0 to ^0.16.1
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/server-test-kit bumped from ^0.16.0 to ^0.16.1

## [0.16.0](https://github.com/PrivateAIM/hub/compare/v0.15.0...v0.16.0) (2026-09-11)


### ⚠ BREAKING CHANGES

* the telemetry event query surface narrowed - filters createdAt/updatedAt are gone (dateToISOStringTransformer never applies to WHERE binds, so they matched wrong rows silently) and sorts allow only createdAt, with createdAt DESC as the new schema default; the analysis filter description is gone (unindexable text column). Multi-key sorts of individually advertised keys decode to the schema's sort default (or no ordering) unless a composite backs them, documented in api.md. En route this fixes masterImage sort handling: the derived allow-list had silently dropped the UI's virtualPath sort, and masterImageGroup rejected every sort key.
* **telemetry-kit,server-db-kit,server-telemetry:** `EventAPI.update()` and `IEventAPI`'s `update` are removed (the route never existed and there is no EVENT_UPDATE permission). `Event['scope']` is now the closed `EventScope` union, and POST /events answers 400 outside it. `EntityEventMetadata.event` and `SubscriberPublishPayload.type` narrow to `DomainEventName`. Entity-event payloads no longer carry `select:false` columns.

### Features

* back every queryable key with a real index and gate schema drift ([#1873](https://github.com/PrivateAIM/hub/issues/1873)) ([cdf83ce](https://github.com/PrivateAIM/hub/commit/cdf83ce24f4c58a247ae461cb80905261a409754))


### Bug Fixes

* **deps:** bump authup to beta.65 and follow the FHS provisioning move ([#1882](https://github.com/PrivateAIM/hub/issues/1882)) ([0cb7565](https://github.com/PrivateAIM/hub/commit/0cb756505154ef48b604665e74231d1dcf733a6f))
* **deps:** bump the minorandpatch group with 8 updates ([#1862](https://github.com/PrivateAIM/hub/issues/1862)) ([450bc71](https://github.com/PrivateAIM/hub/commit/450bc71ca82f0cccee979d61995cd7d371178e95))
* **telemetry-kit,server-db-kit,server-telemetry:** harden the telemetry event system ([#1866](https://github.com/PrivateAIM/hub/issues/1866)) ([dd579e9](https://github.com/PrivateAIM/hub/commit/dd579e934bbdaa1408324983fe15795df1babc64))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/messenger-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/server-db-kit bumped from ^0.15.0 to ^0.16.0
    * @privateaim/server-http-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/server-kit bumped from ^0.15.0 to ^0.16.0
    * @privateaim/server-realtime-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/server-telemetry-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/telemetry-kit bumped from ^0.15.0 to ^0.16.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/server-test-kit bumped from ^0.15.0 to ^0.16.0

## [0.15.0](https://github.com/PrivateAIM/hub/compare/v0.14.0...v0.15.0) (2026-08-26)


### ⚠ BREAKING CHANGES

* **deps:** the OAuth2 client used by the UI must register `<ui-origin>/login/callback**` as a redirect URI — note the trailing `**`. The post-login destination now rides in the callback URI's query, and Authup matches a registered redirect URI against the full canonical URL including its query string, so an exact `<ui-origin>/login/callback` registration stops matching as soon as a destination is carried. The breakage looks intermittent: a login started from the bare login page carries no `redirect` and still succeeds, so only deep-link logins fail.

### Bug Fixes

* **deps:** bump authup to beta.63 and align the toolchain ([#1851](https://github.com/PrivateAIM/hub/issues/1851)) ([80830e6](https://github.com/PrivateAIM/hub/commit/80830e651ccfb46d0d5e362857eb87dba2df9671))
* **server-telemetry,server-messenger:** batch the expiry sweeps behind the repository ports ([#1848](https://github.com/PrivateAIM/hub/issues/1848)) ([a205843](https://github.com/PrivateAIM/hub/commit/a205843e6fa797e051682fe617a7e54046f36206))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/messenger-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-db-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-http-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-realtime-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/server-telemetry-kit bumped from ^0.13.4 to ^0.14.0
    * @privateaim/telemetry-kit bumped from ^0.14.0 to ^0.15.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.14.0 to ^0.15.0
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
    * @privateaim/kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/messenger-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-db-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-http-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-realtime-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-telemetry-kit bumped from ^0.13.3 to ^0.13.4
    * @privateaim/telemetry-kit bumped from ^0.13.3 to ^0.14.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/server-test-kit bumped from ^0.13.3 to ^0.14.0

## [0.13.3](https://github.com/PrivateAIM/hub/compare/v0.13.2...v0.13.3) (2026-08-13)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/messenger-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-db-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-http-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-realtime-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-telemetry-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/telemetry-kit bumped from ^0.13.2 to ^0.13.3
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/server-test-kit bumped from ^0.13.2 to ^0.13.3

## [0.13.2](https://github.com/PrivateAIM/hub/compare/v0.13.1...v0.13.2) (2026-08-05)


### Bug Fixes

* camelCase rename follow-ups — validator mount-key guard, entity-manager fallback, typedPages ([#1816](https://github.com/PrivateAIM/hub/issues/1816)) ([328c404](https://github.com/PrivateAIM/hub/commit/328c404d4c111296b29521bf98b33561c37fb73a)), closes [#1807](https://github.com/PrivateAIM/hub/issues/1807)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/messenger-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-db-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-http-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-realtime-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-telemetry-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/telemetry-kit bumped from ^0.13.1 to ^0.13.2
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/server-test-kit bumped from ^0.13.1 to ^0.13.2

## [0.13.1](https://github.com/PrivateAIM/hub/compare/v0.13.0...v0.13.1) (2026-08-05)


### Bug Fixes

* **deps:** bump authup to beta.59, rapiq to beta.16 and the vuecs packages ([9e53ad1](https://github.com/PrivateAIM/hub/commit/9e53ad11fe49dc3dc6ad827998dc02ef26304378))
* **deps:** bump ilingo, validup, trapi and authup to their latest versions ([9461ec8](https://github.com/PrivateAIM/hub/commit/9461ec8f7024c6bfdb4a26baef2fc7491eb00680))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/messenger-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-db-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-http-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-realtime-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/server-telemetry-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/telemetry-kit bumped from ^0.13.0 to ^0.13.1
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.13.0 to ^0.13.1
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
    * @privateaim/kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/messenger-kit bumped from ^0.12.6 to ^0.13.0
    * @privateaim/server-db-kit bumped from ^0.12.6 to ^0.13.0
    * @privateaim/server-http-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/server-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/server-realtime-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/server-telemetry-kit bumped from ^0.12.6 to ^0.13.0
    * @privateaim/telemetry-kit bumped from ^0.12.7 to ^0.13.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/server-test-kit bumped from ^0.12.7 to ^0.13.0

## [0.12.7](https://github.com/PrivateAIM/hub/compare/v0.12.6...v0.12.7) (2026-07-29)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/messenger-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-db-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-http-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-realtime-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-telemetry-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/telemetry-kit bumped from ^0.12.6 to ^0.12.7
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/server-test-kit bumped from ^0.12.6 to ^0.12.7

## [0.12.6](https://github.com/PrivateAIM/hub/compare/v0.12.5...v0.12.6) (2026-07-26)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/messenger-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-db-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-http-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-realtime-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-telemetry-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/telemetry-kit bumped from ^0.12.5 to ^0.12.6
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/server-test-kit bumped from ^0.12.5 to ^0.12.6

## [0.12.5](https://github.com/PrivateAIM/hub/compare/v0.12.4...v0.12.5) (2026-07-26)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/messenger-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-db-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-http-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-realtime-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-telemetry-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/telemetry-kit bumped from ^0.12.4 to ^0.12.5
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/server-test-kit bumped from ^0.12.4 to ^0.12.5

## [0.12.4](https://github.com/PrivateAIM/hub/compare/v0.12.3...v0.12.4) (2026-07-24)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 17 updates ([#1774](https://github.com/PrivateAIM/hub/issues/1774)) ([d5e87e2](https://github.com/PrivateAIM/hub/commit/d5e87e229430405ca94c4ab91ae914ec482133a0))
* **server-core:** field projections + bump rapiq beta.9 / authup beta.56 (restore json columns) ([#1780](https://github.com/PrivateAIM/hub/issues/1780)) ([0765653](https://github.com/PrivateAIM/hub/commit/07656537a16d55a9b1e9158f378cde40e97cde99))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/messenger-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-db-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-http-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-realtime-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-telemetry-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/telemetry-kit bumped from ^0.12.3 to ^0.12.4
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/server-test-kit bumped from ^0.12.3 to ^0.12.4

## [0.12.3](https://github.com/PrivateAIM/hub/compare/v0.12.2...v0.12.3) (2026-07-23)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/messenger-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-db-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-http-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-realtime-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-telemetry-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/telemetry-kit bumped from ^0.12.2 to ^0.12.3
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/server-test-kit bumped from ^0.12.2 to ^0.12.3

## [0.12.2](https://github.com/PrivateAIM/hub/compare/v0.12.1...v0.12.2) (2026-07-13)


### Bug Fixes

* **deps:** bump [@authup](https://github.com/authup) packages to v1.0.0-beta.52 ([#1746](https://github.com/PrivateAIM/hub/issues/1746)) ([6e18df7](https://github.com/PrivateAIM/hub/commit/6e18df7c3c5b3626d75e24b781248e890f7e278c))
* destroy DataSource on error paths in migration CLI and DatabaseModule ([#1741](https://github.com/PrivateAIM/hub/issues/1741)) ([efd11a9](https://github.com/PrivateAIM/hub/commit/efd11a998f3d1c26789f92652b367ee8134232d1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/messenger-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-db-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-http-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-realtime-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-telemetry-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/telemetry-kit bumped from ^0.12.1 to ^0.12.2
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/server-test-kit bumped from ^0.12.1 to ^0.12.2

## [0.12.1](https://github.com/PrivateAIM/hub/compare/v0.12.0...v0.12.1) (2026-07-03)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1736](https://github.com/PrivateAIM/hub/issues/1736)) ([e3e5658](https://github.com/PrivateAIM/hub/commit/e3e5658d4d711b5afad3aef8a1491a8b1fc9cc19))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/messenger-kit bumped from ^0.11.6 to ^0.12.0
    * @privateaim/server-db-kit bumped from ^0.11.6 to ^0.12.0
    * @privateaim/server-http-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-realtime-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-telemetry-kit bumped from ^0.11.6 to ^0.12.0
    * @privateaim/telemetry-kit bumped from ^0.12.0 to ^0.12.1
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/server-test-kit bumped from ^0.12.0 to ^0.12.1

## [0.12.0](https://github.com/PrivateAIM/hub/compare/v0.11.5...v0.12.0) (2026-06-29)


### ⚠ BREAKING CHANGES

* **client-ui:** the Bootstrap-compat CSS classes (.btn*, .alert*, .row/.col, .navbar*, .badge, .is-valid, .form-group, .form-switch, .text-*/.bg-* aliases, .dropdown*) are removed; use the @vuecs components / Tailwind utilities instead.

### Features

* **client-ui:** modernize @vuecs/@authup/hapic stack & retire Bootstrap-compat layer ([#1726](https://github.com/PrivateAIM/hub/issues/1726)) ([dc47bf7](https://github.com/PrivateAIM/hub/commit/dc47bf79ad0abac55191c33297f1539d52527188))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/messenger-kit bumped from ^0.11.5 to ^0.11.6
    * @privateaim/server-db-kit bumped from ^0.11.5 to ^0.11.6
    * @privateaim/server-http-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/server-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/server-realtime-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/server-telemetry-kit bumped from ^0.11.5 to ^0.11.6
    * @privateaim/telemetry-kit bumped from ^0.11.5 to ^0.12.0
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/server-test-kit bumped from ^0.11.5 to ^0.12.0

## [0.11.5](https://github.com/PrivateAIM/hub/compare/v0.11.4...v0.11.5) (2026-06-24)


### Features

* message broker rewrite — Phase 1 (durable mailbox + REST API) ([#1715](https://github.com/PrivateAIM/hub/issues/1715)) ([dda1103](https://github.com/PrivateAIM/hub/commit/dda1103e52734cd0a03b4b32940e4c8ae2484565))
* message broker rewrite (push wakeup + long-poll) ([#1717](https://github.com/PrivateAIM/hub/issues/1717)) ([ca809d9](https://github.com/PrivateAIM/hub/commit/ca809d91ba77851271dcff640ca2abf34a49bee0))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/messenger-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-db-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-http-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-realtime-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-telemetry-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/telemetry-kit bumped from ^0.11.4 to ^0.11.5
  * devDependencies
    * @privateaim/messenger-http-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/server-test-kit bumped from ^0.11.4 to ^0.11.5

## [0.11.4](https://github.com/PrivateAIM/hub/compare/v0.11.3...v0.11.4) (2026-06-22)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/messenger-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-http-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-realtime-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/server-telemetry-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/telemetry-kit bumped from ^0.11.3 to ^0.11.4

## [0.11.3](https://github.com/PrivateAIM/hub/compare/v0.11.2...v0.11.3) (2026-06-16)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/messenger-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-http-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-realtime-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/server-telemetry-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/telemetry-kit bumped from ^0.11.2 to ^0.11.3

## [0.11.2](https://github.com/PrivateAIM/hub/compare/v0.11.1...v0.11.2) (2026-06-15)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/messenger-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-http-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-realtime-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/server-telemetry-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/telemetry-kit bumped from ^0.11.1 to ^0.11.2

## [0.11.1](https://github.com/PrivateAIM/hub/compare/v0.11.0...v0.11.1) (2026-06-15)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/messenger-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-http-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-realtime-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/server-telemetry-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/telemetry-kit bumped from ^0.11.0 to ^0.11.1

## [0.11.0](https://github.com/PrivateAIM/hub/compare/v0.10.3...v0.11.0) (2026-06-15)


### ⚠ BREAKING CHANGES

* **ui:** vuecs new majors + Tailwind v4 + repo-wide validup 0.5 + authup beta.48 ([#1668](https://github.com/PrivateAIM/hub/issues/1668))

### Features

* **ui:** vuecs new majors + Tailwind v4 + repo-wide validup 0.5 + authup beta.48 ([#1668](https://github.com/PrivateAIM/hub/issues/1668)) ([3b39672](https://github.com/PrivateAIM/hub/commit/3b396724ae9ac76b7f80909ec8f64d5ada2fa1c6))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/messenger-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-http-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-realtime-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/server-telemetry-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/telemetry-kit bumped from ^0.10.3 to ^0.11.0

## [0.10.3](https://github.com/PrivateAIM/hub/compare/v0.10.2...v0.10.3) (2026-06-12)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/messenger-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-http-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-realtime-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/server-telemetry-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/telemetry-kit bumped from ^0.10.2 to ^0.10.3

## [0.10.2](https://github.com/PrivateAIM/hub/compare/v0.10.1...v0.10.2) (2026-06-11)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/messenger-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-http-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-realtime-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/server-telemetry-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/telemetry-kit bumped from ^0.10.1 to ^0.10.2

## [0.10.1](https://github.com/PrivateAIM/hub/compare/v0.10.0...v0.10.1) (2026-06-02)


### Features

* **analysis:** auto-generate url-friendly name and add display_name ([#1656](https://github.com/PrivateAIM/hub/issues/1656)) ([2d56b10](https://github.com/PrivateAIM/hub/commit/2d56b10f56c590a92f4f8f20a170269ea54d6619))
* log entity references as labels instead of inline UUIDs ([#1655](https://github.com/PrivateAIM/hub/issues/1655)) ([449d38f](https://github.com/PrivateAIM/hub/commit/449d38f73b182d57baf455987f79f27606cda22a))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1653](https://github.com/PrivateAIM/hub/issues/1653)) ([db03012](https://github.com/PrivateAIM/hub/commit/db030128f7d4b766f2202a3afe70ae9bc7f09c5a))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/messenger-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-http-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-realtime-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/server-telemetry-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/telemetry-kit bumped from ^0.10.0 to ^0.10.1

## [0.10.0](https://github.com/PrivateAIM/hub/compare/v0.9.0...v0.10.0) (2026-05-21)


### ⚠ BREAKING CHANGES

* **deps:** bump routup and plugins to v6 ([#1624](https://github.com/PrivateAIM/hub/issues/1624))
* **errors:** introduce @privateaim/errors + sweep @ebec/http ([#1607](https://github.com/PrivateAIM/hub/issues/1607))

### Features

* migrate to routup v5 with web API handlers ([#1587](https://github.com/PrivateAIM/hub/issues/1587)) ([01c5881](https://github.com/PrivateAIM/hub/commit/01c5881294c4a2768b4842b0ab3ce9bc1345f732))


### Bug Fixes

* **build:** add rootDir to service tsconfig.build.json files ([9128c63](https://github.com/PrivateAIM/hub/commit/9128c633160849e9ca20fcd165b64be80a004b64))
* **build:** replace __dirname with import.meta.dirname and enable tsdown shims ([b08de35](https://github.com/PrivateAIM/hub/commit/b08de35f59d325fda2222a3290b75561936e88e1))
* bump authup to v1.0.0-beta.36 ([76fb047](https://github.com/PrivateAIM/hub/commit/76fb047dfd551e4e3eddb23986693a19e68f8d3c))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.34 ([ab6e812](https://github.com/PrivateAIM/hub/commit/ab6e81246850e6378e364afaf036d4b4155b1673))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.35 and align admin pages ([a2d742e](https://github.com/PrivateAIM/hub/commit/a2d742e33638ddc577e44bfffcf85b2698579527))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1589](https://github.com/PrivateAIM/hub/issues/1589)) ([3358afc](https://github.com/PrivateAIM/hub/commit/3358afc590f01884ac0f6c3faaa6ef9423e47422))


### Miscellaneous Chores

* **deps:** bump routup and plugins to v6 ([#1624](https://github.com/PrivateAIM/hub/issues/1624)) ([e49dbd2](https://github.com/PrivateAIM/hub/commit/e49dbd22963e12232def70254eb93ff291422fc0))


### Code Refactoring

* **errors:** introduce @privateaim/errors + sweep @ebec/http ([#1607](https://github.com/PrivateAIM/hub/issues/1607)) ([954e06f](https://github.com/PrivateAIM/hub/commit/954e06fbf8facb49f897b32be84bb93c51a85622))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/messenger-kit bumped from ^0.7.45 to ^0.7.46
    * @privateaim/server-http-kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/server-kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/server-realtime-kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/server-telemetry-kit bumped from ^0.8.44 to ^0.8.45
    * @privateaim/telemetry-kit bumped from ^0.8.44 to ^0.8.45

## [0.9.0](https://github.com/PrivateAIM/hub/compare/v0.8.43...v0.9.0) (2026-05-20)


### ⚠ BREAKING CHANGES

* **deps:** bump routup and plugins to v6 ([#1624](https://github.com/PrivateAIM/hub/issues/1624))
* **errors:** introduce @privateaim/errors + sweep @ebec/http ([#1607](https://github.com/PrivateAIM/hub/issues/1607))

### Miscellaneous Chores

* **deps:** bump routup and plugins to v6 ([#1624](https://github.com/PrivateAIM/hub/issues/1624)) ([e49dbd2](https://github.com/PrivateAIM/hub/commit/e49dbd22963e12232def70254eb93ff291422fc0))


### Code Refactoring

* **errors:** introduce @privateaim/errors + sweep @ebec/http ([#1607](https://github.com/PrivateAIM/hub/issues/1607)) ([954e06f](https://github.com/PrivateAIM/hub/commit/954e06fbf8facb49f897b32be84bb93c51a85622))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/messenger-kit bumped from ^0.7.44 to ^0.7.45
    * @privateaim/server-http-kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/server-kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/server-realtime-kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/server-telemetry-kit bumped from ^0.8.43 to ^0.8.44
    * @privateaim/telemetry-kit bumped from ^0.8.43 to ^0.8.44

## [0.8.43](https://github.com/PrivateAIM/hub/compare/v0.8.42...v0.8.43) (2026-05-11)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/messenger-kit bumped from ^0.7.43 to ^0.7.44
    * @privateaim/server-http-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/server-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/server-realtime-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/server-telemetry-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/telemetry-kit bumped from ^0.8.42 to ^0.8.43

## [0.8.42](https://github.com/PrivateAIM/hub/compare/v0.8.41...v0.8.42) (2026-05-10)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/messenger-kit bumped from ^0.7.42 to ^0.7.43
    * @privateaim/server-http-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/server-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/server-realtime-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/server-telemetry-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/telemetry-kit bumped from ^0.8.41 to ^0.8.42

## [0.8.41](https://github.com/PrivateAIM/hub/compare/v0.8.40...v0.8.41) (2026-05-10)


### Features

* migrate to routup v5 with web API handlers ([#1587](https://github.com/PrivateAIM/hub/issues/1587)) ([01c5881](https://github.com/PrivateAIM/hub/commit/01c5881294c4a2768b4842b0ab3ce9bc1345f732))


### Bug Fixes

* **build:** add rootDir to service tsconfig.build.json files ([9128c63](https://github.com/PrivateAIM/hub/commit/9128c633160849e9ca20fcd165b64be80a004b64))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1589](https://github.com/PrivateAIM/hub/issues/1589)) ([3358afc](https://github.com/PrivateAIM/hub/commit/3358afc590f01884ac0f6c3faaa6ef9423e47422))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/messenger-kit bumped from ^0.7.41 to ^0.7.42
    * @privateaim/server-http-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/server-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/server-realtime-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/server-telemetry-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/telemetry-kit bumped from ^0.8.40 to ^0.8.41

## [0.8.40](https://github.com/PrivateAIM/hub/compare/v0.8.39...v0.8.40) (2026-04-29)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/messenger-kit bumped from ^0.7.40 to ^0.7.41
    * @privateaim/server-http-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/server-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/server-realtime-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/server-telemetry-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/telemetry-kit bumped from ^0.8.39 to ^0.8.40

## [0.8.39](https://github.com/PrivateAIM/hub/compare/v0.8.38...v0.8.39) (2026-04-29)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/messenger-kit bumped from ^0.7.39 to ^0.7.40
    * @privateaim/server-http-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/server-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/server-realtime-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/server-telemetry-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/telemetry-kit bumped from ^0.8.38 to ^0.8.39

## [0.8.38](https://github.com/PrivateAIM/hub/compare/v0.8.37...v0.8.38) (2026-04-23)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/messenger-kit bumped from ^0.7.38 to ^0.7.39
    * @privateaim/server-http-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/server-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/server-realtime-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/server-telemetry-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/telemetry-kit bumped from ^0.8.37 to ^0.8.38

## [0.8.37](https://github.com/PrivateAIM/hub/compare/v0.8.36...v0.8.37) (2026-04-22)


### Bug Fixes

* bump authup to v1.0.0-beta.36 ([76fb047](https://github.com/PrivateAIM/hub/commit/76fb047dfd551e4e3eddb23986693a19e68f8d3c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/messenger-kit bumped from ^0.7.37 to ^0.7.38
    * @privateaim/server-http-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/server-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/server-realtime-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/server-telemetry-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/telemetry-kit bumped from ^0.8.36 to ^0.8.37

## [0.8.36](https://github.com/PrivateAIM/hub/compare/v0.8.35...v0.8.36) (2026-04-21)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/messenger-kit bumped from ^0.7.36 to ^0.7.37
    * @privateaim/server-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/server-telemetry-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/server-http-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/server-realtime-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/telemetry-kit bumped from ^0.8.35 to ^0.8.36

## [0.8.35](https://github.com/PrivateAIM/hub/compare/v0.8.34...v0.8.35) (2026-04-19)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/messenger-kit bumped from ^0.7.35 to ^0.7.36
    * @privateaim/server-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/server-telemetry-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/server-http-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/server-realtime-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/telemetry-kit bumped from ^0.8.34 to ^0.8.35

## [0.8.34](https://github.com/PrivateAIM/hub/compare/v0.8.33...v0.8.34) (2026-04-16)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/messenger-kit bumped from ^0.7.34 to ^0.7.35
    * @privateaim/server-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/server-telemetry-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/server-http-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/server-realtime-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/telemetry-kit bumped from ^0.8.33 to ^0.8.34

## [0.8.33](https://github.com/PrivateAIM/hub/compare/v0.8.32...v0.8.33) (2026-04-16)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/messenger-kit bumped from ^0.7.33 to ^0.7.34
    * @privateaim/server-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/server-telemetry-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/server-http-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/server-realtime-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/telemetry-kit bumped from ^0.8.32 to ^0.8.33

## [0.8.32](https://github.com/PrivateAIM/hub/compare/v0.8.31...v0.8.32) (2026-04-16)


### Bug Fixes

* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.34 ([ab6e812](https://github.com/PrivateAIM/hub/commit/ab6e81246850e6378e364afaf036d4b4155b1673))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.35 and align admin pages ([a2d742e](https://github.com/PrivateAIM/hub/commit/a2d742e33638ddc577e44bfffcf85b2698579527))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/messenger-kit bumped from ^0.7.32 to ^0.7.33
    * @privateaim/server-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/server-telemetry-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/server-http-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/server-realtime-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/telemetry-kit bumped from ^0.8.31 to ^0.8.32

## [0.8.31](https://github.com/PrivateAIM/hub/compare/v0.8.30...v0.8.31) (2026-03-03)


### Bug Fixes

* passing tokenCreator to authorization middleware ([2d0e15a](https://github.com/PrivateAIM/hub/commit/2d0e15a34c445a5e444c5d7ea3c4b29196f287d9))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/messenger-kit bumped from ^0.7.31 to ^0.7.32
    * @privateaim/server-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/server-telemetry-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/server-http-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/server-realtime-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/telemetry-kit bumped from ^0.8.30 to ^0.8.31

## [0.8.30](https://github.com/PrivateAIM/hub/compare/v0.8.29...v0.8.30) (2026-03-02)


### Features

* support client identity for messenger/realtime communication ([#1464](https://github.com/PrivateAIM/hub/issues/1464)) ([5987458](https://github.com/PrivateAIM/hub/commit/59874581dbbc1101b79dd728b5786d5350074866))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.30 to ^0.7.31
    * @privateaim/server-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/server-telemetry-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/server-http-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/server-realtime-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/telemetry-kit bumped from ^0.8.29 to ^0.8.30

## [0.8.29](https://github.com/PrivateAIM/hub/compare/v0.8.28...v0.8.29) (2026-03-02)


### Features

* replace robot- with client-authentication/authorization ([#1445](https://github.com/PrivateAIM/hub/issues/1445)) ([f55dc66](https://github.com/PrivateAIM/hub/commit/f55dc668df66f6efa7a0bb2285c91b1d5f2ae9ef))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.29 to ^0.7.30
    * @privateaim/server-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/server-telemetry-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/server-http-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/server-realtime-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/telemetry-kit bumped from ^0.8.28 to ^0.8.29

## [0.8.28](https://github.com/PrivateAIM/hub/compare/v0.8.27...v0.8.28) (2026-02-26)


### Features

* database migration capabilities ([#1437](https://github.com/PrivateAIM/hub/issues/1437)) ([ada0c8c](https://github.com/PrivateAIM/hub/commit/ada0c8c82c50d7ff999c60d7d6b8a6aea10064f0))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 15 updates ([#1415](https://github.com/PrivateAIM/hub/issues/1415)) ([ae2e03c](https://github.com/PrivateAIM/hub/commit/ae2e03cea61aa74820128bc22039d5f23f51466f))
* **deps:** bump the minorandpatch group with 6 updates ([#1449](https://github.com/PrivateAIM/hub/issues/1449)) ([042a8f5](https://github.com/PrivateAIM/hub/commit/042a8f5444a826d4a2c450c3186e876c41cb5a2b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.28 to ^0.7.29
    * @privateaim/server-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/server-telemetry-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/server-http-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/server-realtime-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/telemetry-kit bumped from ^0.8.27 to ^0.8.28

## [0.8.27](https://github.com/PrivateAIM/hub/compare/v0.8.26...v0.8.27) (2026-02-12)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.27 to ^0.7.28
    * @privateaim/server-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/server-telemetry-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/server-http-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/server-realtime-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/telemetry-kit bumped from ^0.8.26 to ^0.8.27

## [0.8.26](https://github.com/PrivateAIM/hub/compare/v0.8.25...v0.8.26) (2026-02-11)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.26 to ^0.7.27
    * @privateaim/server-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/server-telemetry-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/server-http-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/server-realtime-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/telemetry-kit bumped from ^0.8.25 to ^0.8.26

## [0.8.25](https://github.com/PrivateAIM/hub/compare/v0.8.24...v0.8.25) (2026-02-09)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.25 to ^0.7.26
    * @privateaim/server-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/server-telemetry-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/server-http-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/server-realtime-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/telemetry-kit bumped from ^0.8.24 to ^0.8.25

## [0.8.24](https://github.com/PrivateAIM/hub/compare/v0.8.23...v0.8.24) (2026-02-09)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#1399](https://github.com/PrivateAIM/hub/issues/1399)) ([e14f030](https://github.com/PrivateAIM/hub/commit/e14f03035b67cdb0058ac6194a312ea24bbfb038))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.24 to ^0.7.25
    * @privateaim/server-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/server-telemetry-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/server-http-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/server-realtime-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/telemetry-kit bumped from ^0.8.23 to ^0.8.24

## [0.8.23](https://github.com/PrivateAIM/hub/compare/v0.8.22...v0.8.23) (2026-02-02)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 19 updates ([#1392](https://github.com/PrivateAIM/hub/issues/1392)) ([23060bf](https://github.com/PrivateAIM/hub/commit/23060bfce24100d17d4d83c7ee45ed6d85073c6b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.23 to ^0.7.24
    * @privateaim/server-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/server-telemetry-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/server-http-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/server-realtime-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/telemetry-kit bumped from ^0.8.22 to ^0.8.23

## [0.8.22](https://github.com/PrivateAIM/hub/compare/v0.8.21...v0.8.22) (2026-01-27)


### Features

* component caller(s) implementation ([#1295](https://github.com/PrivateAIM/hub/issues/1295)) ([3b21fe1](https://github.com/PrivateAIM/hub/commit/3b21fe1b2cf3d47332722578cff67359442d84eb))
* migrate to esm & replace jest with vitest ([#1368](https://github.com/PrivateAIM/hub/issues/1368)) ([5a4d9d1](https://github.com/PrivateAIM/hub/commit/5a4d9d1ce118f65740aa49caf948208eac299032))


### Bug Fixes

* **deps:** bump the majorprod group across 1 directory with 3 updates ([#1371](https://github.com/PrivateAIM/hub/issues/1371)) ([6cba140](https://github.com/PrivateAIM/hub/commit/6cba140f60b261f349968d294714f3b36badf084))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1343](https://github.com/PrivateAIM/hub/issues/1343)) ([015daa8](https://github.com/PrivateAIM/hub/commit/015daa8d7403b906eeb175d7ab83dd9df665dc6a))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1329](https://github.com/PrivateAIM/hub/issues/1329)) ([7b394da](https://github.com/PrivateAIM/hub/commit/7b394da159d8e52cc37fe489832307a234f3ddb0))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.22 to ^0.7.23
    * @privateaim/server-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/server-telemetry-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/server-http-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/server-realtime-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/telemetry-kit bumped from ^0.8.21 to ^0.8.22

## [0.8.21](https://github.com/PrivateAIM/hub/compare/v0.8.20...v0.8.21) (2025-11-04)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.21 to ^0.7.22
    * @privateaim/server-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/server-telemetry-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/server-http-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/server-realtime-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/telemetry-kit bumped from ^0.8.20 to ^0.8.21

## [0.8.20](https://github.com/PrivateAIM/hub/compare/v0.8.19...v0.8.20) (2025-10-29)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.20 to ^0.7.21
    * @privateaim/server-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/server-telemetry-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/server-http-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/server-realtime-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/telemetry-kit bumped from ^0.8.19 to ^0.8.20

## [0.8.19](https://github.com/PrivateAIM/hub/compare/v0.8.18...v0.8.19) (2025-09-24)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.19 to ^0.7.20
    * @privateaim/server-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/server-telemetry-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/server-http-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/server-realtime-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/telemetry-kit bumped from ^0.8.18 to ^0.8.19

## [0.8.18](https://github.com/PrivateAIM/hub/compare/v0.8.17...v0.8.18) (2025-09-16)


### Features

* use correct env name ([a4dd44d](https://github.com/PrivateAIM/hub/commit/a4dd44d5855788244518345455ba486c71861bae))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.18 to ^0.7.19
    * @privateaim/server-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/server-telemetry-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/server-http-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/server-realtime-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/telemetry-kit bumped from ^0.8.17 to ^0.8.18

## [0.8.17](https://github.com/PrivateAIM/hub/compare/v0.8.16...v0.8.17) (2025-09-01)


### Features

* enhance logger abstraction ([d3fdca6](https://github.com/PrivateAIM/hub/commit/d3fdca6c1c18daffb76cc053be2420560999ce52))
* explicit logger abstraction type ([3f25a77](https://github.com/PrivateAIM/hub/commit/3f25a77671304dc6102f4e35cc84b2d5ea773dcd))
* refactor domain event publisher & register amqp ([0f98ecf](https://github.com/PrivateAIM/hub/commit/0f98ecf3c24239d9050fd4a7c2e0bd6843cb3dc8))
* unified socket server creation flow ([#1172](https://github.com/PrivateAIM/hub/issues/1172)) ([1ae9835](https://github.com/PrivateAIM/hub/commit/1ae9835fcc45897347ac4bd255cce6cbf077b284))


### Bug Fixes

* check if amqp connection string is defined ([f6611c8](https://github.com/PrivateAIM/hub/commit/f6611c870f5f24fb1ff7e5ca539bbcff7884093b))
* set startup logs as debug message ([ba8895b](https://github.com/PrivateAIM/hub/commit/ba8895b9cf627cbaaf70ab5d1856e02da53854aa))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.17 to ^0.7.18
    * @privateaim/server-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/server-telemetry-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/server-http-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/server-realtime-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/telemetry-kit bumped from ^0.8.16 to ^0.8.17

## [0.8.16](https://github.com/PrivateAIM/hub/compare/v0.8.15...v0.8.16) (2025-08-26)


### Features

* merge server-core & server-core-realtime package ([5298c48](https://github.com/PrivateAIM/hub/commit/5298c48705aa3cc9a2a7ff9e452a8ae1b26e57d8))
* move log-store, loki setup etc. to telemetry service ([#1151](https://github.com/PrivateAIM/hub/issues/1151)) ([8b38b0e](https://github.com/PrivateAIM/hub/commit/8b38b0ee0fafafb121eb4efb0aaf548c27edcde4))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.16 to ^0.7.17
    * @privateaim/server-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/server-telemetry-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/server-http-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/server-realtime-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/telemetry-kit bumped from ^0.8.15 to ^0.8.16

## [0.8.15](https://github.com/PrivateAIM/hub/compare/v0.8.14...v0.8.15) (2025-07-30)


### Features

* explicitly enable middlewares ([dcb95e1](https://github.com/PrivateAIM/hub/commit/dcb95e1c5750f4119977d12fb4a0a74c1a8424c8))
* migrated to authup v1.0.0-beta.27 ([f96db78](https://github.com/PrivateAIM/hub/commit/f96db782a5b74e3aa8ab1ada270af770f3c92631))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.15 to ^0.7.16
    * @privateaim/server-kit bumped from ^0.8.14 to ^0.8.15
    * @privateaim/server-http-kit bumped from ^0.8.14 to ^0.8.15
    * @privateaim/server-realtime-kit bumped from ^0.8.14 to ^0.8.15

## [0.8.14](https://github.com/PrivateAIM/hub/compare/v0.8.13...v0.8.14) (2025-07-10)


### Features

* **messenger:** mount default middlewares ([d7ede75](https://github.com/PrivateAIM/hub/commit/d7ede752688b73a43bb9ca99557ffb17e9594cc1))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 19 updates ([#1099](https://github.com/PrivateAIM/hub/issues/1099)) ([30b0ab6](https://github.com/PrivateAIM/hub/commit/30b0ab6b748b287380eb84ac0c8aae4ee22e0be7))
* **deps:** bump the minorandpatch group across 1 directory with 24 updates ([#1084](https://github.com/PrivateAIM/hub/issues/1084)) ([92a3f43](https://github.com/PrivateAIM/hub/commit/92a3f43eb47795a7fff756939a036f2e771bd3cd))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.14 to ^0.7.15
    * @privateaim/server-kit bumped from ^0.8.13 to ^0.8.14
    * @privateaim/server-http-kit bumped from ^0.8.13 to ^0.8.14
    * @privateaim/server-realtime-kit bumped from ^0.8.13 to ^0.8.14

## [0.8.13](https://github.com/PrivateAIM/hub/compare/v0.8.12...v0.8.13) (2025-05-05)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.13 to ^0.7.14
    * @privateaim/server-kit bumped from ^0.8.12 to ^0.8.13
    * @privateaim/server-realtime-kit bumped from ^0.8.12 to ^0.8.13

## [0.8.12](https://github.com/PrivateAIM/hub/compare/v0.8.11...v0.8.12) (2025-04-25)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.12 to ^0.7.13
    * @privateaim/server-kit bumped from ^0.8.11 to ^0.8.12
    * @privateaim/server-realtime-kit bumped from ^0.8.11 to ^0.8.12

## [0.8.11](https://github.com/PrivateAIM/hub/compare/v0.8.10...v0.8.11) (2025-04-24)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.11 to ^0.7.12
    * @privateaim/server-kit bumped from ^0.8.10 to ^0.8.11
    * @privateaim/server-realtime-kit bumped from ^0.8.10 to ^0.8.11

## [0.8.10](https://github.com/PrivateAIM/hub/compare/v0.8.9...v0.8.10) (2025-04-23)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.10 to ^0.7.11
    * @privateaim/server-kit bumped from ^0.8.9 to ^0.8.10
    * @privateaim/server-realtime-kit bumped from ^0.8.9 to ^0.8.10

## [0.8.9](https://github.com/PrivateAIM/hub/compare/v0.8.8...v0.8.9) (2025-04-17)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.9 to ^0.7.10
    * @privateaim/server-kit bumped from ^0.8.8 to ^0.8.9
    * @privateaim/server-realtime-kit bumped from ^0.8.8 to ^0.8.9

## [0.8.8](https://github.com/PrivateAIM/hub/compare/v0.8.7...v0.8.8) (2025-04-15)


### Features

* enhance logging in messenger service ([ac4304b](https://github.com/PrivateAIM/hub/commit/ac4304bc5bf1f456b48605bf21a80f584c930341))
* migrated to authup v1.0.0-beta.25 ([a5f6b65](https://github.com/PrivateAIM/hub/commit/a5f6b65499ee3a8c4b4bbdcda47979fa73ee5c48))
* reusable client authentication hook ([0a608cd](https://github.com/PrivateAIM/hub/commit/0a608cd94984314166c15fa11684e022b5ceb53e))


### Bug Fixes

* **deps:** bump dotenv from 16.4.7 to 16.5.0 in the minorandpatch group ([#1028](https://github.com/PrivateAIM/hub/issues/1028)) ([181ae0f](https://github.com/PrivateAIM/hub/commit/181ae0f6cfab14df972f0ab4a6cfb41afe244038))
* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#1019](https://github.com/PrivateAIM/hub/issues/1019)) ([a82d65d](https://github.com/PrivateAIM/hub/commit/a82d65da5e08edce3d97e7432c22d8a028853217))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.8 to ^0.7.9
    * @privateaim/server-kit bumped from ^0.8.7 to ^0.8.8
    * @privateaim/server-realtime-kit bumped from ^0.8.7 to ^0.8.8

## [0.8.7](https://github.com/PrivateAIM/hub/compare/v0.8.6...v0.8.7) (2025-03-12)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.7 to ^0.7.8
    * @privateaim/server-kit bumped from ^0.8.6 to ^0.8.7
    * @privateaim/server-realtime-kit bumped from ^0.8.6 to ^0.8.7

## [0.8.6](https://github.com/PrivateAIM/hub/compare/v0.8.5...v0.8.6) (2025-03-04)


### Features

* validate client-to-server messaging message ([a37cbc4](https://github.com/PrivateAIM/hub/commit/a37cbc4582ac66190aa4aad9a78aca58d34526f4))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.6 to ^0.7.7
    * @privateaim/server-kit bumped from ^0.8.5 to ^0.8.6
    * @privateaim/server-realtime-kit bumped from ^0.8.5 to ^0.8.6

## [0.8.5](https://github.com/PrivateAIM/hub/compare/v0.8.4...v0.8.5) (2025-01-22)


### Features

* refactoring of master-image workflow ([#845](https://github.com/PrivateAIM/hub/issues/845)) ([7d2b866](https://github.com/PrivateAIM/hub/commit/7d2b8662b24dcf411d3ae8232152fecf53167382))


### Bug Fixes

* **deps:** bump @authup/core-kit from 1.0.0-beta.22 to 1.0.0-beta.23 ([#896](https://github.com/PrivateAIM/hub/issues/896)) ([e0dcfed](https://github.com/PrivateAIM/hub/commit/e0dcfed47320bd53fadbca11a05ca677ed0ef7ff))
* **deps:** bump @authup/kit from 1.0.0-beta.22 to 1.0.0-beta.23 ([#901](https://github.com/PrivateAIM/hub/issues/901)) ([00a447c](https://github.com/PrivateAIM/hub/commit/00a447ce40ab17b67b0809b41c4233e424303a7c))
* **deps:** bump authup to v1.0.0-beta.24 ([#963](https://github.com/PrivateAIM/hub/issues/963)) ([90c40c0](https://github.com/PrivateAIM/hub/commit/90c40c0d55018557ee8bb381aad7e3cfbcd29b83))
* **deps:** bump socket.io from 4.8.0 to 4.8.1 ([#846](https://github.com/PrivateAIM/hub/issues/846)) ([ede8fb8](https://github.com/PrivateAIM/hub/commit/ede8fb866bcf0ac493c548ae5b70c738978b912a))
* **deps:** bump the minorandpatch group across 1 directory with 31 updates ([#945](https://github.com/PrivateAIM/hub/issues/945)) ([448e9b8](https://github.com/PrivateAIM/hub/commit/448e9b86bf80f83c4aa8bb32ee0a75190a1d5cb8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.5 to ^0.7.6
    * @privateaim/server-kit bumped from ^0.8.4 to ^0.8.5
    * @privateaim/server-realtime-kit bumped from ^0.8.4 to ^0.8.5

## [0.8.4](https://github.com/PrivateAIM/hub/compare/v0.8.3...v0.8.4) (2024-10-24)


### Features

* bump authup & implement async policy & permission evaluation ([#807](https://github.com/PrivateAIM/hub/issues/807)) ([d065562](https://github.com/PrivateAIM/hub/commit/d065562585076e26553ad5a39f4a5789f7e18f24))
* bump authup & vuecs packages + refactored navigation ([c4db8d5](https://github.com/PrivateAIM/hub/commit/c4db8d51588b3d701815e2ba2f9b80e594f3663f))


### Bug Fixes

* **deps:** bump socket.io from 4.7.5 to 4.8.0 ([#800](https://github.com/PrivateAIM/hub/issues/800)) ([2f05947](https://github.com/PrivateAIM/hub/commit/2f05947e33a9e6a97cd7a49853e49e171004dfd3))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.4 to ^0.7.5
    * @privateaim/server-kit bumped from ^0.8.3 to ^0.8.4
    * @privateaim/server-realtime-kit bumped from ^0.8.3 to ^0.8.4

## [0.8.3](https://github.com/PrivateAIM/hub/compare/v0.8.2...v0.8.3) (2024-09-19)


### Bug Fixes

* **deps:** bump routup from 4.0.0 to 4.0.1 ([#754](https://github.com/PrivateAIM/hub/issues/754)) ([beaf196](https://github.com/PrivateAIM/hub/commit/beaf196efdcab56695622a164b88eb4024848703))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.3 to ^0.7.4
    * @privateaim/server-kit bumped from ^0.8.2 to ^0.8.3
    * @privateaim/server-realtime-kit bumped from ^0.8.2 to ^0.8.3

## [0.8.2](https://github.com/PrivateAIM/hub/compare/v0.8.1...v0.8.2) (2024-08-28)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.2 to ^0.7.3
    * @privateaim/server-kit bumped from ^0.8.1 to ^0.8.2
    * @privateaim/server-realtime-kit bumped from ^0.8.1 to ^0.8.2

## [0.8.1](https://github.com/PrivateAIM/hub/compare/v0.8.0...v0.8.1) (2024-08-19)


### Bug Fixes

* add transaction logs between parties ([514d722](https://github.com/PrivateAIM/hub/commit/514d722172807db9e68bbc19508391d3251dc565))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.1 to ^0.7.2
    * @privateaim/server-kit bumped from ^0.8.0 to ^0.8.1
    * @privateaim/server-realtime-kit bumped from ^0.8.0 to ^0.8.1

## [0.8.0](https://github.com/PrivateAIM/hub/compare/v0.7.0...v0.8.0) (2024-07-02)


### Bug Fixes

* **deps:** bump authup to v1.0.0.beta-19 ([3410786](https://github.com/PrivateAIM/hub/commit/34107860d7f810cea7b2024b0f303cd70d32a5fe))
* **deps:** bump routup to v4.x ([787bb7c](https://github.com/PrivateAIM/hub/commit/787bb7cb6951f32fed29ac77467dcdec76683672))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.7.0 to ^0.7.1
    * @privateaim/server-kit bumped from ^0.7.0 to ^0.8.0
    * @privateaim/server-realtime-kit bumped from ^0.7.0 to ^0.8.0

## [0.7.0](https://github.com/PrivateAIM/hub/compare/v0.6.0...v0.7.0) (2024-06-26)


### Features

* enhance configure and socket-server creation ([05e69dd](https://github.com/PrivateAIM/hub/commit/05e69dd7a5eb67ee4c72f66836750e91715250d4))
* migrated to authup version v1.0.0-beta.18 ([06928f6](https://github.com/PrivateAIM/hub/commit/06928f681120b423f962a7869f8f6b12708d3047))
* realtime library/service split ([#474](https://github.com/PrivateAIM/hub/issues/474)) ([43c2dfa](https://github.com/PrivateAIM/hub/commit/43c2dfad654cc61ca9784914cbad56c684434088))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.6.0 to ^0.7.0
    * @privateaim/server-kit bumped from ^0.6.0 to ^0.7.0
    * @privateaim/server-realtime-kit bumped from ^0.6.0 to ^0.7.0

## [0.6.0](https://github.com/PrivateAIM/hub/compare/server-messenger-v0.5.0...server-messenger-v0.6.0) (2024-06-25)


### Features

* migrated to authup version v1.0.0-beta.18 ([06928f6](https://github.com/PrivateAIM/hub/commit/06928f681120b423f962a7869f8f6b12708d3047))
* realtime library/service split ([#474](https://github.com/PrivateAIM/hub/issues/474)) ([43c2dfa](https://github.com/PrivateAIM/hub/commit/43c2dfad654cc61ca9784914cbad56c684434088))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @privateaim/messenger-kit bumped from ^0.5.0 to ^0.6.0
    * @privateaim/server-kit bumped from ^0.5.0 to ^0.6.0
    * @privateaim/server-realtime-kit bumped from ^0.5.0 to ^0.6.0
