/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createFakeClient } from '@privateaim/core-http-kit/testing';
import { createFakeClient as createFakeStorageClient } from '@privateaim/storage-kit/testing';
import {
    AnalysisBuilderCommand,
    AnalysisBuilderEvent,
    AnalysisDistributorCommand,
    AnalysisDistributorEvent,
    MasterImageBuilderCommand,
    MasterImageBuilderEvent,
} from '@privateaim/server-core-worker-kit';
import { MESSAGE_BUS_MAX_ATTEMPTS } from '@privateaim/server-kit';
import type { Client as DockerClient } from 'docken';
import { ModemStreamError } from 'docken';
import fs from 'node:fs';
import path from 'node:path';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { AnalysisBuilderExecuteHandler } from '../../../src/app/components/analysis-builder/handlers/execute/module';
import { AnalysisDistributorExecuteHandler } from '../../../src/app/components/analysis-distributor/handlers/execute/module';
import { MasterImageBuilderExecuteHandler } from '../../../src/app/components/master-image-builder/handlers/execute/module';
import { isDockerOperationAborted, isRetryableFailure, isTransientError } from '../../../src/app/components/helpers';
import { MASTER_IMAGES_DIRECTORY_PATH } from '../../../src/constants';
import { FakeComponentHandlerContext } from './fakes/fake-component-handler-context';
import { FakeDockerClient } from './fakes/fake-docker-client';
import { FakeLogger } from './fakes/fake-logger';

const ANALYSIS_ID = '55555555-5555-5555-5555-555555555555';
const MASTER_IMAGE_ID = '66666666-6666-6666-6666-666666666666';
const NODE_ID = '77777777-7777-7777-7777-777777777777';
const REGISTRY_ID = '88888888-8888-8888-8888-888888888888';

// short enough for a spec, long enough that the request settles first
const TIMEOUT = 50;

const DEADLINE_MESSAGE = /docker operation deadline of 1 seconds .*the docker daemon may still be running it/;

// Namespaced under `data/spec/` like the master-image-builder fixture, so it
// cannot collide with the catalogue `master-images.spec.ts` clones.
const MASTER_IMAGE_RELATIVE_PATH = 'data/spec/docker-deadline';
const masterImageDirectory = path.join(MASTER_IMAGES_DIRECTORY_PATH, MASTER_IMAGE_RELATIVE_PATH);

function createAbortError(cause?: unknown) {
    return new ModemStreamError('The stream timed out.', {
        output: [],
        cause,
        aborted: true,
    });
}

describe('docker operation deadline', () => {
    describe('classification', () => {
        it('should recognise an aborted stream', () => {
            expect(isDockerOperationAborted(createAbortError())).toBe(true);
            expect(isDockerOperationAborted(new ModemStreamError('boom', { output: [] }))).toBe(false);
        });

        it('should never retry an aborted stream, even one carrying a socket code', () => {
            const error = createAbortError(Object.assign(new Error('reset'), { code: 'ECONNRESET' }));
            const metadata = { delivery: { attempt: 1, maxAttempts: MESSAGE_BUS_MAX_ATTEMPTS } };

            expect(isTransientError(error)).toBe(false);
            expect(isRetryableFailure(error, metadata)).toBe(false);
        });
    });

    describe('AnalysisBuilderExecuteHandler', () => {
        it('should report a build that outlasts the deadline as failed instead of retrying', async () => {
            const docker = new FakeDockerClient({ hang: true });
            const logger = new FakeLogger();
            const handler = new AnalysisBuilderExecuteHandler({
                coreClient: createFakeClient({
                    handlers: {
                        'GET /analyses/:id': () => ({
                            data: {
                                id: ANALYSIS_ID,
                                masterImageId: MASTER_IMAGE_ID,
                                imageCommandArguments: null,
                            },
                            meta: {},
                        }),
                        'GET /analysis-buckets': () => ({ data: [{ id: 'bucket-1' }], meta: { total: 1 } }),
                        'GET /analysis-bucket-files': () => ({
                            data: [{ id: 'abf-1', bucketFileId: 'bf-1' }],
                            meta: { total: 1 },
                        }),
                        'GET /master-images/:id': () => ({
                            data: {
                                id: MASTER_IMAGE_ID,
                                virtualPath: 'python/base',
                                command: 'python',
                                commandArguments: null,
                            },
                            meta: {},
                        }),
                    },
                }),
                storageClient: createFakeStorageClient({
                    handlers: {
                        'GET /bucket-files/:id': () => ({
                            data: {
                                id: 'bf-1',
                                directory: '',
                                name: 'entrypoint.py',
                            },
                            meta: {},
                        }),
                    },
                }),
                // `docken`'s Client is a concrete class, not a port.
                docker: docker as unknown as DockerClient,
                logger,
                dockerOperationTimeout: TIMEOUT,
            });
            const context = new FakeComponentHandlerContext(AnalysisBuilderCommand.EXECUTE);

            await expect(handler.handle({ id: ANALYSIS_ID }, context)).resolves.toBeUndefined();

            const builds = docker.calls.filter((call) => call.operation === 'build');

            expect(builds).toEqual([{
                name: `${ANALYSIS_ID}:latest`,
                operation: 'build',
                platform: 'linux/amd64',
            }]);
            expect(docker.streams[0].destroyed).toBe(true);

            const [failed] = context.eventsOf(AnalysisBuilderEvent.EXECUTION_FAILED);

            expect(failed).toBeDefined();
            expect(isDockerOperationAborted(failed.payload.error)).toBe(true);
            expect(context.eventsOf(AnalysisBuilderEvent.EXECUTION_FINISHED)).toHaveLength(0);
            expect(docker.removed()).toContain(ANALYSIS_ID);

            expect(logger.entriesOf('error').some((entry) => DEADLINE_MESSAGE.test(entry.message))).toBe(true);
        });
    });

    describe('MasterImageBuilderExecuteHandler', () => {
        beforeAll(() => {
            fs.mkdirSync(masterImageDirectory, { recursive: true });
            fs.writeFileSync(path.join(masterImageDirectory, 'Dockerfile'), 'FROM scratch\n');
        });

        afterAll(() => {
            fs.rmSync(masterImageDirectory, { recursive: true, force: true });
        });

        it('should report a build that outlasts the deadline as failed instead of retrying', async () => {
            const docker = new FakeDockerClient({ hang: true });
            const logger = new FakeLogger();
            const handler = new MasterImageBuilderExecuteHandler({
                coreClient: createFakeClient({
                    handlers: {
                        'GET /master-images/:id': () => ({
                            data: {
                                id: MASTER_IMAGE_ID,
                                path: MASTER_IMAGE_RELATIVE_PATH,
                                virtualPath: 'spec/docker-deadline',
                            },
                            meta: {},
                        }),
                    },
                }),
                docker: docker as unknown as DockerClient,
                logger,
                dockerOperationTimeout: TIMEOUT,
            });
            const context = new FakeComponentHandlerContext(MasterImageBuilderCommand.EXECUTE);

            await expect(handler.handle({ id: MASTER_IMAGE_ID }, context)).resolves.toBeUndefined();

            expect(docker.calls.filter((call) => call.operation === 'build')).toHaveLength(1);
            expect(docker.streams[0].destroyed).toBe(true);

            expect(context.eventsOf(MasterImageBuilderEvent.EXECUTION_FAILED)).toHaveLength(1);
            expect(context.eventsOf(MasterImageBuilderEvent.EXECUTION_FINISHED)).toHaveLength(0);

            expect(logger.entriesOf('error').some((entry) => DEADLINE_MESSAGE.test(entry.message))).toBe(true);
        });
    });

    describe('AnalysisDistributorExecuteHandler', () => {
        it('should report a push that outlasts the deadline as failed and remove the source image', async () => {
            const docker = new FakeDockerClient({ hang: true });
            const logger = new FakeLogger();
            const handler = new AnalysisDistributorExecuteHandler({
                coreClient: createFakeClient({
                    handlers: {
                        [`GET /analyses/${ANALYSIS_ID}`]: () => ({ data: { id: ANALYSIS_ID, registryId: REGISTRY_ID }, meta: {} }),
                        'GET /analysis-nodes': () => ({
                            data: [{
                                id: 'an-1',
                                analysisId: ANALYSIS_ID,
                                nodeId: NODE_ID,
                            }],
                            meta: { total: 1 },
                        }),
                        'GET /nodes': () => ({
                            data: [{
                                id: NODE_ID,
                                name: 'node-a',
                                registryProject: { id: 'rp-1', externalName: 'project-a' },
                            }],
                            meta: { total: 1 },
                        }),
                        [`GET /registries/${REGISTRY_ID}`]: () => ({
                            data: {
                                id: REGISTRY_ID,
                                host: 'registry.fake.test',
                                accountName: 'robot',
                                accountSecret: 'secret',
                            },
                            meta: {},
                        }),
                    },
                }),
                docker: docker as unknown as DockerClient,
                logger,
                dockerOperationTimeout: TIMEOUT,
            });
            const context = new FakeComponentHandlerContext(AnalysisDistributorCommand.EXECUTE);

            await expect(handler.handle({ id: ANALYSIS_ID }, context)).resolves.toBeUndefined();

            expect(docker.calls.filter((call) => call.operation === 'push')).toHaveLength(1);
            expect(docker.streams[0].destroyed).toBe(true);

            expect(context.eventsOf(AnalysisDistributorEvent.EXECUTION_FAILED)).toHaveLength(1);
            expect(context.eventsOf(AnalysisDistributorEvent.EXECUTION_FINISHED)).toHaveLength(0);
            expect(docker.removed()).toContain(`${ANALYSIS_ID}:latest`);

            expect(logger.entriesOf('error').some((entry) => DEADLINE_MESSAGE.test(entry.message))).toBe(true);
        });
    });
});
