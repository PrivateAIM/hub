# Analyses

Analyses are distributed computations within a [project](/guide/user/projects). They define the code, configuration, and target nodes for a federated computation.

## Creating an Analysis

![Add analysis from project](/images/hub_add_analysis_from_proposal.png)

An analysis requires:
- A parent **project** (must be approved)
- A **master image** — the base Docker image for execution
- **Analysis code** — uploaded to a storage bucket and built into a container

### Naming

Every analysis has two name fields:

- **`name`** — a URL-friendly identifier (lowercase letters, digits and the characters `-`, `_`, `.`; no whitespace). It is **required**. If you do not provide one when creating an analysis, a readable name is **generated automatically** (e.g. `brave-otter-1a2b3c`). The create form also pre-fills an editable suggestion.
- **`displayName`** — an optional, free-form human-readable label. When set, it is shown in the UI in place of the `name`.

The opaque analysis id (UUID) is no longer surfaced in list views or page headlines — analyses are identified by their `displayName` (falling back to `name`).

### Node Assignment

When an analysis is created, every **approved** node of its parent project is automatically assigned to it (as an `AnalysisNode`). Project nodes that are still pending project approval are skipped — once approved, they can be assigned manually.

Auto-assignment does not bypass the [per-analysis approval](/guide/user/approval) step: each assigned node still carries its own approval decision. Aggregator nodes are approved automatically, while default nodes start pending and must be approved by the node's realm authority before the analysis can be distributed. A node approves the built image, so approval is only possible once the build has finished, and every new build resets it.

You can still add or remove nodes afterwards. Re-assigning a node that is already attached to the analysis updates the existing assignment instead of failing, so manual selection and auto-assignment coexist safely.

## Execution Flow

An analysis goes through:

1. **Configuration** — storage buckets are provisioned, configuration is locked
2. **Build** — the worker builds a Docker image from the analysis code and master image
3. **Approve** — every node [approves](/guide/user/approval) the built image
4. **Distribute** — the container image is pushed to target node registries. Every node needs a [registry connection](/guide/user/nodes#registry-connection); the start is refused and names the first node without one
5. **Execute** — nodes pull and run the container against their local data
6. **Complete** — results are collected and stored

### Execution Status

The execution status of an analysis (`executionStatus`) is derived from its nodes. The first row that applies decides:

| Status | Meaning |
|--------|---------|
| `failed` | At least one node failed |
| `starting`, `started`, `stopping`, `executing` | At least one node has this status; with several, the first in this order |
| `stopped` | At least one node was stopped, and none is running |
| `executed` | Every node has finished |
| `executing` | Some nodes have finished, the others have not started yet |
| none (`null`) | No node has started |

### States in the Interface

Lists, statistic cards and the dashboard sum up build, distribution and execution in one state. The first row that applies decides:

| State | Meaning |
|-------|---------|
| **Failed** | Build, distribution or execution failed |
| **Finished** | Every node has finished |
| **In progress** | One of the three steps is running |
| **Waiting** | Everything else: not started, waiting for an approval, or stopped |

### Progress

Lists of analyses show five steps: configuration, build, approval, distribution and execution. The current step is bold, with its progress or status below:

| Step | Examples |
|------|----------|
| **Configuration** | `image missing`, `entrypoint missing`, `nodes missing`, `unlocked` |
| **Build**, **Distribution**, **Execution** | `ready`, `starting`, `45%`, `running` (no progress reported yet), `stopped`, `failed` |
| **Approval** | `2 of 5`, `no nodes` |

A finished analysis has no text below its last step. A node can withdraw its approval after the distribution has finished; that does not stop the analysis, and its approval dot shows as open again.

The **Incoming** list shows one line instead of the steps, about the one node: `Build: not finished`, `Approval: pending` or `rejected`, or its execution, such as `Execution: not started` or `45%`.

## Finding an Analysis

The **Analyses** tab of a project has two lists:

- **Outgoing**: the analyses of the project, with filters for state, stage, node and creator.
- **Incoming**: analyses that ask a node of your realm for approval, with filters for approval, stage, node and requesting realm. It opens with the pending requests. A request can be rejected at any time, but approved only once the image is built.

The boxes above both lists count the analyses or requests of the project by state or decision, whatever filter is set. Select a box to list only those, and once more to list all again; the other filters stay.

The stage filter selects the step that is running, has failed or was stopped. **Configuration** holds the unlocked analyses, **Execution** also the finished ones. Analyses between two steps, such as `Build: ready`, are under **Not running**.

## Events

The **Events** tab of an analysis lists what happened to it: who approved which node, when it was built, distributed, started and stopped, and which buckets and files were created. Everyone who can open the analysis sees it, nodes still waiting for their approval included; events of a file show only to those who may read its bucket's files. Events from before Hub 0.24.1 are not listed, and every event is removed after the telemetry retention (`EVENT_RETENTION_DAYS`, 7 days by default).

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/analyses` | List analyses |
| `POST` | `/analyses` | Create analysis |
| `GET` | `/analyses/:id` | Get analysis details |
| `PUT` | `/analyses/:id` | Update analysis |
| `DELETE` | `/analyses/:id` | Delete analysis |
| `GET` | `/analysis-buckets` | List analysis storage buckets |
| `GET` | `/analysis-bucket-files` | List analysis bucket files |
| `GET` | `/analyses/:id/events` | List the events of an analysis |

## Analysis Buckets

Each analysis can have associated storage buckets for input data, code, and results. Buckets are managed by the [Storage service](/reference/storage/) and provisioned automatically during the configuration phase. Once every node has finished (executed, failed or stopped), the intermediate (`TEMP`) bucket is emptied: its files are removed, the bucket itself is kept for re-runs. A scheduled sweep (only with RabbitMQ and `ANALYSIS_TEMP_SWEEP_DAYS` > 0) also clears TEMP of a distributed analysis whose nodes went `ANALYSIS_TEMP_SWEEP_DAYS` days without an update. An analysis whose nodes are all idle is cleared only while its newest node update is at most twice that old. An unfinished analysis is cleared at any age, and its unfinished nodes (including those that never started) are set to `stopped` on the run after storage confirmed the clear (at once if TEMP held no files), so the analysis can no longer be resumed. Until storage confirms, every run dispatches the clear again; an analysis still unconfirmed once its newest node update is more than twice `ANALYSIS_TEMP_SWEEP_DAYS` old is logged as an error and fails the run.
