# Changelog

## [0.28.0](https://github.com/PrivateAIM/hub/compare/v0.27.1...v0.28.0) (2026-12-31)


### ⚠ BREAKING CHANGES

* **server-core:** fix the analysis execution status and add filters ([#2229](https://github.com/PrivateAIM/hub/issues/2229))

### Features

* adopt authup beta.83 with field-level read policies ([#2209](https://github.com/PrivateAIM/hub/issues/2209)) ([02afcc2](https://github.com/PrivateAIM/hub/commit/02afcc2e1315ec6d4d9d8e2029b22f0b69d0b666))
* **client-ui:** add a dashboard and redesign the project pages ([#2230](https://github.com/PrivateAIM/hub/issues/2230)) ([4c34fab](https://github.com/PrivateAIM/hub/commit/4c34fab5b51c6c1fcec2c0220262824caa5c41ee))
* count projects by approval and complete the status colours and tabs ([#2231](https://github.com/PrivateAIM/hub/issues/2231)) ([5e03d7c](https://github.com/PrivateAIM/hub/commit/5e03d7cea57d9358caa42b8defbe2ba5ee5b1403))
* separate the registry project secret from managing registries ([#2216](https://github.com/PrivateAIM/hub/issues/2216)) ([a3880aa](https://github.com/PrivateAIM/hub/commit/a3880aad9f4ac8ee5b432a08a625d66c4bca3817))
* **server-core:** fix the analysis execution status and add filters ([#2229](https://github.com/PrivateAIM/hub/issues/2229)) ([1b1ba24](https://github.com/PrivateAIM/hub/commit/1b1ba24c7a0aa7835f7b0430826499cb67f9dcbd))


### Bug Fixes

* **client-ui:** let registry project managers use the registry pages ([#2213](https://github.com/PrivateAIM/hub/issues/2213)) ([7e4e342](https://github.com/PrivateAIM/hub/commit/7e4e34207b42b3dc798f611f9608422b4ec6ca95)), refs [#2193](https://github.com/PrivateAIM/hub/issues/2193)
* **deps:** bump the minorandpatch group with 2 updates ([#2239](https://github.com/PrivateAIM/hub/issues/2239)) ([d716672](https://github.com/PrivateAIM/hub/commit/d7166724732b0da1d5bffc626685ce8bc2defde6))
* require a grant reaching every realm to manage registries and master images ([#2191](https://github.com/PrivateAIM/hub/issues/2191)) ([91def77](https://github.com/PrivateAIM/hub/commit/91def779dd9a845a917353ac625649efd5372a65))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/core-kit bumped from ^0.27.1 to ^0.28.0
    * @privateaim/core-realtime-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/kit bumped from ^0.27.1 to ^0.28.0
    * @privateaim/storage-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/telemetry-kit bumped from ^0.27.1 to ^0.27.2
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/core-kit bumped from ^0.27.1 to ^0.28.0
    * @privateaim/kit bumped from ^0.27.1 to ^0.28.0
    * @privateaim/storage-kit bumped from ^0.27.1 to ^0.27.2
    * @privateaim/telemetry-kit bumped from ^0.27.1 to ^0.27.2

## [0.27.1](https://github.com/PrivateAIM/hub/compare/v0.27.0...v0.27.1) (2026-12-21)


### Features

* let participants read the events of an analysis ([#2185](https://github.com/PrivateAIM/hub/issues/2185)) ([174637e](https://github.com/PrivateAIM/hub/commit/174637ecf0097437b2b474fdff6b20cb98179605))


### Bug Fixes

* show analysis write controls only where the grant reaches the analysis' realm ([363a2cd](https://github.com/PrivateAIM/hub/commit/363a2cd5560d1e093d3413c6a8670ecd77fd8874))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/core-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/core-realtime-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/storage-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/telemetry-kit bumped from ^0.27.0 to ^0.27.1
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/core-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/storage-kit bumped from ^0.27.0 to ^0.27.1
    * @privateaim/telemetry-kit bumped from ^0.27.0 to ^0.27.1

## [0.27.0](https://github.com/PrivateAIM/hub/compare/v0.24.3...v0.27.0) (2026-12-21)


### ⚠ BREAKING CHANGES

* **server-core:** GET /analysis-node-events, the AnalysisNodeEvent type and client.analysisNodeEvent are removed.

### Features

* adopt upstream features of rapiq, typeorm-extension, vuecs and authup ([#2184](https://github.com/PrivateAIM/hub/issues/2184)) ([bbace5f](https://github.com/PrivateAIM/hub/commit/bbace5f9330020d3dfd2f2348072f0520f340b6f))
* **server-core:** remove analysis node events ([#2174](https://github.com/PrivateAIM/hub/issues/2174)) ([9b0ec9d](https://github.com/PrivateAIM/hub/commit/9b0ec9d040d64c55b345e014823cb7ab90729e08))


### Bug Fixes

* **deps:** bump all dependencies ([#2182](https://github.com/PrivateAIM/hub/issues/2182)) ([1285591](https://github.com/PrivateAIM/hub/commit/12855918c8610651c09227e705420ec808c484ec))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/core-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/core-realtime-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/storage-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/telemetry-kit bumped from ^0.24.3 to ^0.27.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/core-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/storage-kit bumped from ^0.24.3 to ^0.27.0
    * @privateaim/telemetry-kit bumped from ^0.24.3 to ^0.27.0

## [0.24.3](https://github.com/PrivateAIM/hub/compare/v0.24.2...v0.24.3) (2026-12-17)


### Bug Fixes

* **deps:** bump authup to v1.0.0-beta.80 ([#2171](https://github.com/PrivateAIM/hub/issues/2171)) ([cc199f7](https://github.com/PrivateAIM/hub/commit/cc199f7eba2af5f8aca226fa12398540abb4a752))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/core-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/core-realtime-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/storage-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/telemetry-kit bumped from ^0.24.2 to ^0.24.3
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/core-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/storage-kit bumped from ^0.24.2 to ^0.24.3
    * @privateaim/telemetry-kit bumped from ^0.24.2 to ^0.24.3

## [0.24.2](https://github.com/PrivateAIM/hub/compare/v0.24.1...v0.24.2) (2026-12-17)


### Bug Fixes

* **client-vue:** keep the page when a realtime connection is refused ([297140b](https://github.com/PrivateAIM/hub/commit/297140bedc7a1bd380b44bf39155d7d46b34bc1c))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/core-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/core-realtime-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/storage-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/telemetry-kit bumped from ^0.24.1 to ^0.24.2
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/core-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/storage-kit bumped from ^0.24.1 to ^0.24.2
    * @privateaim/telemetry-kit bumped from ^0.24.1 to ^0.24.2

## [0.24.1](https://github.com/PrivateAIM/hub/compare/v0.24.0...v0.24.1) (2026-12-15)


### Features

* **client-ui:** align lists, forms and navigation with authup's console ([#2154](https://github.com/PrivateAIM/hub/issues/2154)) ([9d8f527](https://github.com/PrivateAIM/hub/commit/9d8f527398057ac277c65d49fa7b0acc989678f6))
* event references and statistics ([#2158](https://github.com/PrivateAIM/hub/issues/2158)) ([3344f68](https://github.com/PrivateAIM/hub/commit/3344f689b4794865f56ef36cf285d770c0cad6a5))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/core-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/core-realtime-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/storage-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/telemetry-kit bumped from ^0.24.0 to ^0.24.1
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/core-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/storage-kit bumped from ^0.24.0 to ^0.24.1
    * @privateaim/telemetry-kit bumped from ^0.24.0 to ^0.24.1

## [0.24.0](https://github.com/PrivateAIM/hub/compare/v0.23.0...v0.24.0) (2026-12-15)


### Features

* add ValidationError, show stopped nodes, escalate stuck TEMP sweeps ([#2137](https://github.com/PrivateAIM/hub/issues/2137)) ([e74239f](https://github.com/PrivateAIM/hub/commit/e74239f8b9404ade62bac166912defe1368df9c3)), refs [#2136](https://github.com/PrivateAIM/hub/issues/2136)
* adopt tar, typeorm-extension, envix, authup, rapiq, nuxt and vuecs features ([#2150](https://github.com/PrivateAIM/hub/issues/2150)) ([afccfb0](https://github.com/PrivateAIM/hub/commit/afccfb0f972707e1efa44a2b230aa1a7f27f4add))


### Bug Fixes

* **deps:** bump dependencies to authup beta.79, vuecs 4, validup 3 and rapiq 2.12 ([#2147](https://github.com/PrivateAIM/hub/issues/2147)) ([25e5184](https://github.com/PrivateAIM/hub/commit/25e5184925db5ceab37bca42f1585590b96aede4))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/core-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/core-realtime-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/storage-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/telemetry-kit bumped from ^0.23.0 to ^0.24.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/core-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/storage-kit bumped from ^0.23.0 to ^0.24.0
    * @privateaim/telemetry-kit bumped from ^0.23.0 to ^0.24.0

## [0.23.0](https://github.com/PrivateAIM/hub/compare/v0.21.2...v0.23.0) (2026-12-09)


### Features

* **client-vue:** show only time and level log columns by default, add channel column ([242c7af](https://github.com/PrivateAIM/hub/commit/242c7af807984c43a3dba3cb963bcfa0f7a03dbe))
* **client-vue:** show outgoing and incoming projects as tables with node avatars ([#2103](https://github.com/PrivateAIM/hub/issues/2103)) ([8b6aebd](https://github.com/PrivateAIM/hub/commit/8b6aebd8ea27765bd428644068fb0a31a2bd4314))
* **client-vue:** sort the project tables by their column headers ([#2104](https://github.com/PrivateAIM/hub/issues/2104)) ([ebbb4d4](https://github.com/PrivateAIM/hub/commit/ebbb4d4c29c06330e754f22b308811b64d5211e7))


### Bug Fixes

* **client-vue:** keep the active search when a project table changes its sort ([#2105](https://github.com/PrivateAIM/hub/issues/2105)) ([f9844b2](https://github.com/PrivateAIM/hub/commit/f9844b244170e57fb68441d67b68c2694a01a6e3))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.22.0 to ^0.23.0
    * @privateaim/core-kit bumped from ^0.22.0 to ^0.23.0
    * @privateaim/core-realtime-kit bumped from ^0.20.0 to ^0.23.0
    * @privateaim/kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/storage-kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/telemetry-kit bumped from ^0.21.2 to ^0.23.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.22.0 to ^0.23.0
    * @privateaim/core-kit bumped from ^0.22.0 to ^0.23.0
    * @privateaim/kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/storage-kit bumped from ^0.21.2 to ^0.23.0
    * @privateaim/telemetry-kit bumped from ^0.21.2 to ^0.23.0

## [0.21.2](https://github.com/PrivateAIM/hub/compare/v0.21.1...v0.21.2) (2026-12-04)


### Features

* adopt docken, routup, rapiq, vuecs and hapic upstream features ([#2092](https://github.com/PrivateAIM/hub/issues/2092)) ([308a8f7](https://github.com/PrivateAIM/hub/commit/308a8f779a9b16bff7e9823f5800667ae457b9b1))
* **client-vue:** share one log view with filters, columns and entry details ([#2096](https://github.com/PrivateAIM/hub/issues/2096)) ([8fd49aa](https://github.com/PrivateAIM/hub/commit/8fd49aa0044ba93821af15a9f34dd4df96e34c87))
* **client-vue:** show only time and level log columns by default, add channel column ([242c7af](https://github.com/PrivateAIM/hub/commit/242c7af807984c43a3dba3cb963bcfa0f7a03dbe))
* **client-vue:** show outgoing and incoming projects as tables with node avatars ([#2103](https://github.com/PrivateAIM/hub/issues/2103)) ([8b6aebd](https://github.com/PrivateAIM/hub/commit/8b6aebd8ea27765bd428644068fb0a31a2bd4314))
* **client-vue:** sort the project tables by their column headers ([#2104](https://github.com/PrivateAIM/hub/issues/2104)) ([ebbb4d4](https://github.com/PrivateAIM/hub/commit/ebbb4d4c29c06330e754f22b308811b64d5211e7))


### Bug Fixes

* **client-vue:** keep the active search when a project table changes its sort ([#2105](https://github.com/PrivateAIM/hub/issues/2105)) ([f9844b2](https://github.com/PrivateAIM/hub/commit/f9844b244170e57fb68441d67b68c2694a01a6e3))
* **client-vue:** keep the layout of multi-line log messages ([#2093](https://github.com/PrivateAIM/hub/issues/2093)) ([a3c2b09](https://github.com/PrivateAIM/hub/commit/a3c2b09c6d89c5ee4d734fde104a1c3eb6b5f8e5))
* **client-vue:** render every log message in one monospace face at full size ([44dc535](https://github.com/PrivateAIM/hub/commit/44dc5356200879f7abe7a9429f4271b1d0b62937))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#2097](https://github.com/PrivateAIM/hub/issues/2097)) ([53c6333](https://github.com/PrivateAIM/hub/commit/53c6333e893564d1bc3c8387699c574962dabfb3))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.21.1 to ^0.22.0
    * @privateaim/core-kit bumped from ^0.21.1 to ^0.22.0
    * @privateaim/core-realtime-kit bumped from ^0.20.1 to ^0.20.0
    * @privateaim/kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/storage-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/telemetry-kit bumped from ^0.21.1 to ^0.21.2
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.21.1 to ^0.22.0
    * @privateaim/core-kit bumped from ^0.21.1 to ^0.22.0
    * @privateaim/kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/storage-kit bumped from ^0.21.1 to ^0.21.2
    * @privateaim/telemetry-kit bumped from ^0.21.1 to ^0.21.2

## [0.21.1](https://github.com/PrivateAIM/hub/compare/v0.21.0...v0.21.1) (2026-12-03)


### Features

* adopt docken, routup, rapiq, vuecs and hapic upstream features ([#2092](https://github.com/PrivateAIM/hub/issues/2092)) ([308a8f7](https://github.com/PrivateAIM/hub/commit/308a8f779a9b16bff7e9823f5800667ae457b9b1))
* **client-vue:** share one log view with filters, columns and entry details ([#2096](https://github.com/PrivateAIM/hub/issues/2096)) ([8fd49aa](https://github.com/PrivateAIM/hub/commit/8fd49aa0044ba93821af15a9f34dd4df96e34c87))


### Bug Fixes

* **client-vue:** keep the layout of multi-line log messages ([#2093](https://github.com/PrivateAIM/hub/issues/2093)) ([a3c2b09](https://github.com/PrivateAIM/hub/commit/a3c2b09c6d89c5ee4d734fde104a1c3eb6b5f8e5))
* **client-vue:** render every log message in one monospace face at full size ([44dc535](https://github.com/PrivateAIM/hub/commit/44dc5356200879f7abe7a9429f4271b1d0b62937))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#2097](https://github.com/PrivateAIM/hub/issues/2097)) ([53c6333](https://github.com/PrivateAIM/hub/commit/53c6333e893564d1bc3c8387699c574962dabfb3))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/core-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/core-realtime-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/storage-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/telemetry-kit bumped from ^0.21.0 to ^0.21.1
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/core-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/storage-kit bumped from ^0.21.0 to ^0.21.1
    * @privateaim/telemetry-kit bumped from ^0.21.0 to ^0.21.1

## [0.21.0](https://github.com/PrivateAIM/hub/compare/v0.20.1...v0.21.0) (2026-12-01)


### ⚠ BREAKING CHANGES

* @privateaim/core-http-kit and @privateaim/messenger-http-kit no longer export isClientError or isClientErrorWithStatusCode; import them from hapic.
* core-http-kit, storage-kit and telemetry-kit no longer export BaseAPIContext; their API classes extend hapic's BaseAPI.
* requires Authup 1.0.0-beta.75. The provisioned token exchange capability value has to list bucketFile; see the deployment configuration guide for the rollout order.
* All workspaces and service deployments now require Node.js >=26.0.0.
* Node.js >=24.0.0 is required. Import forwarded error helpers from @ebec/core, theme helpers from @authup/client-web-kit-theme, and permission evaluator test helpers from @authup/server-test-kit instead of the PrivateAIM barrels.
* assertRecordReach, reachesRecord, hasUnboundedReach, holdsPermission, isPermissionDenial, buildRecordPolicyData and RecordReach are removed from @privateaim/server-kit. The server-test-kit actor fakes deny with authup's PermissionError instead of PermissionDeniedError.
* createMasterRealmActor and createNonMasterRealmActor are removed from @privateaim/server-test-kit (use createAllowAllActor / createScopedActor). hasUnboundedReach and assertRecordReach take Pick<ActorContext, 'permissionEvaluator'>. Master-realm clients without unbounded grants are no longer exempt from rate limiting or admitted to foreign realm namespaces.
* server-kit no longer exports Cache, CacheModule, CacheInjectionKey, CACHE_MODULE_NAME, buildCacheKey, CacheAdapter, MemoryCacheAdapter, RedisCacheAdapter, CacheSetOptions, CacheClearOptions or CacheKeyBuildOptions, and BaseApplicationBuilder.withCache() is gone.
* reading analysis logs needs an analysis read permission and an approved node or the grant's reach; reading a node's logs needs analysis_update or analysis_approve; deleting logs needs analysis_update through the grant, not through taking part as a node.
* these endpoints now need `analysis_read` (or an analysis write permission) and are narrowed to reach. Downloading or listing result files needs `analysis_result_read`; grant it to roles that read results.
* the analysis field buildNodesValid is renamed to distributionNodesValid. Approving an analysis node before its analysis is built answers 400.
* reading nodes, master images, master image groups, registries and registry projects requires the new *_read permissions, and event_read is now realm-scoped. Provision the names in Authup before upgrading, grant them to user roles, and grant node_read to existing node clients. See docs/src/guide/deployment/configuration.md.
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

### Features

* add aggregation column nodes_approved + build_nodes_valid ([#1308](https://github.com/PrivateAIM/hub/issues/1308)) ([2ef0d57](https://github.com/PrivateAIM/hub/commit/2ef0d5701c66b6f4b45a162c7b9413efd8764d1f))
* add storage capability tokens for analysis buckets ([#2017](https://github.com/PrivateAIM/hub/issues/2017)) ([55142a8](https://github.com/PrivateAIM/hub/commit/55142a8fe2f4ceb1f732d6364e505d08e52c4632))
* adopt authup 1.0.0-beta.70 ([#1970](https://github.com/PrivateAIM/hub/issues/1970)) ([5cdba0f](https://github.com/PrivateAIM/hub/commit/5cdba0f8c1b5762b22c3808f21a9055f4d70531a))
* adopt hapic and routup features, keep plugin error statuses, handle aborts ([#2033](https://github.com/PrivateAIM/hub/issues/2033)) ([d702cee](https://github.com/PrivateAIM/hub/commit/d702cee7250ef0aa80f4b9b495e3d38d1e94b8fa))
* analysis storage manager component + http endpoint integration ([#1401](https://github.com/PrivateAIM/hub/issues/1401)) ([3ee2e02](https://github.com/PrivateAIM/hub/commit/3ee2e025c725fdafe3359fe502bc05a1757b81f2))
* analysis-distributor  ([#1285](https://github.com/PrivateAIM/hub/issues/1285)) ([5da60be](https://github.com/PrivateAIM/hub/commit/5da60be91c4ae27ea16369b5d7e3d09782118826))
* **analysis:** auto-generate url-friendly name and add display_name ([#1656](https://github.com/PrivateAIM/hub/issues/1656)) ([2d56b10](https://github.com/PrivateAIM/hub/commit/2d56b10f56c590a92f4f8f20a170269ea54d6619))
* authup beta.75, camelCase capability types, per-row post reads ([#2023](https://github.com/PrivateAIM/hub/issues/2023)) ([9dabc2b](https://github.com/PrivateAIM/hub/commit/9dabc2b951b0617194b1b1cecfc9a57826947cb8))
* authup beta.76, outbound timeouts, health probes and one-read post decisions ([#2026](https://github.com/PrivateAIM/hub/issues/2026)) ([3d27fe6](https://github.com/PrivateAIM/hub/commit/3d27fe670dd7c25423ded2c131220a5c64f54ac7))
* **auth:** upgrade Authup to beta.68 and use its authorization catalog ([#1903](https://github.com/PrivateAIM/hub/issues/1903)) ([f7e0baa](https://github.com/PrivateAIM/hub/commit/f7e0baa3848f586fd642fe4622574a771b5bafaa))
* back every queryable key with a real index and gate schema drift ([#1873](https://github.com/PrivateAIM/hub/issues/1873)) ([cdf83ce](https://github.com/PrivateAIM/hub/commit/cdf83ce24f4c58a247ae461cb80905261a409754))
* bucket uniqueness, transient worker retries, queue-only registry dispatch, dead routings and cache removal ([#1962](https://github.com/PrivateAIM/hub/issues/1962)) ([f9568e3](https://github.com/PrivateAIM/hub/commit/f9568e38374e0b56185d6b3b6d674e81edd49b6f))
* bucket-file aggregation with analysis-bucket-file management ([#1324](https://github.com/PrivateAIM/hub/issues/1324)) ([00d5aa8](https://github.com/PrivateAIM/hub/commit/00d5aa8bc16a66d7a761ef60b2b4ec27983e5c9a))
* build/push progress analysis & master images ([#1345](https://github.com/PrivateAIM/hub/issues/1345)) ([ca9919f](https://github.com/PrivateAIM/hub/commit/ca9919f92e05a4f407dc8bb849c971068522e53e))
* bump authup to 1.0.0-beta.77 and adopt new upstream features ([#2063](https://github.com/PrivateAIM/hub/issues/2063)) ([39985d0](https://github.com/PrivateAIM/hub/commit/39985d0c00bbff785bb4467eccbd36934b7fc22e))
* check handlers for analysis building and distribution ([#1318](https://github.com/PrivateAIM/hub/issues/1318)) ([a43ba20](https://github.com/PrivateAIM/hub/commit/a43ba203223ee5ffc00e63c3ff1d8829970590b2))
* **client-ui:** add analysis settings tab to edit name and display_name ([#1658](https://github.com/PrivateAIM/hub/issues/1658)) ([58b337a](https://github.com/PrivateAIM/hub/commit/58b337a19ce92da0c089e6aa7ed2a3c988c17d71))
* **client-ui:** modernize @vuecs/@authup/hapic stack & retire Bootstrap-compat layer ([#1726](https://github.com/PrivateAIM/hub/issues/1726)) ([dc47bf7](https://github.com/PrivateAIM/hub/commit/dc47bf79ad0abac55191c33297f1539d52527188))
* **client-vue,client-ui:** hand server-rendered data to the client instead of fetching it twice ([#1870](https://github.com/PrivateAIM/hub/issues/1870)) ([d71b19c](https://github.com/PrivateAIM/hub/commit/d71b19c173d94fa369b40eec9861456f4edc531e))
* **client-vue:** auto-refresh analysis and node logs with countdown ([#1659](https://github.com/PrivateAIM/hub/issues/1659)) ([e195231](https://github.com/PrivateAIM/hub/commit/e195231d43637403e55c9177da5c57d7c8483c4e))
* **client-vue:** confirm destructive delete & assignment removal via AlertDialog ([#1735](https://github.com/PrivateAIM/hub/issues/1735)) ([9d62aa3](https://github.com/PrivateAIM/hub/commit/9d62aa319694c1ff1717e83be4f75e7187f3a946))
* **client-vue:** redesign bucket file upload with drag-and-drop dropzone ([#1681](https://github.com/PrivateAIM/hub/issues/1681)) ([d682e31](https://github.com/PrivateAIM/hub/commit/d682e31580065400e151679623599ae6dc6062a7))
* **client-vue:** show node type during project node selection ([#1660](https://github.com/PrivateAIM/hub/issues/1660)) ([7a0edeb](https://github.com/PrivateAIM/hub/commit/7a0edebfcd689b136affd85e6ffd0cfbcad5c1dd))
* contract-first HTTP clients + a ./testing FakeClient subpath ([#1804](https://github.com/PrivateAIM/hub/issues/1804)) ([a3c826d](https://github.com/PrivateAIM/hub/commit/a3c826df69bba0af1993638fea5ee62995a1a8af))
* **deps:** bump authup to v1.0.0-beta.69 ([#1923](https://github.com/PrivateAIM/hub/issues/1923)) ([09f55fa](https://github.com/PrivateAIM/hub/commit/09f55fa3ee0c01285ce16472aecbddfcd9738afe))
* explicit master image build trigger ([#1447](https://github.com/PrivateAIM/hub/issues/1447)) ([7909f52](https://github.com/PrivateAIM/hub/commit/7909f52ef32a3fc1345cea80f1e91938cdd7fe89))
* list handler class with stack (fifo) processing ([0281360](https://github.com/PrivateAIM/hub/commit/0281360bc0ff1a549e3ca08510c6e6be8abfed1b))
* master image card with progress & build_status ([#1431](https://github.com/PrivateAIM/hub/issues/1431)) ([f3b1b2d](https://github.com/PrivateAIM/hub/commit/f3b1b2d286064c1ddc8ee85b2b6b7dd8826179a3))
* migrate to esm & replace jest with vitest ([#1368](https://github.com/PrivateAIM/hub/issues/1368)) ([5a4d9d1](https://github.com/PrivateAIM/hub/commit/5a4d9d1ce118f65740aa49caf948208eac299032))
* node & analysis client credentials — read + write/rotate behind a core port ([#1696](https://github.com/PrivateAIM/hub/issues/1696)) ([a91ad0b](https://github.com/PrivateAIM/hub/commit/a91ad0b70763ec3b54bec7fd6298ab4a47611560))
* node status reporting with adapter snapshots and component self-reports ([#2072](https://github.com/PrivateAIM/hub/issues/2072)) ([e3914ea](https://github.com/PrivateAIM/hub/commit/e3914ea09d3eafe0c37c2179e68e8c63bb5dbc3e))
* project-anchored analyses, title-row add action and breadcrumbs ([#1825](https://github.com/PrivateAIM/hub/issues/1825)) ([61b71fa](https://github.com/PrivateAIM/hub/commit/61b71fa8a146d46aad624eb260e107e16fa176a8))
* realtime namespaces and rate-limit exemption reach through realm_scope ([#1964](https://github.com/PrivateAIM/hub/issues/1964)) ([e42cd06](https://github.com/PrivateAIM/hub/commit/e42cd0637fad827f72a222077c9fc2c2549f093a))
* record data/meta envelope, meta.schema discovery and dependency bump ([#1801](https://github.com/PrivateAIM/hub/issues/1801)) ([a509e93](https://github.com/PrivateAIM/hub/commit/a509e932c7f650b58ce237a13993026cb102121c)), closes [#1793](https://github.com/PrivateAIM/hub/issues/1793) [#1794](https://github.com/PrivateAIM/hub/issues/1794)
* redesign analysis & project list views ([#1821](https://github.com/PrivateAIM/hub/issues/1821)) ([c22e39e](https://github.com/PrivateAIM/hub/commit/c22e39ed392854aa7e70c8d0a62cbb844e974e63))
* redesign analysis view and configuration ([#1254](https://github.com/PrivateAIM/hub/issues/1254)) ([b06fb94](https://github.com/PrivateAIM/hub/commit/b06fb945739afd1a82c1afc77ef493c318f243ac))
* redesign the master-image admin page with search, status filters and failure details ([#2069](https://github.com/PrivateAIM/hub/issues/2069)) ([ff51110](https://github.com/PrivateAIM/hub/commit/ff511100dcf6dd53aec2b59e6cee65d2b7ec6566))
* refactor process-status enums ([#1410](https://github.com/PrivateAIM/hub/issues/1410)) ([cf7a594](https://github.com/PrivateAIM/hub/commit/cf7a5947c06fbf1d6afbe1412a2e8dd992023ef4))
* reload button for analysis logs ([bcb8e61](https://github.com/PrivateAIM/hub/commit/bcb8e61e65dc77ce26bafcf26c8a004d12013fbc))
* rename run_status to execution_status ([e039cb7](https://github.com/PrivateAIM/hub/commit/e039cb7a6c436e279053b08c8de933d126637608))
* replace AnalysisXXXStatus with ProcessStatus ([#1276](https://github.com/PrivateAIM/hub/issues/1276)) ([f4826cf](https://github.com/PrivateAIM/hub/commit/f4826cf0938d0171565a1aae880c5d724fbc107b))
* replace loki with victorialogs ([#1346](https://github.com/PrivateAIM/hub/issues/1346)) ([ddf42ce](https://github.com/PrivateAIM/hub/commit/ddf42ced181c4e29ab55c2f5e1ebc155c44095c7))
* replace robot with client entity ([#1349](https://github.com/PrivateAIM/hub/issues/1349)) ([f4025bc](https://github.com/PrivateAIM/hub/commit/f4025bcf891783f12b609892e75feeb3f1abbef3))
* scope analysis buckets, files and node events to analysis reach ([#1957](https://github.com/PrivateAIM/hub/issues/1957)) ([da20dd5](https://github.com/PrivateAIM/hub/commit/da20dd5965de1d21f829965f141eb89924268848))
* scope the analysis log proxies to analysis reach ([#1958](https://github.com/PrivateAIM/hub/issues/1958)) ([26a7f79](https://github.com/PrivateAIM/hub/commit/26a7f79a6e1fe364aca6e43666ee004a537c748d))
* **server-core:** auto-assign approved project nodes on analysis creation ([#1661](https://github.com/PrivateAIM/hub/issues/1661)) ([a435889](https://github.com/PrivateAIM/hub/commit/a43588987abf022e16777dd3fac15390bdebb973))
* **server-core:** node registry credentials read route ([#1718](https://github.com/PrivateAIM/hub/issues/1718)) ([eee921f](https://github.com/PrivateAIM/hub/commit/eee921f1e139f46ed17a524ebe68f57f7df7c90a))
* store analysis build hash, size & os ([#1374](https://github.com/PrivateAIM/hub/issues/1374)) ([6110ba6](https://github.com/PrivateAIM/hub/commit/6110ba6c94b3321c1477173c35afdea8b04ad33d))
* **ui:** vuecs new majors + Tailwind v4 + repo-wide validup 0.5 + authup beta.48 ([#1668](https://github.com/PrivateAIM/hub/issues/1668)) ([3b39672](https://github.com/PrivateAIM/hub/commit/3b396724ae9ac76b7f80909ec8f64d5ada2fa1c6))


### Bug Fixes

* add missing attributes for analysis-node-log submission ([b0ddabd](https://github.com/PrivateAIM/hub/commit/b0ddabd4fd8a744ad15cac877454988958319261))
* bootstrap-vue-next useModal,orchestrator,... usage ([5a929ae](https://github.com/PrivateAIM/hub/commit/5a929aed655c5ab6bd625c3d75eb3155e8512a14))
* bucket file deletion ([c96febb](https://github.com/PrivateAIM/hub/commit/c96febb91051efbc141ac14a9182e5a19dd9a28a))
* **build:** replace __dirname with import.meta.dirname and enable tsdown shims ([b08de35](https://github.com/PrivateAIM/hub/commit/b08de35f59d325fda2222a3290b75561936e88e1))
* bump authup to v1.0.0-beta.36 ([76fb047](https://github.com/PrivateAIM/hub/commit/76fb047dfd551e4e3eddb23986693a19e68f8d3c))
* camelCase rename follow-ups — validator mount-key guard, entity-manager fallback, typedPages ([#1816](https://github.com/PrivateAIM/hub/issues/1816)) ([328c404](https://github.com/PrivateAIM/hub/commit/328c404d4c111296b29521bf98b33561c37fb73a)), closes [#1807](https://github.com/PrivateAIM/hub/issues/1807)
* change analysis bucket file list without socket events ([#1196](https://github.com/PrivateAIM/hub/issues/1196)) ([369193c](https://github.com/PrivateAIM/hub/commit/369193c9d30aa36ecbc2bf0c7a5dabdc2c1ea7d6))
* change order of vault registration ([a3d55f3](https://github.com/PrivateAIM/hub/commit/a3d55f3e90a419d1a92e87f9c40cc7f7adcedca1))
* **client-vue:** keep list filters on search and realtime inserts ([#2052](https://github.com/PrivateAIM/hub/issues/2052)) ([f0077bf](https://github.com/PrivateAIM/hub/commit/f0077bf1c6cd84fe49102c4222fda0a157136289))
* **client-vue:** send root as boolean from analysis-bucket-file toggler ([f323dde](https://github.com/PrivateAIM/hub/commit/f323dde52456c35d162d7ca5470502a03ec8707b))
* **client-vue:** sequence node client credential loads with a monotonic token ([eb02776](https://github.com/PrivateAIM/hub/commit/eb02776bd0568057ee0142ef7ac6458edea1fcc5))
* **client-vue:** skip un-awaited setup fetches during a server render ([#2071](https://github.com/PrivateAIM/hub/issues/2071)) ([5ca71e1](https://github.com/PrivateAIM/hub/commit/5ca71e1decf389087f2383d0fc4005a416402006))
* **client:** entrypoint pagination + display_name in views ([#1671](https://github.com/PrivateAIM/hub/issues/1671)) ([474aa48](https://github.com/PrivateAIM/hub/commit/474aa487cf8ee09f899f820387664e77be42645f))
* close five regressions of the v0.18.0 to beta.70 range ([#1973](https://github.com/PrivateAIM/hub/issues/1973)) ([41b6800](https://github.com/PrivateAIM/hub/commit/41b68001144e2f6743133c662e2d4af3035d0f79))
* connect every new node to a registry, and let node admins manage that connection ([#1859](https://github.com/PrivateAIM/hub/issues/1859)) ([0be5ce6](https://github.com/PrivateAIM/hub/commit/0be5ce63f7a3a50d70ef3d23351ae4409d47b87b))
* correct defects found in the README audit ([#2053](https://github.com/PrivateAIM/hub/issues/2053)) ([7c27fea](https://github.com/PrivateAIM/hub/commit/7c27fea2c7217236f557e2fac0d585214f321f79))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.34 ([ab6e812](https://github.com/PrivateAIM/hub/commit/ab6e81246850e6378e364afaf036d4b4155b1673))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.35 and align admin pages ([a2d742e](https://github.com/PrivateAIM/hub/commit/a2d742e33638ddc577e44bfffcf85b2698579527))
* **deps:** bump [@authup](https://github.com/authup) packages to v1.0.0-beta.52 ([#1746](https://github.com/PrivateAIM/hub/issues/1746)) ([6e18df7](https://github.com/PrivateAIM/hub/commit/6e18df7c3c5b3626d75e24b781248e890f7e278c))
* **deps:** bump @authup/* to 1.0.0-beta.71 ([#1976](https://github.com/PrivateAIM/hub/issues/1976)) ([ee40202](https://github.com/PrivateAIM/hub/commit/ee40202d44f716dacfb61ada6473fe73f23b9ac8))
* **deps:** bump @authup/* to 1.0.0-beta.72 ([#1984](https://github.com/PrivateAIM/hub/issues/1984)) ([52836fc](https://github.com/PrivateAIM/hub/commit/52836fc9e782eba57b78901ef272ef0ee69a2574))
* **deps:** bump @authup/* to 1.0.0-beta.74 ([e3e3b6f](https://github.com/PrivateAIM/hub/commit/e3e3b6fccb61f34960197835465f8a12f608163c))
* **deps:** bump @authup/** packages to 1.0.0-beta.31 ([#1510](https://github.com/PrivateAIM/hub/issues/1510)) ([62feb46](https://github.com/PrivateAIM/hub/commit/62feb46e9e555bbd3e2896ec8426c7a3d146cc61))
* **deps:** bump authup to beta.59, rapiq to beta.16 and the vuecs packages ([9e53ad1](https://github.com/PrivateAIM/hub/commit/9e53ad11fe49dc3dc6ad827998dc02ef26304378))
* **deps:** bump authup to beta.62, rapiq to 2.2 and the ebec/hapic/validup/ilingo stack ([#1843](https://github.com/PrivateAIM/hub/issues/1843)) ([8115fb0](https://github.com/PrivateAIM/hub/commit/8115fb00e148d42bd861c858e324d4b9f32028e6))
* **deps:** bump authup to beta.63 and align the toolchain ([#1851](https://github.com/PrivateAIM/hub/issues/1851)) ([80830e6](https://github.com/PrivateAIM/hub/commit/80830e651ccfb46d0d5e362857eb87dba2df9671))
* **deps:** bump authup to beta.65 and follow the FHS provisioning move ([#1882](https://github.com/PrivateAIM/hub/issues/1882)) ([0cb7565](https://github.com/PrivateAIM/hub/commit/0cb756505154ef48b604665e74231d1dcf733a6f))
* **deps:** bump ilingo, validup, trapi and authup to their latest versions ([9461ec8](https://github.com/PrivateAIM/hub/commit/9461ec8f7024c6bfdb4a26baef2fc7491eb00680))
* **deps:** bump minorandpatch group and dev majors except typescript ([#1977](https://github.com/PrivateAIM/hub/issues/1977)) ([17d5922](https://github.com/PrivateAIM/hub/commit/17d5922db81fb29dc46c7b40133eb903e14596aa))
* **deps:** bump the minorandpatch group ([#2032](https://github.com/PrivateAIM/hub/issues/2032)) ([4d18c34](https://github.com/PrivateAIM/hub/commit/4d18c345d40bde4ba22081572fc1c6af6cd877ab))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#1204](https://github.com/PrivateAIM/hub/issues/1204)) ([72923d8](https://github.com/PrivateAIM/hub/commit/72923d81911880e176907e893c62241fe7f849f3))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#1480](https://github.com/PrivateAIM/hub/issues/1480)) ([8d17ce6](https://github.com/PrivateAIM/hub/commit/8d17ce609123217d220e2e817122f24b09f42b72))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1441](https://github.com/PrivateAIM/hub/issues/1441)) ([57c0a94](https://github.com/PrivateAIM/hub/commit/57c0a94c2e93bb13493306333490fa43b92d73fc))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1653](https://github.com/PrivateAIM/hub/issues/1653)) ([db03012](https://github.com/PrivateAIM/hub/commit/db030128f7d4b766f2202a3afe70ae9bc7f09c5a))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1343](https://github.com/PrivateAIM/hub/issues/1343)) ([015daa8](https://github.com/PrivateAIM/hub/commit/015daa8d7403b906eeb175d7ab83dd9df665dc6a))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1626](https://github.com/PrivateAIM/hub/issues/1626)) ([73580a8](https://github.com/PrivateAIM/hub/commit/73580a804599727c9436652f08d5689e7063f9d5))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1246](https://github.com/PrivateAIM/hub/issues/1246)) ([bc898f9](https://github.com/PrivateAIM/hub/commit/bc898f9e40b52d6a93b815f9a07fb517219d051f))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1292](https://github.com/PrivateAIM/hub/issues/1292)) ([acdc7cb](https://github.com/PrivateAIM/hub/commit/acdc7cb8aa12e85818d69638c29ab79c74fbcbb6))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1829](https://github.com/PrivateAIM/hub/issues/1829)) ([32e641f](https://github.com/PrivateAIM/hub/commit/32e641f3a15d909c9a95676690464daba154b7da))
* **deps:** bump the minorandpatch group across 1 directory with 15 updates ([#1415](https://github.com/PrivateAIM/hub/issues/1415)) ([ae2e03c](https://github.com/PrivateAIM/hub/commit/ae2e03cea61aa74820128bc22039d5f23f51466f))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1194](https://github.com/PrivateAIM/hub/issues/1194)) ([46336b8](https://github.com/PrivateAIM/hub/commit/46336b8d8f320705bf216bab81ed61d940ff2895))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1329](https://github.com/PrivateAIM/hub/issues/1329)) ([7b394da](https://github.com/PrivateAIM/hub/commit/7b394da159d8e52cc37fe489832307a234f3ddb0))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1589](https://github.com/PrivateAIM/hub/issues/1589)) ([3358afc](https://github.com/PrivateAIM/hub/commit/3358afc590f01884ac0f6c3faaa6ef9423e47422))
* **deps:** bump the minorandpatch group across 1 directory with 17 updates ([#1774](https://github.com/PrivateAIM/hub/issues/1774)) ([d5e87e2](https://github.com/PrivateAIM/hub/commit/d5e87e229430405ca94c4ab91ae914ec482133a0))
* **deps:** bump the minorandpatch group across 1 directory with 19 updates ([#1392](https://github.com/PrivateAIM/hub/issues/1392)) ([23060bf](https://github.com/PrivateAIM/hub/commit/23060bfce24100d17d4d83c7ee45ed6d85073c6b))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#1231](https://github.com/PrivateAIM/hub/issues/1231)) ([dddccd3](https://github.com/PrivateAIM/hub/commit/dddccd358e8caa9512bd8945dd8f1efc7155b20e))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#1997](https://github.com/PrivateAIM/hub/issues/1997)) ([1dc48f8](https://github.com/PrivateAIM/hub/commit/1dc48f8055bb4449e502882a5832d7f26a66b324))
* **deps:** bump the minorandpatch group across 1 directory with 21 updates ([#1505](https://github.com/PrivateAIM/hub/issues/1505)) ([2a2a177](https://github.com/PrivateAIM/hub/commit/2a2a17757aab9820aefd24c0bcaa815d810df979))
* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1736](https://github.com/PrivateAIM/hub/issues/1736)) ([e3e5658](https://github.com/PrivateAIM/hub/commit/e3e5658d4d711b5afad3aef8a1491a8b1fc9cc19))
* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#1592](https://github.com/PrivateAIM/hub/issues/1592)) ([727fea3](https://github.com/PrivateAIM/hub/commit/727fea3427c2932883edd249a73b251685d76aa0))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#1249](https://github.com/PrivateAIM/hub/issues/1249)) ([2fad46d](https://github.com/PrivateAIM/hub/commit/2fad46d04dd4201326d802e0b9365877b95d5f21))
* **deps:** bump the minorandpatch group across 1 directory with 6 updates ([#1173](https://github.com/PrivateAIM/hub/issues/1173)) ([47fa968](https://github.com/PrivateAIM/hub/commit/47fa968c35135638d3c55a6e58cd94ca8a0079b9))
* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#1399](https://github.com/PrivateAIM/hub/issues/1399)) ([e14f030](https://github.com/PrivateAIM/hub/commit/e14f03035b67cdb0058ac6194a312ea24bbfb038))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1331](https://github.com/PrivateAIM/hub/issues/1331)) ([2802bc3](https://github.com/PrivateAIM/hub/commit/2802bc319b84453f8bb351ba1723d9a58bba9830))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1552](https://github.com/PrivateAIM/hub/issues/1552)) ([577f530](https://github.com/PrivateAIM/hub/commit/577f5305c6358470e5bf9d26faeb1d2f3b64a3dd))
* **deps:** bump the minorandpatch group with 10 updates ([1cfa8c3](https://github.com/PrivateAIM/hub/commit/1cfa8c3e312a7434ff5a0ef2f3f90964e4e7225b))
* **deps:** bump the minorandpatch group with 30 updates ([#1931](https://github.com/PrivateAIM/hub/issues/1931)) ([bee4598](https://github.com/PrivateAIM/hub/commit/bee45988faa2fb11c7ecd46a27360009a03eda66))
* **deps:** bump the minorandpatch group with 5 updates ([#1468](https://github.com/PrivateAIM/hub/issues/1468)) ([b419d03](https://github.com/PrivateAIM/hub/commit/b419d035469c2c789298c5214afb06278388d42c))
* **deps:** bump the minorandpatch group with 8 updates ([#1862](https://github.com/PrivateAIM/hub/issues/1862)) ([450bc71](https://github.com/PrivateAIM/hub/commit/450bc71ca82f0cccee979d61995cd7d371178e95))
* **deps:** bump the minorandpatch group with 9 updates ([#2000](https://github.com/PrivateAIM/hub/issues/2000)) ([f393377](https://github.com/PrivateAIM/hub/commit/f393377ef14004e4d015f480faaabfb465a45d8b))
* disable image command arguments if analysis is locked ([fac0d48](https://github.com/PrivateAIM/hub/commit/fac0d482c207bfba527b3e1692fd8dfefa189187))
* disable master image item if not built ([#1433](https://github.com/PrivateAIM/hub/issues/1433)) ([6389577](https://github.com/PrivateAIM/hub/commit/6389577effa4d6130527351a2a4bef06100c6d5f))
* entrypoint selection + refactor analysis steps ([#1428](https://github.com/PrivateAIM/hub/issues/1428)) ([d48e274](https://github.com/PrivateAIM/hub/commit/d48e2748abbf0793a0ad9dd41ff219b2ccce66ab))
* gate distribution, not the build, on node approval ([#1946](https://github.com/PrivateAIM/hub/issues/1946)) ([67ca4a9](https://github.com/PrivateAIM/hub/commit/67ca4a979896e2c97a101a3b54264e83e73c9c52))
* harden node authority, build claims and service shutdown ([#1996](https://github.com/PrivateAIM/hub/issues/1996)) ([027d1a0](https://github.com/PrivateAIM/hub/commit/027d1a0b9c761a119d67a0641b5911d837672ade))
* initializing event component + reading event batches ([482e9e6](https://github.com/PrivateAIM/hub/commit/482e9e65f2aba1811bec26c4fcebe4d4bc91234b))
* list handlers processing queue ([#1221](https://github.com/PrivateAIM/hub/issues/1221)) ([74df4b8](https://github.com/PrivateAIM/hub/commit/74df4b8adf78a1d912cfd87c541e060703b3889a))
* pickEntityAPI leaked the excluded keys at runtime ([a3c826d](https://github.com/PrivateAIM/hub/commit/a3c826df69bba0af1993638fea5ee62995a1a8af))
* **realtime:** deliver realtime updates for analysis & project node lists ([#1684](https://github.com/PrivateAIM/hub/issues/1684)) ([adccc77](https://github.com/PrivateAIM/hub/commit/adccc773dd808af360f8b1c1f05b4351fc4cdcbf))
* remove fooo keyword in analysis-wizard ([#1195](https://github.com/PrivateAIM/hub/issues/1195)) ([b9834da](https://github.com/PrivateAIM/hub/commit/b9834da89bb77048bb39bd6322c805b6b400e3bb))
* render correct registry host for node registry credentials ([#1757](https://github.com/PrivateAIM/hub/issues/1757)) ([79ea47e](https://github.com/PrivateAIM/hub/commit/79ea47e475e2fca0e79ea72aace0f9f5b5d290d1))
* rendering analysis wizard modal ([9c28b0c](https://github.com/PrivateAIM/hub/commit/9c28b0c50c9ee9d27934af991fcf1765d16493d8))
* rendering master image events ([ff5d016](https://github.com/PrivateAIM/hub/commit/ff5d0169e44bba7713be7738848f40dd095033ad))
* **server-core:** field projections + bump rapiq beta.9 / authup beta.56 (restore json columns) ([#1780](https://github.com/PrivateAIM/hub/issues/1780)) ([0765653](https://github.com/PrivateAIM/hub/commit/07656537a16d55a9b1e9158f378cde40e97cde99))
* socket resources nsp pattern + project master-image requirement ([2d7be7f](https://github.com/PrivateAIM/hub/commit/2d7be7f333e6c06074f2ba9c5489f6685a6ab2ec))
* stop registry deletion from destroying nodes and analyses; fix registry projects sidebar ([#1786](https://github.com/PrivateAIM/hub/issues/1786)) ([1ad6338](https://github.com/PrivateAIM/hub/commit/1ad63387cc6f1f9cf59c0e33cc661f2980d1cc0d))
* submit and process socket events ([0240664](https://github.com/PrivateAIM/hub/commit/02406645a5171a235845935b03f189517c0331cb))
* **telemetry-kit,server-db-kit,server-telemetry:** harden the telemetry event system ([#1866](https://github.com/PrivateAIM/hub/issues/1866)) ([dd579e9](https://github.com/PrivateAIM/hub/commit/dd579e934bbdaa1408324983fe15795df1babc64))
* trust only the core client's capability tokens and fix three audit findings ([#2035](https://github.com/PrivateAIM/hub/issues/2035)) ([7c96e60](https://github.com/PrivateAIM/hub/commit/7c96e60ca83270311c2747a05f6d9ac50d396249))
* **ui:** adapt selected bucket-file row highlight for dark mode ([#1678](https://github.com/PrivateAIM/hub/issues/1678)) ([59e8fad](https://github.com/PrivateAIM/hub/commit/59e8fad66f19797251807f6041b0be500df33b4d))
* widen build_size / bucket file size to bigint ([#1631](https://github.com/PrivateAIM/hub/issues/1631)) ([24922c0](https://github.com/PrivateAIM/hub/commit/24922c03db23c917fc0e7a7e35c27ff397ae3871))


### Performance Improvements

* **client-ui:** ship only the icons the UI renders ([#1812](https://github.com/PrivateAIM/hub/issues/1812)) ([6a6ea00](https://github.com/PrivateAIM/hub/commit/6a6ea00216b23be0f029a35e1de6eb0170dd6c87)), closes [#1811](https://github.com/PrivateAIM/hub/issues/1811)


### Code Refactoring

* camelCase entity properties, domain types & HTTP API ([#1806](https://github.com/PrivateAIM/hub/issues/1806)) ([de57704](https://github.com/PrivateAIM/hub/commit/de57704372da5578f13003e4360e92cb89f052e2))
* one buildActorContext, no robot identity, authorization in core ([#1941](https://github.com/PrivateAIM/hub/issues/1941)) ([ee1bde7](https://github.com/PrivateAIM/hub/commit/ee1bde741f64966e4273fa8548a8405d6c05a6ef))


### Build System

* require Node 26 across workspaces and CI ([3b1989e](https://github.com/PrivateAIM/hub/commit/3b1989eb5bdb44ca91c95092d0de38f8d3700153))
* upgrade eslint config to v3 and require Node 24 ([652d794](https://github.com/PrivateAIM/hub/commit/652d794c872bf59177512a2a8ad10f26bb5545f1))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/core-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/core-realtime-kit bumped from ^0.20.1 to ^0.20.0
    * @privateaim/kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/storage-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/telemetry-kit bumped from ^0.20.1 to ^0.21.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/core-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/storage-kit bumped from ^0.20.1 to ^0.21.0
    * @privateaim/telemetry-kit bumped from ^0.20.1 to ^0.21.0

## [0.20.1](https://github.com/PrivateAIM/hub/compare/v0.20.0...v0.20.1) (2026-12-01)


### Features

* bump authup to 1.0.0-beta.77 and adopt new upstream features ([#2063](https://github.com/PrivateAIM/hub/issues/2063)) ([39985d0](https://github.com/PrivateAIM/hub/commit/39985d0c00bbff785bb4467eccbd36934b7fc22e))
* node status reporting with adapter snapshots and component self-reports ([#2072](https://github.com/PrivateAIM/hub/issues/2072)) ([e3914ea](https://github.com/PrivateAIM/hub/commit/e3914ea09d3eafe0c37c2179e68e8c63bb5dbc3e))
* redesign the master-image admin page with search, status filters and failure details ([#2069](https://github.com/PrivateAIM/hub/issues/2069)) ([ff51110](https://github.com/PrivateAIM/hub/commit/ff511100dcf6dd53aec2b59e6cee65d2b7ec6566))


### Bug Fixes

* **client-vue:** keep list filters on search and realtime inserts ([#2052](https://github.com/PrivateAIM/hub/issues/2052)) ([f0077bf](https://github.com/PrivateAIM/hub/commit/f0077bf1c6cd84fe49102c4222fda0a157136289))
* **client-vue:** skip un-awaited setup fetches during a server render ([#2071](https://github.com/PrivateAIM/hub/issues/2071)) ([5ca71e1](https://github.com/PrivateAIM/hub/commit/5ca71e1decf389087f2383d0fc4005a416402006))
* correct defects found in the README audit ([#2053](https://github.com/PrivateAIM/hub/issues/2053)) ([7c27fea](https://github.com/PrivateAIM/hub/commit/7c27fea2c7217236f557e2fac0d585214f321f79))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/core-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/core-realtime-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/storage-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/telemetry-kit bumped from ^0.20.0 to ^0.20.1
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/core-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/storage-kit bumped from ^0.20.0 to ^0.20.1
    * @privateaim/telemetry-kit bumped from ^0.20.0 to ^0.20.1

## [0.20.0](https://github.com/PrivateAIM/hub/compare/v0.19.2...v0.20.0) (2026-11-19)


### ⚠ BREAKING CHANGES

* @privateaim/core-http-kit and @privateaim/messenger-http-kit no longer export isClientError or isClientErrorWithStatusCode; import them from hapic.
* core-http-kit, storage-kit and telemetry-kit no longer export BaseAPIContext; their API classes extend hapic's BaseAPI.
* requires Authup 1.0.0-beta.75. The provisioned token exchange capability value has to list bucketFile; see the deployment configuration guide for the rollout order.
* All workspaces and service deployments now require Node.js >=26.0.0.
* Node.js >=24.0.0 is required. Import forwarded error helpers from @ebec/core, theme helpers from @authup/client-web-kit-theme, and permission evaluator test helpers from @authup/server-test-kit instead of the PrivateAIM barrels.

### Features

* add storage capability tokens for analysis buckets ([#2017](https://github.com/PrivateAIM/hub/issues/2017)) ([55142a8](https://github.com/PrivateAIM/hub/commit/55142a8fe2f4ceb1f732d6364e505d08e52c4632))
* adopt hapic and routup features, keep plugin error statuses, handle aborts ([#2033](https://github.com/PrivateAIM/hub/issues/2033)) ([d702cee](https://github.com/PrivateAIM/hub/commit/d702cee7250ef0aa80f4b9b495e3d38d1e94b8fa))
* authup beta.75, camelCase capability types, per-row post reads ([#2023](https://github.com/PrivateAIM/hub/issues/2023)) ([9dabc2b](https://github.com/PrivateAIM/hub/commit/9dabc2b951b0617194b1b1cecfc9a57826947cb8))
* authup beta.76, outbound timeouts, health probes and one-read post decisions ([#2026](https://github.com/PrivateAIM/hub/issues/2026)) ([3d27fe6](https://github.com/PrivateAIM/hub/commit/3d27fe670dd7c25423ded2c131220a5c64f54ac7))


### Bug Fixes

* **deps:** bump @authup/* to 1.0.0-beta.74 ([e3e3b6f](https://github.com/PrivateAIM/hub/commit/e3e3b6fccb61f34960197835465f8a12f608163c))
* **deps:** bump the minorandpatch group ([#2032](https://github.com/PrivateAIM/hub/issues/2032)) ([4d18c34](https://github.com/PrivateAIM/hub/commit/4d18c345d40bde4ba22081572fc1c6af6cd877ab))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#1997](https://github.com/PrivateAIM/hub/issues/1997)) ([1dc48f8](https://github.com/PrivateAIM/hub/commit/1dc48f8055bb4449e502882a5832d7f26a66b324))
* **deps:** bump the minorandpatch group with 9 updates ([#2000](https://github.com/PrivateAIM/hub/issues/2000)) ([f393377](https://github.com/PrivateAIM/hub/commit/f393377ef14004e4d015f480faaabfb465a45d8b))
* harden node authority, build claims and service shutdown ([#1996](https://github.com/PrivateAIM/hub/issues/1996)) ([027d1a0](https://github.com/PrivateAIM/hub/commit/027d1a0b9c761a119d67a0641b5911d837672ade))
* trust only the core client's capability tokens and fix three audit findings ([#2035](https://github.com/PrivateAIM/hub/issues/2035)) ([7c96e60](https://github.com/PrivateAIM/hub/commit/7c96e60ca83270311c2747a05f6d9ac50d396249))


### Build System

* require Node 26 across workspaces and CI ([3b1989e](https://github.com/PrivateAIM/hub/commit/3b1989eb5bdb44ca91c95092d0de38f8d3700153))
* upgrade eslint config to v3 and require Node 24 ([652d794](https://github.com/PrivateAIM/hub/commit/652d794c872bf59177512a2a8ad10f26bb5545f1))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/core-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/core-realtime-kit bumped from ^0.18.3 to ^0.20.0
    * @privateaim/kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/storage-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/telemetry-kit bumped from ^0.19.2 to ^0.20.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/core-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/storage-kit bumped from ^0.19.2 to ^0.20.0
    * @privateaim/telemetry-kit bumped from ^0.19.2 to ^0.20.0

## [0.19.2](https://github.com/PrivateAIM/hub/compare/v0.19.1...v0.19.2) (2026-10-27)


### Bug Fixes

* **deps:** bump @authup/* to 1.0.0-beta.72 ([#1984](https://github.com/PrivateAIM/hub/issues/1984)) ([52836fc](https://github.com/PrivateAIM/hub/commit/52836fc9e782eba57b78901ef272ef0ee69a2574))
* **deps:** bump the minorandpatch group with 10 updates ([1cfa8c3](https://github.com/PrivateAIM/hub/commit/1cfa8c3e312a7434ff5a0ef2f3f90964e4e7225b))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/core-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/core-realtime-kit bumped from ^0.18.2 to ^0.18.3
    * @privateaim/kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/storage-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/telemetry-kit bumped from ^0.19.1 to ^0.19.2
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/core-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/storage-kit bumped from ^0.19.1 to ^0.19.2
    * @privateaim/telemetry-kit bumped from ^0.19.1 to ^0.19.2

## [0.19.1](https://github.com/PrivateAIM/hub/compare/v0.19.0...v0.19.1) (2026-10-20)


### Bug Fixes

* **deps:** bump @authup/* to 1.0.0-beta.71 ([#1976](https://github.com/PrivateAIM/hub/issues/1976)) ([ee40202](https://github.com/PrivateAIM/hub/commit/ee40202d44f716dacfb61ada6473fe73f23b9ac8))
* **deps:** bump minorandpatch group and dev majors except typescript ([#1977](https://github.com/PrivateAIM/hub/issues/1977)) ([17d5922](https://github.com/PrivateAIM/hub/commit/17d5922db81fb29dc46c7b40133eb903e14596aa))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/core-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/core-realtime-kit bumped from ^0.18.1 to ^0.18.2
    * @privateaim/kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/storage-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/telemetry-kit bumped from ^0.19.0 to ^0.19.1
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/core-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/storage-kit bumped from ^0.19.0 to ^0.19.1
    * @privateaim/telemetry-kit bumped from ^0.19.0 to ^0.19.1

## [0.19.0](https://github.com/PrivateAIM/hub/compare/v0.18.0...v0.19.0) (2026-10-19)


### ⚠ BREAKING CHANGES

* assertRecordReach, reachesRecord, hasUnboundedReach, holdsPermission, isPermissionDenial, buildRecordPolicyData and RecordReach are removed from @privateaim/server-kit. The server-test-kit actor fakes deny with authup's PermissionError instead of PermissionDeniedError.
* createMasterRealmActor and createNonMasterRealmActor are removed from @privateaim/server-test-kit (use createAllowAllActor / createScopedActor). hasUnboundedReach and assertRecordReach take Pick<ActorContext, 'permissionEvaluator'>. Master-realm clients without unbounded grants are no longer exempt from rate limiting or admitted to foreign realm namespaces.
* server-kit no longer exports Cache, CacheModule, CacheInjectionKey, CACHE_MODULE_NAME, buildCacheKey, CacheAdapter, MemoryCacheAdapter, RedisCacheAdapter, CacheSetOptions, CacheClearOptions or CacheKeyBuildOptions, and BaseApplicationBuilder.withCache() is gone.
* reading analysis logs needs an analysis read permission and an approved node or the grant's reach; reading a node's logs needs analysis_update or analysis_approve; deleting logs needs analysis_update through the grant, not through taking part as a node.
* these endpoints now need `analysis_read` (or an analysis write permission) and are narrowed to reach. Downloading or listing result files needs `analysis_result_read`; grant it to roles that read results.

### Features

* adopt authup 1.0.0-beta.70 ([#1970](https://github.com/PrivateAIM/hub/issues/1970)) ([5cdba0f](https://github.com/PrivateAIM/hub/commit/5cdba0f8c1b5762b22c3808f21a9055f4d70531a))
* bucket uniqueness, transient worker retries, queue-only registry dispatch, dead routings and cache removal ([#1962](https://github.com/PrivateAIM/hub/issues/1962)) ([f9568e3](https://github.com/PrivateAIM/hub/commit/f9568e38374e0b56185d6b3b6d674e81edd49b6f))
* realtime namespaces and rate-limit exemption reach through realm_scope ([#1964](https://github.com/PrivateAIM/hub/issues/1964)) ([e42cd06](https://github.com/PrivateAIM/hub/commit/e42cd0637fad827f72a222077c9fc2c2549f093a))
* scope analysis buckets, files and node events to analysis reach ([#1957](https://github.com/PrivateAIM/hub/issues/1957)) ([da20dd5](https://github.com/PrivateAIM/hub/commit/da20dd5965de1d21f829965f141eb89924268848))
* scope the analysis log proxies to analysis reach ([#1958](https://github.com/PrivateAIM/hub/issues/1958)) ([26a7f79](https://github.com/PrivateAIM/hub/commit/26a7f79a6e1fe364aca6e43666ee004a537c748d))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/core-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/core-realtime-kit bumped from ^0.18.0 to ^0.18.1
    * @privateaim/kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/storage-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/telemetry-kit bumped from ^0.18.0 to ^0.19.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/core-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/storage-kit bumped from ^0.18.0 to ^0.19.0
    * @privateaim/telemetry-kit bumped from ^0.18.0 to ^0.19.0

## [0.18.0](https://github.com/PrivateAIM/hub/compare/v0.17.0...v0.18.0) (2026-10-15)


### ⚠ BREAKING CHANGES

* the analysis field buildNodesValid is renamed to distributionNodesValid. Approving an analysis node before its analysis is built answers 400.
* reading nodes, master images, master image groups, registries and registry projects requires the new *_read permissions, and event_read is now realm-scoped. Provision the names in Authup before upgrading, grant them to user roles, and grant node_read to existing node clients. See docs/src/guide/deployment/configuration.md.

### Features

* **deps:** bump authup to v1.0.0-beta.69 ([#1923](https://github.com/PrivateAIM/hub/issues/1923)) ([09f55fa](https://github.com/PrivateAIM/hub/commit/09f55fa3ee0c01285ce16472aecbddfcd9738afe))


### Bug Fixes

* **deps:** bump the minorandpatch group with 30 updates ([#1931](https://github.com/PrivateAIM/hub/issues/1931)) ([bee4598](https://github.com/PrivateAIM/hub/commit/bee45988faa2fb11c7ecd46a27360009a03eda66))
* gate distribution, not the build, on node approval ([#1946](https://github.com/PrivateAIM/hub/issues/1946)) ([67ca4a9](https://github.com/PrivateAIM/hub/commit/67ca4a979896e2c97a101a3b54264e83e73c9c52))


### Code Refactoring

* one buildActorContext, no robot identity, authorization in core ([#1941](https://github.com/PrivateAIM/hub/issues/1941)) ([ee1bde7](https://github.com/PrivateAIM/hub/commit/ee1bde741f64966e4273fa8548a8405d6c05a6ef))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/core-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/core-realtime-kit bumped from ^0.10.26 to ^0.18.0
    * @privateaim/kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/storage-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/telemetry-kit bumped from ^0.17.0 to ^0.18.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/core-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/storage-kit bumped from ^0.17.0 to ^0.18.0
    * @privateaim/telemetry-kit bumped from ^0.17.0 to ^0.18.0

## [0.17.0](https://github.com/PrivateAIM/hub/compare/v0.16.1...v0.17.0) (2026-09-25)


### ⚠ BREAKING CHANGES

* **auth:** Hub requires Authup beta.68. Restricted service clients need permission_read with ownOrNull or wider realm reach; the built-in system client already has this access.

### Features

* **auth:** upgrade Authup to beta.68 and use its authorization catalog ([#1903](https://github.com/PrivateAIM/hub/issues/1903)) ([f7e0baa](https://github.com/PrivateAIM/hub/commit/f7e0baa3848f586fd642fe4622574a771b5bafaa))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/core-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/core-realtime-kit bumped from ^0.10.25 to ^0.10.26
    * @privateaim/kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/storage-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/telemetry-kit bumped from ^0.16.1 to ^0.17.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/core-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/storage-kit bumped from ^0.16.0 to ^0.17.0
    * @privateaim/telemetry-kit bumped from ^0.16.1 to ^0.17.0

## [0.16.1](https://github.com/PrivateAIM/hub/compare/v0.16.0...v0.16.1) (2026-09-11)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/core-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/core-realtime-kit bumped from ^0.10.24 to ^0.10.25
    * @privateaim/kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/storage-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/telemetry-kit bumped from ^0.16.0 to ^0.16.1
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/core-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/storage-kit bumped from ^0.15.1 to ^0.16.0
    * @privateaim/telemetry-kit bumped from ^0.16.0 to ^0.16.1

## [0.16.0](https://github.com/PrivateAIM/hub/compare/v0.15.0...v0.16.0) (2026-09-11)


### ⚠ BREAKING CHANGES

* the telemetry event query surface narrowed - filters createdAt/updatedAt are gone (dateToISOStringTransformer never applies to WHERE binds, so they matched wrong rows silently) and sorts allow only createdAt, with createdAt DESC as the new schema default; the analysis filter description is gone (unindexable text column). Multi-key sorts of individually advertised keys decode to the schema's sort default (or no ordering) unless a composite backs them, documented in api.md. En route this fixes masterImage sort handling: the derived allow-list had silently dropped the UI's virtualPath sort, and masterImageGroup rejected every sort key.
* **telemetry-kit,server-db-kit,server-telemetry:** `EventAPI.update()` and `IEventAPI`'s `update` are removed (the route never existed and there is no EVENT_UPDATE permission). `Event['scope']` is now the closed `EventScope` union, and POST /events answers 400 outside it. `EntityEventMetadata.event` and `SubscriberPublishPayload.type` narrow to `DomainEventName`. Entity-event payloads no longer carry `select:false` columns.

### Features

* back every queryable key with a real index and gate schema drift ([#1873](https://github.com/PrivateAIM/hub/issues/1873)) ([cdf83ce](https://github.com/PrivateAIM/hub/commit/cdf83ce24f4c58a247ae461cb80905261a409754))
* **client-vue,client-ui:** hand server-rendered data to the client instead of fetching it twice ([#1870](https://github.com/PrivateAIM/hub/issues/1870)) ([d71b19c](https://github.com/PrivateAIM/hub/commit/d71b19c173d94fa369b40eec9861456f4edc531e))


### Bug Fixes

* connect every new node to a registry, and let node admins manage that connection ([#1859](https://github.com/PrivateAIM/hub/issues/1859)) ([0be5ce6](https://github.com/PrivateAIM/hub/commit/0be5ce63f7a3a50d70ef3d23351ae4409d47b87b))
* **deps:** bump authup to beta.65 and follow the FHS provisioning move ([#1882](https://github.com/PrivateAIM/hub/issues/1882)) ([0cb7565](https://github.com/PrivateAIM/hub/commit/0cb756505154ef48b604665e74231d1dcf733a6f))
* **deps:** bump the minorandpatch group with 8 updates ([#1862](https://github.com/PrivateAIM/hub/issues/1862)) ([450bc71](https://github.com/PrivateAIM/hub/commit/450bc71ca82f0cccee979d61995cd7d371178e95))
* **telemetry-kit,server-db-kit,server-telemetry:** harden the telemetry event system ([#1866](https://github.com/PrivateAIM/hub/issues/1866)) ([dd579e9](https://github.com/PrivateAIM/hub/commit/dd579e934bbdaa1408324983fe15795df1babc64))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/core-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/core-realtime-kit bumped from ^0.10.23 to ^0.10.24
    * @privateaim/kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/storage-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/telemetry-kit bumped from ^0.15.0 to ^0.16.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/core-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/storage-kit bumped from ^0.15.0 to ^0.15.1
    * @privateaim/telemetry-kit bumped from ^0.15.0 to ^0.16.0

## [0.15.0](https://github.com/PrivateAIM/hub/compare/v0.14.0...v0.15.0) (2026-08-26)


### ⚠ BREAKING CHANGES

* **deps:** the OAuth2 client used by the UI must register `<ui-origin>/login/callback**` as a redirect URI — note the trailing `**`. The post-login destination now rides in the callback URI's query, and Authup matches a registered redirect URI against the full canonical URL including its query string, so an exact `<ui-origin>/login/callback` registration stops matching as soon as a destination is carried. The breakage looks intermittent: a login started from the bare login page carries no `redirect` and still succeeds, so only deep-link logins fail.

### Bug Fixes

* **deps:** bump authup to beta.63 and align the toolchain ([#1851](https://github.com/PrivateAIM/hub/issues/1851)) ([80830e6](https://github.com/PrivateAIM/hub/commit/80830e651ccfb46d0d5e362857eb87dba2df9671))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/core-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/core-realtime-kit bumped from ^0.10.22 to ^0.10.23
    * @privateaim/kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/storage-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/telemetry-kit bumped from ^0.14.0 to ^0.15.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/core-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/storage-kit bumped from ^0.14.0 to ^0.15.0
    * @privateaim/telemetry-kit bumped from ^0.14.0 to ^0.15.0

## [0.14.0](https://github.com/PrivateAIM/hub/compare/v0.13.3...v0.14.0) (2026-08-18)


### ⚠ BREAKING CHANGES

* **deps:** the sort vocabulary published under `meta.schema` is renamed from `sort` to `sorts`, with no alias — rapiq's describe() emits only the plural key. The URL query parameter is unchanged (`?sort=-updatedAt` still works), and `sort` remains accepted as a deprecated build-input alias, so only consumers reading `meta.schema.sort` are affected. Schema descriptions additionally gain `indexes`, `filters.caseSensitive`, `filters.indexed` and `sorts.indexed`. For npm consumers, `ListMeta` in @privateaim/client-vue renames its `sort` key to `sorts`, and `HubError.issues` in @privateaim/errors is now `ReadonlyArray<Issue>` sourced from @ebec/core rather than a mutable `Issue[]` from validup — build the array before constructing the error and pass it through the constructor options.

### Bug Fixes

* **deps:** bump authup to beta.62, rapiq to 2.2 and the ebec/hapic/validup/ilingo stack ([#1843](https://github.com/PrivateAIM/hub/issues/1843)) ([8115fb0](https://github.com/PrivateAIM/hub/commit/8115fb00e148d42bd861c858e324d4b9f32028e6))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1829](https://github.com/PrivateAIM/hub/issues/1829)) ([32e641f](https://github.com/PrivateAIM/hub/commit/32e641f3a15d909c9a95676690464daba154b7da))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/core-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/core-realtime-kit bumped from ^0.10.21 to ^0.10.22
    * @privateaim/kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/storage-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/telemetry-kit bumped from ^0.13.3 to ^0.14.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/core-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/storage-kit bumped from ^0.13.3 to ^0.14.0
    * @privateaim/telemetry-kit bumped from ^0.13.3 to ^0.14.0

## [0.13.3](https://github.com/PrivateAIM/hub/compare/v0.13.2...v0.13.3) (2026-08-13)


### Features

* project-anchored analyses, title-row add action and breadcrumbs ([#1825](https://github.com/PrivateAIM/hub/issues/1825)) ([61b71fa](https://github.com/PrivateAIM/hub/commit/61b71fa8a146d46aad624eb260e107e16fa176a8))
* redesign analysis & project list views ([#1821](https://github.com/PrivateAIM/hub/issues/1821)) ([c22e39e](https://github.com/PrivateAIM/hub/commit/c22e39ed392854aa7e70c8d0a62cbb844e974e63))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/core-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/core-realtime-kit bumped from ^0.10.20 to ^0.10.21
    * @privateaim/kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/storage-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/telemetry-kit bumped from ^0.13.2 to ^0.13.3
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/core-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/storage-kit bumped from ^0.13.2 to ^0.13.3
    * @privateaim/telemetry-kit bumped from ^0.13.2 to ^0.13.3

## [0.13.2](https://github.com/PrivateAIM/hub/compare/v0.13.1...v0.13.2) (2026-08-05)


### Bug Fixes

* camelCase rename follow-ups — validator mount-key guard, entity-manager fallback, typedPages ([#1816](https://github.com/PrivateAIM/hub/issues/1816)) ([328c404](https://github.com/PrivateAIM/hub/commit/328c404d4c111296b29521bf98b33561c37fb73a)), closes [#1807](https://github.com/PrivateAIM/hub/issues/1807)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/core-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/core-realtime-kit bumped from ^0.10.19 to ^0.10.20
    * @privateaim/kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/storage-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/telemetry-kit bumped from ^0.13.1 to ^0.13.2
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/core-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/storage-kit bumped from ^0.13.1 to ^0.13.2
    * @privateaim/telemetry-kit bumped from ^0.13.1 to ^0.13.2

## [0.13.1](https://github.com/PrivateAIM/hub/compare/v0.13.0...v0.13.1) (2026-08-05)


### Bug Fixes

* **deps:** bump authup to beta.59, rapiq to beta.16 and the vuecs packages ([9e53ad1](https://github.com/PrivateAIM/hub/commit/9e53ad11fe49dc3dc6ad827998dc02ef26304378))
* **deps:** bump ilingo, validup, trapi and authup to their latest versions ([9461ec8](https://github.com/PrivateAIM/hub/commit/9461ec8f7024c6bfdb4a26baef2fc7491eb00680))


### Performance Improvements

* **client-ui:** ship only the icons the UI renders ([#1812](https://github.com/PrivateAIM/hub/issues/1812)) ([6a6ea00](https://github.com/PrivateAIM/hub/commit/6a6ea00216b23be0f029a35e1de6eb0170dd6c87)), closes [#1811](https://github.com/PrivateAIM/hub/issues/1811)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/core-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/core-realtime-kit bumped from ^0.10.18 to ^0.10.19
    * @privateaim/kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/storage-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/telemetry-kit bumped from ^0.13.0 to ^0.13.1
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/core-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/storage-kit bumped from ^0.13.0 to ^0.13.1
    * @privateaim/telemetry-kit bumped from ^0.13.0 to ^0.13.1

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
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/core-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/core-realtime-kit bumped from ^0.10.17 to ^0.10.18
    * @privateaim/kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/storage-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/telemetry-kit bumped from ^0.12.7 to ^0.13.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/core-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/storage-kit bumped from ^0.12.7 to ^0.13.0
    * @privateaim/telemetry-kit bumped from ^0.12.7 to ^0.13.0

## [0.12.7](https://github.com/PrivateAIM/hub/compare/v0.12.6...v0.12.7) (2026-07-29)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/core-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/core-realtime-kit bumped from ^0.10.16 to ^0.10.17
    * @privateaim/kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/storage-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/telemetry-kit bumped from ^0.12.6 to ^0.12.7
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/core-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/storage-kit bumped from ^0.12.6 to ^0.12.7
    * @privateaim/telemetry-kit bumped from ^0.12.6 to ^0.12.7

## [0.12.6](https://github.com/PrivateAIM/hub/compare/v0.12.5...v0.12.6) (2026-07-26)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/core-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/core-realtime-kit bumped from ^0.10.15 to ^0.10.16
    * @privateaim/kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/storage-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/telemetry-kit bumped from ^0.12.5 to ^0.12.6
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/core-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/storage-kit bumped from ^0.12.5 to ^0.12.6
    * @privateaim/telemetry-kit bumped from ^0.12.5 to ^0.12.6

## [0.12.5](https://github.com/PrivateAIM/hub/compare/v0.12.4...v0.12.5) (2026-07-26)


### Bug Fixes

* stop registry deletion from destroying nodes and analyses; fix registry projects sidebar ([#1786](https://github.com/PrivateAIM/hub/issues/1786)) ([1ad6338](https://github.com/PrivateAIM/hub/commit/1ad63387cc6f1f9cf59c0e33cc661f2980d1cc0d))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/core-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/core-realtime-kit bumped from ^0.10.14 to ^0.10.15
    * @privateaim/kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/storage-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/telemetry-kit bumped from ^0.12.4 to ^0.12.5
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/core-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/storage-kit bumped from ^0.12.4 to ^0.12.5
    * @privateaim/telemetry-kit bumped from ^0.12.4 to ^0.12.5

## [0.12.4](https://github.com/PrivateAIM/hub/compare/v0.12.3...v0.12.4) (2026-07-24)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 17 updates ([#1774](https://github.com/PrivateAIM/hub/issues/1774)) ([d5e87e2](https://github.com/PrivateAIM/hub/commit/d5e87e229430405ca94c4ab91ae914ec482133a0))
* **server-core:** field projections + bump rapiq beta.9 / authup beta.56 (restore json columns) ([#1780](https://github.com/PrivateAIM/hub/issues/1780)) ([0765653](https://github.com/PrivateAIM/hub/commit/07656537a16d55a9b1e9158f378cde40e97cde99))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/core-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/core-realtime-kit bumped from ^0.10.13 to ^0.10.14
    * @privateaim/kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/storage-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/telemetry-kit bumped from ^0.12.3 to ^0.12.4
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/core-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/storage-kit bumped from ^0.12.3 to ^0.12.4
    * @privateaim/telemetry-kit bumped from ^0.12.3 to ^0.12.4

## [0.12.3](https://github.com/PrivateAIM/hub/compare/v0.12.2...v0.12.3) (2026-07-23)


### Bug Fixes

* **client-vue:** sequence node client credential loads with a monotonic token ([eb02776](https://github.com/PrivateAIM/hub/commit/eb02776bd0568057ee0142ef7ac6458edea1fcc5))
* render correct registry host for node registry credentials ([#1757](https://github.com/PrivateAIM/hub/issues/1757)) ([79ea47e](https://github.com/PrivateAIM/hub/commit/79ea47e475e2fca0e79ea72aace0f9f5b5d290d1))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/core-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/core-realtime-kit bumped from ^0.10.12 to ^0.10.13
    * @privateaim/kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/storage-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/telemetry-kit bumped from ^0.12.2 to ^0.12.3
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/core-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/storage-kit bumped from ^0.12.2 to ^0.12.3
    * @privateaim/telemetry-kit bumped from ^0.12.2 to ^0.12.3

## [0.12.2](https://github.com/PrivateAIM/hub/compare/v0.12.1...v0.12.2) (2026-07-13)


### Bug Fixes

* **deps:** bump [@authup](https://github.com/authup) packages to v1.0.0-beta.52 ([#1746](https://github.com/PrivateAIM/hub/issues/1746)) ([6e18df7](https://github.com/PrivateAIM/hub/commit/6e18df7c3c5b3626d75e24b781248e890f7e278c))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/core-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/core-realtime-kit bumped from ^0.10.11 to ^0.10.12
    * @privateaim/kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/storage-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/telemetry-kit bumped from ^0.12.1 to ^0.12.2
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/core-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/storage-kit bumped from ^0.12.1 to ^0.12.2
    * @privateaim/telemetry-kit bumped from ^0.12.1 to ^0.12.2

## [0.12.1](https://github.com/PrivateAIM/hub/compare/v0.12.0...v0.12.1) (2026-07-03)


### Features

* **client-vue:** confirm destructive delete & assignment removal via AlertDialog ([#1735](https://github.com/PrivateAIM/hub/issues/1735)) ([9d62aa3](https://github.com/PrivateAIM/hub/commit/9d62aa319694c1ff1717e83be4f75e7187f3a946))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1736](https://github.com/PrivateAIM/hub/issues/1736)) ([e3e5658](https://github.com/PrivateAIM/hub/commit/e3e5658d4d711b5afad3aef8a1491a8b1fc9cc19))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/core-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/core-realtime-kit bumped from ^0.10.10 to ^0.10.11
    * @privateaim/kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/storage-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/telemetry-kit bumped from ^0.12.0 to ^0.12.1
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/core-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/storage-kit bumped from ^0.12.0 to ^0.12.1
    * @privateaim/telemetry-kit bumped from ^0.12.0 to ^0.12.1

## [0.12.0](https://github.com/PrivateAIM/hub/compare/v0.11.5...v0.12.0) (2026-06-29)


### ⚠ BREAKING CHANGES

* **client-ui:** the Bootstrap-compat CSS classes (.btn*, .alert*, .row/.col, .navbar*, .badge, .is-valid, .form-group, .form-switch, .text-*/.bg-* aliases, .dropdown*) are removed; use the @vuecs components / Tailwind utilities instead.

### Features

* **client-ui:** modernize @vuecs/@authup/hapic stack & retire Bootstrap-compat layer ([#1726](https://github.com/PrivateAIM/hub/issues/1726)) ([dc47bf7](https://github.com/PrivateAIM/hub/commit/dc47bf79ad0abac55191c33297f1539d52527188))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/core-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/core-realtime-kit bumped from ^0.10.9 to ^0.10.10
    * @privateaim/kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/storage-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/telemetry-kit bumped from ^0.11.5 to ^0.12.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/core-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/storage-kit bumped from ^0.11.5 to ^0.12.0
    * @privateaim/telemetry-kit bumped from ^0.11.5 to ^0.12.0

## [0.11.5](https://github.com/PrivateAIM/hub/compare/v0.11.4...v0.11.5) (2026-06-24)


### Features

* **server-core:** node registry credentials read route ([#1718](https://github.com/PrivateAIM/hub/issues/1718)) ([eee921f](https://github.com/PrivateAIM/hub/commit/eee921f1e139f46ed17a524ebe68f57f7df7c90a))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/core-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/core-realtime-kit bumped from ^0.10.8 to ^0.10.9
    * @privateaim/kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/storage-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/telemetry-kit bumped from ^0.11.4 to ^0.11.5
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/core-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/storage-kit bumped from ^0.11.4 to ^0.11.5
    * @privateaim/telemetry-kit bumped from ^0.11.4 to ^0.11.5

## [0.11.4](https://github.com/PrivateAIM/hub/compare/v0.11.3...v0.11.4) (2026-06-22)


### Features

* node & analysis client credentials — read + write/rotate behind a core port ([#1696](https://github.com/PrivateAIM/hub/issues/1696)) ([a91ad0b](https://github.com/PrivateAIM/hub/commit/a91ad0b70763ec3b54bec7fd6298ab4a47611560))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/core-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/core-realtime-kit bumped from ^0.10.7 to ^0.10.8
    * @privateaim/kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/storage-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/telemetry-kit bumped from ^0.11.3 to ^0.11.4
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/core-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/storage-kit bumped from ^0.11.3 to ^0.11.4
    * @privateaim/telemetry-kit bumped from ^0.11.3 to ^0.11.4

## [0.11.3](https://github.com/PrivateAIM/hub/compare/v0.11.2...v0.11.3) (2026-06-16)


### Bug Fixes

* **realtime:** deliver realtime updates for analysis & project node lists ([#1684](https://github.com/PrivateAIM/hub/issues/1684)) ([adccc77](https://github.com/PrivateAIM/hub/commit/adccc773dd808af360f8b1c1f05b4351fc4cdcbf))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/core-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/core-realtime-kit bumped from ^0.10.6 to ^0.10.7
    * @privateaim/kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/storage-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/telemetry-kit bumped from ^0.11.2 to ^0.11.3
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/core-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/storage-kit bumped from ^0.11.2 to ^0.11.3
    * @privateaim/telemetry-kit bumped from ^0.11.2 to ^0.11.3

## [0.11.2](https://github.com/PrivateAIM/hub/compare/v0.11.1...v0.11.2) (2026-06-15)


### Features

* **client-vue:** redesign bucket file upload with drag-and-drop dropzone ([#1681](https://github.com/PrivateAIM/hub/issues/1681)) ([d682e31](https://github.com/PrivateAIM/hub/commit/d682e31580065400e151679623599ae6dc6062a7))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/core-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/core-realtime-kit bumped from ^0.10.5 to ^0.10.6
    * @privateaim/kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/storage-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/telemetry-kit bumped from ^0.11.1 to ^0.11.2
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/core-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/storage-kit bumped from ^0.11.1 to ^0.11.2
    * @privateaim/telemetry-kit bumped from ^0.11.1 to ^0.11.2

## [0.11.1](https://github.com/PrivateAIM/hub/compare/v0.11.0...v0.11.1) (2026-06-15)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/core-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/core-realtime-kit bumped from ^0.10.4 to ^0.10.5
    * @privateaim/kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/storage-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/telemetry-kit bumped from ^0.11.0 to ^0.11.1
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/core-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/storage-kit bumped from ^0.11.0 to ^0.11.1
    * @privateaim/telemetry-kit bumped from ^0.11.0 to ^0.11.1

## [0.11.0](https://github.com/PrivateAIM/hub/compare/v0.10.3...v0.11.0) (2026-06-15)


### ⚠ BREAKING CHANGES

* **ui:** vuecs new majors + Tailwind v4 + repo-wide validup 0.5 + authup beta.48 ([#1668](https://github.com/PrivateAIM/hub/issues/1668))

### Features

* **ui:** vuecs new majors + Tailwind v4 + repo-wide validup 0.5 + authup beta.48 ([#1668](https://github.com/PrivateAIM/hub/issues/1668)) ([3b39672](https://github.com/PrivateAIM/hub/commit/3b396724ae9ac76b7f80909ec8f64d5ada2fa1c6))


### Bug Fixes

* **ui:** adapt selected bucket-file row highlight for dark mode ([#1678](https://github.com/PrivateAIM/hub/issues/1678)) ([59e8fad](https://github.com/PrivateAIM/hub/commit/59e8fad66f19797251807f6041b0be500df33b4d))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/core-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/core-realtime-kit bumped from ^0.10.3 to ^0.10.4
    * @privateaim/kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/storage-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/telemetry-kit bumped from ^0.10.3 to ^0.11.0
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/core-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/storage-kit bumped from ^0.10.3 to ^0.11.0
    * @privateaim/telemetry-kit bumped from ^0.10.3 to ^0.11.0

## [0.10.3](https://github.com/PrivateAIM/hub/compare/v0.10.2...v0.10.3) (2026-06-12)


### Bug Fixes

* **client:** entrypoint pagination + display_name in views ([#1671](https://github.com/PrivateAIM/hub/issues/1671)) ([474aa48](https://github.com/PrivateAIM/hub/commit/474aa487cf8ee09f899f820387664e77be42645f))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/core-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/core-realtime-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/storage-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/telemetry-kit bumped from ^0.10.2 to ^0.10.3
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/core-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/storage-kit bumped from ^0.10.2 to ^0.10.3
    * @privateaim/telemetry-kit bumped from ^0.10.2 to ^0.10.3

## [0.10.2](https://github.com/PrivateAIM/hub/compare/v0.10.1...v0.10.2) (2026-06-11)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/core-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/core-realtime-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/storage-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/telemetry-kit bumped from ^0.10.1 to ^0.10.2
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/core-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/storage-kit bumped from ^0.10.1 to ^0.10.2
    * @privateaim/telemetry-kit bumped from ^0.10.1 to ^0.10.2

## [0.10.1](https://github.com/PrivateAIM/hub/compare/v0.10.0...v0.10.1) (2026-06-02)


### Features

* **analysis:** auto-generate url-friendly name and add display_name ([#1656](https://github.com/PrivateAIM/hub/issues/1656)) ([2d56b10](https://github.com/PrivateAIM/hub/commit/2d56b10f56c590a92f4f8f20a170269ea54d6619))
* **client-ui:** add analysis settings tab to edit name and display_name ([#1658](https://github.com/PrivateAIM/hub/issues/1658)) ([58b337a](https://github.com/PrivateAIM/hub/commit/58b337a19ce92da0c089e6aa7ed2a3c988c17d71))
* **client-vue:** auto-refresh analysis and node logs with countdown ([#1659](https://github.com/PrivateAIM/hub/issues/1659)) ([e195231](https://github.com/PrivateAIM/hub/commit/e195231d43637403e55c9177da5c57d7c8483c4e))
* **client-vue:** show node type during project node selection ([#1660](https://github.com/PrivateAIM/hub/issues/1660)) ([7a0edeb](https://github.com/PrivateAIM/hub/commit/7a0edebfcd689b136affd85e6ffd0cfbcad5c1dd))
* **server-core:** auto-assign approved project nodes on analysis creation ([#1661](https://github.com/PrivateAIM/hub/issues/1661)) ([a435889](https://github.com/PrivateAIM/hub/commit/a43588987abf022e16777dd3fac15390bdebb973))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1653](https://github.com/PrivateAIM/hub/issues/1653)) ([db03012](https://github.com/PrivateAIM/hub/commit/db030128f7d4b766f2202a3afe70ae9bc7f09c5a))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/core-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/core-realtime-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/storage-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/telemetry-kit bumped from ^0.10.0 to ^0.10.1
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/core-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/storage-kit bumped from ^0.10.0 to ^0.10.1
    * @privateaim/telemetry-kit bumped from ^0.10.0 to ^0.10.1

## [0.8.45](https://github.com/PrivateAIM/hub/compare/v0.8.44...v0.8.45) (2026-05-21)


### Bug Fixes

* widen build_size / bucket file size to bigint ([#1631](https://github.com/PrivateAIM/hub/issues/1631)) ([24922c0](https://github.com/PrivateAIM/hub/commit/24922c03db23c917fc0e7a7e35c27ff397ae3871))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.44 to ^0.8.45
    * @privateaim/core-kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/core-realtime-kit bumped from ^0.7.45 to ^0.7.46
    * @privateaim/kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/storage-kit bumped from ^0.8.44 to ^0.8.45
    * @privateaim/telemetry-kit bumped from ^0.8.44 to ^0.8.45
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.44 to ^0.8.45
    * @privateaim/core-kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/kit bumped from ^0.9.0 to ^0.10.0
    * @privateaim/storage-kit bumped from ^0.8.44 to ^0.8.45
    * @privateaim/telemetry-kit bumped from ^0.8.44 to ^0.8.45

## [0.8.44](https://github.com/PrivateAIM/hub/compare/v0.8.43...v0.8.44) (2026-05-20)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1626](https://github.com/PrivateAIM/hub/issues/1626)) ([73580a8](https://github.com/PrivateAIM/hub/commit/73580a804599727c9436652f08d5689e7063f9d5))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.43 to ^0.8.44
    * @privateaim/core-kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/core-realtime-kit bumped from ^0.7.44 to ^0.7.45
    * @privateaim/kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/storage-kit bumped from ^0.8.43 to ^0.8.44
    * @privateaim/telemetry-kit bumped from ^0.8.43 to ^0.8.44
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.43 to ^0.8.44
    * @privateaim/core-kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/kit bumped from ^0.8.43 to ^0.9.0
    * @privateaim/storage-kit bumped from ^0.8.43 to ^0.8.44
    * @privateaim/telemetry-kit bumped from ^0.8.43 to ^0.8.44

## [0.8.43](https://github.com/PrivateAIM/hub/compare/v0.8.42...v0.8.43) (2026-05-11)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/core-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/core-realtime-kit bumped from ^0.7.43 to ^0.7.44
    * @privateaim/kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/storage-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/telemetry-kit bumped from ^0.8.42 to ^0.8.43
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/core-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/storage-kit bumped from ^0.8.42 to ^0.8.43
    * @privateaim/telemetry-kit bumped from ^0.8.42 to ^0.8.43

## [0.8.42](https://github.com/PrivateAIM/hub/compare/v0.8.41...v0.8.42) (2026-05-10)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/core-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/core-realtime-kit bumped from ^0.7.42 to ^0.7.43
    * @privateaim/kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/storage-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/telemetry-kit bumped from ^0.8.41 to ^0.8.42
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/core-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/storage-kit bumped from ^0.8.41 to ^0.8.42
    * @privateaim/telemetry-kit bumped from ^0.8.41 to ^0.8.42

## [0.8.41](https://github.com/PrivateAIM/hub/compare/v0.8.40...v0.8.41) (2026-05-10)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1589](https://github.com/PrivateAIM/hub/issues/1589)) ([3358afc](https://github.com/PrivateAIM/hub/commit/3358afc590f01884ac0f6c3faaa6ef9423e47422))
* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#1592](https://github.com/PrivateAIM/hub/issues/1592)) ([727fea3](https://github.com/PrivateAIM/hub/commit/727fea3427c2932883edd249a73b251685d76aa0))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/core-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/core-realtime-kit bumped from ^0.7.41 to ^0.7.42
    * @privateaim/kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/storage-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/telemetry-kit bumped from ^0.8.40 to ^0.8.41
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/core-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/storage-kit bumped from ^0.8.40 to ^0.8.41
    * @privateaim/telemetry-kit bumped from ^0.8.40 to ^0.8.41

## [0.8.40](https://github.com/PrivateAIM/hub/compare/v0.8.39...v0.8.40) (2026-04-29)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/core-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/core-realtime-kit bumped from ^0.7.40 to ^0.7.41
    * @privateaim/kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/storage-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/telemetry-kit bumped from ^0.8.39 to ^0.8.40
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/core-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/storage-kit bumped from ^0.8.39 to ^0.8.40
    * @privateaim/telemetry-kit bumped from ^0.8.39 to ^0.8.40

## [0.8.39](https://github.com/PrivateAIM/hub/compare/v0.8.38...v0.8.39) (2026-04-29)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/core-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/core-realtime-kit bumped from ^0.7.39 to ^0.7.40
    * @privateaim/kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/storage-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/telemetry-kit bumped from ^0.8.38 to ^0.8.39
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/core-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/storage-kit bumped from ^0.8.38 to ^0.8.39
    * @privateaim/telemetry-kit bumped from ^0.8.38 to ^0.8.39

## [0.8.38](https://github.com/PrivateAIM/hub/compare/v0.8.37...v0.8.38) (2026-04-23)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/core-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/core-realtime-kit bumped from ^0.7.38 to ^0.7.39
    * @privateaim/kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/storage-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/telemetry-kit bumped from ^0.8.37 to ^0.8.38
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/core-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/storage-kit bumped from ^0.8.37 to ^0.8.38
    * @privateaim/telemetry-kit bumped from ^0.8.37 to ^0.8.38

## [0.8.37](https://github.com/PrivateAIM/hub/compare/v0.8.36...v0.8.37) (2026-04-22)


### Bug Fixes

* bump authup to v1.0.0-beta.36 ([76fb047](https://github.com/PrivateAIM/hub/commit/76fb047dfd551e4e3eddb23986693a19e68f8d3c))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1552](https://github.com/PrivateAIM/hub/issues/1552)) ([577f530](https://github.com/PrivateAIM/hub/commit/577f5305c6358470e5bf9d26faeb1d2f3b64a3dd))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/core-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/core-realtime-kit bumped from ^0.7.37 to ^0.7.38
    * @privateaim/kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/storage-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/telemetry-kit bumped from ^0.8.36 to ^0.8.37
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/core-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/storage-kit bumped from ^0.8.36 to ^0.8.37
    * @privateaim/telemetry-kit bumped from ^0.8.36 to ^0.8.37

## [0.8.36](https://github.com/PrivateAIM/hub/compare/v0.8.35...v0.8.36) (2026-04-21)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/core-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/core-realtime-kit bumped from ^0.7.36 to ^0.7.37
    * @privateaim/kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/storage-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/telemetry-kit bumped from ^0.8.35 to ^0.8.36
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/core-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/storage-kit bumped from ^0.8.35 to ^0.8.36
    * @privateaim/telemetry-kit bumped from ^0.8.35 to ^0.8.36

## [0.8.35](https://github.com/PrivateAIM/hub/compare/v0.8.34...v0.8.35) (2026-04-19)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/core-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/core-realtime-kit bumped from ^0.7.35 to ^0.7.36
    * @privateaim/kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/storage-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/telemetry-kit bumped from ^0.8.34 to ^0.8.35
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/core-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/storage-kit bumped from ^0.8.34 to ^0.8.35
    * @privateaim/telemetry-kit bumped from ^0.8.34 to ^0.8.35

## [0.8.34](https://github.com/PrivateAIM/hub/compare/v0.8.33...v0.8.34) (2026-04-16)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/core-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/core-realtime-kit bumped from ^0.7.34 to ^0.7.35
    * @privateaim/kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/storage-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/telemetry-kit bumped from ^0.8.33 to ^0.8.34
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/core-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/storage-kit bumped from ^0.8.33 to ^0.8.34
    * @privateaim/telemetry-kit bumped from ^0.8.33 to ^0.8.34

## [0.8.33](https://github.com/PrivateAIM/hub/compare/v0.8.32...v0.8.33) (2026-04-16)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/core-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/core-realtime-kit bumped from ^0.7.33 to ^0.7.34
    * @privateaim/kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/storage-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/telemetry-kit bumped from ^0.8.32 to ^0.8.33
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/core-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/storage-kit bumped from ^0.8.32 to ^0.8.33
    * @privateaim/telemetry-kit bumped from ^0.8.32 to ^0.8.33

## [0.8.32](https://github.com/PrivateAIM/hub/compare/v0.8.31...v0.8.32) (2026-04-16)


### Bug Fixes

* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.34 ([ab6e812](https://github.com/PrivateAIM/hub/commit/ab6e81246850e6378e364afaf036d4b4155b1673))
* **deps:** bump [@authup](https://github.com/authup) packages to 1.0.0-beta.35 and align admin pages ([a2d742e](https://github.com/PrivateAIM/hub/commit/a2d742e33638ddc577e44bfffcf85b2698579527))
* **deps:** bump @authup/** packages to 1.0.0-beta.31 ([#1510](https://github.com/PrivateAIM/hub/issues/1510)) ([62feb46](https://github.com/PrivateAIM/hub/commit/62feb46e9e555bbd3e2896ec8426c7a3d146cc61))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#1480](https://github.com/PrivateAIM/hub/issues/1480)) ([8d17ce6](https://github.com/PrivateAIM/hub/commit/8d17ce609123217d220e2e817122f24b09f42b72))
* **deps:** bump the minorandpatch group across 1 directory with 21 updates ([#1505](https://github.com/PrivateAIM/hub/issues/1505)) ([2a2a177](https://github.com/PrivateAIM/hub/commit/2a2a17757aab9820aefd24c0bcaa815d810df979))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-http-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/core-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/core-realtime-kit bumped from ^0.7.32 to ^0.7.33
    * @privateaim/kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/storage-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/telemetry-kit bumped from ^0.8.31 to ^0.8.32
  * peerDependencies
    * @privateaim/core-http-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/core-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/storage-kit bumped from ^0.8.31 to ^0.8.32
    * @privateaim/telemetry-kit bumped from ^0.8.31 to ^0.8.32

## [0.8.31](https://github.com/PrivateAIM/hub/compare/v0.8.30...v0.8.31) (2026-03-03)


### Bug Fixes

* **deps:** bump the minorandpatch group with 5 updates ([#1468](https://github.com/PrivateAIM/hub/issues/1468)) ([b419d03](https://github.com/PrivateAIM/hub/commit/b419d035469c2c789298c5214afb06278388d42c))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/core-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/telemetry-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/core-http-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/core-realtime-kit bumped from ^0.7.31 to ^0.7.32
    * @privateaim/storage-kit bumped from ^0.8.30 to ^0.8.31
  * peerDependencies
    * @privateaim/kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/core-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/core-http-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/storage-kit bumped from ^0.8.30 to ^0.8.31
    * @privateaim/telemetry-kit bumped from ^0.8.30 to ^0.8.31

## [0.8.30](https://github.com/PrivateAIM/hub/compare/v0.8.29...v0.8.30) (2026-03-02)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/core-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/telemetry-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/core-http-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/core-realtime-kit bumped from ^0.7.30 to ^0.7.31
    * @privateaim/storage-kit bumped from ^0.8.29 to ^0.8.30
  * peerDependencies
    * @privateaim/kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/core-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/core-http-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/storage-kit bumped from ^0.8.29 to ^0.8.30
    * @privateaim/telemetry-kit bumped from ^0.8.29 to ^0.8.30

## [0.8.29](https://github.com/PrivateAIM/hub/compare/v0.8.28...v0.8.29) (2026-03-02)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/core-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/telemetry-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/core-http-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/core-realtime-kit bumped from ^0.7.29 to ^0.7.30
    * @privateaim/storage-kit bumped from ^0.8.28 to ^0.8.29
  * peerDependencies
    * @privateaim/kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/core-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/core-http-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/storage-kit bumped from ^0.8.28 to ^0.8.29
    * @privateaim/telemetry-kit bumped from ^0.8.28 to ^0.8.29

## [0.8.28](https://github.com/PrivateAIM/hub/compare/v0.8.27...v0.8.28) (2026-02-26)


### Features

* explicit master image build trigger ([#1447](https://github.com/PrivateAIM/hub/issues/1447)) ([7909f52](https://github.com/PrivateAIM/hub/commit/7909f52ef32a3fc1345cea80f1e91938cdd7fe89))
* master image card with progress & build_status ([#1431](https://github.com/PrivateAIM/hub/issues/1431)) ([f3b1b2d](https://github.com/PrivateAIM/hub/commit/f3b1b2d286064c1ddc8ee85b2b6b7dd8826179a3))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1441](https://github.com/PrivateAIM/hub/issues/1441)) ([57c0a94](https://github.com/PrivateAIM/hub/commit/57c0a94c2e93bb13493306333490fa43b92d73fc))
* **deps:** bump the minorandpatch group across 1 directory with 15 updates ([#1415](https://github.com/PrivateAIM/hub/issues/1415)) ([ae2e03c](https://github.com/PrivateAIM/hub/commit/ae2e03cea61aa74820128bc22039d5f23f51466f))
* disable master image item if not built ([#1433](https://github.com/PrivateAIM/hub/issues/1433)) ([6389577](https://github.com/PrivateAIM/hub/commit/6389577effa4d6130527351a2a4bef06100c6d5f))
* entrypoint selection + refactor analysis steps ([#1428](https://github.com/PrivateAIM/hub/issues/1428)) ([d48e274](https://github.com/PrivateAIM/hub/commit/d48e2748abbf0793a0ad9dd41ff219b2ccce66ab))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/core-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/telemetry-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/core-http-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/core-realtime-kit bumped from ^0.7.28 to ^0.7.29
    * @privateaim/storage-kit bumped from ^0.8.27 to ^0.8.28
  * peerDependencies
    * @privateaim/kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/core-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/core-http-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/storage-kit bumped from ^0.8.27 to ^0.8.28
    * @privateaim/telemetry-kit bumped from ^0.8.27 to ^0.8.28

## [0.8.27](https://github.com/PrivateAIM/hub/compare/v0.8.26...v0.8.27) (2026-02-12)


### Features

* refactor process-status enums ([#1410](https://github.com/PrivateAIM/hub/issues/1410)) ([cf7a594](https://github.com/PrivateAIM/hub/commit/cf7a5947c06fbf1d6afbe1412a2e8dd992023ef4))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/core-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/telemetry-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/core-http-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/core-realtime-kit bumped from ^0.7.27 to ^0.7.28
    * @privateaim/storage-kit bumped from ^0.8.26 to ^0.8.27
  * peerDependencies
    * @privateaim/kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/core-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/core-http-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/storage-kit bumped from ^0.8.26 to ^0.8.27
    * @privateaim/telemetry-kit bumped from ^0.8.26 to ^0.8.27

## [0.8.26](https://github.com/PrivateAIM/hub/compare/v0.8.25...v0.8.26) (2026-02-11)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/core-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/telemetry-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/core-http-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/core-realtime-kit bumped from ^0.7.26 to ^0.7.27
    * @privateaim/storage-kit bumped from ^0.8.25 to ^0.8.26
  * peerDependencies
    * @privateaim/kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/core-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/core-http-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/storage-kit bumped from ^0.8.25 to ^0.8.26
    * @privateaim/telemetry-kit bumped from ^0.8.25 to ^0.8.26

## [0.8.25](https://github.com/PrivateAIM/hub/compare/v0.8.24...v0.8.25) (2026-02-09)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/core-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/telemetry-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/core-http-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/core-realtime-kit bumped from ^0.7.25 to ^0.7.26
    * @privateaim/storage-kit bumped from ^0.8.24 to ^0.8.25
  * peerDependencies
    * @privateaim/kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/core-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/core-http-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/storage-kit bumped from ^0.8.24 to ^0.8.25
    * @privateaim/telemetry-kit bumped from ^0.8.24 to ^0.8.25

## [0.8.24](https://github.com/PrivateAIM/hub/compare/v0.8.23...v0.8.24) (2026-02-09)


### Features

* analysis storage manager component + http endpoint integration ([#1401](https://github.com/PrivateAIM/hub/issues/1401)) ([3ee2e02](https://github.com/PrivateAIM/hub/commit/3ee2e025c725fdafe3359fe502bc05a1757b81f2))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#1399](https://github.com/PrivateAIM/hub/issues/1399)) ([e14f030](https://github.com/PrivateAIM/hub/commit/e14f03035b67cdb0058ac6194a312ea24bbfb038))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/core-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/telemetry-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/core-http-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/core-realtime-kit bumped from ^0.7.24 to ^0.7.25
    * @privateaim/storage-kit bumped from ^0.8.23 to ^0.8.24
  * peerDependencies
    * @privateaim/kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/core-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/core-http-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/storage-kit bumped from ^0.8.23 to ^0.8.24
    * @privateaim/telemetry-kit bumped from ^0.8.23 to ^0.8.24

## [0.8.23](https://github.com/PrivateAIM/hub/compare/v0.8.22...v0.8.23) (2026-02-02)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 19 updates ([#1392](https://github.com/PrivateAIM/hub/issues/1392)) ([23060bf](https://github.com/PrivateAIM/hub/commit/23060bfce24100d17d4d83c7ee45ed6d85073c6b))
* initializing event component + reading event batches ([482e9e6](https://github.com/PrivateAIM/hub/commit/482e9e65f2aba1811bec26c4fcebe4d4bc91234b))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/core-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/telemetry-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/core-http-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/core-realtime-kit bumped from ^0.7.23 to ^0.7.24
    * @privateaim/storage-kit bumped from ^0.8.22 to ^0.8.23
  * peerDependencies
    * @privateaim/kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/core-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/core-http-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/storage-kit bumped from ^0.8.22 to ^0.8.23
    * @privateaim/telemetry-kit bumped from ^0.8.22 to ^0.8.23

## [0.8.22](https://github.com/PrivateAIM/hub/compare/v0.8.21...v0.8.22) (2026-01-27)


### Features

* add aggregation column nodes_approved + build_nodes_valid ([#1308](https://github.com/PrivateAIM/hub/issues/1308)) ([2ef0d57](https://github.com/PrivateAIM/hub/commit/2ef0d5701c66b6f4b45a162c7b9413efd8764d1f))
* analysis-distributor  ([#1285](https://github.com/PrivateAIM/hub/issues/1285)) ([5da60be](https://github.com/PrivateAIM/hub/commit/5da60be91c4ae27ea16369b5d7e3d09782118826))
* bucket-file aggregation with analysis-bucket-file management ([#1324](https://github.com/PrivateAIM/hub/issues/1324)) ([00d5aa8](https://github.com/PrivateAIM/hub/commit/00d5aa8bc16a66d7a761ef60b2b4ec27983e5c9a))
* build/push progress analysis & master images ([#1345](https://github.com/PrivateAIM/hub/issues/1345)) ([ca9919f](https://github.com/PrivateAIM/hub/commit/ca9919f92e05a4f407dc8bb849c971068522e53e))
* check handlers for analysis building and distribution ([#1318](https://github.com/PrivateAIM/hub/issues/1318)) ([a43ba20](https://github.com/PrivateAIM/hub/commit/a43ba203223ee5ffc00e63c3ff1d8829970590b2))
* migrate to esm & replace jest with vitest ([#1368](https://github.com/PrivateAIM/hub/issues/1368)) ([5a4d9d1](https://github.com/PrivateAIM/hub/commit/5a4d9d1ce118f65740aa49caf948208eac299032))
* rename run_status to execution_status ([e039cb7](https://github.com/PrivateAIM/hub/commit/e039cb7a6c436e279053b08c8de933d126637608))
* replace AnalysisXXXStatus with ProcessStatus ([#1276](https://github.com/PrivateAIM/hub/issues/1276)) ([f4826cf](https://github.com/PrivateAIM/hub/commit/f4826cf0938d0171565a1aae880c5d724fbc107b))
* replace loki with victorialogs ([#1346](https://github.com/PrivateAIM/hub/issues/1346)) ([ddf42ce](https://github.com/PrivateAIM/hub/commit/ddf42ced181c4e29ab55c2f5e1ebc155c44095c7))
* replace robot with client entity ([#1349](https://github.com/PrivateAIM/hub/issues/1349)) ([f4025bc](https://github.com/PrivateAIM/hub/commit/f4025bcf891783f12b609892e75feeb3f1abbef3))
* store analysis build hash, size & os ([#1374](https://github.com/PrivateAIM/hub/issues/1374)) ([6110ba6](https://github.com/PrivateAIM/hub/commit/6110ba6c94b3321c1477173c35afdea8b04ad33d))


### Bug Fixes

* change order of vault registration ([a3d55f3](https://github.com/PrivateAIM/hub/commit/a3d55f3e90a419d1a92e87f9c40cc7f7adcedca1))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1343](https://github.com/PrivateAIM/hub/issues/1343)) ([015daa8](https://github.com/PrivateAIM/hub/commit/015daa8d7403b906eeb175d7ab83dd9df665dc6a))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1292](https://github.com/PrivateAIM/hub/issues/1292)) ([acdc7cb](https://github.com/PrivateAIM/hub/commit/acdc7cb8aa12e85818d69638c29ab79c74fbcbb6))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1329](https://github.com/PrivateAIM/hub/issues/1329)) ([7b394da](https://github.com/PrivateAIM/hub/commit/7b394da159d8e52cc37fe489832307a234f3ddb0))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1331](https://github.com/PrivateAIM/hub/issues/1331)) ([2802bc3](https://github.com/PrivateAIM/hub/commit/2802bc319b84453f8bb351ba1723d9a58bba9830))
* disable image command arguments if analysis is locked ([fac0d48](https://github.com/PrivateAIM/hub/commit/fac0d482c207bfba527b3e1692fd8dfefa189187))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/core-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/telemetry-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/core-http-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/core-realtime-kit bumped from ^0.7.22 to ^0.7.23
    * @privateaim/storage-kit bumped from ^0.8.21 to ^0.8.22
  * peerDependencies
    * @privateaim/kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/core-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/core-http-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/storage-kit bumped from ^0.8.21 to ^0.8.22
    * @privateaim/telemetry-kit bumped from ^0.8.21 to ^0.8.22

## [0.8.21](https://github.com/PrivateAIM/hub/compare/v0.8.20...v0.8.21) (2025-11-04)


### Features

* redesign analysis view and configuration ([#1254](https://github.com/PrivateAIM/hub/issues/1254)) ([b06fb94](https://github.com/PrivateAIM/hub/commit/b06fb945739afd1a82c1afc77ef493c318f243ac))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/core-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/telemetry-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/core-http-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/core-realtime-kit bumped from ^0.7.21 to ^0.7.22
    * @privateaim/storage-kit bumped from ^0.8.20 to ^0.8.21
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/storage-kit bumped from ^0.8.20 to ^0.8.21
    * @privateaim/telemetry-kit bumped from ^0.8.20 to ^0.8.21

## [0.8.20](https://github.com/PrivateAIM/hub/compare/v0.8.19...v0.8.20) (2025-10-29)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1246](https://github.com/PrivateAIM/hub/issues/1246)) ([bc898f9](https://github.com/PrivateAIM/hub/commit/bc898f9e40b52d6a93b815f9a07fb517219d051f))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#1231](https://github.com/PrivateAIM/hub/issues/1231)) ([dddccd3](https://github.com/PrivateAIM/hub/commit/dddccd358e8caa9512bd8945dd8f1efc7155b20e))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#1249](https://github.com/PrivateAIM/hub/issues/1249)) ([2fad46d](https://github.com/PrivateAIM/hub/commit/2fad46d04dd4201326d802e0b9365877b95d5f21))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/core-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/telemetry-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/core-http-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/core-realtime-kit bumped from ^0.7.20 to ^0.7.21
    * @privateaim/storage-kit bumped from ^0.8.19 to ^0.8.20
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/storage-kit bumped from ^0.8.19 to ^0.8.20
    * @privateaim/telemetry-kit bumped from ^0.8.19 to ^0.8.20

## [0.8.19](https://github.com/PrivateAIM/hub/compare/v0.8.18...v0.8.19) (2025-09-24)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#1204](https://github.com/PrivateAIM/hub/issues/1204)) ([72923d8](https://github.com/PrivateAIM/hub/commit/72923d81911880e176907e893c62241fe7f849f3))
* list handlers processing queue ([#1221](https://github.com/PrivateAIM/hub/issues/1221)) ([74df4b8](https://github.com/PrivateAIM/hub/commit/74df4b8adf78a1d912cfd87c541e060703b3889a))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/core-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/telemetry-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/core-http-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/core-realtime-kit bumped from ^0.7.19 to ^0.7.20
    * @privateaim/storage-kit bumped from ^0.8.18 to ^0.8.19
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/storage-kit bumped from ^0.8.18 to ^0.8.19
    * @privateaim/telemetry-kit bumped from ^0.8.18 to ^0.8.19

## [0.8.18](https://github.com/PrivateAIM/hub/compare/v0.8.17...v0.8.18) (2025-09-16)


### Features

* list handler class with stack (fifo) processing ([0281360](https://github.com/PrivateAIM/hub/commit/0281360bc0ff1a549e3ca08510c6e6be8abfed1b))
* reload button for analysis logs ([bcb8e61](https://github.com/PrivateAIM/hub/commit/bcb8e61e65dc77ce26bafcf26c8a004d12013fbc))


### Bug Fixes

* bootstrap-vue-next useModal,orchestrator,... usage ([5a929ae](https://github.com/PrivateAIM/hub/commit/5a929aed655c5ab6bd625c3d75eb3155e8512a14))
* bucket file deletion ([c96febb](https://github.com/PrivateAIM/hub/commit/c96febb91051efbc141ac14a9182e5a19dd9a28a))
* change analysis bucket file list without socket events ([#1196](https://github.com/PrivateAIM/hub/issues/1196)) ([369193c](https://github.com/PrivateAIM/hub/commit/369193c9d30aa36ecbc2bf0c7a5dabdc2c1ea7d6))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1194](https://github.com/PrivateAIM/hub/issues/1194)) ([46336b8](https://github.com/PrivateAIM/hub/commit/46336b8d8f320705bf216bab81ed61d940ff2895))
* remove fooo keyword in analysis-wizard ([#1195](https://github.com/PrivateAIM/hub/issues/1195)) ([b9834da](https://github.com/PrivateAIM/hub/commit/b9834da89bb77048bb39bd6322c805b6b400e3bb))
* rendering analysis wizard modal ([9c28b0c](https://github.com/PrivateAIM/hub/commit/9c28b0c50c9ee9d27934af991fcf1765d16493d8))
* rendering master image events ([ff5d016](https://github.com/PrivateAIM/hub/commit/ff5d0169e44bba7713be7738848f40dd095033ad))
* socket resources nsp pattern + project master-image requirement ([2d7be7f](https://github.com/PrivateAIM/hub/commit/2d7be7f333e6c06074f2ba9c5489f6685a6ab2ec))
* submit and process socket events ([0240664](https://github.com/PrivateAIM/hub/commit/02406645a5171a235845935b03f189517c0331cb))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/core-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/telemetry-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/core-http-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/core-realtime-kit bumped from ^0.7.18 to ^0.7.19
    * @privateaim/storage-kit bumped from ^0.8.17 to ^0.8.18
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/storage-kit bumped from ^0.8.17 to ^0.8.18
    * @privateaim/telemetry-kit bumped from ^0.8.17 to ^0.8.18

## [0.8.17](https://github.com/PrivateAIM/hub/compare/v0.8.16...v0.8.17) (2025-09-01)


### Bug Fixes

* add missing attributes for analysis-node-log submission ([b0ddabd](https://github.com/PrivateAIM/hub/commit/b0ddabd4fd8a744ad15cac877454988958319261))
* **deps:** bump the minorandpatch group across 1 directory with 6 updates ([#1173](https://github.com/PrivateAIM/hub/issues/1173)) ([47fa968](https://github.com/PrivateAIM/hub/commit/47fa968c35135638d3c55a6e58cd94ca8a0079b9))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/core-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/telemetry-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/core-http-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/core-realtime-kit bumped from ^0.7.17 to ^0.7.18
    * @privateaim/storage-kit bumped from ^0.8.16 to ^0.8.17
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/storage-kit bumped from ^0.8.16 to ^0.8.17
    * @privateaim/telemetry-kit bumped from ^0.8.16 to ^0.8.17

## [0.8.16](https://github.com/PrivateAIM/hub/compare/v0.8.15...v0.8.16) (2025-08-26)


### Features

* integrated telemetry service (kit + service) in server-core package ([2af7e01](https://github.com/PrivateAIM/hub/commit/2af7e0145e89884d3473568e3bbcee2911e2bb73))
* log rendering component(s) ([424ee0d](https://github.com/PrivateAIM/hub/commit/424ee0d003de17d02770a5b2bed6fe4a1e968773))
* move log-store, loki setup etc. to telemetry service ([#1151](https://github.com/PrivateAIM/hub/issues/1151)) ([8b38b0e](https://github.com/PrivateAIM/hub/commit/8b38b0ee0fafafb121eb4efb0aaf548c27edcde4))
* remove rsa key generation feature ([b754dfc](https://github.com/PrivateAIM/hub/commit/b754dfce9e17a28e09319e14deb0c5473c0b2ae6))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1162](https://github.com/PrivateAIM/hub/issues/1162)) ([2aa8123](https://github.com/PrivateAIM/hub/commit/2aa8123394aafdd3dbc1eb5284a2bdc5fcc659a9))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1132](https://github.com/PrivateAIM/hub/issues/1132)) ([f1d5add](https://github.com/PrivateAIM/hub/commit/f1d5adddfef56889d1c6aab8cefd4bfd6993eb2a))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#1149](https://github.com/PrivateAIM/hub/issues/1149)) ([6ad2f9a](https://github.com/PrivateAIM/hub/commit/6ad2f9aa8f9a9e93e3624ec8d6bf2517c122822a))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#1167](https://github.com/PrivateAIM/hub/issues/1167)) ([9f12a16](https://github.com/PrivateAIM/hub/commit/9f12a16ccb268989579e0a6464c3e9c189bf042f))
* docker file & entrypoint + added amqp config to telemetry service ([2ad782b](https://github.com/PrivateAIM/hub/commit/2ad782bf188ad087d4e4d720eb2812254dcc202e))
* domain subscriber + queue event create task submission ([94c61ea](https://github.com/PrivateAIM/hub/commit/94c61ead90db550f50edbd9217fb1956230e9609))
* rendering events table ([4d3c04d](https://github.com/PrivateAIM/hub/commit/4d3c04dedb2a12d3aca5c22e35d9ab3b0bfa4e21))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/core-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/telemetry-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/core-http-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/core-realtime-kit bumped from ^0.7.16 to ^0.7.17
    * @privateaim/storage-kit bumped from ^0.8.15 to ^0.8.16
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/storage-kit bumped from ^0.8.15 to ^0.8.16
    * @privateaim/telemetry-kit bumped from ^0.8.15 to ^0.8.16

## [0.8.15](https://github.com/PrivateAIM/hub/compare/v0.8.14...v0.8.15) (2025-07-30)


### Features

* align analysis-logs & initital log render view ([5fd2365](https://github.com/PrivateAIM/hub/commit/5fd236552dd8489d7ab00bf6f59751824ce554fd))
* event (re-) modelling ([#1125](https://github.com/PrivateAIM/hub/issues/1125)) ([621f704](https://github.com/PrivateAIM/hub/commit/621f7041794d0bf6d530445a9c3e7c9b66a373ba))
* migrated to authup v1.0.0-beta.27 ([f96db78](https://github.com/PrivateAIM/hub/commit/f96db782a5b74e3aa8ab1ada270af770f3c92631))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.14 to ^0.8.15
    * @privateaim/kit bumped from ^0.8.14 to ^0.8.15
    * @privateaim/core-http-kit bumped from ^0.8.14 to ^0.8.15
    * @privateaim/storage-kit bumped from ^0.8.14 to ^0.8.15
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.14 to ^0.8.15
    * @privateaim/storage-kit bumped from ^0.8.14 to ^0.8.15

## [0.8.14](https://github.com/PrivateAIM/hub/compare/v0.8.13...v0.8.14) (2025-07-10)


### Features

* analysis-node-event entity, subscriber & client ([#1096](https://github.com/PrivateAIM/hub/issues/1096)) ([6351376](https://github.com/PrivateAIM/hub/commit/635137696684b181962055dff5afa66b80567e26))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1114](https://github.com/PrivateAIM/hub/issues/1114)) ([1b644a8](https://github.com/PrivateAIM/hub/commit/1b644a8df5200356bc91c624379917c8dd409fdc))
* **deps:** bump the minorandpatch group across 1 directory with 19 updates ([#1099](https://github.com/PrivateAIM/hub/issues/1099)) ([30b0ab6](https://github.com/PrivateAIM/hub/commit/30b0ab6b748b287380eb84ac0c8aae4ee22e0be7))
* **deps:** bump the minorandpatch group across 1 directory with 24 updates ([#1084](https://github.com/PrivateAIM/hub/issues/1084)) ([92a3f43](https://github.com/PrivateAIM/hub/commit/92a3f43eb47795a7fff756939a036f2e771bd3cd))
* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#1091](https://github.com/PrivateAIM/hub/issues/1091)) ([5da2ab0](https://github.com/PrivateAIM/hub/commit/5da2ab0af1133b1c8408317486fb6394cdb2452e))
* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#1105](https://github.com/PrivateAIM/hub/issues/1105)) ([c4f9255](https://github.com/PrivateAIM/hub/commit/c4f9255832f6473ea1d3fc1793ff9ec2aefacf4c))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.13 to ^0.8.14
    * @privateaim/kit bumped from ^0.8.13 to ^0.8.14
    * @privateaim/core-http-kit bumped from ^0.8.13 to ^0.8.14
    * @privateaim/storage-kit bumped from ^0.8.13 to ^0.8.14
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.13 to ^0.8.14
    * @privateaim/storage-kit bumped from ^0.8.13 to ^0.8.14

## [0.8.13](https://github.com/PrivateAIM/hub/compare/v0.8.12...v0.8.13) (2025-05-05)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1052](https://github.com/PrivateAIM/hub/issues/1052)) ([d29805f](https://github.com/PrivateAIM/hub/commit/d29805f3b0306b97a56cdd9882ac90e5d66800a6))
* quick fix for analysis bucket file realtime updates ([0e6e2c2](https://github.com/PrivateAIM/hub/commit/0e6e2c2417eac63306981de485b2843cfdb44967))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.12 to ^0.8.13
    * @privateaim/kit bumped from ^0.8.12 to ^0.8.13
    * @privateaim/core-http-kit bumped from ^0.8.12 to ^0.8.13
    * @privateaim/storage-kit bumped from ^0.8.12 to ^0.8.13
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.12 to ^0.8.13
    * @privateaim/storage-kit bumped from ^0.8.12 to ^0.8.13

## [0.8.12](https://github.com/PrivateAIM/hub/compare/v0.8.11...v0.8.12) (2025-04-25)


### Features

* initial design adjustments ([7b0681b](https://github.com/PrivateAIM/hub/commit/7b0681b481c8c022173c7e0d72f1f573c0ed2783))


### Bug Fixes

* handling entity delete handler ([8ded64f](https://github.com/PrivateAIM/hub/commit/8ded64f100e99da481190bfe0db30921721f2bbc))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.11 to ^0.8.12
    * @privateaim/kit bumped from ^0.8.11 to ^0.8.12
    * @privateaim/core-http-kit bumped from ^0.8.11 to ^0.8.12
    * @privateaim/storage-kit bumped from ^0.8.11 to ^0.8.12
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.11 to ^0.8.12
    * @privateaim/storage-kit bumped from ^0.8.11 to ^0.8.12

## [0.8.11](https://github.com/PrivateAIM/hub/compare/v0.8.10...v0.8.11) (2025-04-24)


### Features

* initial permission assignment ui component ([#1027](https://github.com/PrivateAIM/hub/issues/1027)) ([6ec6a87](https://github.com/PrivateAIM/hub/commit/6ec6a876b368f6cb373976a1d126f9119bed429e))


### Bug Fixes

* **deps:** bump the minorandpatch group with 4 updates ([#1039](https://github.com/PrivateAIM/hub/issues/1039)) ([c2f6c6e](https://github.com/PrivateAIM/hub/commit/c2f6c6e0803044d7a024560d4e41b9e2119c415e))
* realtime updates & simplified analysis wizard file event management ([6c4521e](https://github.com/PrivateAIM/hub/commit/6c4521ea33908002c246e16bef8833f51828e07f))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.10 to ^0.8.11
    * @privateaim/kit bumped from ^0.8.10 to ^0.8.11
    * @privateaim/core-http-kit bumped from ^0.8.10 to ^0.8.11
    * @privateaim/storage-kit bumped from ^0.8.10 to ^0.8.11
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.10 to ^0.8.11
    * @privateaim/storage-kit bumped from ^0.8.10 to ^0.8.11

## [0.8.10](https://github.com/PrivateAIM/hub/compare/v0.8.9...v0.8.10) (2025-04-23)


### Bug Fixes

* better typing for slot props ([58d514b](https://github.com/PrivateAIM/hub/commit/58d514b96d759eab9356431876cd15d9ed592f4f))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.9 to ^0.8.10
    * @privateaim/kit bumped from ^0.8.9 to ^0.8.10
    * @privateaim/core-http-kit bumped from ^0.8.9 to ^0.8.10
    * @privateaim/storage-kit bumped from ^0.8.9 to ^0.8.10
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.9 to ^0.8.10
    * @privateaim/storage-kit bumped from ^0.8.9 to ^0.8.10

## [0.8.9](https://github.com/PrivateAIM/hub/compare/v0.8.8...v0.8.9) (2025-04-17)


### Features

* restructure domain event handling ([2ad7318](https://github.com/PrivateAIM/hub/commit/2ad7318930bd342d571105982fc92996443326fa))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.8 to ^0.8.9
    * @privateaim/kit bumped from ^0.8.8 to ^0.8.9
    * @privateaim/core-http-kit bumped from ^0.8.8 to ^0.8.9
    * @privateaim/storage-kit bumped from ^0.8.8 to ^0.8.9
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.8 to ^0.8.9
    * @privateaim/storage-kit bumped from ^0.8.8 to ^0.8.9

## [0.8.8](https://github.com/PrivateAIM/hub/compare/v0.8.7...v0.8.8) (2025-04-15)


### Features

* migrated to authup v1.0.0-beta.25 ([a5f6b65](https://github.com/PrivateAIM/hub/commit/a5f6b65499ee3a8c4b4bbdcda47979fa73ee5c48))
* minor redesign to analysis-nodes rendering in analysis view ([23224f5](https://github.com/PrivateAIM/hub/commit/23224f564b8749d8848c5c1f815f11dde290e9e1))
* reusable client authentication hook ([0a608cd](https://github.com/PrivateAIM/hub/commit/0a608cd94984314166c15fa11684e022b5ceb53e))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.7 to ^0.8.8
    * @privateaim/kit bumped from ^0.8.7 to ^0.8.8
    * @privateaim/core-http-kit bumped from ^0.8.7 to ^0.8.8
    * @privateaim/storage-kit bumped from ^0.8.7 to ^0.8.8
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.7 to ^0.8.8
    * @privateaim/storage-kit bumped from ^0.8.7 to ^0.8.8

## [0.8.7](https://github.com/PrivateAIM/hub/compare/v0.8.6...v0.8.7) (2025-03-12)


### Bug Fixes

* remove step property in analysis logs ([6737e26](https://github.com/PrivateAIM/hub/commit/6737e263a6f9fb019568fc51a77af6c7ace5452a))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.6 to ^0.8.7
    * @privateaim/kit bumped from ^0.8.6 to ^0.8.7
    * @privateaim/core-http-kit bumped from ^0.8.6 to ^0.8.7
    * @privateaim/storage-kit bumped from ^0.8.6 to ^0.8.7
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.6 to ^0.8.7
    * @privateaim/storage-kit bumped from ^0.8.6 to ^0.8.7

## [0.8.6](https://github.com/PrivateAIM/hub/compare/v0.8.5...v0.8.6) (2025-03-04)


### Features

* add analysis incoming view on project page ([488303a](https://github.com/PrivateAIM/hub/commit/488303a2d3c77b1af978090ed7bc34d6d3dc6e2e))
* avoid displaying uuids when meaningful ([0a4a13f](https://github.com/PrivateAIM/hub/commit/0a4a13f28a2a488eacdba78e5961d24f15c0bce2))
* command-arguments editor in analysis wizard ([#994](https://github.com/PrivateAIM/hub/issues/994)) ([e8e450f](https://github.com/PrivateAIM/hub/commit/e8e450f5e14e108cedf17844f258d898c44cbdcc))
* emit updated analysis object ([b5724b0](https://github.com/PrivateAIM/hub/commit/b5724b0b51df229fed85a17f37e9f385371d4e0b))
* enable resetting image command arguments in wizard ([d080301](https://github.com/PrivateAIM/hub/commit/d080301333e161e70c22517d886d20fb038f7375))
* enable sorting {analysis,project}-node by node name ([5cd32c0](https://github.com/PrivateAIM/hub/commit/5cd32c040ff7b1c16ed76c0b73f07403b2666aa2))
* master-images command arguments extension ([#991](https://github.com/PrivateAIM/hub/issues/991)) ([7b8d860](https://github.com/PrivateAIM/hub/commit/7b8d86086af5afcc450833f8b07301346ce32a80))
* move analysis image command to master image analysis wizard step ([8058362](https://github.com/PrivateAIM/hub/commit/80583621594f50749ce4d6894d55461683ef4d84))
* redesigned station picker ([#977](https://github.com/PrivateAIM/hub/issues/977)) ([d9b967b](https://github.com/PrivateAIM/hub/commit/d9b967b4cdb15cdcb1085e662b55600dc1073b37))
* refactor command precondition + change order in build_start command ([#981](https://github.com/PrivateAIM/hub/issues/981)) ([85aa834](https://github.com/PrivateAIM/hub/commit/85aa8348dd91a4394ed700d5f57f5de28f80f827))
* reorganized analysis wizard steps ([#978](https://github.com/PrivateAIM/hub/issues/978)) ([9e1913e](https://github.com/PrivateAIM/hub/commit/9e1913e2dbbd98f1fc018ed621d37b78261446eb))
* unify assign action for relational components ([775120a](https://github.com/PrivateAIM/hub/commit/775120a1b24b6f1f409fd003b4d5b23f00adde4d))
* use p-256 for ecdh algorithm ([ec9f241](https://github.com/PrivateAIM/hub/commit/ec9f241b693c8fca0275802aec3e5487711bba69))


### Bug Fixes

* add missing pagination to project node selection ([b9e6a4d](https://github.com/PrivateAIM/hub/commit/b9e6a4de22473521937d25a718233c08d5c369fd))
* analysis update handler ([41a5b86](https://github.com/PrivateAIM/hub/commit/41a5b86438c5f56ac4fd50e4a7f40c8353006e52))
* better ux for analysis wizard, when no entries are selected ([f3e562c](https://github.com/PrivateAIM/hub/commit/f3e562c47b77a341fc50bb0103fe987ffd240cd1))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#973](https://github.com/PrivateAIM/hub/issues/973)) ([6c3b98e](https://github.com/PrivateAIM/hub/commit/6c3b98e665d641005d223e348ff0970b453dbf0e))
* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#985](https://github.com/PrivateAIM/hub/issues/985)) ([ad6992c](https://github.com/PrivateAIM/hub/commit/ad6992c95cc0cf79a88abb5d47f5fdd62c0d4222))
* minor ui adjustments ([894b988](https://github.com/PrivateAIM/hub/commit/894b9886ae7a04373ce7d8501816ee5ca1ff38bc))
* reset image_command_arguments after master image change ([c904823](https://github.com/PrivateAIM/hub/commit/c904823cea8a6269259e60a29b9c1e2192aef4dd))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.5 to ^0.8.6
    * @privateaim/kit bumped from ^0.8.5 to ^0.8.6
    * @privateaim/core-http-kit bumped from ^0.8.5 to ^0.8.6
    * @privateaim/storage-kit bumped from ^0.8.5 to ^0.8.6
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.5 to ^0.8.6
    * @privateaim/storage-kit bumped from ^0.8.5 to ^0.8.6

## [0.8.5](https://github.com/PrivateAIM/hub/compare/v0.8.4...v0.8.5) (2025-01-22)


### Features

* add public_key property to node entity ([69fe08e](https://github.com/PrivateAIM/hub/commit/69fe08e4732852d4cbd977a9bcb145f7fa0cfc15))
* allow node registry_id to be undefined ([a049c7a](https://github.com/PrivateAIM/hub/commit/a049c7ac5a69416ab643a908290e1047a5f7addb))
* basic web crypto implementation (P.P. research-project) + node key-pair generation ([#912](https://github.com/PrivateAIM/hub/issues/912)) ([8cdb9d8](https://github.com/PrivateAIM/hub/commit/8cdb9d8ff140400426ccbd61f254a47fa0e3fab1))
* bump authup dependencies & adjusted code base ([90f7131](https://github.com/PrivateAIM/hub/commit/90f7131723e4e00dad04cb5ababa3e3f232e9c24))
* enable ecdh key pair generation ([#961](https://github.com/PrivateAIM/hub/issues/961)) ([4139e76](https://github.com/PrivateAIM/hub/commit/4139e7693247b2cbb0272efb5f70b8af975a351e))
* enhance typing for doamin entities ([9d7c516](https://github.com/PrivateAIM/hub/commit/9d7c51644b66c9361e5436e2c43f463f4f219f90))
* redesign analysis file upload ([#956](https://github.com/PrivateAIM/hub/issues/956)) ([2e8cb38](https://github.com/PrivateAIM/hub/commit/2e8cb38ac0c34ac8059362f2316e588e938243e2))
* refactoring of master-image workflow ([#845](https://github.com/PrivateAIM/hub/issues/845)) ([7d2b866](https://github.com/PrivateAIM/hub/commit/7d2b8662b24dcf411d3ae8232152fecf53167382))


### Bug Fixes

* **deps:** bump @authup/core-kit from 1.0.0-beta.22 to 1.0.0-beta.23 ([#896](https://github.com/PrivateAIM/hub/issues/896)) ([e0dcfed](https://github.com/PrivateAIM/hub/commit/e0dcfed47320bd53fadbca11a05ca677ed0ef7ff))
* **deps:** bump @authup/kit from 1.0.0-beta.22 to 1.0.0-beta.23 ([#901](https://github.com/PrivateAIM/hub/issues/901)) ([00a447c](https://github.com/PrivateAIM/hub/commit/00a447ce40ab17b67b0809b41c4233e424303a7c))
* **deps:** bump authup to v1.0.0-beta.24 ([#963](https://github.com/PrivateAIM/hub/issues/963)) ([90c40c0](https://github.com/PrivateAIM/hub/commit/90c40c0d55018557ee8bb381aad7e3cfbcd29b83))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#962](https://github.com/PrivateAIM/hub/issues/962)) ([caf2001](https://github.com/PrivateAIM/hub/commit/caf2001c0e4dad30f24e4d66ce51ca8c89aba818))
* **deps:** bump the minorandpatch group across 1 directory with 31 updates ([#945](https://github.com/PrivateAIM/hub/issues/945)) ([448e9b8](https://github.com/PrivateAIM/hub/commit/448e9b86bf80f83c4aa8bb32ee0a75190a1d5cb8))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#954](https://github.com/PrivateAIM/hub/issues/954)) ([aa26580](https://github.com/PrivateAIM/hub/commit/aa2658002e869c736ba7079018b198b324b927e7))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.4 to ^0.8.5
    * @privateaim/kit bumped from ^0.8.4 to ^0.8.5
    * @privateaim/core-http-kit bumped from ^0.8.4 to ^0.8.5
    * @privateaim/storage-kit bumped from ^0.8.4 to ^0.8.5
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.4 to ^0.8.5
    * @privateaim/storage-kit bumped from ^0.8.4 to ^0.8.5

## [0.8.4](https://github.com/PrivateAIM/hub/compare/v0.8.3...v0.8.4) (2024-10-24)


### Features

* bump authup & implement async policy & permission evaluation ([#807](https://github.com/PrivateAIM/hub/issues/807)) ([d065562](https://github.com/PrivateAIM/hub/commit/d065562585076e26553ad5a39f4a5789f7e18f24))
* bump authup & vuecs packages + refactored navigation ([c4db8d5](https://github.com/PrivateAIM/hub/commit/c4db8d51588b3d701815e2ba2f9b80e594f3663f))


### Bug Fixes

* bump nuxt + vue & defining enum based component properties ([bdb65d2](https://github.com/PrivateAIM/hub/commit/bdb65d26fc95f7b61f3a7319d9e903ad316e315c))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.3 to ^0.8.4
    * @privateaim/kit bumped from ^0.8.3 to ^0.8.4
    * @privateaim/core-http-kit bumped from ^0.8.3 to ^0.8.4
    * @privateaim/storage-kit bumped from ^0.8.3 to ^0.8.4
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.3 to ^0.8.4
    * @privateaim/storage-kit bumped from ^0.8.3 to ^0.8.4

## [0.8.3](https://github.com/PrivateAIM/hub/compare/v0.8.2...v0.8.3) (2024-09-19)


### Features

* align node robot view to default robot view ([#762](https://github.com/PrivateAIM/hub/issues/762)) ([54c5d92](https://github.com/PrivateAIM/hub/commit/54c5d9262797f8bb42aaf12fd887300d6f2a2df0))
* refactored analysis-node status variants ([a28a5a0](https://github.com/PrivateAIM/hub/commit/a28a5a0ed24496d246f837ba987e508727c04549))
* replaced finishing status with running status ([4c68b89](https://github.com/PrivateAIM/hub/commit/4c68b89b05ac2f8fd25ca580be6162303359558b))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.2 to ^0.8.3
    * @privateaim/kit bumped from ^0.8.2 to ^0.8.3
    * @privateaim/core-http-kit bumped from ^0.8.2 to ^0.8.3
    * @privateaim/storage-kit bumped from ^0.8.2 to ^0.8.3
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.2 to ^0.8.3
    * @privateaim/storage-kit bumped from ^0.8.2 to ^0.8.3

## [0.8.2](https://github.com/PrivateAIM/hub/compare/v0.8.1...v0.8.2) (2024-08-28)


### Bug Fixes

* code inspection/download button ([#684](https://github.com/PrivateAIM/hub/issues/684)) ([4a987a5](https://github.com/PrivateAIM/hub/commit/4a987a5ed88c734e6ee58d311303052d88119bb1))
* master-image-picker - switching between groups ([#687](https://github.com/PrivateAIM/hub/issues/687)) ([e14df50](https://github.com/PrivateAIM/hub/commit/e14df508d6c366f30ae5257e3b95915d67c35d9d))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.1 to ^0.8.2
    * @privateaim/kit bumped from ^0.8.1 to ^0.8.2
    * @privateaim/core-http-kit bumped from ^0.8.1 to ^0.8.2
    * @privateaim/storage-kit bumped from ^0.8.1 to ^0.8.2
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.1 to ^0.8.2
    * @privateaim/storage-kit bumped from ^0.8.1 to ^0.8.2

## [0.8.1](https://github.com/PrivateAIM/hub/compare/v0.8.0...v0.8.1) (2024-08-19)


### Features

* add description column to analysis entity ([438297b](https://github.com/PrivateAIM/hub/commit/438297beacbb264d3a8034f5a4a79fef7dff1d33))
* add project form description field ([66f2aff](https://github.com/PrivateAIM/hub/commit/66f2affa8bae402618d75fad3225ed0e49bf970a))
* allow specifying branch for syncing master-images ([#587](https://github.com/PrivateAIM/hub/issues/587)) ([b6ff9a5](https://github.com/PrivateAIM/hub/commit/b6ff9a54e8b42fcf7dfd2c1cf0e318973c0e13ec))
* enable recheck in analysis-wizard if storage bucket is not yet available ([cc88e5f](https://github.com/PrivateAIM/hub/commit/cc88e5f5f43cee3e3baf6aadbc6843027af89d5c))
* initial refactoring of analysis incoming view ([10425af](https://github.com/PrivateAIM/hub/commit/10425af18fcaedf9569876590bd7f4fc1fcf2a92))
* initial refactoring of projects incoming view ([c524618](https://github.com/PrivateAIM/hub/commit/c5246185847c3f8d83d9ac22cfecd62f7351392b))
* master image workflow to sync, build & push image/groups ([#574](https://github.com/PrivateAIM/hub/issues/574)) ([146e66f](https://github.com/PrivateAIM/hub/commit/146e66f2408ddd1363e1077a0bd189b87d5b411e))
* refactored analyses & projects list view ([#639](https://github.com/PrivateAIM/hub/issues/639)) ([ee7a6e7](https://github.com/PrivateAIM/hub/commit/ee7a6e7a1f5d3d12c0726d543337c728d4fb0138))
* set nocache options for docker build ([bff52ad](https://github.com/PrivateAIM/hub/commit/bff52ada573cd1ecd8efff722f1164d842dfe145))


### Bug Fixes

* bump nuxt to v3.12.3 and fix corrseponding issues ([312420b](https://github.com/PrivateAIM/hub/commit/312420bce1620b032cb4e752011058dd21a1dcbd))
* master images synchronization process ([604a375](https://github.com/PrivateAIM/hub/commit/604a375b525e73d17c208731dd7256ea30412d57))
* minor cleanup in project item card view ([d16fea6](https://github.com/PrivateAIM/hub/commit/d16fea6c9822912b68009e39f885d924bdb87477))
* project list in analysis basic form ([27e7f72](https://github.com/PrivateAIM/hub/commit/27e7f72c10f4a5284ab04cde09a1c68f7b64d7a3))
* temporarily disable registry project manage restriction ([8f8d8dd](https://github.com/PrivateAIM/hub/commit/8f8d8dd88ea917cf3b967232107487170bcdbaf9))
* use non default export for {analysis,project}-node command & status ([ad74cf6](https://github.com/PrivateAIM/hub/commit/ad74cf625143e4f81d45d6894b86e47c725ad52c))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.8.0 to ^0.8.1
    * @privateaim/kit bumped from ^0.8.0 to ^0.8.1
    * @privateaim/core-http-kit bumped from ^0.8.0 to ^0.8.1
    * @privateaim/storage-kit bumped from ^0.8.0 to ^0.8.1
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.8.0 to ^0.8.1
    * @privateaim/storage-kit bumped from ^0.8.0 to ^0.8.1

## [0.8.0](https://github.com/PrivateAIM/hub/compare/v0.7.0...v0.8.0) (2024-07-02)


### Features

* simplified and adjusted permission usage across codespace ([1839f5e](https://github.com/PrivateAIM/hub/commit/1839f5eb768f120e268e57e0a496fef5eb0eca41))


### Bug Fixes

* **deps:** bump authup to v1.0.0.beta-19 ([3410786](https://github.com/PrivateAIM/hub/commit/34107860d7f810cea7b2024b0f303cd70d32a5fe))
* query prop access in entity-manager ([a87f8fe](https://github.com/PrivateAIM/hub/commit/a87f8fec1f0882962e84ad315d0ab297c5d24392))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.7.0 to ^0.8.0
    * @privateaim/kit bumped from ^0.7.0 to ^0.8.0
    * @privateaim/core-http-kit bumped from ^0.7.0 to ^0.8.0
    * @privateaim/storage-kit bumped from ^0.7.0 to ^0.8.0
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.7.0 to ^0.8.0
    * @privateaim/storage-kit bumped from ^0.7.0 to ^0.8.0

## [0.7.0](https://github.com/PrivateAIM/hub/compare/v0.6.0...v0.7.0) (2024-06-26)


### Features

* adjusted code references for core -&gt; core-kit package renaming ([321b8ac](https://github.com/PrivateAIM/hub/commit/321b8acb33e4fdd93252c72da34fac34cc86cd9f))
* adjusted permission names ([3f5e863](https://github.com/PrivateAIM/hub/commit/3f5e8637937f52c73280fe911dd5c150d446da4f))
* adjusted usage of terms and uris of train, station & proposal ([eef58f3](https://github.com/PrivateAIM/hub/commit/eef58f32901150ba0e19a29c5685c92c73188f3f))
* allow specifying node type ([#242](https://github.com/PrivateAIM/hub/issues/242)) ([29e14fa](https://github.com/PrivateAIM/hub/commit/29e14fad131825abeebde769c863b9bd4c92c843))
* analysis-bucket implementation  ([#433](https://github.com/PrivateAIM/hub/issues/433)) ([15329f4](https://github.com/PrivateAIM/hub/commit/15329f42c5f6ebbe4772715ff2e308e41ae9e91a))
* bump authup to v1.0.0-beta.5 ([13aeab2](https://github.com/PrivateAIM/hub/commit/13aeab2eb8a00069512eee17fc129d56a58309bc))
* enhanced analysis comamnd component + build commands view ([15f48d9](https://github.com/PrivateAIM/hub/commit/15f48d91d1fa283784d85a70549b9db63f4f4f3c))
* extract utils and common consts, fns, ... to kit package ([258bbb2](https://github.com/PrivateAIM/hub/commit/258bbb21bfbf671a7cfad3e91740a1737eaf3f71))
* implement sdk for storage service ([#127](https://github.com/PrivateAIM/hub/issues/127)) ([1db162a](https://github.com/PrivateAIM/hub/commit/1db162aef6d2af8686bd49820f26be03f8e3dbc1))
* implemented custom node socket events (connect,disconnect,message,...) ([083a3e2](https://github.com/PrivateAIM/hub/commit/083a3e2d81e08829147ac2b72d1fd029896d55bb))
* initial core -&gt; core-kit package renaming ([9ac9709](https://github.com/PrivateAIM/hub/commit/9ac970999922bc76e3f88381f4d3351a51147a46))
* initial implementation & usage refactoring ([#426](https://github.com/PrivateAIM/hub/issues/426)) ([85ff83f](https://github.com/PrivateAIM/hub/commit/85ff83f40dc129f7f1e28b41f445f60bb6d6fcfe))
* initial refactor of server api domains ([5cb5eb8](https://github.com/PrivateAIM/hub/commit/5cb5eb8b649cad3691945bba4a3e1bc759ff0a75))
* initial user interface draft ([#148](https://github.com/PrivateAIM/hub/issues/148)) ([600a3cf](https://github.com/PrivateAIM/hub/commit/600a3cf3ad42ca60a610eb2eb3d1a912c42bd12f))
* migrated to authup version v1.0.0-beta.18 ([06928f6](https://github.com/PrivateAIM/hub/commit/06928f681120b423f962a7869f8f6b12708d3047))
* minor cleanup in vue components ([8753567](https://github.com/PrivateAIM/hub/commit/8753567023992d2b4bbf6efcc2468ee06fd31604))
* namespace separation + socket connection management (ink. subscription etc.) ([1dcb083](https://github.com/PrivateAIM/hub/commit/1dcb083962ace1b021b20855c45304e1be40c051))
* realtime library/service split ([#474](https://github.com/PrivateAIM/hub/issues/474)) ([43c2dfa](https://github.com/PrivateAIM/hub/commit/43c2dfad654cc61ca9784914cbad56c684434088))
* refactor analysis configuration ([#200](https://github.com/PrivateAIM/hub/issues/200)) ([e7bfc3f](https://github.com/PrivateAIM/hub/commit/e7bfc3f23d5b9ce6fc6d9e8d0a144fe54ea03335))
* refactor analysis file management ([#176](https://github.com/PrivateAIM/hub/issues/176)) ([0ea979a](https://github.com/PrivateAIM/hub/commit/0ea979a2eed3cb557e82c6c96f83b367b0f89f0f))
* refactor analysis-file for new context ([#144](https://github.com/PrivateAIM/hub/issues/144)) ([6a6383c](https://github.com/PrivateAIM/hub/commit/6a6383cf5d920463626f9d6d4798d59597e31d88))
* refactored and adjusted vue components ([#143](https://github.com/PrivateAIM/hub/issues/143)) ([ee98e72](https://github.com/PrivateAIM/hub/commit/ee98e7210848c9da8ff64bb6235b6cda34654446))
* reimplemented client socket management + adjusted vue plugin ([c040ee4](https://github.com/PrivateAIM/hub/commit/c040ee46a4822330835a2d36be348c937de96660))
* remove ecosystem buisness logic & intial controller renaming ([650dfde](https://github.com/PrivateAIM/hub/commit/650dfdec81a8611f5011dd18861fab30771c5289))
* remove station-registry buisness logic ([859ccd7](https://github.com/PrivateAIM/hub/commit/859ccd774983dbc2983b57f2dc9e1eab6924c727))
* simplified and refactored client-vue installation & integration ([0532d16](https://github.com/PrivateAIM/hub/commit/0532d16c5bd329f3fc82239c5b06327923b6c56b))
* simplified authentication & authorization management ([0b19929](https://github.com/PrivateAIM/hub/commit/0b199297766780a4c5cfcd8eda02cefb9f226958))
* split core package in core & core-http-kit ([#422](https://github.com/PrivateAIM/hub/issues/422)) ([666a4fe](https://github.com/PrivateAIM/hub/commit/666a4feda4a5491d6752325bcb93155b84747171))
* updated authup, vuecs & ilingo ([66a5f7b](https://github.com/PrivateAIM/hub/commit/66a5f7ba1454fc5e432cd687a509ebf3bf4c4ab4))
* view for downloading results + refactored entities/types ([#188](https://github.com/PrivateAIM/hub/issues/188)) ([084040e](https://github.com/PrivateAIM/hub/commit/084040eec1e74b10ec40c577d5f8e3a5fcedf250))


### Bug Fixes

* add missing name attribute for linking analysis-file ([c19a56c](https://github.com/PrivateAIM/hub/commit/c19a56c0b4a1f927c245793827f24ef981105cd3))
* admin node robot & registry view ([a4c5239](https://github.com/PrivateAIM/hub/commit/a4c5239b34df2c9a4210994b9ec7531932615576))
* analysis build command execution ([c793150](https://github.com/PrivateAIM/hub/commit/c7931509d3da05ada66bdc8f547ec961260d63ce))
* analysis entrypoint file selection ([ebf63b8](https://github.com/PrivateAIM/hub/commit/ebf63b8a79f7bcd95d0e61f922f37e7d97aa4582))
* analysis-bucket-file delete operation & auth plugin nuxt-app access ([86e3a2d](https://github.com/PrivateAIM/hub/commit/86e3a2da2b780c1080c83b761f3b0a189c3580de))
* **deps:** bump @authup/core from 1.0.0-beta.1 to 1.0.0-beta.3 ([#53](https://github.com/PrivateAIM/hub/issues/53)) ([95df3be](https://github.com/PrivateAIM/hub/commit/95df3be641bed869a10f69bcb3065eb36ada178e))
* **deps:** bump @authup/core from 1.0.0-beta.3 to 1.0.0-beta.4 ([#92](https://github.com/PrivateAIM/hub/issues/92)) ([b950c83](https://github.com/PrivateAIM/hub/commit/b950c838b0de3e647452145182f906472af2fd12))
* **deps:** bump @authup/core from 1.0.0-beta.5 to 1.0.0-beta.7 ([#155](https://github.com/PrivateAIM/hub/issues/155)) ([e0da3b4](https://github.com/PrivateAIM/hub/commit/e0da3b4ccabc30e8871cd01f373f3437a0f1928a))
* **deps:** bump @authup/core from 1.0.0-beta.7 to 1.0.0-beta.8 ([#210](https://github.com/PrivateAIM/hub/issues/210)) ([6e8adf2](https://github.com/PrivateAIM/hub/commit/6e8adf2c80dba69eb66a76250e1fc1acc1bb71dd))
* **deps:** bump @authup/core from 1.0.0-beta.8 to 1.0.0-beta.9 ([#277](https://github.com/PrivateAIM/hub/issues/277)) ([f9a8f59](https://github.com/PrivateAIM/hub/commit/f9a8f59a60990f8ffe6da044c18150a56f2e196c))
* entity created handler for socket subscription ([b65b9b1](https://github.com/PrivateAIM/hub/commit/b65b9b1aa17bd88b2bd0c29cca19adfa8f4a2b1e))
* entity delete component ([1d691ca](https://github.com/PrivateAIM/hub/commit/1d691cabd1adbf9f7c70a06f01f4886cebf4c0c7))
* imports of ability manager ([d46fd8b](https://github.com/PrivateAIM/hub/commit/d46fd8b04d2b30224322aaaba391dbc075ac3089))
* minor adjustments in analysis wizard ([d6098a7](https://github.com/PrivateAIM/hub/commit/d6098a70f5d282028964fda3c3fd41e1314daac6))
* minor enhancement for node related components ([7c0ea49](https://github.com/PrivateAIM/hub/commit/7c0ea49d79cdc417941532421e7d68d6c4f43998))
* minor issues in client components & applied linting rules ([b88e168](https://github.com/PrivateAIM/hub/commit/b88e168e0bf3f93e01887f91e9fdff7fe621aafd))
* minor restructuring of source code ([6f504f6](https://github.com/PrivateAIM/hub/commit/6f504f60d07ea8e43f24b9762b2bc8a650525477))
* node assign action for projects & analysis ([d6eff55](https://github.com/PrivateAIM/hub/commit/d6eff55addb47c5fd14798f2bd3e0b6cc8e4b2da))
* realtime socket connection ([6f6102c](https://github.com/PrivateAIM/hub/commit/6f6102cd7508d10ffc0a18a44d5e1241f1c5a444))
* remove node email attribute ([66ee923](https://github.com/PrivateAIM/hub/commit/66ee923c424468e79eba39766ce5fd8443d79811))
* renamed remaining http sub client properties ([001242b](https://github.com/PrivateAIM/hub/commit/001242b19d9a3df725711dba7c81f19f6a803495))
* rendering analysis command component ([#257](https://github.com/PrivateAIM/hub/issues/257)) ([e3623cc](https://github.com/PrivateAIM/hub/commit/e3623cc7f2b1d952863cfb9f5c8ffb3422b7ba29))
* sanitize root property of analysis-file ([d7989fd](https://github.com/PrivateAIM/hub/commit/d7989fd435ec08ed7e0de2ce862111b31b448206))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.6.0 to ^0.7.0
    * @privateaim/kit bumped from ^0.6.0 to ^0.7.0
    * @privateaim/core-http-kit bumped from ^0.6.0 to ^0.7.0
    * @privateaim/storage-kit bumped from ^0.6.0 to ^0.7.0
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.6.0 to ^0.7.0
    * @privateaim/storage-kit bumped from ^0.6.0 to ^0.7.0

## [0.6.0](https://github.com/PrivateAIM/hub/compare/client-vue-v0.5.0...client-vue-v0.6.0) (2024-06-25)


### Features

* adjusted code references for core -&gt; core-kit package renaming ([321b8ac](https://github.com/PrivateAIM/hub/commit/321b8acb33e4fdd93252c72da34fac34cc86cd9f))
* initial core -&gt; core-kit package renaming ([9ac9709](https://github.com/PrivateAIM/hub/commit/9ac970999922bc76e3f88381f4d3351a51147a46))
* migrated to authup version v1.0.0-beta.18 ([06928f6](https://github.com/PrivateAIM/hub/commit/06928f681120b423f962a7869f8f6b12708d3047))
* realtime library/service split ([#474](https://github.com/PrivateAIM/hub/issues/474)) ([43c2dfa](https://github.com/PrivateAIM/hub/commit/43c2dfad654cc61ca9784914cbad56c684434088))


### Bug Fixes

* admin node robot & registry view ([a4c5239](https://github.com/PrivateAIM/hub/commit/a4c5239b34df2c9a4210994b9ec7531932615576))
* analysis-bucket-file delete operation & auth plugin nuxt-app access ([86e3a2d](https://github.com/PrivateAIM/hub/commit/86e3a2da2b780c1080c83b761f3b0a189c3580de))
* entity delete component ([1d691ca](https://github.com/PrivateAIM/hub/commit/1d691cabd1adbf9f7c70a06f01f4886cebf4c0c7))
* node assign action for projects & analysis ([d6eff55](https://github.com/PrivateAIM/hub/commit/d6eff55addb47c5fd14798f2bd3e0b6cc8e4b2da))
* remove node email attribute ([66ee923](https://github.com/PrivateAIM/hub/commit/66ee923c424468e79eba39766ce5fd8443d79811))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core-kit bumped from ^0.5.0 to ^0.6.0
    * @privateaim/kit bumped from ^0.5.0 to ^0.6.0
    * @privateaim/core-http-kit bumped from ^0.5.0 to ^0.6.0
    * @privateaim/storage-kit bumped from ^0.5.0 to ^0.6.0
  * peerDependencies
    * @privateaim/core-kit bumped from ^0.5.0 to ^0.6.0
    * @privateaim/storage-kit bumped from ^0.5.0 to ^0.6.0

## [0.5.0](https://github.com/PrivateAIM/hub/compare/client-vue-v0.4.0...client-vue-v0.5.0) (2024-06-12)


### Features

* analysis-bucket implementation  ([#433](https://github.com/PrivateAIM/hub/issues/433)) ([15329f4](https://github.com/PrivateAIM/hub/commit/15329f42c5f6ebbe4772715ff2e308e41ae9e91a))
* extract utils and common consts, fns, ... to kit package ([258bbb2](https://github.com/PrivateAIM/hub/commit/258bbb21bfbf671a7cfad3e91740a1737eaf3f71))
* initial implementation & usage refactoring ([#426](https://github.com/PrivateAIM/hub/issues/426)) ([85ff83f](https://github.com/PrivateAIM/hub/commit/85ff83f40dc129f7f1e28b41f445f60bb6d6fcfe))
* split core package in core & core-http-kit ([#422](https://github.com/PrivateAIM/hub/issues/422)) ([666a4fe](https://github.com/PrivateAIM/hub/commit/666a4feda4a5491d6752325bcb93155b84747171))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core bumped from ^0.4.0 to ^0.5.0
    * @privateaim/kit bumped from ^0.4.0 to ^0.5.0
    * @privateaim/core-http-kit bumped from ^0.4.0 to ^0.5.0
    * @privateaim/storage-kit bumped from ^0.4.0 to ^0.5.0
  * peerDependencies
    * @privateaim/core bumped from ^0.4.0 to ^0.5.0
    * @privateaim/storage-kit bumped from ^0.4.0 to ^0.5.0

## [0.4.0](https://github.com/PrivateAIM/hub/compare/client-vue-v0.4.0...client-vue-v0.4.0) (2024-06-12)


### Features

* analysis-bucket implementation  ([#433](https://github.com/PrivateAIM/hub/issues/433)) ([15329f4](https://github.com/PrivateAIM/hub/commit/15329f42c5f6ebbe4772715ff2e308e41ae9e91a))
* extract utils and common consts, fns, ... to kit package ([258bbb2](https://github.com/PrivateAIM/hub/commit/258bbb21bfbf671a7cfad3e91740a1737eaf3f71))
* initial implementation & usage refactoring ([#426](https://github.com/PrivateAIM/hub/issues/426)) ([85ff83f](https://github.com/PrivateAIM/hub/commit/85ff83f40dc129f7f1e28b41f445f60bb6d6fcfe))
* split core package in core & core-http-kit ([#422](https://github.com/PrivateAIM/hub/issues/422)) ([666a4fe](https://github.com/PrivateAIM/hub/commit/666a4feda4a5491d6752325bcb93155b84747171))

## [0.4.0](https://github.com/PrivateAIM/hub/compare/client-vue-v0.3.0...client-vue-v0.4.0) (2024-05-15)


### Features

* adjusted permission names ([3f5e863](https://github.com/PrivateAIM/hub/commit/3f5e8637937f52c73280fe911dd5c150d446da4f))
* allow specifying node type ([#242](https://github.com/PrivateAIM/hub/issues/242)) ([29e14fa](https://github.com/PrivateAIM/hub/commit/29e14fad131825abeebde769c863b9bd4c92c843))
* enhanced analysis comamnd component + build commands view ([15f48d9](https://github.com/PrivateAIM/hub/commit/15f48d91d1fa283784d85a70549b9db63f4f4f3c))
* refactor analysis configuration ([#200](https://github.com/PrivateAIM/hub/issues/200)) ([e7bfc3f](https://github.com/PrivateAIM/hub/commit/e7bfc3f23d5b9ce6fc6d9e8d0a144fe54ea03335))
* refactor analysis file management ([#176](https://github.com/PrivateAIM/hub/issues/176)) ([0ea979a](https://github.com/PrivateAIM/hub/commit/0ea979a2eed3cb557e82c6c96f83b367b0f89f0f))
* reimplemented client socket management + adjusted vue plugin ([c040ee4](https://github.com/PrivateAIM/hub/commit/c040ee46a4822330835a2d36be348c937de96660))
* simplified and refactored client-vue installation & integration ([0532d16](https://github.com/PrivateAIM/hub/commit/0532d16c5bd329f3fc82239c5b06327923b6c56b))
* simplified authentication & authorization management ([0b19929](https://github.com/PrivateAIM/hub/commit/0b199297766780a4c5cfcd8eda02cefb9f226958))
* updated authup, vuecs & ilingo ([66a5f7b](https://github.com/PrivateAIM/hub/commit/66a5f7ba1454fc5e432cd687a509ebf3bf4c4ab4))
* view for downloading results + refactored entities/types ([#188](https://github.com/PrivateAIM/hub/issues/188)) ([084040e](https://github.com/PrivateAIM/hub/commit/084040eec1e74b10ec40c577d5f8e3a5fcedf250))


### Bug Fixes

* add missing name attribute for linking analysis-file ([c19a56c](https://github.com/PrivateAIM/hub/commit/c19a56c0b4a1f927c245793827f24ef981105cd3))
* analysis build command execution ([c793150](https://github.com/PrivateAIM/hub/commit/c7931509d3da05ada66bdc8f547ec961260d63ce))
* analysis entrypoint file selection ([ebf63b8](https://github.com/PrivateAIM/hub/commit/ebf63b8a79f7bcd95d0e61f922f37e7d97aa4582))
* **deps:** bump @authup/core from 1.0.0-beta.7 to 1.0.0-beta.8 ([#210](https://github.com/PrivateAIM/hub/issues/210)) ([6e8adf2](https://github.com/PrivateAIM/hub/commit/6e8adf2c80dba69eb66a76250e1fc1acc1bb71dd))
* **deps:** bump @authup/core from 1.0.0-beta.8 to 1.0.0-beta.9 ([#277](https://github.com/PrivateAIM/hub/issues/277)) ([f9a8f59](https://github.com/PrivateAIM/hub/commit/f9a8f59a60990f8ffe6da044c18150a56f2e196c))
* entity created handler for socket subscription ([b65b9b1](https://github.com/PrivateAIM/hub/commit/b65b9b1aa17bd88b2bd0c29cca19adfa8f4a2b1e))
* imports of ability manager ([d46fd8b](https://github.com/PrivateAIM/hub/commit/d46fd8b04d2b30224322aaaba391dbc075ac3089))
* minor adjustments in analysis wizard ([d6098a7](https://github.com/PrivateAIM/hub/commit/d6098a70f5d282028964fda3c3fd41e1314daac6))
* minor enhancement for node related components ([7c0ea49](https://github.com/PrivateAIM/hub/commit/7c0ea49d79cdc417941532421e7d68d6c4f43998))
* minor issues in client components & applied linting rules ([b88e168](https://github.com/PrivateAIM/hub/commit/b88e168e0bf3f93e01887f91e9fdff7fe621aafd))
* realtime socket connection ([6f6102c](https://github.com/PrivateAIM/hub/commit/6f6102cd7508d10ffc0a18a44d5e1241f1c5a444))
* rendering analysis command component ([#257](https://github.com/PrivateAIM/hub/issues/257)) ([e3623cc](https://github.com/PrivateAIM/hub/commit/e3623cc7f2b1d952863cfb9f5c8ffb3422b7ba29))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core bumped from ^0.3.0 to ^0.4.0
    * @privateaim/storage-kit bumped from ^0.3.0 to ^0.4.0
  * peerDependencies
    * @privateaim/core bumped from ^0.3.0 to ^0.4.0
    * @privateaim/storage-kit bumped from ^0.3.0 to ^0.4.0

## [0.3.0](https://github.com/PrivateAIM/hub/compare/client-vue-v0.2.0...client-vue-v0.3.0) (2024-03-11)


### Features

* adjusted usage of terms and uris of train, station & proposal ([eef58f3](https://github.com/PrivateAIM/hub/commit/eef58f32901150ba0e19a29c5685c92c73188f3f))
* initial user interface draft ([#148](https://github.com/PrivateAIM/hub/issues/148)) ([600a3cf](https://github.com/PrivateAIM/hub/commit/600a3cf3ad42ca60a610eb2eb3d1a912c42bd12f))
* minor cleanup in vue components ([8753567](https://github.com/PrivateAIM/hub/commit/8753567023992d2b4bbf6efcc2468ee06fd31604))
* refactor analysis-file for new context ([#144](https://github.com/PrivateAIM/hub/issues/144)) ([6a6383c](https://github.com/PrivateAIM/hub/commit/6a6383cf5d920463626f9d6d4798d59597e31d88))
* refactored and adjusted vue components ([#143](https://github.com/PrivateAIM/hub/issues/143)) ([ee98e72](https://github.com/PrivateAIM/hub/commit/ee98e7210848c9da8ff64bb6235b6cda34654446))


### Bug Fixes

* **deps:** bump @authup/core from 1.0.0-beta.5 to 1.0.0-beta.7 ([#155](https://github.com/PrivateAIM/hub/issues/155)) ([e0da3b4](https://github.com/PrivateAIM/hub/commit/e0da3b4ccabc30e8871cd01f373f3437a0f1928a))
* minor restructuring of source code ([6f504f6](https://github.com/PrivateAIM/hub/commit/6f504f60d07ea8e43f24b9762b2bc8a650525477))
* sanitize root property of analysis-file ([d7989fd](https://github.com/PrivateAIM/hub/commit/d7989fd435ec08ed7e0de2ce862111b31b448206))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core bumped from ^0.2.0 to ^0.3.0
    * @privateaim/storage-kit bumped from ^0.2.0 to ^0.3.0
  * peerDependencies
    * @privateaim/core bumped from ^0.2.0 to ^0.3.0
    * @privateaim/storage-kit bumped from ^0.2.0 to ^0.3.0

## [0.2.0](https://github.com/PrivateAIM/hub/compare/client-vue-v0.1.0...client-vue-v0.2.0) (2024-02-28)


### Features

* bump authup to v1.0.0-beta.5 ([13aeab2](https://github.com/PrivateAIM/hub/commit/13aeab2eb8a00069512eee17fc129d56a58309bc))
* implement sdk for storage service ([#127](https://github.com/PrivateAIM/hub/issues/127)) ([1db162a](https://github.com/PrivateAIM/hub/commit/1db162aef6d2af8686bd49820f26be03f8e3dbc1))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core bumped from ^0.1.0 to ^0.2.0
  * peerDependencies
    * @privateaim/core bumped from ^0.1.0 to ^0.2.0

## 0.1.0 (2024-02-19)


### Features

* implemented custom node socket events (connect,disconnect,message,...) ([083a3e2](https://github.com/PrivateAIM/hub/commit/083a3e2d81e08829147ac2b72d1fd029896d55bb))
* initial refactor of server api domains ([5cb5eb8](https://github.com/PrivateAIM/hub/commit/5cb5eb8b649cad3691945bba4a3e1bc759ff0a75))
* namespace separation + socket connection management (ink. subscription etc.) ([1dcb083](https://github.com/PrivateAIM/hub/commit/1dcb083962ace1b021b20855c45304e1be40c051))
* remove ecosystem buisness logic & intial controller renaming ([650dfde](https://github.com/PrivateAIM/hub/commit/650dfdec81a8611f5011dd18861fab30771c5289))
* remove station-registry buisness logic ([859ccd7](https://github.com/PrivateAIM/hub/commit/859ccd774983dbc2983b57f2dc9e1eab6924c727))


### Bug Fixes

* **deps:** bump @authup/core from 1.0.0-beta.1 to 1.0.0-beta.3 ([#53](https://github.com/PrivateAIM/hub/issues/53)) ([95df3be](https://github.com/PrivateAIM/hub/commit/95df3be641bed869a10f69bcb3065eb36ada178e))
* **deps:** bump @authup/core from 1.0.0-beta.3 to 1.0.0-beta.4 ([#92](https://github.com/PrivateAIM/hub/issues/92)) ([b950c83](https://github.com/PrivateAIM/hub/commit/b950c838b0de3e647452145182f906472af2fd12))
* renamed remaining http sub client properties ([001242b](https://github.com/PrivateAIM/hub/commit/001242b19d9a3df725711dba7c81f19f6a803495))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @privateaim/core bumped from ^0.0.0 to ^0.1.0
  * peerDependencies
    * @privateaim/core bumped from ^0.0.0 to ^0.1.0
