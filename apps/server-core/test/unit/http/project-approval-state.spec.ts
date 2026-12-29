/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { ProjectNodeApprovalStatus } from '@privateaim/core-kit';
import type { ICondition } from '@rapiq/core';
import {
    and,
    contains,
    eq,
    gte,
    inArray,
    ne,
    nin,
    not,
    or,
} from '@rapiq/core';
import { isClientErrorWithStatusCode } from 'hapic';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import {
    ProjectEntity,
    ProjectNodeEntity,
} from '../../../src/adapters/database/index.ts';
import { ProjectRepositoryAdapter } from '../../../src/app/modules/database/repositories/project/repository.ts';
import { createTestApplication } from '../../app';

const { APPROVED, REJECTED } = ProjectNodeApprovalStatus;

/** The nodes of each project, by their decision. */
const PROJECTS = {
    empty: [],
    approved: [APPROVED, APPROVED],
    rejected: [REJECTED],
    pending: [null],
    approvedPending: [APPROVED, null],
    approvedRejected: [APPROVED, REJECTED],
    rejectedPending: [REJECTED, null],
    all: [APPROVED, REJECTED, null],
    foreign: [REJECTED],
} satisfies Record<string, (`${ProjectNodeApprovalStatus}` | null)[]>;

type Name = keyof typeof PROJECTS;

const STATUS = 'projectNodes.approvalStatus';

const FILTERS: [string, () => ICondition, Name[]][] = [
    ['a rejected node', () => eq(STATUS, REJECTED), ['rejected', 'approvedRejected', 'rejectedPending', 'all']],
    ['an undecided node', () => eq(STATUS, null), ['pending', 'approvedPending', 'rejectedPending', 'all']],
    ['no rejected node', () => ne(STATUS, REJECTED), ['empty', 'approved', 'pending', 'approvedPending']],
    ['no rejected node, by not()', () => not(eq(STATUS, REJECTED)), ['empty', 'approved', 'pending', 'approvedPending']],
    ['no undecided node', () => ne(STATUS, null), ['empty', 'approved', 'rejected', 'approvedRejected']],
    ['a rejected or an undecided node', () => inArray(STATUS, [REJECTED, null]), ['rejected', 'pending', 'approvedPending', 'approvedRejected', 'rejectedPending', 'all']],
    ['neither a rejected nor an undecided node', () => nin(STATUS, [REJECTED, null]), ['empty', 'approved']],
    ['a rejected node, in capitals', () => eq(STATUS, REJECTED.toUpperCase()), ['rejected', 'approvedRejected', 'rejectedPending', 'all']],
    ['no rejected node, in capitals', () => ne(STATUS, REJECTED.toUpperCase()), ['empty', 'approved', 'pending', 'approvedPending']],
    ['a rejected or an undecided node, in capitals', () => inArray(STATUS, [REJECTED.toUpperCase(), null]), ['rejected', 'pending', 'approvedPending', 'approvedRejected', 'rejectedPending', 'all']],
    ['neither an approved nor a rejected node, in capitals', () => nin(STATUS, [APPROVED.toUpperCase(), REJECTED.toUpperCase()]), ['empty', 'pending']],
    ['the state pending', () => and(eq(STATUS, null), ne(STATUS, REJECTED)), ['pending', 'approvedPending']],
    ['the state approved', () => and(eq(STATUS, APPROVED), ne(STATUS, REJECTED), ne(STATUS, null)), ['approved']],
    ['an or of two states', () => or(eq(STATUS, REJECTED), and(eq(STATUS, null), ne(STATUS, REJECTED))), ['rejected', 'approvedRejected', 'rejectedPending', 'all', 'pending', 'approvedPending']],
];

describe('src/adapters/http (projects by the approval of their nodes)', () => {
    const suite = createTestApplication();

    const foreignRealmId = randomUUID();
    const projectIds = new Map<Name, string>();

    let realmId: string;

    beforeAll(async () => {
        await suite.setup();

        const { client, dataSource } = suite;
        const nodes: string[] = [];

        for (let i = 0; i < 3; i++) {
            const { data: node } = await client.node.create({ name: `node-${randomUUID()}`.slice(0, 32) });

            realmId = node.realmId;
            nodes.push(node.id);
        }

        const projects = dataSource.getRepository(ProjectEntity);
        const projectNodes = dataSource.getRepository(ProjectNodeEntity);

        for (const name of Object.keys(PROJECTS) as Name[]) {
            const project = await projects.save(projects.create({
                name: `${name.toLowerCase()}-${randomUUID()}`,
                realmId: name === 'foreign' ? foreignRealmId : realmId,
            }));

            projectIds.set(name, project.id);

            for (const [index, approvalStatus] of PROJECTS[name].entries()) {
                await projectNodes.save(projectNodes.create({
                    projectId: project.id,
                    projectRealmId: project.realmId,
                    nodeId: nodes[index],
                    nodeRealmId: realmId,
                    approvalStatus,
                }));
            }
        }
    });

    afterAll(async () => {
        await suite.teardown();
    });

    // the suites share a database: other projects of the realm may exist
    const ofRealm = () : ICondition => and(eq('realmId', realmId), inArray('id', projectIds.values().toArray()));

    const idsOf = (names: Name[]) => names.map((name) => projectIds.get(name)).sort();

    it.each(FILTERS)('should list and count the projects with %s', async (_name, filter, expected) => {
        const filters = and(ofRealm(), filter());
        const { data, meta } = await suite.client.project.getMany({ filters });

        expect(data.map((project) => project.id).sort()).toEqual(idsOf(expected));
        expect(meta.total).toBe(expected.length);

        const from = new Date(Date.now() - 3_600_000).toISOString();
        const stats = await suite.client.project.getStats({
            filters: and(filters, gte('createdAt', from)),
            groups: [{ name: 'bucket', params: ['createdAt', 'day'] }],
            aggregates: ['count'],
        });

        expect(stats.data.reduce((sum, row) => sum + row.count, 0)).toBe(expected.length);
    });

    it('should refuse an operator other than an equality with 400', async () => {
        const filters: ICondition = contains(STATUS, 'app');

        await expect(suite.client.project.getMany({ filters }))
            .rejects.toSatisfy((error) => isClientErrorWithStatusCode(error, 400));
    });

    it('should not reach any other field of the nodes', async () => {
        const filters: ICondition = eq('projectNodes.nodeId', randomUUID());

        await expect(suite.client.project.getMany({ filters }))
            .rejects.toSatisfy((error) => isClientErrorWithStatusCode(error, 400));
    });

    it('should keep the realm of the filter', async () => {
        const { data } = await suite.client.project.getMany({ filters: and(eq('realmId', foreignRealmId), eq(STATUS, REJECTED)) });

        expect(data.map((project) => project.id)).toEqual(idsOf(['foreign']));
    });

    it('should page and sort the filtered projects without repeating one', async () => {
        const read = async (offset: number) => suite.client.project.getMany({
            fields: ['id', 'name'],
            filters: and(ofRealm(), inArray(STATUS, [REJECTED, null])),
            sorts: ['name'],
            relations: ['masterImage'],
            pagination: { limit: 4, offset },
        });

        const pages = [await read(0), await read(4)];
        const names = pages.flatMap((page) => page.data.map((project) => project.name));

        expect(pages.map((page) => page.meta.total)).toEqual([6, 6]);
        expect(names).toHaveLength(6);
        expect(names).toEqual([...names].sort());
    });

    it('should never answer the nodes of a project', async () => {
        const { data } = await suite.client.project.getMany({ filters: and(ofRealm(), eq(STATUS, REJECTED)) });

        expect(data.every((project) => !('projectNodes' in project))).toBe(true);
    });

    it('should refuse the filter through another entity with 400', async () => {
        const isRefused = (error: unknown) => isClientErrorWithStatusCode(error, 400);
        const byProject: ICondition = eq(`project.${STATUS}`, REJECTED);
        const byAnalysis: ICondition = ne(`analysis.project.${STATUS}`, REJECTED);
        const { client } = suite;

        await expect(client.analysis.getMany({ filters: byProject })).rejects.toSatisfy(isRefused);
        await expect(client.projectNode.getMany({ filters: byProject })).rejects.toSatisfy(isRefused);
        await expect(client.analysisNode.getMany({ filters: byAnalysis })).rejects.toSatisfy(isRefused);
        await expect(client.analysisBucket.getMany({ filters: byAnalysis })).rejects.toSatisfy(isRefused);
        await expect(client.analysisBucketFile.getMany({ filters: byAnalysis })).rejects.toSatisfy(isRefused);
    });

    // the schema of the repository bounds a page, never a lookup by condition
    it('should read every project by condition in code', async () => {
        const { dataSource } = suite;
        const manyRealmId = randomUUID();
        const projects = dataSource.getRepository(ProjectEntity);

        await projects.save(Array.from({ length: 51 }, () => projects.create({ name: randomUUID(), realmId: manyRealmId })));

        const repository = new ProjectRepositoryAdapter(projects);

        expect(await repository.findManyBy({ realmId: manyRealmId })).toHaveLength(51);
    });
});
