/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import installOverlays, { VCAlertDialogProvider } from '@vuecs/overlays';
import { describe, expect, it } from 'vitest';
import { defineComponent, getCurrentInstance, h } from 'vue';
import FEntityDelete from '../../../src/components/FEntityDelete';
import { mountClientVueComponent } from '../../utils';

// FEntityDelete is the best first target for hub's component-test environment:
// its setup injects ALL THREE http clients and dispatches on a
// `service: 'core' | 'storage' | 'telemetry'` prop, so one spec proves the
// whole injection chain end to end.
//
// Every mount passes `:with-prompt="false"`. The component defaults `withPrompt`
// to true and then calls `useAlertDialog()`, which THROWS without
// @vuecs/overlays installed ("[vuecs] No AlertDialogManager available"), and
// even once installed the delete only fires after an imperative confirm promise
// resolves. Covering the prompting path is separate follow-up work.
describe('FEntityDelete', () => {
    it('should delete through the core client and record the request', async () => {
        const { wrapper, coreClient } = mountClientVueComponent(
            FEntityDelete,
            {
                entityId: 'abc',
                entityType: 'project',
                withPrompt: false,
            },
            { core: { 'DELETE /projects/:id': () => ({ data: { id: 'abc' }, meta: {} }) } },
        );

        await wrapper.trigger('click');
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });

        expect(coreClient.requests).toHaveLength(1);
        expect(coreClient.requests[0]).toMatchObject({
            method: 'DELETE',
            params: { id: 'abc' },
        });
    });

    it('should emit `deleted` with the response record merged onto the id', async () => {
        const { wrapper } = mountClientVueComponent(
            FEntityDelete,
            {
                entityId: 'abc',
                entityType: 'project',
                withPrompt: false,
            },
            { core: { 'DELETE /projects/:id': () => ({ data: { name: 'demo' }, meta: {} }) } },
        );

        await wrapper.trigger('click');
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });

        expect(wrapper.emitted('deleted')).toBeTruthy();
        expect(wrapper.emitted('deleted')[0][0]).toEqual({ name: 'demo', id: 'abc' });
    });

    it('should dispatch to the storage client when service is storage', async () => {
        const {
            wrapper,
            coreClient,
            storageClient,
        } = mountClientVueComponent(
            FEntityDelete,
            {
                entityId: 'xyz',
                entityType: 'bucket',
                service: 'storage',
                withPrompt: false,
            },
            { storage: { 'DELETE /buckets/:id': () => ({ data: { id: 'xyz' }, meta: {} }) } },
        );

        await wrapper.trigger('click');
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });

        expect(storageClient.requests).toHaveLength(1);
        expect(storageClient.requests[0]).toMatchObject({ method: 'DELETE', params: { id: 'xyz' } });
        expect(coreClient.requests).toHaveLength(0);
    });

    it('should emit `failed` when the server rejects', async () => {
        const { wrapper, coreClient } = mountClientVueComponent(
            FEntityDelete,
            {
                entityId: 'abc',
                entityType: 'project',
                withPrompt: false,
            },
            { core: { 'DELETE /projects/:id': () => new Response(JSON.stringify({ message: 'nope' }), { status: 403, headers: { 'content-type': 'application/json' } }) } },
        );

        await wrapper.trigger('click');
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });

        expect(coreClient.requests).toHaveLength(1);
        expect(wrapper.emitted('failed')).toBeTruthy();
        expect(wrapper.emitted('deleted')).toBeFalsy();
    });

    it('should dispatch to the telemetry client when service is telemetry', async () => {
        const { wrapper, telemetryClient } = mountClientVueComponent(
            FEntityDelete,
            {
                entityId: 'ev-1',
                entityType: 'event',
                service: 'telemetry',
                withPrompt: false,
            },
            { telemetry: { 'DELETE /events/:id': () => ({ data: { id: 'ev-1' }, meta: {} }) } },
        );

        await wrapper.trigger('click');
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });

        expect(telemetryClient.requests).toHaveLength(1);
        expect(telemetryClient.requests[0]).toMatchObject({ method: 'DELETE', params: { id: 'ev-1' } });
    });

    it('should no-op for an entity type the client has no sub-API for', async () => {
        // `pickEntityAPI` performs an own-property lookup against the client's
        // registry, so an unknown key resolves to undefined and the component
        // returns early rather than throwing.
        const { wrapper, coreClient } = mountClientVueComponent(
            FEntityDelete,
            {
                entityId: 'abc',
                entityType: 'notAnEntity',
                withPrompt: false,
            },
        );

        await wrapper.trigger('click');
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });

        expect(coreClient.requests).toHaveLength(0);
        expect(wrapper.emitted('deleted')).toBeFalsy();
        expect(wrapper.emitted('failed')).toBeFalsy();
    });

    it('should no-op for an entity whose API has no id-keyed delete', async () => {
        // `log` is excluded from the telemetry registry on purpose: `ILogAPI` is
        // append-and-query only, with a query-keyed `deleteMany` rather than an
        // id-keyed `delete`. Previously this reached `client.log` and threw
        // "delete is not a function"; now it resolves to undefined.
        const { wrapper, telemetryClient } = mountClientVueComponent(
            FEntityDelete,
            {
                entityId: 'abc',
                entityType: 'log',
                service: 'telemetry',
                withPrompt: false,
            },
        );

        await wrapper.trigger('click');
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });

        expect(telemetryClient.requests).toHaveLength(0);
        expect(wrapper.emitted('deleted')).toBeFalsy();
        expect(wrapper.emitted('failed')).toBeFalsy();
    });

    it('should label the button in the active locale', async () => {
        const { wrapper } = mountClientVueComponent(
            FEntityDelete,
            {
                entityId: 'abc',
                entityType: 'project',
                withPrompt: false,
            },
            {},
            { locale: 'de' },
        );

        expect(wrapper.text()).toBe('Löschen');
    });

    it('should keep the default text for an undefined text of the prompt', async () => {
        const { wrapper } = mountClientVueComponent(
            defineComponent({
                setup() {
                    getCurrentInstance()?.appContext.app.use(installOverlays);

                    return () => h('div', [
                        h(FEntityDelete, {
                            entityId: 'abc',
                            entityType: 'project',
                            prompt: { title: 'Remove it?', confirmLabel: undefined },
                        }),
                        h(VCAlertDialogProvider),
                    ]);
                },
            }),
            {},
        );

        await wrapper.find('button').trigger('click');
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });

        const dialog = document.body.querySelector('[role="alertdialog"]')!;

        expect(dialog.textContent).toContain('Remove it?');
        expect([...dialog.querySelectorAll('button')].map((el) => el.textContent?.trim())).toContain('Delete');

        wrapper.unmount();
    });
});
