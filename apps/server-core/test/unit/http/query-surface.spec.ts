/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { randomUUID } from 'node:crypto';
import { buildQueryString } from '@privateaim/core-http-kit';
import { NodeComponentName, NodeComponentStatus, NodeType } from '@privateaim/core-kit';
import { PermissionName, ProcessStatus } from '@privateaim/kit';
import { createRestrictedAccessToken } from '@privateaim/server-test-kit';
import type { ICondition } from '@rapiq/core';
import {
    FilterCompoundOperator,
    and,
    contains,
    defineQuery,
    eq,
    gte,
    inArray,
    isFilter,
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
    AnalysisEntity,
    AnalysisNodeEntity,
    NodeComponentEntity,
    NodeEntity,
    ProjectEntity,
    ProjectNodeEntity,
} from '../../../src/adapters/database/index.ts';
import { createTestApplication } from '../../app';
import { decodeQuery, entitySchemas, queryCodec } from '../../../src/core/index.ts';

/**
 * The wire-level half of the #1842 guard: the invariant spec
 * (`test/unit/core/query/schema-entity-parity.spec.ts`) proves every
 * allow-listed key is LEGAL under the indexed policies, this one proves it is
 * ACCEPTED end to end — a real authenticated GET per advertised filter and
 * sort key answers 200 through decode, anchor/prefix enforcement and SQL
 * execution with a type-valid bound parameter. Tables stay empty, so the
 * probes assert acceptance, not row selection; the binding-level
 * (row-comes-back) exemplar is
 * `apps/server-telemetry/test/unit/http/event-query-surface.spec.ts`.
 *
 * Only FILTERS can surface drift as a 400 here: an unanchored filter key is a
 * fatal decode error, because no hub schema declares `filters.default`. Sorts
 * fail SOFT under drop mode — a sort key that stops leading a declared index
 * is silently replaced by the schema's sort defaults, still 200 — so the sort
 * loop proves only that the ORDER BY executes; the decode-level block below
 * is what pins that no advertised sort key is dropped.
 *
 * Filters travel in the v2 expression dialect (`buildQueryString`) — the one
 * real clients emit, and the only one that rejects loudly: the legacy bracket
 * form prunes a disallowed key silently, so it could never probe the 400.
 */
const SCHEMA_ENDPOINTS: [string, string][] = [
    ['analysis', 'analyses'],
    ['analysisBucket', 'analysis-buckets'],
    ['analysisBucketFile', 'analysis-bucket-files'],
    ['analysisNode', 'analysis-nodes'],
    ['masterImage', 'master-images'],
    ['masterImageGroup', 'master-image-groups'],
    ['node', 'nodes'],
    ['nodeComponent', 'node-components'],
    ['project', 'projects'],
    ['projectNode', 'project-nodes'],
    ['registry', 'registries'],
    ['registryProject', 'registry-projects'],
];

// A probe value must survive the column's TYPE, not only the allow-list: a
// non-uuid string bound against a postgres uuid column is a driver error
// (500), exactly the class of failure this spec exists to catch — so it must
// not inject one itself.
const BOOLEAN_KEYS = new Set(['root', 'online', 'hidden', 'configurationLocked']);

function buildFilterValue(key: string): string | boolean {
    if (key === 'id' || key.endsWith('Id')) {
        return randomUUID();
    }

    if (BOOLEAN_KEYS.has(key)) {
        return true;
    }

    return 'probe';
}

describe('src/adapters/http (query surface probes)', () => {
    const suite = createTestApplication();

    beforeAll(async () => {
        await suite.setup();
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const requestStatus = async (path: string): Promise<unknown> => suite.client
        .get(path)
        .then(() => 200, (error) => (isClientErrorWithStatusCode(error, 400) ? 400 : error));

    // SCHEMA_ENDPOINTS is hand-maintained, so without this a schema added
    // later would silently go unprobed rather than fail.
    it('should map every registered entity schema to an endpoint', async () => {
        expect(SCHEMA_ENDPOINTS.map(([name]) => name).sort())
            .toEqual(entitySchemas.map((schema) => schema.name).sort());
    });

    it.each(SCHEMA_ENDPOINTS)('should accept every advertised %s filter and sort key', async (name, endpoint) => {
        const schema = entitySchemas.find((entry) => entry.name === name);
        const description = schema.describe();
        const offenders: string[] = [];

        // Anti-vacuity: an empty (or renamed-away) allow-list would run zero
        // probes and pass — every schema declares both lists non-empty.
        expect((description.filters?.allowed || []).length).toBeGreaterThan(0);
        expect((description.sorts?.allowed || []).length).toBeGreaterThan(0);

        for (const key of description.filters?.allowed || []) {
            // a timestamp takes a range only
            const filters = key === 'createdAt' ?
                gte(key, new Date(0).toISOString()) :
                { [key]: buildFilterValue(key) };
            const path = `${endpoint}${buildQueryString({ filters })}`;
            const status = await requestStatus(path);

            if (status !== 200) {
                offenders.push(`filters.${key} -> ${status}`);
            }
        }

        for (const key of description.sorts?.allowed || []) {
            const status = await requestStatus(`${endpoint}?sort=-${key}`);

            if (status !== 200) {
                offenders.push(`sorts.${key} -> ${status}`);
            }
        }

        expect(offenders).toEqual([]);
    });

    it.each(SCHEMA_ENDPOINTS)('should reject a disallowed %s filter key with 400', async (_name, endpoint) => {
        const path = `${endpoint}${buildQueryString({ filters: { notQueryable: 'probe' } })}`;

        expect(await requestStatus(path)).toEqual(400);
    });
});

describe('src/adapters/http (filters by stage, creator, node and node type)', () => {
    const suite = createTestApplication();

    const foreignRealmId = randomUUID();
    const userId = randomUUID();
    const projectName = `project-${randomUUID()}`;

    let projectId: string;
    let ownRealmId: string;

    /** In the realm of the restricted caller, on both own nodes. */
    let ownAnalysis: string;
    /** In a foreign realm, joined by a node of the caller's realm. */
    let joinedAnalysis: string;
    /** In a foreign realm, on a foreign node only. */
    let foreignAnalysis: string;

    let ownNode: string;
    let ownAggregator: string;
    let foreignNode: string;

    beforeAll(async () => {
        await suite.setup();

        const { client, dataSource } = suite;

        const seedNode = async (type: `${NodeType}`, realmId?: string) => {
            const { data: node } = await client.node.create({ name: `node-${randomUUID()}`.slice(0, 32) });

            await dataSource.getRepository(NodeEntity).update(node.id, { type, ...(realmId ? { realmId } : {}) });

            return node;
        };

        const node = await seedNode(NodeType.DEFAULT);

        ownRealmId = node.realmId;
        ownNode = node.id;
        ownAggregator = (await seedNode(NodeType.AGGREGATOR)).id;
        foreignNode = (await seedNode(NodeType.DEFAULT, foreignRealmId)).id;

        const projects = dataSource.getRepository(ProjectEntity);

        projectId = (await projects.save(projects.create({ name: projectName, realmId: ownRealmId }))).id;

        const seedAnalysis = async (data: Partial<AnalysisEntity>, nodes: [string, string][]) => {
            const analyses = dataSource.getRepository(AnalysisEntity);
            const analysis = await analyses.save(analyses.create({
                name: `analysis-${randomUUID()}`,
                projectId,
                ...data,
            }));

            const analysisNodes = dataSource.getRepository(AnalysisNodeEntity);

            for (const [nodeId, nodeRealmId] of nodes) {
                await analysisNodes.save(analysisNodes.create({
                    analysisId: analysis.id,
                    analysisRealmId: analysis.realmId,
                    nodeId,
                    nodeRealmId,
                }));
            }

            return analysis.id;
        };

        ownAnalysis = await seedAnalysis(
            {
                realmId: ownRealmId,
                distributionStatus: ProcessStatus.EXECUTED,
                userId,
            },
            [[ownNode, ownRealmId], [ownAggregator, ownRealmId]],
        );
        joinedAnalysis = await seedAnalysis(
            {
                realmId: foreignRealmId,
                distributionStatus: ProcessStatus.STARTED,
                userId,
            },
            [[ownNode, ownRealmId], [foreignNode, foreignRealmId]],
        );
        foreignAnalysis = await seedAnalysis(
            {
                realmId: foreignRealmId,
                distributionStatus: ProcessStatus.EXECUTED,
                userId: randomUUID(),
            },
            [[foreignNode, foreignRealmId]],
        );

        const projectNodes = dataSource.getRepository(ProjectNodeEntity);

        for (const [nodeId, nodeRealmId] of [[ownNode, ownRealmId], [ownAggregator, ownRealmId], [foreignNode, foreignRealmId]]) {
            await projectNodes.save(projectNodes.create({
                projectId,
                projectRealmId: ownRealmId,
                nodeId,
                nodeRealmId,
            }));
        }
    });

    afterAll(async () => {
        await suite.teardown();
    });

    const listAnalyses = async (filter: ICondition) => {
        const { data, meta } = await suite.client.analysis.getMany({ filters: and(eq('projectId', projectId), filter) });

        expect(meta.total).toBe(data.length);

        return data.map((analysis) => analysis.id).sort();
    };

    const countAnalyses = async (filter: ICondition) => {
        const { meta } = await suite.client.analysis.getStats({
            filters: and(eq('projectId', projectId), filter),
            groups: ['executionStatus'],
            aggregates: ['count'],
        });

        return meta.total;
    };

    const analysisFilters: [string, () => ICondition, () => string[]][] = [
        ['the distribution status', () => eq('distributionStatus', ProcessStatus.EXECUTED), () => [ownAnalysis, foreignAnalysis]],
        ['the creator', () => eq('userId', userId), () => [ownAnalysis, joinedAnalysis]],
        ['a node', () => eq('analysisNodes.nodeId', foreignNode), () => [joinedAnalysis, foreignAnalysis]],
        ['several nodes, each analysis once', () => inArray('analysisNodes.nodeId', [ownNode, ownAggregator]), () => [ownAnalysis, joinedAnalysis]],
        ['a node and a stage', () => and(eq('analysisNodes.nodeId', foreignNode), eq('distributionStatus', ProcessStatus.STARTED)), () => [joinedAnalysis]],
        ['a node and the project name', () => and(eq('analysisNodes.nodeId', ownAggregator), eq('project.name', projectName)), () => [ownAnalysis]],
        ['the project name', () => eq('project.name', projectName), () => [ownAnalysis, joinedAnalysis, foreignAnalysis]],
    ];

    it.each(analysisFilters)('should list and count the analyses by %s', async (_name, filter, expected) => {
        expect(await listAnalyses(filter())).toEqual(expected().sort());
        expect(await countAnalyses(filter())).toBe(expected().length);
    });

    it('should list nodes by type', async () => {
        const { data } = await suite.client.node.getMany({ filters: and(inArray('id', [ownNode, ownAggregator, foreignNode]), eq('type', NodeType.AGGREGATOR)) });

        expect(data.map((node) => node.id)).toEqual([ownAggregator]);
    });

    it('should list project nodes by the type of the node', async () => {
        const { data } = await suite.client.projectNode.getMany({ filters: and(eq('projectId', projectId), eq('node.type', NodeType.AGGREGATOR)) });

        expect(data.map((projectNode) => projectNode.nodeId)).toEqual([ownAggregator]);
    });

    it('should list analysis nodes by the type of the node', async () => {
        const { data } = await suite.client.analysisNode.getMany({ filters: and(eq('analysisId', ownAnalysis), eq('node.type', NodeType.AGGREGATOR)) });

        expect(data.map((analysisNode) => analysisNode.nodeId)).toEqual([ownAggregator]);
    });

    it('should list node components by the type of the node', async () => {
        for (const nodeId of [ownNode, ownAggregator]) {
            await suite.dataSource.getRepository(NodeComponentEntity).insert({
                nodeId,
                name: NodeComponentName.API,
                status: NodeComponentStatus.OK,
                reportedAt: new Date().toISOString(),
            });
        }

        const { data } = await suite.client.nodeComponent.getMany({ filters: and(inArray('nodeId', [ownNode, ownAggregator]), eq('node.type', NodeType.AGGREGATOR)) });

        expect(data.map((component) => component.nodeId)).toEqual([ownAggregator]);
    });

    it.each([
        'include=analysisNodes',
        'include=analysisNodes.node',
        'fields[analysisNodes]=nodeId',
        'fields=id,analysisNodes.nodeId',
        'sort=analysisNodes.createdAt',
    ])('should never answer the nodes with an analysis for %s', async (parameter) => {
        for (const filter of ['', `&${buildQueryString({ filters: eq('analysisNodes.nodeId', ownNode) }).slice(1)}`]) {
            const { data: { data: rows, meta } } = await suite.client.get(`analyses?${parameter}${filter}`);

            expect(rows.length).toBeGreaterThan(0);
            expect(rows.some((row: object) => 'analysisNodes' in row)).toBe(false);
            expect(JSON.stringify(meta.schema.relations)).not.toContain('analysisNodes');
        }

        const { data: record } = await suite.client.get(`analyses/${ownAnalysis}?${parameter}`);

        expect(record.data).not.toHaveProperty('analysisNodes');
        expect(JSON.stringify(record.meta.schema.relations)).not.toContain('analysisNodes');
    });

    it('should show a participant and a user of another realm nothing more', async () => {
        const token = await createRestrictedAccessToken([PermissionName.ANALYSIS_READ]);

        const request = async (path: string) => {
            const response = await fetch(new URL(path, suite.url), { headers: { authorization: `Bearer ${token}` } });

            expect(response.status).toBe(200);

            return response.json();
        };

        const reached = [ownAnalysis, joinedAnalysis];

        const { data: all } = await request(`analyses${buildQueryString({ filters: eq('projectId', projectId) })}`);

        expect(all.map((row: { id: string }) => row.id).sort()).toEqual([...reached].sort());

        for (const [name, filter, matching] of analysisFilters) {
            const query = buildQueryString({ filters: and(eq('projectId', projectId), filter()) });
            const expected = matching().filter((id) => reached.includes(id)).sort();
            const list = await request(`analyses${query}`);
            const stats = await request(`analyses/@stats${query}&group=executionStatus&aggregate=count`);

            expect(list.data.map((row: { id: string }) => row.id).sort(), name).toEqual(expected);
            expect(list.meta.total, name).toBe(expected.length);
            expect(stats.meta.total, name).toBe(expected.length);
        }
    });
});

/**
 * Decode-level pins for what the wire probes above cannot see: sorts fail
 * SOFT (a dropped key is silently replaced by the schema defaults, still
 * 200), so only inspecting the decoded IR proves a sort key survives.
 */
describe('src/core/query (decode-level sort/filter pins)', () => {
    it('should keep every advertised single-key sort through decode', async () => {
        const offenders: string[] = [];

        for (const schema of entitySchemas) {
            const description = schema.describe();
            const defaults = description.sorts?.default || {};

            for (const key of description.sorts?.allowed || []) {
                // Probe the direction OPPOSITE to the key's default entry: a
                // client entry matching the default's exact key+direction is
                // exempt from the index check, so probing with the default
                // would let a dropped key masquerade as the substituted
                // default.
                const direction = defaults[key] === 'DESC' ? 'ASC' : 'DESC';
                const wire = direction === 'DESC' ? `-${key}` : key;
                const query = await decodeQuery(`sort=${encodeURIComponent(wire)}`, { schema });

                const bound = query.sorts.value
                    .some((sort) => sort.name === key && sort.operator === direction);

                if (!bound) {
                    offenders.push(`${schema.name}.sorts.${key}`);
                }
            }
        }

        expect(offenders).toEqual([]);
    });

    // The FSearch wire shape: client-vue's search box emits
    // or(contains(name), contains(displayName)) against /analyses and
    // /projects — the two schemas whose filter allow-lists carry both keys.
    // Under anchor mode every OR branch must anchor independently, so a
    // dropped branch would silently narrow the search to one field.
    it.each(['analysis', 'project'])('should keep both FSearch branches for %s through decode', async (name) => {
        const schema = entitySchemas.find((entry) => entry.name === name);
        const filters = or(contains('name', 'probe'), contains('displayName', 'probe'));
        const encoded = queryCodec.encode(defineQuery<any>({ filters }));

        const query = await decodeQuery(String(encoded), { schema });

        expect(query.filters.operator).toBe(FilterCompoundOperator.OR);
        expect(query.filters.value.filter(isFilter).map((condition) => condition.field))
            .toEqual(['name', 'displayName']);
    });

    it('should keep the dotted node.name sort on analysisNode through decode', async () => {
        // FAnalysisNodesManager / FAnalysisNodeExecutionList sort by
        // `node.name`. The dotted key resolves through `schemaMapping` into
        // the node schema, whose ['name', 'realmId'] sequence it leads — a
        // reshuffle of the TARGET schema's indexes would drop it here,
        // silently un-sorting those views with every wire probe green.
        const schema = entitySchemas.find((entry) => entry.name === 'analysisNode');
        const query = await decodeQuery(`sort=${encodeURIComponent('node.name')}`, { schema });

        expect(query.sorts.value.map((sort) => [sort.name, sort.operator]))
            .toEqual([['node.name', 'ASC']]);
    });

    it('should keep every declared composite sort through decode', async () => {
        // A multi-key sort binds only when the full key list prefixes ONE
        // declared sequence, and a miss un-sorts silently. Every declared
        // composite whose keys are all sortable (e.g. the node junctions'
        // `sort=approvalStatus,-createdAt` inbox order) must bind whole.
        const offenders: string[] = [];
        let probed = 0;

        for (const schema of entitySchemas) {
            const description = schema.describe();
            const sortable = new Set(description.sorts?.allowed || []);

            for (const sequence of description.indexes || []) {
                const allSortable = sequence.every((key) => sortable.has(key));

                if (sequence.length < 2 || !allSortable) {
                    continue;
                }

                probed++;

                const wire = sequence.map((key, i) => (i === 0 ? key : `-${key}`)).join(',');
                const query = await decodeQuery(`sort=${encodeURIComponent(wire)}`, { schema });

                const bound = query.sorts.value.map((sort) => sort.name);

                if (bound.join(',') !== sequence.join(',')) {
                    offenders.push(`${schema.name}.sorts.${wire}`);
                }
            }
        }

        // Anti-vacuity: the node junctions declare three such composites.
        expect(probed).toBeGreaterThanOrEqual(3);
        expect(offenders).toEqual([]);
    });
});
