/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { LogFlag } from '@privateaim/telemetry-kit';
import type { Client as DockerClient, ModemStreamWaitOptions } from 'docken';
import { buildImage } from 'docken';
import type { MasterImage } from '@privateaim/core-kit';
import { REGISTRY_MASTER_IMAGE_PROJECT_NAME } from '@privateaim/core-kit';
import type {
    MasterImageBuilderEventMap,
    MasterImageBuilderExecutePayload,
} from '@privateaim/server-core-worker-kit';
import {
    MasterImageBuilderCommand,
    MasterImageBuilderEvent,
} from '@privateaim/server-core-worker-kit';
import type { Logger } from '@privateaim/server-kit';
import type { ComponentHandler, ComponentHandlerContext } from 'hubwire';
import type { ICoreClient as CoreClient } from '@privateaim/core-http-kit';
import path from 'node:path';
import { MASTER_IMAGES_DIRECTORY_PATH } from '../../../../../constants';
import { buildDockerImageURL } from '../../../../../adapters/docker/index.ts';
import { DOCKER_OPERATION_TIMEOUT_MS } from '../../../constants.ts';
import {
    formatBuildFailure,
    formatDockerOperationAbort,
    isDockerOperationAborted,
    isRetryableFailure,
} from '../../../helpers.ts';

export class MasterImageBuilderExecuteHandler implements ComponentHandler<
    MasterImageBuilderEventMap,
    MasterImageBuilderCommand.EXECUTE
> {
    protected coreClient: CoreClient;

    protected docker: DockerClient;

    protected logger: Logger | undefined;

    protected dockerOperationTimeout: number;

    constructor(ctx: {
        coreClient: CoreClient;
        docker: DockerClient;
        logger?: Logger;
        /**
         * Milliseconds the image build may take in total.
         */
        dockerOperationTimeout?: number;
    }) {
        this.coreClient = ctx.coreClient;
        this.docker = ctx.docker;
        this.logger = ctx.logger;
        this.dockerOperationTimeout = ctx.dockerOperationTimeout ?? DOCKER_OPERATION_TIMEOUT_MS;
    }

    async handle(
        payload: MasterImageBuilderExecutePayload,
        context: ComponentHandlerContext<MasterImageBuilderEventMap, MasterImageBuilderCommand.EXECUTE>,
    ) {
        try {
            // todo: check if image exists, otherwise local queue task
            await this.handleInternal(payload, context);
        } catch (e) {
            const reason = Error.isError(e) ? e.message : String(e);

            if (isRetryableFailure(e, context.metadata)) {
                this.logger?.warn({
                    message: `Building image failed, retrying: ${reason}`,
                    command: MasterImageBuilderCommand.EXECUTE,
                    retry: true,
                    [LogFlag.REF_ID]: payload.id,
                });

                throw e;
            }

            this.logger?.error({
                message: `Reporting the image build as failed: ${reason}`,
                command: MasterImageBuilderCommand.EXECUTE,
                event: MasterImageBuilderEvent.EXECUTION_FAILED,
                [LogFlag.REF_ID]: payload.id,
            });

            await context.handle(
                MasterImageBuilderEvent.EXECUTION_FAILED,
                {
                    ...payload,
                    error: e,
                },
            );
        }
    }

    async handleInternal(
        payload: MasterImageBuilderExecutePayload,
        context: ComponentHandlerContext<MasterImageBuilderEventMap, MasterImageBuilderCommand.EXECUTE>,
    ) {
        await context.handle(
            MasterImageBuilderEvent.EXECUTION_STARTED,
            payload,
        );

        const { data: masterImage } = await this.coreClient.masterImage.getOne(payload.id);

        try {
            await this.buildImage(masterImage, {
                onBuilding: async (progress) => {
                    await context.handle(
                        MasterImageBuilderEvent.EXECUTION_PROGRESS,
                        {
                            progress,
                            id: masterImage.id,
                        },
                    );
                },
            });
        } catch (e) {
            this.logger?.error({
                message: isDockerOperationAborted(e) ?
                    formatDockerOperationAbort('Building image', this.dockerOperationTimeout) :
                    formatBuildFailure(e),
                command: MasterImageBuilderCommand.EXECUTE,
                masterImageId: masterImage.id,
                [LogFlag.REF_ID]: masterImage.id,
            });

            throw e;
        }

        await context.handle(
            MasterImageBuilderEvent.EXECUTION_FINISHED,
            payload,
        );
    }

    protected async buildImage(
        masterImage: MasterImage,
        options: ModemStreamWaitOptions = {},
    ) {
        this.logger?.info({
            message: 'Building image',
            command: MasterImageBuilderCommand.EXECUTE,
            masterImageId: masterImage.id,
            [LogFlag.REF_ID]: masterImage.id,
        });

        const imageTag = buildDockerImageURL({
            projectName: REGISTRY_MASTER_IMAGE_PROJECT_NAME,
            repositoryName: masterImage.virtualPath,
            tagOrDigest: 'latest',
        });

        const imageFilePath = path.join(MASTER_IMAGES_DIRECTORY_PATH, masterImage.path);

        // docken packs the directory (honouring .dockerignore) and awaits the stream.
        await buildImage(this.docker, {
            context: imageFilePath,
            t: imageTag,
            platform: 'linux/amd64',
        }, {
            onFinished: () => {
                this.logger?.info({
                    message: 'Built image',
                    command: MasterImageBuilderCommand.EXECUTE,
                    masterImageId: masterImage.id,
                    [LogFlag.REF_ID]: masterImage.id,
                });
            },
            timeout: this.dockerOperationTimeout,
            ...options,
        });
    }
}
