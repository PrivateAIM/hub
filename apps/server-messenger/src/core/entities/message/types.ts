/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type {
    Message,
    MessageAckRequest,
    MessageParty,
    MessagePullQuery,
    MessagePullResponse,
    SendMessageRequest,
} from '@privateaim/messenger-kit';
import type { ActorContext } from '@privateaim/server-kit';

/**
 * The writable fields of a message — `id` and `createdAt` are generated.
 * `expiresAt` is an absolute expiry timestamp (ISO-8601), set from the TTL at send time.
 */
export type MessagePersistInput = Omit<Message, 'id' | 'createdAt'> & {
    expiresAt: string;
};

/**
 * The place of a message in the mailbox order (`createdAt`, then `id`).
 * `createdAt` is ISO-8601 in UTC with exactly the fraction digits the database
 * stores. `Message.createdAt` cannot stand in: it went through a `Date`, which
 * drops the microseconds.
 */
export type MessagePosition = {
    createdAt: string,
    id: string,
};

export type MessagePage = {
    messages: Message[],
    /** position of the last message; absent when the page is empty */
    last?: MessagePosition,
};

export interface IMessageRepository {
    /** Persist one row per recipient and return the stored messages. */
    createMany(input: MessagePersistInput[]): Promise<Message[]>;

    /**
     * Pending messages addressed to `recipient` (type + id) that have not
     * expired at `now`, oldest first, up to `limit`. Expiry is checked here as
     * well as by the sweep, which only runs periodically. `after` skips every
     * message up to and including that position; it never replaces the
     * recipient filter.
     */
    findManyForRecipient(
        recipient: MessageParty,
        limit: number,
        now: Date,
        after?: MessagePosition,
    ): Promise<MessagePage>;

    /** Delete the named messages for `recipient` (type + id) — delete-on-ack. */
    ackByIds(recipient: MessageParty, ids: string[]): Promise<void>;

    /**
     * Delete messages whose absolute expiry (`expiresAt`) is before `now` (TTL
     * sweep); returns the count removed. Removal is batched (see
     * MESSAGE_SWEEP_BATCH_SIZE).
     */
    deleteExpired(now: Date, options?: { batchSize?: number }): Promise<number>;
}

export type MessagePullOptions = {
    /**
     * The caller's request signal: an abort ends the long-poll wait at once
     * and skips the re-query nobody would read.
     */
    signal?: AbortSignal,
};

export interface IMessageService {
    send(data: SendMessageRequest, actor: ActorContext): Promise<Message[]>;
    pull(query: MessagePullQuery, actor: ActorContext, options?: MessagePullOptions): Promise<MessagePullResponse>;
    ack(data: MessageAckRequest, actor: ActorContext): Promise<void>;
}
