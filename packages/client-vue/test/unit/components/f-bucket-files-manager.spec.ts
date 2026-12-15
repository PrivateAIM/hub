/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { flushPromises } from '@vue/test-utils';
import type { ComponentPublicInstance } from 'vue';
import { fakeResponse } from '@privateaim/core-http-kit/testing';
import { describe, expect, it } from 'vitest';
import { FBucketFileDownload } from '../../../src/components/bucket-file/FBucketFileDownload';
import FBucketFiles from '../../../src/components/bucket-file/FBucketFiles.vue';
import FBucketFilesManager from '../../../src/components/bucket-file/FBucketFilesManager.vue';
import FBucketFilesUpload from '../../../src/components/bucket-file/FBucketFilesUpload.vue';
import { mountClientVueComponent } from '../../utils';

const ANALYSIS_ID = 'A1';
const BUCKET_ID = 'B1';

function isMintBody(input: unknown): input is { cap: string[] } {
    return typeof input === 'object' && input !== null && 'cap' in input && Array.isArray(input.cap);
}


function mountManager() {
    return mountClientVueComponent(
        FBucketFilesManager,
        { entityId: BUCKET_ID, analysisId: ANALYSIS_ID },
        {
            core: {
                'POST /analyses/:id/storage/token': (req) => {
                    const cap = isMintBody(req.body) ? req.body.cap[0] : '';

                    return {
                        token: `tok(${cap})`,
                        expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
                    };
                },
            },
            storage: { 'POST /buckets/:id/upload': () => ({ data: [], meta: { total: 0 } }) },
        },
    );
}

describe('FBucketFilesManager', () => {
    it('lists files with a bucket read capability token', async () => {
        const { storageClient, coreClient } = mountManager();

        await flushPromises();

        const list = storageClient.requests.find((r) => r.method === 'GET' && r.url.includes('bucket-files'));

        expect(list).toBeDefined();
        expect(list?.headers.authorization).toBe(`Bearer tok(bucket:${BUCKET_ID}:read)`);

        const mints = coreClient.requests.filter((r) => r.method === 'POST');

        expect(mints).toHaveLength(1);
        expect(mints[0]).toMatchObject({
            params: { id: ANALYSIS_ID },
            body: { cap: [`bucket:${BUCKET_ID}:read`] },
        });
        expect(mints[0]?.body).not.toHaveProperty('lifetime');
    });

    it('uploads with a bucket write capability token', async () => {
        const { wrapper, storageClient } = mountManager();

        await flushPromises();

        wrapper.vm.add();
        await flushPromises();

        const upload = wrapper.findComponent(FBucketFilesUpload);

        expect(upload.exists()).toBe(true);

        upload.vm.tempFiles = [{ file: new File(['x'], 'a.txt'), path: 'a.txt' }];
        await upload.vm.upload();
        await flushPromises();

        const request = storageClient.requests.find((r) => r.method === 'POST');

        expect(request).toBeDefined();
        expect(request?.headers.authorization).toBe(`Bearer tok(bucket:${BUCKET_ID}:write)`);
    });

    it('emits failed when a file download mint is rejected', async () => {
        const { wrapper } = mountClientVueComponent(
            FBucketFilesManager,
            { entityId: BUCKET_ID, analysisId: ANALYSIS_ID },
            {
                core: {
                    'POST /analyses/:id/storage/token': (req) => {
                        const cap = isMintBody(req.body) ? req.body.cap[0] : '';

                        if (cap?.startsWith('bucketFile:')) {
                            return fakeResponse(403, { message: 'denied' });
                        }

                        return {
                            token: `tok(${cap})`,
                            expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
                        };
                    },
                },
                storage: {
                    'GET /bucket-files': () => ({
                        data: [{
                            id: 'F1',
                            path: 'a.txt',
                            size: 1,
                            bucketId: BUCKET_ID,
                        }],
                        meta: { total: 1 },
                    }),
                },
            },
        );

        await flushPromises();

        await wrapper.findComponent(FBucketFileDownload).trigger('click');
        await flushPromises();

        expect(wrapper.emitted('failed')?.[0]?.[0]).toBeInstanceOf(Error);
    });

    it('mints again after a request is refused with 401', async () => {
        let deletes = 0;
        const { wrapper, coreClient } = mountClientVueComponent(
            FBucketFilesManager,
            { entityId: BUCKET_ID, analysisId: ANALYSIS_ID },
            {
                core: {
                    'POST /analyses/:id/storage/token': (req) => {
                        const cap = isMintBody(req.body) ? req.body.cap[0] : '';

                        return {
                            token: `tok(${cap})`,
                            expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
                        };
                    },
                },
                storage: {
                    'GET /bucket-files': () => ({ data: [], meta: { total: 0 } }),
                    'DELETE /bucket-files/:id': () => {
                        deletes += 1;

                        return deletes === 1 ?
                            fakeResponse(401, { message: 'expired' }) :
                            { data: { id: 'F1' }, meta: {} };
                    },
                },
            },
        );

        await flushPromises();

        // `delete` is exposed via expose(), which the inferred component type does not carry.
        const files = wrapper.findComponent<ComponentPublicInstance & { delete(id: string): Promise<void> }>(FBucketFiles);
        const deleteMints = () => coreClient.requests
            .filter((r) => r.method === 'POST' && isMintBody(r.body) && r.body.cap[0] === `bucket:${BUCKET_ID}:delete`);

        await files.vm.delete('F1');
        await flushPromises();

        expect(deleteMints()).toHaveLength(1);

        await files.vm.delete('F1');
        await flushPromises();

        expect(deletes).toBe(2);
        expect(deleteMints()).toHaveLength(2);
    });

    describe('selection', () => {
        const FILES = ['F1', 'F2', 'F3'].map((id) => ({
            id,
            path: `${id}.txt`,
            size: 1,
            bucketId: BUCKET_ID,
        }));

        function mountWithFiles(props: { readonly?: boolean } = {}) {
            return mountClientVueComponent(
                FBucketFilesManager,
                {
                    entityId: BUCKET_ID, 
                    analysisId: ANALYSIS_ID, 
                    ...props, 
                },
                {
                    core: {
                        'POST /analyses/:id/storage/token': () => ({
                            token: 'tok',
                            expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
                        }),
                    },
                    // More files on the server than the listed page.
                    storage: {
                        'GET /bucket-files': () => ({ data: FILES, meta: { total: 120 } }),
                        'DELETE /bucket-files/:id': (req) => ({ data: FILES.find((file) => file.id === req.params.id) }),
                    },
                },
            );
        }

        type Mounted = ReturnType<typeof mountWithFiles>['wrapper'];

        const boxes = (wrapper: Mounted) => wrapper.findAll('[role="checkbox"]');
        const states = (wrapper: Mounted) => boxes(wrapper).map((box) => box.attributes('aria-checked'));

        it('keeps the other files selected when one is deselected', async () => {
            const { wrapper } = mountWithFiles();

            await flushPromises();

            // [parent, F1, F2, F3]
            await boxes(wrapper)[1].trigger('click');
            await boxes(wrapper)[2].trigger('click');
            expect(states(wrapper)).toEqual(['mixed', 'true', 'true', 'false']);

            await boxes(wrapper)[1].trigger('click');
            expect(states(wrapper)).toEqual(['mixed', 'false', 'true', 'false']);
            expect(wrapper.vm.selected).toEqual(['F2']);
        });

        it('checks the parent once every listed file is selected', async () => {
            const { wrapper } = mountWithFiles();

            await flushPromises();

            for (const index of [1, 2, 3]) {
                await boxes(wrapper)[index].trigger('click');
            }

            expect(states(wrapper)[0]).toBe('true');
        });

        it('selects and clears the listed files only through the parent', async () => {
            const { wrapper, storageClient } = mountWithFiles();

            await flushPromises();

            const listRequests = storageClient.requests.filter((r) => r.method === 'GET').length;

            await boxes(wrapper)[0].trigger('click');
            expect(states(wrapper)).toEqual(['true', 'true', 'true', 'true']);
            expect([...wrapper.vm.selected].sort()).toEqual(['F1', 'F2', 'F3']);
            // The parent does not reach for the other 117 files on the server.
            expect(storageClient.requests.filter((r) => r.method === 'GET')).toHaveLength(listRequests);

            await boxes(wrapper)[0].trigger('click');
            expect(states(wrapper)).toEqual(['false', 'false', 'false', 'false']);
        });

        it('deletes every selected file', async () => {
            const { wrapper, storageClient } = mountWithFiles();

            await flushPromises();

            await boxes(wrapper)[1].trigger('click');
            await boxes(wrapper)[3].trigger('click');

            await wrapper.vm.dropSelected();
            await flushPromises();

            const deleted = storageClient.requests
                .filter((r) => r.method === 'DELETE')
                .map((r) => r.url.split('/').pop());

            expect(deleted).toEqual(['F1', 'F3']);
        });

        it('highlights a selected row', async () => {
            const { wrapper } = mountWithFiles();

            await flushPromises();

            await boxes(wrapper)[2].trigger('click');

            const rows = wrapper.findAll('.bucket-file');

            expect(rows.map((row) => row.classes('checked'))).toEqual([false, true, false]);
        });

        it('offers no parent box when readonly', async () => {
            const { wrapper } = mountWithFiles({ readonly: true });

            await flushPromises();

            expect(boxes(wrapper)).toHaveLength(3);
            expect(wrapper.text()).not.toContain('Select all?');
        });
    });
});
