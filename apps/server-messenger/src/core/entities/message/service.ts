/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BadRequestError, PayloadTooLargeError } from '@privateaim/errors';
import type {
    Message,
    MessageAckRequest,
    MessageParty,
    MessagePullQuery,
    MessagePullResponse,
    SendMessageRequest,
} from '@privateaim/messenger-kit';
import { MessagePartyKind } from '@privateaim/messenger-kit';
import type { ActorContext } from '@privateaim/server-kit';
import { MemoryMessageWakeup } from '../../services/wakeup/index.ts';
import type { IMessageWakeup } from '../../services/wakeup/index.ts';
import type {
    IMessageRepository,
    IMessageService,
    MessagePersistInput,
    MessagePullOptions,
} from './types.ts';

const DEFAULT_PULL_LIMIT = 50;
const MAX_PULL_LIMIT = 100;

/**
 * Upper bound on the recipients of one send. Every recipient gets its own copy
 * of `data`, so this bounds what one request can store to 100 × the body limit.
 */
const MAX_RECIPIENTS = 100;

/**
 * Upper bound of the serialized `data` and of the serialized `metadata`, in
 * UTF-8 bytes: the 64 KB a MySQL `TEXT` column holds. The columns stay `TEXT`
 * on every dialect so the entity needs no dialect-dependent type (#2041).
 */
const MAX_MESSAGE_FIELD_BYTES = 65_535;

/** Upper bound on a long-poll `wait` budget. */
const MAX_PULL_WAIT_MS = 30 * 1000;

/** Uniform message time-to-live (24h). */
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PARTY_KINDS = new Set<string>(Object.values(MessagePartyKind));

export class MessageService implements IMessageService {
    protected repository: IMessageRepository;

    protected wakeup: IMessageWakeup;

    protected ttlMs: number;

    constructor(ctx: {
        repository: IMessageRepository,
        wakeup?: IMessageWakeup,
        ttlMs?: number
    }) {
        this.repository = ctx.repository;
        this.wakeup = ctx.wakeup ?? new MemoryMessageWakeup();
        this.ttlMs = ctx.ttlMs ?? DEFAULT_TTL_MS;
    }

    async send(data: SendMessageRequest, actor: ActorContext): Promise<Message[]> {
        const sender = this.requireIdentity(actor);
        const recipients = this.validateRecipients(data);

        this.assertFieldSize('data', data.data);
        this.assertFieldSize('metadata', data.metadata);

        const expiresAt = new Date(Date.now() + this.ttlMs).toISOString();

        const input: MessagePersistInput[] = recipients.map((recipient) => ({
            senderType: sender.type,
            senderId: sender.id,
            recipientType: recipient.type,
            recipientId: recipient.id,
            data: data.data ?? null,
            metadata: data.metadata ?? null,
            expiresAt,
        }));

        const messages = await this.repository.createMany(input);

        // wake recipients only after the rows are committed, so a woken pull sees them.
        // best-effort: the wakeup is an optimization (pull/long-poll deliver regardless),
        // so a failed notify must never fail an already-durable send.
        await Promise.allSettled(recipients.map((recipient) => this.wakeup.notify(recipient)));

        return messages;
    }

    async pull(
        query: MessagePullQuery,
        actor: ActorContext,
        options: MessagePullOptions = {},
    ): Promise<MessagePullResponse> {
        const { signal: abortSignal } = options;
        const recipient = this.requireIdentity(actor);

        const limit = this.resolveLimit(query.limit);
        const waitMs = this.resolveWait(query.wait);
        const after = this.resolveAfter(query.after);

        // Register the wakeup listener *before* the first query so a notify that commits
        // during the query window is not lost (subscribe registers synchronously). The
        // listener is always torn down in `finally`, so nothing lingers past this call.
        const { promise: pending, resolve: signal } = Promise.withResolvers<void>();
        const unsubscribe = this.wakeup.subscribe(recipient, () => signal());

        try {
            let messages = await this.repository.findManyForRecipient(recipient, limit, new Date(), after);

            if (messages.length === 0 && waitMs > 0 && !abortSignal?.aborted) {
                // long-poll: park until a message is sent to this recipient, the
                // budget elapses or the caller leaves, then re-query once.
                let timer: ReturnType<typeof setTimeout> | undefined;
                const timeout = new Promise<void>((resolve) => {
                    timer = setTimeout(resolve, waitMs);

                    if (typeof timer.unref === 'function') {
                        timer.unref();
                    }
                });

                const { promise: abandoned, resolve: abandon } = Promise.withResolvers<void>();
                const onAbort = () => abandon();

                abortSignal?.addEventListener('abort', onAbort, { once: true });

                try {
                    await Promise.race([pending, timeout, abandoned]);
                } finally {
                    if (timer) {
                        clearTimeout(timer);
                    }

                    abortSignal?.removeEventListener('abort', onAbort);
                }

                if (!abortSignal?.aborted) {
                    messages = await this.repository.findManyForRecipient(recipient, limit, new Date(), after);
                }
            }

            return { messages };
        } finally {
            unsubscribe();
        }
    }

    async ack(data: MessageAckRequest, actor: ActorContext): Promise<void> {
        const recipient = this.requireIdentity(actor);

        if (!data || !Array.isArray(data.ids) || data.ids.length === 0) {
            throw new BadRequestError('At least one message id is required to acknowledge.');
        }

        await this.repository.ackByIds(recipient, data.ids);
    }

    protected resolveLimit(limit: number | undefined): number {
        if (typeof limit !== 'number' || !Number.isFinite(limit)) {
            return DEFAULT_PULL_LIMIT;
        }

        const normalized = Math.floor(limit);

        if (normalized <= 0) {
            return DEFAULT_PULL_LIMIT;
        }

        return Math.min(normalized, MAX_PULL_LIMIT);
    }

    protected resolveWait(wait: number | undefined): number {
        if (typeof wait !== 'number' || !Number.isFinite(wait) || wait <= 0) {
            return 0;
        }

        return Math.min(Math.floor(wait), MAX_PULL_WAIT_MS);
    }

    /**
     * The id reaches a uuid column, so a malformed one must fail here as a 400,
     * not in the database as a 500. Lower-cased, as ids are stored: sqlite
     * compares them as case-sensitive text.
     */
    protected resolveAfter(after: unknown): string | undefined {
        if (typeof after === 'undefined') {
            return undefined;
        }

        if (typeof after !== 'string' || !UUID_PATTERN.test(after)) {
            throw new BadRequestError('The after parameter must be a message id.');
        }

        return after.toLowerCase();
    }

    protected requireIdentity(actor: ActorContext): MessageParty {
        if (!actor.identity) {
            throw new BadRequestError('The request is not associated with an authenticated identity.');
        }

        return { type: actor.identity.type, id: actor.identity.id };
    }

    /**
     * Measures what the column stores: `serializedTextTransformer` writes
     * `JSON.stringify` output for every JSON value, SQL NULL for an empty one.
     */
    protected assertFieldSize(name: 'data' | 'metadata', value: unknown) {
        if (typeof value === 'undefined' || value === null) {
            return;
        }

        const bytes = Buffer.byteLength(JSON.stringify(value), 'utf8');

        if (bytes > MAX_MESSAGE_FIELD_BYTES) {
            throw new PayloadTooLargeError(
                `The message ${name} is ${bytes} bytes serialized, over the ${MAX_MESSAGE_FIELD_BYTES} byte limit.`,
            );
        }
    }

    protected validateRecipients(data: SendMessageRequest): MessageParty[] {
        if (!data || !Array.isArray(data.recipients) || data.recipients.length === 0) {
            throw new BadRequestError('At least one recipient is required.');
        }

        if (data.recipients.length > MAX_RECIPIENTS) {
            throw new BadRequestError(`A message can have at most ${MAX_RECIPIENTS} recipients.`);
        }

        return data.recipients.map((recipient) => {
            if (!recipient || typeof recipient.id !== 'string' || typeof recipient.type !== 'string') {
                throw new BadRequestError('Each recipient must define a type and an id.');
            }

            if (!UUID_PATTERN.test(recipient.id)) {
                throw new BadRequestError('Each recipient id must be a uuid.');
            }

            if (!PARTY_KINDS.has(recipient.type)) {
                throw new BadRequestError('Each recipient type must be one of user, robot or client.');
            }

            return { type: recipient.type, id: recipient.id };
        });
    }
}
