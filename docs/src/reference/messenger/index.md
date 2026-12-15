# Messenger (server-messenger)

The Messenger service is the Hub's **durable store-and-forward message broker** for analysis-to-analysis (and, generally, identity-to-identity) messaging. It persists messages in a database and exposes a REST send/pull/ack API, with a payload-free Socket.io **wakeup** that tells a recipient to pull. It is analysis-agnostic — the payload is opaque (end-to-end ciphertext for analysis messaging) and `analysisId`, when present, rides in message metadata.

> A legacy Socket.io **relay** (direct `send` + presence) still runs alongside the broker during the migration to the dedicated node broker; it is removed at decommission.

## Running

```bash
# From the repo root: build every workspace, then start the HTTP and Socket.io server
npm run build
npm run cli --workspace=apps/server-messenger -- start

# Migrations
npm run cli --workspace=apps/server-messenger -- migration run

# Docker
docker run -e ... ghcr.io/privateaim/hub messenger cli start
```

`start` creates the database when it does not exist and applies pending migrations before it serves.

## Dependencies

- **Database** (MySQL / PostgreSQL; SQLite for tests) — durable mailbox
- **Redis** (required) — cross-instance wakeup pub/sub + Socket.io adapter. When Redis is set but unreachable at start, the wakeup falls back to memory and wakes only clients on the same instance.
- **RabbitMQ** (optional) — ships the service's logs to server-telemetry
- **Authup** — OAuth2 identity provider (token validation on REST + socket connect).
  **Mandatory**: without it every request and socket connection is rejected as
  unauthenticated (401). The service's own client (`CLIENT_ID`) must hold
  `permission_read` — authenticated requests and socket connections read
  Authup's authorization catalog (`GET /authorization`, cached for 60 seconds). See
  [Configuration — Authup is mandatory for server-messenger](/guide/deployment/configuration#server-messenger-authenticates-against-authup).

## REST API

Authenticated as the calling identity (e.g. a node's `client_credentials` token). The whole resource is identity-level — there is no analysis in the path.

| Method | Route | Purpose |
|--------|-------|---------|
| `POST` | `/messages` | Send `{ recipients: MessageParty[], data?, metadata? }`. Sender = the authenticated identity; recipients are any kind (`user` / `robot` / `client`). One stored row per recipient. At most 100 recipients; `data` and `metadata` each at most 65535 bytes as serialized JSON (UTF-8), else `413 payload_too_large`. Bulk data goes to an analysis bucket, not into a message. Returns the created message ids. |
| `GET`  | `/messages?limit=<n>&wait=<ms>&after=<cursor>` | Pull the caller's pending messages, oldest first. `limit` defaults to 50 and is capped at 100. `wait` enables long-poll: park up to `wait` ms (capped at 30s) for a pending message before returning empty. `after` continues behind an earlier pull, see [Pull cursor](#pull-cursor). Returns `{ messages, cursor? }`. |
| `POST` | `/messages/ack` `{ ids }` | Acknowledge messages by id — the broker deletes them (delete-on-ack). |
| `GET`  | `/messages/stream` | Server-Sent Events stream of payload-free `messagePending` wakeups for the caller (and one on connect), kept alive by comment lines. The client pulls via `GET /messages` on each event. See [SSE stream format](#sse-stream-format). |

`GET`/`HEAD` `/livez` and `/readyz` are anonymous liveness and readiness probes (see [Health endpoints](/guide/deployment/configuration#health-endpoints)).

Messages carry a uniform TTL (24h). A pull never returns an expired message, and a background sweep reaps expired rows in bounded batches, so a backlog never becomes one long-running delete. Contract types live in `@privateaim/messenger-kit`; the Hapic client is `@privateaim/messenger-http-kit`.

### Pull cursor

Without `after`, a pull always starts at the oldest pending message. A client that leaves messages un-acked (for example because it cannot deliver them yet) gets the same ones again, and a long-poll never parks while they are pending. The cursor lets it read on behind them:

- A non-empty response carries `cursor`, the position of its last message. Pass it as `after` to get only messages behind that position. An empty response has no `cursor`: keep the previous one.
- With `after` and `wait`, the long-poll parks when nothing is behind the cursor, even if older messages are pending.
- The order is `createdAt`, then `id`. The cursor holds that position, so it stays valid after its message was acknowledged or expired. Treat it as opaque; a malformed one answers `400`.
- A cursor only ever selects within the caller's own mailbox.

::: warning Pull from the start periodically
A message committed late (a slow transaction, or another message with the same timestamp) can sort **before** a cursor that was already handed out. Pulls with that cursor never return it. Pull without `after` at regular intervals, well within the 24h TTL, to pick up such messages and to retry the ones left un-acked.
:::

## Wakeup (`messagePending`)

When a message is sent, the broker publishes a payload-free wakeup. Across instances it fans out via Redis pub/sub; each instance then notifies its locally-connected recipients through whichever channel they use:

- **SSE** (`GET /messages/stream`) — the preferred push channel: HTTP-native, one-way, no socket.io dependency on the consumer.
- **Socket.io** `messagePending` — the legacy push channel; retired together with the legacy relay at decommission.
- **Long-poll** (`GET /messages?wait`) — the universal fallback when no stream is held; the parked request resolves on the wakeup.

The payload is never sent over any wakeup channel — it carries only the recipient identity, and the recipient pulls the actual message(s) via REST. A recipient reconnecting a stream should pull once to catch up (the durable mailbox means nothing is lost across gaps).

### SSE stream format

```text
event: messagePending
data: {"recipient":{"type":"client","id":"<subject id>"}}

: ping
```

- Every wakeup is a `messagePending` event whose `data` is the JSON `MessagePendingEvent` (`{ recipient }`). The stream sends no `id` or `retry` field, so there is nothing to replay with `Last-Event-ID`.
- Every 15 seconds the server writes a `: ping` **comment** line as a keep-alive. SSE clients (including `EventSource`) ignore comments, so the heartbeat never reaches an application as an event. A failed write also tells the server that the client is gone.
- The server never closes the stream on its own; a client reconnects after a network drop or server restart, then pulls once.
- `@privateaim/messenger-http-kit` reads the stream with `client.message.subscribe()` ([usage](/reference/messenger/messenger-http-kit#wakeup-subscription)).

## Environment Variables

### Service-Specific

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_TYPE` | — (**required**) | `mysql`, `postgres`, or `better-sqlite3` |
| `DB_HOST` / `DB_PORT` | — | Database connection |
| `DB_USERNAME` / `DB_PASSWORD` | — | Database credentials |
| `DB_DATABASE` | — | Database name |
| `REDIS_CONNECTION_STRING` | — (**required**) | Redis connection; the start fails without it |
| `AUTHUP_URL` | `http://127.0.0.1:3010/` | Authup URL |
| `RABBITMQ_CONNECTION_STRING` | — | RabbitMQ to ship the service's logs to server-telemetry |

### Inherited

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Environment |
| `PORT` | `3000` | HTTP/WebSocket server port |
| `REALM` | `master` | Authup realm |
| `CLIENT_ID` | `system` | Authup client ID |
| `CLIENT_SECRET` | `start123` | Authup client secret |
| `TRUST_PROXY` | every hop | Trusted `X-Forwarded-For` hops: `true`, `false`, a hop count or a comma list of IPs / CIDRs ([details](/guide/deployment/configuration#client-addresses-and-rate-limiting)) |
| `SHUTDOWN_DELAY` | `0` | Seconds to keep serving after a stop signal while `/readyz` answers 503 |

## Architecture

Hexagonal, like the other Hub services:

- **`adapters/database/`** — single `message` TypeORM entity (uuid pk, `createdAt` ordering, bigint-epoch `expiresAt`), PostgreSQL + MySQL migrations
- **`adapters/http/`** — thin REST controllers (`/messages` send/pull/ack) + the SSE wakeup stream (`/messages/stream`, via `routup.createEventStream`)
- **`adapters/socket/`** — connection room-join (keyed by identity) + the legacy `messagePending` socket emit; the legacy relay/presence handlers (and this socket wakeup) retire at decommission
- **`core/`** — `MessageService` (send/pull/ack + long-poll), `IMessageRepository` port, `IMessageWakeup` port (in-memory + redis implementations)
- **`app/modules/`** — `ConfigModule`, `DatabaseModule`, `WakeupModule`, `SweeperModule` (TTL reaper), `HTTPModule` (REST + slimmed Socket.io server)
