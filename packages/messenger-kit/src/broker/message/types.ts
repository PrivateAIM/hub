/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { MessagePartyKind } from './constants';

export type MessageParty = {
    type: `${MessagePartyKind}`,
    /** the party's authup subject id */
    id: string
};

/**
 * Opaque message payload. The hub never interprets it; for analysis messaging it
 * is base64 end-to-end ciphertext (`base64( IV ‖ ciphertext ‖ tag )`).
 */
export type MessageData = Record<string, any> | string | null;

/**
 * Free-form, non-secret message metadata, stored verbatim and never acted on by
 * the hub (the hub stays analysis-agnostic). For analysis-scoped messaging,
 * `analysisId` carries the scope so the receiving node can demux to the right
 * analysis and apply its own policy.
 */
export type MessageMetadata = {
    analysisId?: string
} & Record<string, any>;

/**
 * A durable message as stored by the broker and returned on pull — the domain
 * model implemented by the persistence entity (`MessageEntity implements Message`).
 * Identity is flat (`senderType`/`senderId`, `recipientType`/`recipientId`)
 * to match the storage row. Ordering uses `createdAt` (the universal entity
 * field); delivery is delete-on-ack, so `id` is the ack key and the recipient's
 * dedup key across at-least-once redelivery.
 */
export type Message = {
    id: string;

    senderType: `${MessagePartyKind}`;

    senderId: string;

    recipientType: `${MessagePartyKind}`;

    recipientId: string;

    /** opaque payload (base64 E2E ciphertext for analysis messaging) */
    data: MessageData;

    metadata: MessageMetadata | null;

    /** ISO-8601 timestamp; serialized form crossing every transport (HTTP/AMQP/socket) */
    createdAt: string;
};

/**
 * Send request (`POST /messages`). The sender is the authenticated identity;
 * recipients may be any identity kind (`user` / `robot` / `client`). The hub
 * persists one row per recipient.
 *
 * For end-to-end-encrypted analysis messaging — where each recipient is
 * encrypted under a distinct key — the sender issues one request per recipient
 * (single-element `recipients`); a shared / unencrypted payload may target many
 * recipients in one request.
 */
export type SendMessageRequest = {
    recipients: MessageParty[],
    data?: MessageData,
    metadata?: MessageMetadata | null
};

/**
 * Long-poll pull response (hub → recipient). Node-level: the calling identity's
 * pending (un-acked) messages, oldest first. The recipient processes them and
 * acks their ids, which deletes them.
 */
export type MessagePullResponse = {
    messages: Message[],
    /**
     * Opaque position of the last returned message, to pass as `after`. Absent
     * when `messages` is empty: keep the previous cursor then. It stays valid
     * after its message was acknowledged or expired.
     */
    cursor?: string
};

/** Query params for the pull. */
export type MessagePullQuery = {
    /** maximum number of messages to return */
    limit?: number,
    /** long-poll budget in milliseconds — park up to this long for a pending message before returning empty */
    wait?: number,
    /**
     * Cursor of an earlier pull: only messages after that position are
     * returned, and `wait` parks when there are none, even if older messages
     * are pending. A malformed cursor is a 400.
     *
     * A message committed late can sort before a cursor already handed out, and
     * no pull with that cursor returns it. Pull without `after` periodically.
     */
    after?: string
};

/** Ack request — deletes the named messages for the caller (delete-on-ack). */
export type MessageAckRequest = {
    ids: string[]
};
