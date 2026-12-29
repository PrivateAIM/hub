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
    defineComponent,
    getCurrentInstance,
    h,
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

// Hands out real, never-connected sockets; acks resolve at once, so the
// subscribe/unsubscribe chain runs offline. Listener counts per namespace
// show which namespace a subscription is (still) attached to.
class OfflineClientManager extends ClientManager<STCEvents, CTSEvents> {
    /** What was sent, in order. */
    readonly events : string[] = [];

    /** How many of the next events get no answer. */
    refusals = 0;

    override async connect(namespace?: string) {
        const socket = this.inject(namespace);

        socket.emitWithAck = (event) => this.answer(String(event));

        return socket;
    }

    // each event has an answer of its own type
    protected answer(event: string) : Promise<any> {
        this.events.push(event);

        if (this.refusals > 0) {
            this.refusals--;

            return Promise.reject(new Error('No answer.'));
        }

        return Promise.resolve(undefined);
    }
}

describe('entity socket subscription', () => {
    it('should leave the namespace it joined and rejoin when the management realm changes', async () => {
        const manager = new OfflineClientManager({ url: 'http://fake.test', options: { autoConnect: false } });
        const created = buildDomainEventFullName(DomainType.ANALYSIS, EntityDefaultEventName.CREATED);
        const listeners = (realmId: string) => manager.inject(buildDomainNamespaceName(realmId)).listeners(created).length;
        let store: ReturnType<typeof injectStore> | undefined;

        const component = defineComponent({
            setup() {
                provideSocketManager(manager, getCurrentInstance()?.appContext.app);
                store = injectStore();
                store.setRealmManagement({ id: 'r1', name: 'one' });
                createEntitySocket({ type: DomainType.ANALYSIS, onCreated: () => {} });

                return () => h('div');
            },
        });

        const { wrapper } = mountClientVueComponent(component, {}, {});

        await flushPromises();
        expect([listeners('r1'), listeners('r2')]).toEqual([1, 0]);

        store?.setRealmManagement({ id: 'r2', name: 'two' });
        await flushPromises();
        expect([listeners('r1'), listeners('r2')]).toEqual([0, 1]);

        wrapper.unmount();
        await flushPromises();
        expect([listeners('r1'), listeners('r2')]).toEqual([0, 0]);
    });
});

// A refused subscribe is tried again after a moment, in which it may no longer
// be wanted: the server would keep a room nobody listens to.
describe('entity socket retry', () => {
    async function mountRefused() {
        const enabled = ref(true);
        const manager = new OfflineClientManager({ url: 'http://fake.test', options: { autoConnect: false } });
        const { events } = manager;

        manager.refusals = 1;

        const { wrapper } = mountClientVueComponent(defineComponent({
            setup() {
                provideSocketManager(manager, getCurrentInstance()?.appContext.app);
                injectStore().setRealmManagement({ id: 'r1', name: 'one' });
                createEntitySocket({
                    type: DomainType.ANALYSIS,
                    enabled,
                    onCreated: () => {},
                });

                return () => h('div');
            },
        }), {}, {});

        // microtasks only: the retry waits for a timer
        for (let i = 0; i < 20 && events.length === 0; i++) {
            await Promise.resolve();
        }

        expect(events).toEqual(['analysisSubscribe']);

        return {
            enabled,
            events,
            settle: () => new Promise((resolve) => {
                setTimeout(resolve, 20);
            }),
            wrapper,
        };
    }

    it('should try a refused subscribe again', async () => {
        const { events, settle } = await mountRefused();

        await settle();
        expect(events).toEqual(['analysisSubscribe', 'analysisSubscribe']);
    });

    it('should not subscribe again once disabled, but when enabled again', async () => {
        const {
            enabled, 
            events, 
            settle, 
        } = await mountRefused();

        enabled.value = false;
        await settle();
        expect(events).toEqual(['analysisSubscribe', 'analysisUnsubscribe']);

        enabled.value = true;
        await settle();
        expect(events).toEqual(['analysisSubscribe', 'analysisUnsubscribe', 'analysisSubscribe']);
    });

    it('should not subscribe again once unmounted', async () => {
        const {
            events, 
            settle, 
            wrapper, 
        } = await mountRefused();

        wrapper.unmount();
        await settle();
        expect(events).toEqual(['analysisSubscribe', 'analysisUnsubscribe']);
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
