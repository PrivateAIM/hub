/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { EntityDefaultEventName } from '@authup/core-kit';
import { ClientManager } from '@authup/core-realtime-kit';
import { injectStore } from '@authup/client-web-kit';
import { DomainType, buildDomainNamespaceName } from '@privateaim/core-kit';
import type { CTSEvents, STCEvents } from '@privateaim/core-realtime-kit';
import { buildDomainEventFullName } from '@privateaim/kit';
import { flushPromises } from '@vue/test-utils';
import {
    computed,
    defineComponent,
    getCurrentInstance,
    h,
    nextTick,
    onErrorCaptured,
    ref,
} from 'vue';
import { describe, expect, it } from 'vitest';
import { createEntitySocket, resolveEntitySocketRealmId } from '../../../src/core/entity-socket';
import { provideSocketManager } from '../../../src/core/socket';
import { mountClientVueComponent } from '../../utils';

// The global namespace needs a grant reaching every realm, so a realm-bound
// user connecting there is refused and loses realtime silently.
describe('entity socket namespace', () => {
    it('should use the requested realm', () => {
        expect(resolveEntitySocketRealmId(DomainType.ANALYSIS, 'a', 'm')).toBe('a');
        expect(resolveEntitySocketRealmId(DomainType.ANALYSIS, ref('a'), 'm')).toBe('a');
    });

    it('should fall back to the management realm, also for an empty ref', () => {
        expect(resolveEntitySocketRealmId(DomainType.ANALYSIS, undefined, 'm')).toBe('m');
        expect(resolveEntitySocketRealmId(DomainType.ANALYSIS, ref(undefined), 'm')).toBe('m');
    });

    it('should use the global namespace for realm-less catalogs, whose events are published only there', () => {
        for (const type of [DomainType.MASTER_IMAGE, DomainType.MASTER_IMAGE_GROUP, DomainType.REGISTRY, DomainType.REGISTRY_PROJECT]) {
            expect(resolveEntitySocketRealmId(type, ref('a'), 'm')).toBeUndefined();
        }
    });
});

const SUBSCRIBE = 'analysisSubscribe';
const UNSUBSCRIBE = 'analysisUnsubscribe';

/**
 * Hands out real, offline sockets with the server's end faked: it counts the
 * subscriptions per room and connection, acknowledges a subscribe, and never
 * an unsubscribe.
 */
class FakeServerManager extends ClientManager<STCEvents, CTSEvents> {
    /** What reached the server, in order. */
    readonly events : string[] = [];

    /** Unsubscribes the server knew no subscription for, or sent while offline. */
    readonly strays : string[] = [];

    /** Refuses every subscribe. */
    refusing = false;

    protected connecting : Promise<void> | undefined;

    protected answering : Promise<void> | undefined;

    protected counts = new Map<string, number>();

    protected pending = new Set<(error: Error) => void>();

    protected connections = 0;

    override async connect(namespace?: string) {
        await this.connecting;

        const socket = this.inject(namespace);

        if (socket.connected) {
            return socket;
        }

        this.connections++;
        socket.connected = true;
        socket.id = `connection-${this.connections}`;

        const buildKey = (target: unknown) => `${socket.id}|${namespace}|${target}`;

        socket.emitWithAck = (event, ...args: any[]) => new Promise<any>((resolve, reject) => {
            // a callback in between arrives as null, in the place of the acknowledgement
            const isAnswered = String(event) === SUBSCRIBE && args.length === 1;
            const answer = this.refusing ? { message: 'Denied' } : null;
            const { answering } = this;

            this.events.push(String(event));

            if (String(event) === SUBSCRIBE && !this.refusing) {
                this.counts.set(buildKey(args[0]), (this.counts.get(buildKey(args[0])) ?? 0) + 1);
            }

            this.pending.add(reject);

            void Promise.resolve(answering).then(() => {
                if (isAnswered && this.pending.delete(reject)) {
                    resolve(answer);
                }
            });
        });

        socket.emit = (event, ...args: any[]) => {
            const count = this.counts.get(buildKey(args[0])) ?? 0;

            if (!socket.connected || count === 0) {
                this.strays.push(String(event));

                return socket;
            }

            this.events.push(String(event));
            this.counts.set(buildKey(args[0]), count - 1);

            return socket;
        };

        return socket;
    }

    /** How many subscriptions the server holds for a realm. */
    count(realmId: string, target?: string) {
        const suffix = `|${buildDomainNamespaceName(realmId)}|${target}`;

        return [...this.counts].reduce((sum, [key, count]) => sum + (key.endsWith(suffix) ? count : 0), 0);
    }

    /** Hold back the connections until the returned function is called. */
    holdConnections() {
        const { promise, resolve } = Promise.withResolvers<void>();

        this.connecting = promise;

        return resolve;
    }

    /** Hold back the acknowledgements until the returned function is called. */
    holdAnswers() {
        const { promise, resolve } = Promise.withResolvers<void>();

        this.answering = promise;

        return () => {
            this.answering = undefined;
            resolve();
        };
    }

    /** The connection of a realm is lost: the server forgets it. */
    drop(realmId: string) {
        const socket = this.inject(buildDomainNamespaceName(realmId));

        for (const key of this.counts.keys()) {
            if (key.startsWith(`${socket.id}|`)) {
                this.counts.delete(key);
            }
        }

        socket.connected = false;
        socket.id = undefined;

        for (const reject of this.pending) {
            reject(new Error('socket has been disconnected'));
        }

        this.pending.clear();
    }
}

const createManager = () => new FakeServerManager({ url: 'http://fake.test', options: { autoConnect: false } });

const settle = () => new Promise((resolve) => {
    setTimeout(resolve, 20);
});

/** Components that listen to the analyses, or to one of them. */
function mountListeners(options: {
    manager?: FakeServerManager,
    /** One component per entry. */
    targets?: (string | undefined)[],
} = {}) {
    const manager = options.manager ?? createManager();
    const enabled = ref(true);
    const targets = ref(options.targets ?? [undefined]);
    const shown = ref(targets.value.map(() => true));
    let store: ReturnType<typeof injectStore> | undefined;

    const listener = defineComponent({
        props: { index: { type: Number, required: true } },
        setup(props) {
            const targetId = computed(() => targets.value[props.index]);

            createEntitySocket({
                type: DomainType.ANALYSIS,
                enabled,
                target: !!targetId.value,
                targetId,
                onCreated: () => {},
            });

            return () => h('div');
        },
    });

    const { wrapper } = mountClientVueComponent(defineComponent({
        setup() {
            provideSocketManager(manager, getCurrentInstance()?.appContext.app);
            store = injectStore();
            store.setRealmManagement({ id: 'r1', name: 'one' });

            return () => shown.value.map((value, index) => (value ? h(listener, { key: index, index }) : null));
        },
    }), {}, {});

    return {
        enabled,
        listeners: (realmId: string) => manager
            .inject(buildDomainNamespaceName(realmId))
            .listeners(buildDomainEventFullName(DomainType.ANALYSIS, EntityDefaultEventName.CREATED)).length,
        manager,
        shown,
        switchRealm: (id: string) => store!.setRealmManagement({ id, name: id }),
        targets,
        wrapper,
    };
}

describe('entity socket subscription', () => {
    it('should leave the namespace it joined and rejoin when the management realm changes', async () => {
        const {
            listeners,
            manager,
            switchRealm,
            wrapper,
        } = mountListeners();

        await settle();
        expect([manager.count('r1'), manager.count('r2')]).toEqual([1, 0]);
        expect([listeners('r1'), listeners('r2')]).toEqual([1, 0]);

        switchRealm('r2');
        await settle();
        expect([manager.count('r1'), manager.count('r2')]).toEqual([0, 1]);
        expect([listeners('r1'), listeners('r2')]).toEqual([0, 1]);

        wrapper.unmount();
        await settle();
        expect([manager.count('r1'), manager.count('r2')]).toEqual([0, 0]);
        expect([listeners('r1'), listeners('r2')]).toEqual([0, 0]);
        expect(manager.strays).toEqual([]);
    });

    it('should leave the record it followed, not the next one', async () => {
        const { manager, targets } = mountListeners({ targets: ['a'] });

        await settle();
        targets.value = ['b'];
        await settle();
        expect([manager.count('r1', 'a'), manager.count('r1', 'b')]).toEqual([0, 1]);

        targets.value = [undefined];
        await settle();
        expect(manager.count('r1', 'b')).toBe(0);
        expect(manager.strays).toEqual([]);
    });

    it('should keep the subscription of another component in the room', async () => {
        const { manager, shown } = mountListeners({ targets: [undefined, undefined] });

        await settle();
        expect(manager.count('r1')).toBe(2);

        shown.value = [false, true];
        await settle();
        expect(manager.count('r1')).toBe(1);
        expect(manager.strays).toEqual([]);
    });

    it('should send nothing when unmounted before the connection', async () => {
        const manager = createManager();
        const connect = manager.holdConnections();
        const { listeners, wrapper } = mountListeners({ manager });

        wrapper.unmount();
        connect();
        await settle();

        expect(manager.events).toEqual([]);
        expect(manager.strays).toEqual([]);
        expect(listeners('r1')).toBe(0);
    });

    it('should end a subscription acknowledged after the unmount, and only that one', async () => {
        const { manager, shown } = mountListeners({ targets: [undefined, undefined] });

        await settle();
        shown.value = [false, true];
        await settle();

        const answer = manager.holdAnswers();

        shown.value = [true, true];
        await settle();
        shown.value = [false, true];
        await settle();
        // nothing yet: the server may not have it
        expect(manager.events.at(-1)).toBe(SUBSCRIBE);

        answer();
        await settle();
        expect(manager.events.at(-1)).toBe(UNSUBSCRIBE);
        expect(manager.count('r1')).toBe(1);
        expect(manager.strays).toEqual([]);
    });

    it('should not end a subscription that was refused', async () => {
        const manager = createManager();

        manager.refusing = true;

        const { wrapper } = mountListeners({ manager });

        await settle();
        wrapper.unmount();
        await settle();
        expect(manager.events).toEqual([SUBSCRIBE]);
        expect(manager.strays).toEqual([]);
    });

    it('should send nothing for a subscription of a connection that is gone', async () => {
        const { manager, shown } = mountListeners({ targets: [undefined, undefined] });

        await settle();
        manager.drop('r1');
        shown.value = [false, true];
        await settle();
        expect(manager.strays).toEqual([]);

        // back again: what the other one subscribes now is its own
        await manager.connect(buildDomainNamespaceName('r1'));
        shown.value = [true, true];
        await settle();
        expect(manager.count('r1')).toBe(1);

        shown.value = [true, false];
        await settle();
        expect(manager.count('r1')).toBe(1);
        expect(manager.strays).toEqual([]);
    });

    it('should hold one subscription after a quick off and on', async () => {
        const {
            enabled, 
            listeners, 
            manager, 
        } = mountListeners();

        await settle();
        enabled.value = false;
        await nextTick();
        enabled.value = true;
        await settle();
        expect(manager.count('r1')).toBe(1);
        expect(listeners('r1')).toBe(1);

        // and again while the subscribe is on its way
        enabled.value = false;
        await settle();
        expect(manager.count('r1')).toBe(0);

        const answer = manager.holdAnswers();

        enabled.value = true;
        await settle();
        enabled.value = false;
        await settle();
        enabled.value = true;
        await settle();
        answer();
        await settle();
        expect(manager.count('r1')).toBe(1);
        expect(listeners('r1')).toBe(1);

        enabled.value = false;
        await settle();
        expect(manager.count('r1')).toBe(0);
        expect(listeners('r1')).toBe(0);
        expect(manager.strays).toEqual([]);
    });
});

// The answer is lost with the connection: the subscribe is sent again, unless
// nobody wants it any more by then.
describe('entity socket retry', () => {
    async function mountDropped() {
        const manager = createManager();
        const answer = manager.holdAnswers();
        const output = mountListeners({ manager });

        for (let i = 0; i < 20 && manager.events.length === 0; i++) {
            await Promise.resolve();
        }

        expect(manager.events).toEqual([SUBSCRIBE]);
        answer();
        manager.drop('r1');
        await manager.connect(buildDomainNamespaceName('r1'));

        return output;
    }

    it('should subscribe again', async () => {
        const { manager } = await mountDropped();

        await settle();
        expect(manager.events).toEqual([SUBSCRIBE, SUBSCRIBE]);
        expect(manager.count('r1')).toBe(1);
    });

    it('should not subscribe again once disabled, but when enabled again', async () => {
        const { enabled, manager } = await mountDropped();

        enabled.value = false;
        await settle();
        expect(manager.events).toEqual([SUBSCRIBE]);

        enabled.value = true;
        await settle();
        expect(manager.count('r1')).toBe(1);
        expect(manager.strays).toEqual([]);
    });

    it('should not subscribe again once unmounted', async () => {
        const { manager, wrapper } = await mountDropped();

        wrapper.unmount();
        await settle();
        expect(manager.events).toEqual([SUBSCRIBE]);
        expect(manager.strays).toEqual([]);
    });
});

// Vue hands a hook's rejected promise to the error boundary, which replaces
// the whole page: realtime is optional and must never do that.
describe('entity socket refusal', () => {
    it('should not raise a component error on mount or unmount', async () => {
        const manager = new ClientManager<STCEvents, CTSEvents>({ url: 'http://fake.test', options: { autoConnect: false } });
        let attempts = 0;

        // The server refuses a namespace the caller has no reach for.
        manager.connect = async () => {
            attempts++;

            throw new Error('Permission denied.');
        };

        const errors : Error[] = [];

        const child = defineComponent({
            setup() {
                createEntitySocket({
                    type: DomainType.ANALYSIS,
                    realmId: 'foreign',
                    onCreated: () => {},
                });

                return () => h('div');
            },
        });

        const { wrapper } = mountClientVueComponent(defineComponent({
            setup() {
                provideSocketManager(manager, getCurrentInstance()?.appContext.app);
                onErrorCaptured((error) => {
                    errors.push(error);

                    return false;
                });

                return () => h(child);
            },
        }));

        await flushPromises();
        expect(attempts).toBe(1);

        wrapper.unmount();
        await flushPromises();

        expect(errors).toEqual([]);
        // nothing was joined, so there is nothing to leave
        expect(attempts).toBe(1);
    });
});
