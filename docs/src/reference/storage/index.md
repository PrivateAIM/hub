# Storage (server-storage)

The Storage service manages file and object storage, backed by MinIO (S3-compatible) or, without a MinIO connection, the local filesystem. It provides bucket and file CRUD operations with streaming support.

## Running

```bash
# From the repo root: build every workspace, then start the HTTP server
npm run build
npm run cli --workspace=apps/server-storage -- start

# Database migrations: run | revert | status | generate
npm run cli --workspace=apps/server-storage -- migration run

# Docker
docker run -e ... ghcr.io/privateaim/hub storage cli start
```

`start` creates the database when it does not exist and applies pending migrations before it serves.

## Dependencies

- **Database** — MySQL, PostgreSQL, or SQLite
- **Authup** — OAuth2 identity provider
- **MinIO** (optional) — S3-compatible object storage; without it files go to the local filesystem (`STORAGE_PATH`), which several replicas do not share and a container loses unless the path is a volume
- **RabbitMQ** (optional) — AMQP message bus; without it no analysis bucket is created, because server-core sends bucket commands over the bus
- **Redis** (optional) — realtime entity events

## Environment Variables

### Service-Specific

| Variable | Default | Description |
|----------|---------|-------------|
| `PUBLIC_URL` | `http://localhost:<PORT>` | Public URL of this service |
| `MINIO_CONNECTION_STRING` | — | MinIO or S3 endpoint as `http(s)://<access-key>:<secret-key>@<host>:<port>`; `https` enables TLS. Port is required, nothing may follow it (no trailing `/`), and key and secret may contain only letters, digits and `_`. A malformed value stops the start (`Invalid MINIO_CONNECTION_STRING format.`). |
| `STORAGE_PATH` | `<cwd>/writable/storage` | Directory for files when `MINIO_CONNECTION_STRING` is unset |
| `CAPABILITY_CLIENT_ID` | `CLIENT_ID` | The Authup client (id, or name in `REALM`) whose capability-token exchanges are accepted: the client server-core authenticates as. A token another client exchanged is refused (401). A name is looked up once through Authup, which needs `client_read` for storage's own client; an id needs no lookup. |

### Inherited

See [Shared Configuration](/reference/#shared-configuration) and [Database Configuration](/reference/#database-configuration).

## Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`/`HEAD` | `/livez`, `/readyz` | Anonymous liveness and readiness probes (see [Health endpoints](/guide/deployment/configuration#health-endpoints)) |
| `GET` | `/buckets` | List buckets |
| `POST` | `/buckets` | Create bucket (no `refId`, see below) |
| `GET` | `/buckets/:id` | Get bucket |
| `POST` | `/buckets/:id` | Update bucket |
| `DELETE` | `/buckets/:id` | Delete bucket |
| `POST` | `/buckets/:id/clear` | Empty a bucket — remove every file, keep the bucket |
| `POST` | `/buckets/:id/upload` | Upload files into a bucket |
| `GET` | `/buckets/:id/stream` | Stream the bucket contents as a tar |
| `GET` | `/bucket-files` | List files |
| `GET` | `/bucket-files/:id` | Get file |
| `DELETE` | `/bucket-files/:id` | Delete file |
| `GET` | `/bucket-files/:id/stream` | Stream file contents |
| `GET` | `/docs` | Swagger/OpenAPI documentation |

A bucket with a `refType` **and** `refId` is unique per `(refType, refId, name)`. Only the service
owning the referenced resource sets a `refId`, through the `create` bus command; `POST /buckets` with
a `refId` answers 400, since storage cannot check who owns the referenced resource. A repeated bus
create of a triple that already exists in the same realm answers with the existing bucket instead of
a second one; the same triple in another realm fails. Buckets without a ref are not deduplicated: they
may share a name.

A bucket records its creator (`actorId`/`actorType`): for `POST /buckets` the authenticated identity
(an actor in the body is ignored), for a bus create the actor named in the command. The creator may
update, clear and delete the bucket, and delete its files, without `bucket_update`/`bucket_delete`;
everyone else needs the permission and realm access. Buckets without a recorded creator are not
backfilled, so only permission holders can manage them.

Uploading (`POST /buckets/:id/upload`) into any bucket, one with a `refId` (an analysis bucket) included,
requires being its creator, `bucket_update` with realm access, or a capability token with `write` on the
bucket; anyone else gets 403 before a file is stored. Server-core additionally checks each upload when it registers it (see
[Writing analysis buckets and files](/guide/deployment/configuration#writing-analysis-buckets-and-files-requires-analysis-update)).

Each part's multipart `filename` becomes the file's `path`, relative to the bucket. It is normalized
first: `./` and `.` segments and repeated or trailing slashes are dropped, so `./src//main.py` is stored
as `src/main.py`, with `name` (`main.py`) and `directory` (`src`) derived from it. A path that is
absolute, contains a `..` segment, a backslash or a control character, names no file, or is longer
than 512 characters (256 for the file name) answers 400 naming the path. A path that equals an existing
file of the bucket after normalization answers 409.

## Read access

A login reading buckets or bucket files (list, get, both `/stream` routes) needs a capability token
covering the record (below), **or** `bucket_update` or `bucket_delete` with realm
access to the **bucket's** realm, **or** to be the bucket's creator. A file is judged by its bucket's
realm and creator, never by the uploader's realm. A record out of a login's reach answers 404 and lists omit it;
a capability token that does not cover the requested record answers 403. A
login without either permission sees only the buckets it created. Sparse fieldsets always
include `id`.

A login sends its access token in the `Authorization: Bearer` header; the service never reads a cookie.
Only a short-lived stream capability token may travel in `?dt=`, and only on the two stream routes.

## Capability Tokens

Besides a login, server-storage accepts an Authup **capability token** (`kind: capability_token`,
audience `storage`) minted by server-core through
[`POST /analyses/:id/storage/token`](/reference/core/#storage-capability-tokens). It is verified
locally (signature against Authup's `/jwks`, `aud`, `kind`, `exp`) and grants only the actions on the
resources in its `cap` claim. Only a token exchanged by `CAPABILITY_CLIENT_ID` (its `act.sub`) is
accepted, as Authup lets every client with a `storage` exchange capability mint one. A capability request carries no identity: every route not listed below
answers it 401.

| Where | Routes |
|-------|--------|
| `Authorization: Bearer` header | `GET /buckets`, `GET /buckets/:id`, `POST /buckets/:id/upload`, `GET /bucket-files`, `GET /bucket-files/:id`, `DELETE /bucket-files/:id` |
| `?dt=<token>` query parameter | `GET /buckets/:id/stream`, `GET /bucket-files/:id/stream` only, and only for a token living at most 60 s (`exp - iat`) |

Bucket create, update, delete and clear are login only. A token in the query is never accepted on any
other route, and a query token that lives longer than 60 s is refused (401). Only one `dt` is allowed.

`cap` entries are `type:id:actions`:

| Entry | Covers |
|-------|--------|
| `bucket:<id>:read` | The bucket, its tar stream and every file in it |
| `bucket:<id>:write` | Uploads into the bucket |
| `bucket:<id>:delete` | Deleting files of the bucket |
| `bucketFile:<id>:read` / `:delete` | That one file only |

Listings are narrowed to the covered buckets and files: a filter on another bucket returns nothing.
Stream responses send `Referrer-Policy: no-referrer` so a token in the URL does not leak, and the
query string is never logged. server-core remains the authority on
who may upload (it judges each file when it registers it).

## Response Shapes

Every bucket and bucket-file endpoint answers with a `{ data, meta }` envelope — the record (or the
record array) under `data`. Query-capable `GET`s advertise the endpoint's queryable vocabulary at
`meta.schema`; mutations carry `meta: {}`.

Three surfaces stay outside the record envelope:

| Endpoint | Shape |
|----------|-------|
| `GET /` | `{ version, timestamp }` — service metadata, flat |
| `GET /buckets/:id/stream`, `GET /bucket-files/:id/stream` | flat binary streams with attachment headers |
| `POST /buckets/:id/upload` | a **collection** (`{ data: files, meta: { total } }`), because it uploads many files — no `schema` |

See [API Reference](/guide/development/api#response-shapes) for the full contract and the
`meta.schema` reading rules.

## Architecture

- **BucketEntity** / **BucketFileEntity** — TypeORM entities tracking storage metadata
- **StorageModule** — registers the storage adapter in the DI container: a MinIO client when `MINIO_CONNECTION_STRING` is set, else the filesystem adapter on `STORAGE_PATH`
- **BucketComponent** — AMQP consumer for asynchronous bucket operations: `create`, `delete` and
  `clear` (removes every object and bucket-file row but keeps the bucket, emitting
  `clearingStarted` / `clearingFinished` / `clearingFailed`)
- **Subscribers** — publish domain events on bucket/file changes
