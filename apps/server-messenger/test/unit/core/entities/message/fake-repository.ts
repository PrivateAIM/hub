/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import type { Message, MessageParty } from '@privateaim/messenger-kit';
import type {
    IMessageRepository,
    MessagePage,
    MessagePersistInput,
    MessagePosition,
} from '../../../../../src/core/entities/message/types.ts';

type StoredMessage = Message & { expiresAt: string };

export class FakeMessageRepository implements IMessageRepository {
    public messages: StoredMessage[] = [];

    private counter = 0;

    async createMany(input: MessagePersistInput[]): Promise<Message[]> {
        return input.map((item) => {
            this.counter += 1;

            const message: StoredMessage = {
                ...item,
                id: randomUUID(),
                // monotonic ISO timestamp so ordering is deterministic in tests
                createdAt: new Date(Date.now() + this.counter).toISOString(),
            };

            this.messages.push(message);

            return message;
        });
    }

    async findManyForRecipient(
        recipient: MessageParty,
        limit: number,
        now: Date,
        after?: MessagePosition,
    ): Promise<MessagePage> {
        const compare = (a: MessagePosition, b: MessagePosition) => a.createdAt.localeCompare(b.createdAt) ||
            a.id.localeCompare(b.id);

        const messages = this.messages
            .filter((message) => message.recipientType === recipient.type && message.recipientId === recipient.id)
            .filter((message) => new Date(message.expiresAt).getTime() >= now.getTime())
            .filter((message) => !after || compare(message, after) > 0)
            .sort(compare)
            .slice(0, limit);

        const last = messages.at(-1);

        return {
            messages,
            ...(last ? { last: { createdAt: last.createdAt, id: last.id } } : {}),
        };
    }

    async ackByIds(recipient: MessageParty, ids: string[]): Promise<void> {
        const set = new Set(ids);

        this.messages = this.messages.filter(
            (message) => !(
                message.recipientType === recipient.type &&
                message.recipientId === recipient.id &&
                set.has(message.id)
            ),
        );
    }

    async deleteExpired(now: Date): Promise<number> {
        const before = this.messages.length;
        const cutoff = now.getTime();

        this.messages = this.messages.filter((message) => new Date(message.expiresAt).getTime() >= cutoff);

        return before - this.messages.length;
    }
}
