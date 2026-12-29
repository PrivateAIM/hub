# Node Management

Nodes represent compute resources (typically at hospitals or research institutions) that participate in federated analyses. Administrators register and manage nodes through the Hub.

## Registration

Nodes are registered in the Hub with:
- A unique name and identifier
- A public key for secure communication
- Realm assignment (organizational scope)
- Registry project association (for receiving analysis containers)

Creating a node connects it to a registry automatically — the oldest configured
one — and provisions its registry project and robot account, so a node is not
left unable to push or pull images. With **no** registry configured there is
nothing to assign: the node is created unconnected and has to be connected once a
registry exists. The assignment is changed afterward on the node's Registry tab;
the create form carries no registry field.

## Node Lifecycle

1. **Register** — administrator creates the node entry in Hub
2. **Configure** — node operator sets up credentials and connectivity
3. **Assign to projects** — nodes are added to projects via `ProjectNode` associations
4. **Execute analyses** — the worker distributes analysis containers to assigned nodes

## Registry Connection

A node pushes and pulls analysis images through its own **registry project** — a
dedicated project in the docker registry with its own robot account. This is
assigned on creation and managed afterwards on the node's **Registry** tab
(`/admin/nodes/:id/registry`):

- **Connect** — pick a registry and connect. Hub provisions a registry project
  and robot account for the node and links them in the registry.
- **Switch** — pick a different registry while connected. Hub provisions a new
  registry project there and removes the old one together with its robot
  account, in a single update — going through Disconnect first is neither
  needed nor desirable.
- **Disconnect** — clears the node's registry assignment and removes its
  registry project together with the robot account. The node itself is kept;
  reconnecting provisions a **new** project, so the node has to pull fresh
  credentials.

The tab also shows the node's current registry credentials (host, project,
account name and secret) and a secondary link/unlink action that repairs the
registry-side state of an already-provisioned project without changing the
node's assignment.

Deleting a registry or a registry project never deletes the nodes referencing
it — those nodes are simply left unassigned and can be reconnected.

## Online Status and Components

A node reports its version and the health of each of its components
(`ok`, `error` or `disabled`, with version, uptime and, for probed components, latency and
check counts). The Hub keeps the latest report only.

- A node is **online** while any of its components reported within the last 5 minutes. The
  Hub marks silent nodes offline once a minute, but not during the first 5 minutes after it
  starts, so Hub downtime does not count as node downtime.
- A component is **stale** when it has not reported for 5 minutes; its last values are shown
  as of the last report.

The start page of the **Admin** area shows the health of all visible nodes to users who may manage nodes. Each node is
healthy, has a number of faulty components, is offline, or has no report. An offline node counts as offline whatever its
components reported last. Pick a node to see its components.

## Activity

The boxes above the list of nodes (`/admin/nodes`) and of registries (`/admin/registry`) show how many there are and,
to users who may read events (`event_read`), how many were created, updated and deleted in the chosen window. The
window reaches back as far as the events are kept ([`EVENT_RETENTION_DAYS`](/reference/telemetry/), 7 days by default).
Registries belong to no realm, so a permission limited to one realm shows their total only. "Updated" also counts what
the Hub writes to a node by itself: going online or offline, and the client assigned on creation.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/nodes` | List all nodes |
| `GET` | `/nodes/:id` | Get node details |
| `POST` | `/nodes` | Register a new node |
| `PUT` | `/nodes/:id` | Update node |
| `DELETE` | `/nodes/:id` | Remove node |

## Credential Management

Each node has an `accountSecret` field that is not returned by default in API responses. To retrieve it, the requesting user must have the appropriate permission and explicitly request the field:

```
GET /nodes/:id?fields=+accountSecret
```

This field-level access control is enforced by the Node service's permission checker.

The node's **registry** credentials (host, project, robot account name and
secret) are read from the Registry tab. Three callers may read them:

- the node's own client, for its own credentials;
- a **node administrator of the node's realm** (`node_update`) — that permission
  already governs the whole lifecycle of the registry project, since connecting
  provisions it and reconnecting rotates the robot account;
- a registry administrator (`registry_manage`) whose grant reaches the node's realm.

Master-realm membership alone grants nothing — it is not a permission.

## Related

- [Realms](/guide/user/realms) — nodes are scoped to realms
- [Approval Workflows](/guide/user/approval) — how nodes participate in approved projects
