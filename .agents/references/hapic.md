# hapic Reference

[hapic](https://github.com/tada5hi/hapic) (`hapic`, `@hapic/oauth2`, `@hapic/victorialogs`, `@hapic/harbor`) is the HTTP client under every hub kit and outbound call. Behaviour that differs from what the API suggests:

| hapic | Hub counterpart | Trap |
|---|---|---|
| `Client({ timeout })` | `HTTPClientTimeout` (server-kit), `httpTimeout` (client-vue) | The timer also covers reading the body. Streams and uploads pass `timeout: 0` per call; a caller's `timeout` in `APIRequestOptions` wins. |
| `MemoryTransport` | every kit's `./testing` `FakeClient` | Honours `request.signal` (hapic 3.4): a pending or slow handler is enough for an abort or timeout spec. |
| `TokenAPI.createWithTokenExchange` (@hapic/oauth2) | `exchangeAuthupToken` | RFC 8693 grant; Authup's `cap` and `expires_in` go as extension parameters (numbers serialized as strings). |
| `TokenGrantResponse.expires_in` (@hapic/oauth2 >= 4.4) | `createAuthup*TokenCreator` | Optional, while authup's `OAuth2TokenGrantResponse` requires it: `requireExpiresIn` narrows until authup/authup#3988 ships. |
| `querier.query({ timeout })` (@hapic/victorialogs) | `VictoriaLogsLogStore` | Server-side query bound (string, `20s`), separate from the client timeout; without it VictoriaLogs keeps running an abandoned query. |
