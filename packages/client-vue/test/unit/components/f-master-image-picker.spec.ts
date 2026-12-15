/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { flushPromises } from '@vue/test-utils';
import { VCFormSelectSearch } from '@vuecs/forms';
import { describe, expect, it } from 'vitest';
import FMasterImagePicker from '../../../src/components/master-image/FMasterImagePicker.vue';
import { mountClientVueComponent } from '../../utils';

/**
 * The create-mode path through `createEntityManager`, exercised on a real form
 * component rather than a synthetic probe.
 *
 * `FProjectForm` initialises `form.masterImageId` to `''` and passes it straight
 * in as `entityId` — a blank id is how "no entity yet" is expressed, not a
 * caller bug. It must resolve to nothing, quietly, without adopting an existing
 * master image.
 *
 * `FMasterImages` is behind `v-if="isVirtualGroupPathDefined"`, so with no group
 * chosen the picker renders only the group list. Any request to `/master-images`
 * therefore came from the entity manager — either a `getOne` on a blank id
 * (which would address the COLLECTION endpoint) or a `limit: 1` collection read
 * that substitutes an arbitrary image into the form.
 */
const flush = () => new Promise((resolve) => {
    setTimeout(resolve, 0);
});

describe('FMasterImagePicker', () => {
    it('should adopt nothing when the id is blank, and issue no master-image request', async () => {
        const { wrapper, coreClient } = mountClientVueComponent(
            FMasterImagePicker,
            { entityId: '' },
            {
                core: {
                    'GET /master-image-groups': () => ({ data: [], meta: { total: 0 } }),
                    'GET /master-images': () => ({
                        data: [{ id: 'someone-elses', name: 'not-picked' }],
                        meta: { total: 1 },
                    }),
                    'GET /master-images/:id': () => ({
                        data: { id: 'someone-elses', name: 'not-picked' },
                        meta: {},
                    }),
                },
            },
        );

        await flush();

        const masterImageRequests = coreClient.requests
            .filter((request) => request.url.includes('master-images'));

        expect(masterImageRequests).toHaveLength(0);
        expect(wrapper.emitted('resolved')).toBeTruthy();
        expect(wrapper.emitted('resolved')[0][0]).toBeUndefined();
    });

    it('should resolve the record when a real id is given', async () => {
        const { wrapper, coreClient } = mountClientVueComponent(
            FMasterImagePicker,
            { entityId: 'abc' },
            {
                core: {
                    'GET /master-image-groups': () => ({ data: [], meta: { total: 0 } }),
                    'GET /master-images/:id': (request) => ({
                        data: { id: request.params.id, name: 'picked' },
                        meta: {},
                    }),
                },
            },
        );

        await flush();

        const recordRequests = coreClient.requests
            .filter((request) => request.params && request.params.id === 'abc');

        expect(recordRequests).toHaveLength(1);
        expect(wrapper.emitted('resolved')).toBeTruthy();
        expect(wrapper.emitted('resolved')[0][0]).toMatchObject({ id: 'abc', name: 'picked' });
    });

    describe('remote search', () => {
        type Deferred = { term: string, resolve: (value: unknown) => void };

        const groupsOf = (...paths: string[]) => ({
            data: paths.map((virtualPath) => ({ id: virtualPath, virtualPath })),
            meta: { total: paths.length },
        });

        const termOf = (url: string) => {
            const decoded = decodeURIComponent(url);
            const match = /contains\(\w+,'([^']*)'\)/.exec(decoded);

            return match ? match[1] : '';
        };

        type Mounted = ReturnType<typeof mountClientVueComponent>['wrapper'];

        const selects = (wrapper: Mounted) => wrapper.findAllComponents(VCFormSelectSearch);

        it('should preload the current selection as options', async () => {
            const { wrapper } = mountClientVueComponent(
                FMasterImagePicker,
                { entityId: 'abc' },
                {
                    core: {
                        'GET /master-image-groups': () => groupsOf('other/group'),
                        'GET /master-images': () => ({ data: [], meta: { total: 0 } }),
                        'GET /master-images/:id': () => ({
                            data: {
                                id: 'abc', 
                                name: 'picked', 
                                groupVirtualPath: 'python/base', 
                                buildStatus: 'executed',
                            },
                            meta: {},
                        }),
                    },
                },
            );

            await flush();
            await flushPromises();

            const [group, image] = selects(wrapper);

            expect(group.props('modelValue')).toBe('python/base');
            expect(group.find('input').element.value).toBe('python/base');
            expect(image.props('modelValue')).toBe('abc');
            expect(image.find('input').element.value).toBe('picked');
        });

        it('should keep the preloaded selection when the group search answers later', async () => {
            const { wrapper } = mountClientVueComponent(
                FMasterImagePicker,
                { entityId: 'abc' },
                {
                    core: {
                        'GET /master-image-groups': () => new Promise((resolve) => {
                            setTimeout(() => resolve(groupsOf('other/group')), 20);
                        }),
                        'GET /master-images': () => ({ data: [], meta: { total: 0 } }),
                        'GET /master-images/:id': () => ({
                            data: {
                                id: 'abc',
                                name: 'picked',
                                groupVirtualPath: 'python/base',
                                buildStatus: 'executed',
                            },
                            meta: {},
                        }),
                    },
                },
            );

            await new Promise((resolve) => {
                setTimeout(resolve, 40);
            });
            await flushPromises();

            const [group] = selects(wrapper);

            expect(group.find('input').element.value).toBe('python/base');
        });

        it('should query the server, bounded, for a typed term', async () => {
            const { wrapper, coreClient } = mountClientVueComponent(
                FMasterImagePicker,
                {},
                { core: { 'GET /master-image-groups': () => groupsOf('python/base') } },
            );

            await flushPromises();

            const [group] = selects(wrapper);

            expect(group.props('remote')).toBe(true);
            expect(group.props('options')).toEqual([{ value: 'python/base', label: 'python/base' }]);

            group.vm.$emit('update:search', 'pyth');
            await flushPromises();

            const searches = coreClient.requests.filter((request) => request.url.includes('master-image-groups'));

            expect(searches).toHaveLength(2);

            const last = decodeURIComponent(searches[1].url);

            expect(termOf(last)).toBe('pyth');
            expect(last).toContain("contains(virtualPath,'pyth')");
            expect(last).toContain('page[limit]=50');
        });

        it('should never let an older response overwrite a newer one, and flag busy', async () => {
            const pending : Deferred[] = [];
            const { wrapper } = mountClientVueComponent(
                FMasterImagePicker,
                {},
                {
                    core: {
                        'GET /master-image-groups': (request) => new Promise((resolve) => {
                            pending.push({ term: termOf(request.url), resolve });
                        }),
                    },
                },
            );

            await flushPromises();
            pending.shift()?.resolve(groupsOf('initial'));
            await flushPromises();

            const [group] = selects(wrapper);

            group.vm.$emit('update:search', 'a');
            group.vm.$emit('update:search', 'ab');
            await flushPromises();

            expect(group.props('busy')).toBe(true);
            expect(pending.map((el) => el.term)).toEqual(['a', 'ab']);

            const [older, newer] = pending;

            newer.resolve(groupsOf('ab/match'));
            await flushPromises();
            older.resolve(groupsOf('a/stale'));
            await flushPromises();

            expect(group.props('options')).toEqual([{ value: 'ab/match', label: 'ab/match' }]);
            expect(group.props('busy')).toBe(false);
        });

        it('should search images of the chosen group and keep unbuilt images disabled', async () => {
            const { wrapper, coreClient } = mountClientVueComponent(
                FMasterImagePicker,
                {},
                {
                    core: {
                        'GET /master-image-groups': () => groupsOf('python/base'),
                        'GET /master-images': () => ({
                            data: [
                                {
                                    id: 'i1', 
                                    name: 'built', 
                                    groupVirtualPath: 'python/base', 
                                    buildStatus: 'executed',
                                },
                                {
                                    id: 'i2', 
                                    name: 'unbuilt', 
                                    groupVirtualPath: 'python/base', 
                                    buildStatus: null,
                                },
                            ],
                            meta: { total: 2 },
                        }),
                    },
                },
            );

            await flushPromises();

            selects(wrapper)[0].vm.$emit('update:modelValue', 'python/base');
            await flushPromises();

            const image = selects(wrapper)[1];

            expect(image.props('options')).toEqual([
                {
                    value: 'i1', 
                    label: 'built', 
                    disabled: false, 
                },
                {
                    value: 'i2', 
                    label: 'unbuilt', 
                    disabled: true, 
                },
            ]);

            image.vm.$emit('update:search', 'bui');
            await flushPromises();

            const searches = coreClient.requests.filter((request) => request.url.includes('/master-images'));
            const last = decodeURIComponent(searches[searches.length - 1].url);

            expect(last).toContain("and(eq(groupVirtualPath,'python/base'),contains(name,'bui'))");
            expect(last).toContain('page[limit]=50');
        });
    });
});
