/*
 * Copyright (c) 2022-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Analysis } from '@privateaim/core-kit';
import {
    AnalysisBucketType,
    REGISTRY_ARTIFACT_TAG_LATEST,
} from '@privateaim/core-kit';
import type { AnalysisBuilderEventMap, AnalysisBuilderExecutePayload } from '@privateaim/server-core-worker-kit';
import {
    AnalysisBuilderCommand,
    AnalysisBuilderEvent,
    AnalysisBuilderEventMessageBusRouting,
} from '@privateaim/server-core-worker-kit';
import { LogFlag } from '@privateaim/telemetry-kit';
import type { Logger } from '@privateaim/server-kit';
import type { ComponentHandler, ComponentHandlerContext } from 'hubwire';
import type { ICoreClient as CoreClient } from '@privateaim/core-http-kit';
import { getManyAll } from '@privateaim/core-http-kit';
import type { IStorageClient as StorageClient } from '@privateaim/storage-kit';
import type { Client as DockerClient, ModemStreamWaitOptions, Progress } from 'docken';
import { buildImage } from 'docken';
import type { Container } from 'dockerode';
import stream from 'node:stream';
import { createGzip } from 'node:zlib';
import {
    cleanupDockerImage,
    packDockerContainerWithTarStream,
} from '../../../../../adapters/docker/index.ts';
import { AnalysisContainerPath } from '../../constants';
import { BuilderError } from '../../error';
import { createBuildContext, generateDockerFileContent } from '../../helpers';
import { DOCKER_OPERATION_TIMEOUT_MS } from '../../../constants.ts';
import {
    formatBuildFailure,
    formatDockerOperationAbort,
    isDockerOperationAborted,
    isRetryableFailure,
    startHeartbeat,
} from '../../../helpers.ts';

export class AnalysisBuilderExecuteHandler implements ComponentHandler<AnalysisBuilderEventMap, AnalysisBuilderCommand.EXECUTE> {
    protected coreClient: CoreClient;

    protected storageClient: StorageClient;

    protected docker: DockerClient;

    protected logger: Logger | undefined;

    protected dockerOperationTimeout: number;

    constructor(ctx: {
        coreClient: CoreClient;
        storageClient: StorageClient;
        docker: DockerClient;
        logger?: Logger;
        /**
         * Milliseconds the image build may take in total.
         */
        dockerOperationTimeout?: number;
    }) {
        this.coreClient = ctx.coreClient;
        this.storageClient = ctx.storageClient;
        this.docker = ctx.docker;
        this.logger = ctx.logger;
        this.dockerOperationTimeout = ctx.dockerOperationTimeout ?? DOCKER_OPERATION_TIMEOUT_MS;
    }

    async handle(
        value: AnalysisBuilderExecutePayload,
        context: ComponentHandlerContext<AnalysisBuilderEventMap, AnalysisBuilderCommand.EXECUTE>,
    ): Promise<void> {
        let progress: Progress = {
            percent: 0,
            current: 0,
            total: 0,
        };
        const heartbeat = startHeartbeat(() => context.handle(
            AnalysisBuilderEvent.EXECUTION_PROGRESS,
            { progress, id: value.id },
        ), this.logger);

        try {
            // todo: check if image exists, otherwise local queue task
            await this.handleInternal(value, context, (next) => {
                progress = next;
                heartbeat.touch();
            });
        } catch (e) {
            if (isRetryableFailure(e, context.metadata)) {
                this.logger?.warn({
                    message: e,
                    command: AnalysisBuilderCommand.EXECUTE,
                    analysisId: value.id,
                    [LogFlag.REF_ID]: value.id,
                    retry: true,
                });

                // no image cleanup: the retry builds the same tag again.
                throw e;
            }

            this.logger?.error({
                message: e,
                command: AnalysisBuilderCommand.EXECUTE,
                analysisId: value.id,
                [LogFlag.REF_ID]: value.id,
                event: AnalysisBuilderEvent.EXECUTION_FAILED,
            });

            await context.handle(
                AnalysisBuilderEvent.EXECUTION_FAILED,
                {
                    ...value,
                    error: e,
                },
                { routing: AnalysisBuilderEventMessageBusRouting },
            );

            await cleanupDockerImage(this.docker, value.id);
        } finally {
            heartbeat.stop();
        }
    }

    async handleInternal(
        value: AnalysisBuilderExecutePayload,
        context: ComponentHandlerContext<AnalysisBuilderEventMap, AnalysisBuilderCommand.EXECUTE>,
        onProgress?: (progress: Progress) => void,
    ): Promise<void> {
        await context.handle(
            AnalysisBuilderEvent.EXECUTION_STARTED,
            value,
        );

        const { data: analysis } = await this.coreClient.analysis.getOne(value.id);

        // -----------------------------------------------------------------------------------

        try {
            await this.buildImage(analysis, {
                onBuilding: async (progress) => {
                    onProgress?.(progress);
                    await context.handle(
                        AnalysisBuilderEvent.EXECUTION_PROGRESS,
                        {
                            progress,
                            id: analysis.id,
                        },
                    );
                },
            });
        } catch (e) {
            this.logger?.error({
                message: isDockerOperationAborted(e) ?
                    formatDockerOperationAbort('Building image', this.dockerOperationTimeout) :
                    formatBuildFailure(e),
                command: AnalysisBuilderCommand.EXECUTE,
                analysisId: analysis.id,
                [LogFlag.REF_ID]: analysis.id,
            });

            throw e;
        }

        // -----------------------------------------------------------------------------------

        let container : Container;

        try {
            container = await this.createContainer(analysis);
        } catch (e) {
            this.logger?.error('Creating container failed', {
                command: AnalysisBuilderCommand.EXECUTE,
                analysisId: analysis.id,
                [LogFlag.REF_ID]: analysis.id,
            });

            throw e;
        }

        // -----------------------------------------------------------------------------------

        try {
            await this.packContainer(container, analysis);
        } catch (e) {
            this.logger?.error('Packing container failed', {
                command: AnalysisBuilderCommand.EXECUTE,
                analysisId: analysis.id,
                [LogFlag.REF_ID]: analysis.id,
            });

            await container.remove({ force: true });

            throw e;
        }

        // -----------------------------------------------------------------------------------

        try {
            await this.commitContainer(container, analysis);
        } catch (e) {
            this.logger?.error('Commiting container failed', {
                command: AnalysisBuilderCommand.EXECUTE,
                analysisId: analysis.id,
                [LogFlag.REF_ID]: analysis.id,
            });

            await container.remove({ force: true });

            throw e;
        }

        const image = this.docker.getImage(this.buildImageTag(analysis));
        const imageInfo = await image.inspect();

        await context.handle(
            AnalysisBuilderEvent.EXECUTION_FINISHED,
            {
                ...value,
                hash: imageInfo.Id,
                os: imageInfo.Os,
                size: imageInfo.Size,
            },
        );
    }

    protected buildImageTag(analysis: Analysis): string {
        return `${analysis.id}:${REGISTRY_ARTIFACT_TAG_LATEST}`;
    }

    protected async buildImage(
        analysis: Analysis,
        options: ModemStreamWaitOptions = {},
    ) {
        this.logger?.info({
            message: 'Building image',
            command: AnalysisBuilderCommand.EXECUTE,
            analysisId: analysis.id,
            [LogFlag.REF_ID]: analysis.id,
        });

        const content = await generateDockerFileContent(analysis, {
            coreClient: this.coreClient,
            storageClient: this.storageClient,
        });

        const context = await createBuildContext(content);

        // the deadline covers the build request as well as its stream; packing
        // and committing the container afterwards stay outside it.
        return buildImage(this.docker, {
            context: context.pipe(createGzip()),
            t: this.buildImageTag(analysis),
            platform: 'linux/amd64',
        }, {
            onFinished: () => {
                this.logger?.info({
                    message: 'Built image',
                    command: AnalysisBuilderCommand.EXECUTE,
                    analysisId: analysis.id,
                    [LogFlag.REF_ID]: analysis.id,
                });
            },
            timeout: this.dockerOperationTimeout,
            ...options,
        });
    }

    protected async createContainer(analysis: Analysis) : Promise<Container> {
        this.logger?.info({
            message: 'Creating container',
            command: AnalysisBuilderCommand.EXECUTE,
            analysisId: analysis.id,
            [LogFlag.REF_ID]: analysis.id,
        });

        const container = await this.docker
            .createContainer({ Image: this.buildImageTag(analysis) });

        this.logger?.info({
            message: 'Created container',
            command: AnalysisBuilderCommand.EXECUTE,
            analysisId: analysis.id,
            [LogFlag.REF_ID]: analysis.id,
        });

        return container;
    }

    protected async packContainer(
        container: Container,
        analysis: Analysis,
    ) : Promise<void> {
        this.logger?.info('Packing container', {
            command: AnalysisBuilderCommand.EXECUTE,
            analysisId: analysis.id,
            [LogFlag.REF_ID]: analysis.id,
        });

        const { data: analysisBuckets } = await this.coreClient.analysisBucket.getMany({
            filters: {
                type: AnalysisBucketType.CODE,
                analysisId: analysis.id,
            },
        });

        const [analysisBucket] = analysisBuckets;

        if (!analysisBucket) {
            throw BuilderError.entrypointNotFound();
        }

        const analysisBucketFiles = await getManyAll((page) => this.coreClient.analysisBucketFile.getMany({
            filters: { analysisBucketId: analysisBucket.id },
            pagination: page,
        }));

        const webStream = await this.storageClient.bucket.stream(analysisBucket.bucketId);
        const nodeStream = stream.Readable.fromWeb(webStream as any);

        await packDockerContainerWithTarStream(
            container,
            nodeStream,
            {
                path: AnalysisContainerPath.CODE,

                validateEntry: (entry) => {
                    // An allow-list, not a deny-list. `entry.type` is `null` at
                    // runtime for every typeflag tar-stream does not recognise,
                    // and `pack.entry()` re-types a null entry back to a regular
                    // file on the way out — so anything that is not already a
                    // plain file has to be rejected here, never skipped.
                    // The only producer of this stream is server-storage's
                    // `packBucketFiles`, which emits regular files exclusively;
                    // `container-pack.ts` synthesizes any missing parent
                    // directories itself at 0o777, rather than leaving docker to
                    // create them at root:root 0755.
                    if (entry.type !== 'file') {
                        throw new Error(`Unsupported tar entry type ${entry.type} for ${entry.name}.`);
                    }

                    const index = analysisBucketFiles.findIndex((analysisBucketFile) => analysisBucketFile.path === entry.name);

                    if (index === -1) {
                        throw new Error(`Bucket file ${entry.name} is not a valid analysis bucket file.`);
                    }
                },

                onEntryPackStarted: (entry) => {
                    this.logger?.debug(`Packing ${entry.type} ${entry.name} (${entry.size} bytes)`, {
                        command: AnalysisBuilderCommand.EXECUTE,
                        analysisId: analysis.id,
                        [LogFlag.REF_ID]: analysis.id,
                    });
                },
                onEntryPackFinished: (entry) => {
                    this.logger?.debug(`Packed ${entry.type} ${entry.name} (${entry.size} bytes)`, {
                        command: AnalysisBuilderCommand.EXECUTE,
                        analysisId: analysis.id,
                        [LogFlag.REF_ID]: analysis.id,
                    });
                },
                onEntryPackFailed: (_, entry) => {
                    this.logger?.error(`Packing ${entry.type} ${entry.name} (${entry.size} bytes) failed`, {
                        command: AnalysisBuilderCommand.EXECUTE,
                        analysisId: analysis.id,
                        [LogFlag.REF_ID]: analysis.id,
                    });
                },
            },
        );

        this.logger?.info('Packed container', {
            command: AnalysisBuilderCommand.EXECUTE,
            analysisId: analysis.id,
            [LogFlag.REF_ID]: analysis.id,
        });
    }

    protected async commitContainer(
        container: Container,
        analysis: Analysis,
    ) {
        this.logger?.info({
            message: 'Commiting container',
            command: AnalysisBuilderCommand.EXECUTE,
            analysisId: analysis.id,
            [LogFlag.REF_ID]: analysis.id,
        });

        await container.commit({
            repo: analysis.id,
            tag: REGISTRY_ARTIFACT_TAG_LATEST,
        });

        this.logger?.info({
            message: 'Commited container',
            command: AnalysisBuilderCommand.EXECUTE,
            analysisId: analysis.id,
            [LogFlag.REF_ID]: analysis.id,
        });
    }
}
