/*
 * Copyright (c) 2021-2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { createTestApplication } from '../../../app';
import type { Analysis } from '@privateaim/core-kit';
import { createNanoID } from '@privateaim/kit';
import { isClientError } from 'hapic';
import { EntityRelationLookupError } from 'typeorm-extension';
import {

    expectProperties,
    removeDateProperties,
} from '../../../utils';
import { createTestAnalysis, createTestProject } from '../../../utils/domains/index.ts';

describe('src/controllers/core/analysis', () => {
    const suite = createTestApplication();

    beforeAll(async () => {
        await suite.setup();
    });

    afterAll(async () => {
        await suite.teardown();
    });

    let details : Analysis;

    it('should create resource', async () => {
        const { client } = suite;

        const { data: project } = await client.project.create(createTestProject());
        const { data: analysis } = await client.analysis.create(createTestAnalysis({ projectId: project.id }));

        expect(analysis.projectId).toEqual(project.id);

        details = removeDateProperties(analysis);
    });

    it('should get collection', async () => {
        const { client } = suite;
        const { data } = await client.analysis.getMany();

        expect(data.length).toBeGreaterThanOrEqual(1);
    });

    it('should read resource', async () => {
        const { client } = suite;
        const { data } = await client.analysis.getOne(details.id);

        expectProperties(details, data);
    });

    /**
     * The record endpoint publishes `relations` in its `meta.schema`
     * (`RECORD_QUERY_PARAMETERS`), so it has to honour them. The UI depends on
     * this: the analysis breadcrumb names the owning project from the relation
     * rather than issuing a second request.
     */
    it('should read resource with a relation', async () => {
        const { client } = suite;
        const { data } = await client.analysis.getOne(details.id, { relations: { project: true } });

        expect(data.project).toBeDefined();
        expect(data.project.id).toEqual(details.projectId);
        expect(data.project.name).toBeDefined();
    });

    it('should update resource', async () => {
        const { client } = suite;

        details.name = 'test-a';

        const { data } = await client.analysis.update(details.id, details);

        expectProperties(details, data);
    });

    it('should delete resource', async () => {
        const { client } = suite;
        const { data: response } = await client.analysis.delete(details.id);

        expect(response.id).toEqual(details.id);
    });

    it('should not create resource with invalid project', async () => {
        expect.assertions(1);

        const { client } = suite;

        try {
            await client.analysis.create({
                ...details,
                projectId: '28eb7728-c78d-4c2f-ab99-dc4bcee78da9',
            });
        } catch (e) {
            if (isClientError(e)) {
                expect(e.response.data.message).toEqual(EntityRelationLookupError.notFound('project', ['projectId']).message);

                return;
            }

            throw e;
        }
    });

    it('should not create resource with invalid master-image', async () => {
        expect.assertions(1);

        const { client } = suite;

        const { data: project } = await client.project.create({ name: createNanoID() });

        try {
            await client.analysis.create({
                ...details,
                projectId: project.id,
                masterImageId: '28eb7728-c78d-4c2f-ab99-dc4bcee78da9',
            });
        } catch (e) {
            if (isClientError(e)) {
                expect(e.response.data.message).toEqual(EntityRelationLookupError.notFound('masterImage', ['masterImageId']).message);

                return;
            }

            throw e;
        }
    });
});
