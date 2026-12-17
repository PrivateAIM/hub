# @privateaim/messenger-kit

Messenger domain types: the durable broker's message and wakeup types.

## Installation

```bash
npm install @privateaim/messenger-kit
```

## Usage

```typescript
import { WakeupEventName } from '@privateaim/messenger-kit';
import type { Message, MessagePullQuery } from '@privateaim/messenger-kit';

const query: MessagePullQuery = { limit: 50, wait: 30_000 };
```

## API

### Exports

| Module | Description |
|--------|-------------|
| `broker` | Durable mailbox types (`Message`, `MessageParty`, `MessagePartyKind`, `SendMessageRequest`, `MessagePullQuery`, `MessagePullResponse`, `MessageAckRequest`) and the wakeup (`WakeupEventName`, `MessagePendingEvent`) |

## Dependencies

None.
