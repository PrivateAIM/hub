# @privateaim/client-vue

Reusable Vue 3 component library for building PrivateAIM client applications. Provides UI components for managing analyses, projects, nodes, registries, and more.

Components are built on the `@vuecs/*` component family and styled through Tailwind CSS v4 utility classes — consuming applications must load the [`@privateaim/client-vue-theme`](./client-vue-theme.md) stylesheet (or provide an equivalent Tailwind v4 theme) for the components to render styled.

## Installation

```bash
npm install @privateaim/client-vue
```

### Peer Dependencies

The library expects the consuming application to provide:

- `vue` ^3.5, `vue-router`
- `@authup/access`, `@authup/client-web-kit`, `@authup/core-kit`, `@authup/core-http-kit`, `@authup/core-realtime-kit`, `@authup/i18n` — Authup UI components, types and permission evaluation
- `@vuecs/*` — component framework (`forms`, `list`, `table`, `pagination`, `overlays`, `icon`, `button`, `elements`, `link`, `timeago`, `countdown`, …)
- `validup` + `@validup/vue` + `@validup/zod` + `zod` — form validation
- `ilingo` + `@ilingo/vue` + `@ilingo/validup` + `@ilingo/validup-vue` — translations
- `@privateaim/kit`, `@privateaim/core-kit`, `@privateaim/core-http-kit`, `@privateaim/storage-kit`, `@privateaim/telemetry-kit` — domain types and HTTP clients
- `hapic`, `@rapiq/core`, `@rapiq/adapter-memory`, `socket.io-client`, `@vueuse/core`, `smob`

## Usage

### Plugin Registration

```typescript
import { install } from '@privateaim/client-vue';
import { createApp } from 'vue';

const app = createApp(App);

app.use({ install }, {
    coreURL: 'http://localhost:3000/core/',
    storageURL: 'http://localhost:3000/storage/',
    telemetryURL: 'http://localhost:3000/telemetry/',
    components: true,           // register all components globally
    translatorLocale: 'en',
});
```

### Plugin Options

```typescript
type Options = {
    coreURL: string,            // Core API base URL (required)
    storageURL: string,         // Storage service base URL (required)
    telemetryURL: string,       // Telemetry service base URL (required)
    httpTimeout?: number,       // Request timeout (ms) of the clients built from the URLs
    components?: boolean | string[],  // Register globally (true = all, string[] = selective)
    translatorLocale?: string,  // Locale for translations
    coreHTTPClient?: ICoreClient,           // Pre-built clients used instead of the URLs
    storageHTTPClient?: IStorageClient,
    telemetryHTTPClient?: ITelemetryClient,
    pinia?: Pinia,              // Pinia instance backing authup's store (required outside Nuxt)
    realtime?: boolean,         // Install the socket manager (default off)
};
```

The plugin installs HTTP clients for the core, storage, and telemetry services and an ilingo translator. It installs the socket manager for real-time updates only with `realtime: true`.

### Components

Components can be imported individually:

```vue
<script setup lang="ts">
import {
    FAnalyses,
    FEntityDelete,
    FMasterImagePicker,
    FNodes,
    FProcessStatus,
    FProjectForm,
    RegistryList,
} from '@privateaim/client-vue';
</script>
```

Collection components use the plural entity name (`FAnalyses`, `FProjects`, `FNodes`, `FMasterImages`). The registry,
registry-project, master-image-group and login components carry no `F` prefix (`RegistryList`, `RegistryForm`,
`RegistryProjectList`, `MasterImageGroupList`, `LoginForm`).

### Available Components

| Area | Components |
|------|------------|
| Analysis | list, form, details, node assignment, permissions, logs, bucket files |
| Project | list, form, node management |
| Node | list, details |
| Registry | list, form, project management |
| Master Image | list, picker, group management, build-status summary (`FMasterImageStatusSummary`); search with `FSearch` over `MASTER_IMAGE_SEARCH_FIELDS`, filter by status with `buildMasterImageStatusFilters()` |
| Bucket File | list, upload, stream |
| Event / Log | list, details |
| Utility | `FEntityDelete`, `FProcessStatus`, `FContentAction`, `FTranslation`, `LoginForm` |

`FEntityDelete` takes an optional `prompt` for other wording in its confirmation, for example "Remove" instead of
"Delete". `FProjectForm` does not listen for live updates itself: pass the current project as `entity`. When it
changes, the form takes over the fields the user has not edited. Its Nodes section shows only while there is no `entity`:
the nodes of an existing project are managed on their own.

### Analysis State

`resolveAnalysisState()` and `resolveAnalysisStage()` derive the [state](/guide/user/analyses#states-in-the-interface)
and the stage of an analysis from its record. `buildAnalysisStateCondition()` and `buildAnalysisStageCondition()` return
the matching list filter, with an optional relation prefix such as `analysis`; `countAnalysisStates()` sums up the rows
of `GET /analyses/@stats`, which must be grouped by all three statuses.

`FAnalysisStageRail` shows the steps in the order configuration, build, approval, distribution, execution. With
`compact` it shows dots only; `current` (`{ step, status, statusClass? }`) adds the names of the steps above the dots and
the status of that step below its dot. The words come from `ANALYSIS_STEP_LABEL`, `describeAnalysisConfiguration()`
(what the configuration lacks) and `describeActiveProcess()` (how a running step goes on, e.g. `45%`).

`isAnalysisNodeApprovalCommandDisabled()` tells whether a node can approve or reject: a pending request can always be
rejected, but approved only once the image is built. A command that would change nothing is disabled.

### Content Action

`FContentAction` is the primary action of a collection section, rendered at the
right of the section's title row. It is route-aware: `+ Add` on `overviewUrl`,
`← Back` on `addUrl`, and **nothing** on any other route. A section therefore
mounts a single instance no matter which of its routes is active, rather than
one per route — and a sibling list route such as an approval queue renders no
action at all instead of inheriting a create action.

```vue
<FContentAction
    overview-url="/admin/clients"
    add-url="/admin/clients/add"
    :add-disabled="!canCreate"
/>
```

`addDisabled` carries the create permission; `VCButton` blocks activation of a
disabled link target, so it cannot navigate into a page the actor would be
rejected from.

### Composables

```typescript
import {
    injectCoreHTTPClient,
    injectStorageHTTPClient,
    injectTelemetryHTTPClient,
    injectSocketManager,
} from '@privateaim/client-vue';

// Inside a setup function. The injected values are typed as the CONTRACTS —
// ICoreClient / IStorageClient / ITelemetryClient — not the concrete classes,
// so a test can supply a fake without any cast.
const coreClient = injectCoreHTTPClient();       // ICoreClient
const storageClient = injectStorageHTTPClient(); // IStorageClient
```

A control that writes one record checks whether the viewer's grant reaches the record's realm, as the server does, rather than whether the permission is held at all:

```typescript
import { usePermissionCheck } from '@authup/client-web-kit';
import { toCheckRealm } from '@privateaim/client-vue';

const canEdit = usePermissionCheck(() => ({
    name: PermissionName.ANALYSIS_UPDATE,
    realm: toCheckRealm(analysis.realmId),
}));
```

A record of the viewer's own realm (or of no realm) is decided by the session's permissions. A record of another realm is asked about with `POST /authorization/check` naming that realm, once per realm until the session's permissions change, so a grant of `realm_scope: any` still reaches it.

Registries, master images and their groups belong to no realm, and managing them needs a grant reaching every realm. Their controls use `useGlobalManageCheck` with the permission the action needs: `REGISTRY_MANAGE` for registries, `REGISTRY_PROJECT_MANAGE` for registry projects without a realm (connecting one also accepts `REGISTRY_MANAGE`), `MASTER_IMAGE_MANAGE` for master images and `MASTER_IMAGE_GROUP_MANAGE` for their groups.

`createEntitySocket()` subscribes the calling component to the live events of an entity type until it is unmounted, with `onCreated`, `onUpdated` and `onDeleted`; `processEvent` skips events and `enabled` holds the subscription back. It does nothing without `realtime: true`.

Translations come from the ilingo instance the plugin installs through `@ilingo/vue`; the `FTranslation` component (props `group`, `name`) renders one entry.

### Install Options

```typescript
import { install } from '@privateaim/client-vue';

app.use(install, {
    coreURL: 'http://localhost:4000',
    storageURL: 'http://localhost:4001',
    telemetryURL: 'http://localhost:4002',

    // Opt-in: installs the realtime socket manager. It needs a live authup
    // store and opens a websocket, so it stays OFF unless requested.
    realtime: true,
});
```

| Option | Purpose |
|--------|---------|
| `coreURL` / `storageURL` / `telemetryURL` | Base URLs used to construct the clients |
| `httpTimeout` | Request timeout in ms of those clients (default none; client-ui sets 30 s so a hung service cannot stall an SSR render). Streams and uploads opt out per call |
| `coreHTTPClient` / `storageHTTPClient` / `telemetryHTTPClient` | Pre-built clients used INSTEAD of constructing from the URLs |
| `pinia` | Pinia instance backing authup's store; required outside Nuxt, and forwarded to the socket manager |
| `realtime` | Install the socket manager (default off) |
| `components` | Register components globally (`true`, or a name allow-list) |
| `translatorLocale` | Initial locale |

::: warning The install is not self-sufficient
`@authup/client-web-kit`'s auth hook and store must already be provided on the
same app — `setupBaseHTTPClient` calls `injectHTTPClientAuthenticationHook(app)`
and the permission-check composables call `injectStore()`. Installing only
client-vue throws.
:::

### Analysis file access

`FBucketFilesManager` requires an `analysisId`. It provides a scoped storage client to its subtree
that authorizes each request with a cached [storage capability token](/reference/core/#storage-capability-tokens)
(`GET` reads, `POST` writes, `DELETE` deletes). Downloads mint a fresh 60 second token per click
and pass it as `?dt=` to the stream route.

### Testing with a fake client

Pass a `FakeClient` through the `*HTTPClient` options rather than pre-providing
it: each installer early-returns on `isXHTTPClientUsable(app)` and authup's
`provide()` is first-wins, so an ordering mistake fails *silently*, with the
real client winning.

```typescript
import { createFakeClient } from '@privateaim/core-http-kit/testing';

const coreHTTPClient = createFakeClient({
    handlers: { 'DELETE /projects/:id': () => ({ data: {}, meta: {} }) },
});

app.use(install, { coreURL, storageURL, telemetryURL, coreHTTPClient });

// …then assert against what the component actually dispatched
expect(coreHTTPClient.requests[0]).toMatchObject({ method: 'DELETE', params: { id: 'abc' } });
```

### Working with Response Envelopes

Every single-record call on the injected clients resolves to the `{ data, meta }` record envelope
(see [API Reference](/guide/development/api#response-shapes)). Destructure `data` at the call site —
handing the envelope onward is the failure mode, because a component `emit` or a `Ref<Record>`
accepts it without complaint and the consuming panel then renders blank:

```typescript
// Correct
const { data: node } = await coreClient.node.getOne(nodeId);

// Wrong — `node` is { data, meta }, not the record
const node = await coreClient.node.getOne(nodeId);
```

Entity managers unwrap for you: `createEntityManager(...)` exposes the **bare** record on
`manager.data`, and the `created` / `updated` / `deleted` callbacks (and the matching component
emits) receive the bare record too. Collections are unchanged — `getMany` was always enveloped, and
list handlers keep receiving `{ data, meta }`.

## Technology

- `vue` — Vue 3 framework (composition API)
- `@vuecs/*` — component framework (forms, lists, tables, pagination, overlays, icons)
- `@vuecs/icon` + Iconify — SVG icons (`fa6-solid` / `fa6-brands` collections; no webfont). Icon
  names must be written as **literals** — consuming apps bundle only the names a build-time scan
  finds in this package's source, so a composed name (`` `fa6-brands:${os}` ``) is never bundled.
  See [client-ui — Icons](./index.md#icons).
- `validup` / `@validup/vue` / `@validup/zod` — form validation wired to the core-kit Zod validators
- `ilingo` / `@ilingo/vue` / `@ilingo/validup-vue` — translations
- `@authup/client-web-kit` — authentication UI
- `@vueuse/core` — Vue composition utilities
- `@privateaim/core-kit` — domain types
- `@privateaim/core-http-kit` — Core API client
- `@privateaim/storage-kit` — storage types and client
- `@privateaim/telemetry-kit` — telemetry types and client
