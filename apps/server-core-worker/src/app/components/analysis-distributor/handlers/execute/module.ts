/*
 * Copyright (c) 2025.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import type { Logger } from '@privateaim/server-kit';
import type { ComponentHandler, ComponentHandlerContext } from 'hubwire';
import type {
    AnalysisDistributorEventMap,
    AnalysisDistributorExecutePayload,
} from '@privateaim/server-core-worker-kit';
import {
    AnalysisDistributorCommand,
    AnalysisDistributorEvent,
} from '@privateaim/server-core-worker-kit';
import type { Analysis, Node, Registry } from '@privateaim/core-kit';
import { REGISTRY_ARTIFACT_TAG_LATEST } from '@privateaim/core-kit';
import { LogFlag } from '@privateaim/telemetry-kit';
import type { ICoreClient as CoreClient } from '@privateaim/core-http-kit';
import { getManyAll } from '@privateaim/core-http-kit';
import type {
    Client as DockerClient,
    ModemStreamWaitOptions,
    Progress,
    PushImageInput,
} from 'docken';
import { pushImage } from 'docken';
import {
    buildDockerAuthConfigFromRegistry,
    buildDockerImageURL,
    cleanupDockerImage,
    cleanupDockerImages,
} from '../../../../../adapters/docker/index.ts';
import { BuilderError } from '../../../analysis-builder/error';
import { DOCKER_OPERATION_TIMEOUT_MS } from '../../../constants.ts';
import {
    formatDockerOperationAbort,
    isDockerOperationAborted,
    isRetryableFailure,
    startHeartbeat,
} from '../../../helpers.ts';

export class AnalysisDistributorExecuteHandler implements ComponentHandler<AnalysisDistributorEventMap, AnalysisDistributorCommand.EXECUTE> {
    protected coreClient: CoreClient;

    protected docker: DockerClient;

    protected logger: Logger | undefined;

    protected dockerOperationTimeout: number;

    constructor(ctx: {
        coreClient: CoreClient;
        docker: DockerClient;
        logger?: Logger;
        /**
         * Milliseconds pushing all images of an analysis may take in total.
         */
        dockerOperationTimeout?: number;
    }) {
        this.coreClient = ctx.coreClient;
        this.docker = ctx.docker;
        this.logger = ctx.logger;
        this.dockerOperationTimeout = ctx.dockerOperationTimeout ?? DOCKER_OPERATION_TIMEOUT_MS;
    }

    async handle(
        value: AnalysisDistributorExecutePayload,
        context: ComponentHandlerContext<AnalysisDistributorEventMap, AnalysisDistributorCommand.EXECUTE>,
    ): Promise<void> {
        let progress: Progress = {
            percent: 0,
            current: 0,
            total: 0,
        };
        const heartbeat = startHeartbeat(() => context.handle(
            AnalysisDistributorEvent.EXECUTION_PROGRESS,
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
                    command: AnalysisDistributorCommand.EXECUTE,
                    analysisId: value.id,
                    [LogFlag.REF_ID]: value.id,
                    retry: true,
                });

                throw e;
            }

            this.logger?.error({
                message: e,
                command: AnalysisDistributorCommand.EXECUTE,
                analysisId: value.id,
                [LogFlag.REF_ID]: value.id,
                event: AnalysisDistributorEvent.EXECUTION_FAILED,
            });

            await context.handle(
                AnalysisDistributorEvent.EXECUTION_FAILED,
                {
                    ...value,
                    error: e,
                },
            );
        } finally {
            heartbeat.stop();
        }
    }

    async handleInternal(
        value: AnalysisDistributorExecutePayload,
        context: ComponentHandlerContext<AnalysisDistributorEventMap, AnalysisDistributorCommand.EXECUTE>,
        onProgress?: (progress: Progress) => void,
    ): Promise<void> {
        await context.handle(
            AnalysisDistributorEvent.EXECUTION_STARTED,
            value,
        );

        const { data: analysis } = await this.coreClient.analysis.getOne(value.id);

        // `analysis.registryId` is nullable — it is unset until the distributor
        // assigns one, and the registry FK detaches (SET NULL) if the registry is
        // deleted while the analysis is in flight. Fail with a domain error rather
        // than requesting `/registries/null`.
        if (!analysis.registryId) {
            throw BuilderError.registryNotFound();
        }

        const { data: registry } = await this.coreClient.registry.getOne(analysis.registryId, { fields: ['+accountSecret'] });

        const analysisNodes = await getManyAll((page) => this.coreClient.analysisNode.getMany({
            filters: { analysisId: analysis.id },
            pagination: page,
        }));

        if (analysisNodes.length === 0) {
            // todo: custom error
            throw BuilderError.notFound();
        }

        const nodes = await getManyAll((page) => this.coreClient.node.getMany({
            filters: { id: analysisNodes.map((analysisNode) => analysisNode.nodeId) },
            relations: { registryProject: true },
            pagination: page,
        }));

        // -----------------------------------------------------------------------------------

        try {
            await this.distribute(analysis, nodes, registry, context, onProgress);
        } catch (e) {
            // a retry tags and pushes from the local image again, so it stays.
            if (!isRetryableFailure(e, context.metadata)) {
                await cleanupDockerImage(this.docker, this.buildImageTag(analysis));
            }

            throw e;
        }

        await cleanupDockerImage(this.docker, this.buildImageTag(analysis));

        await context.handle(
            AnalysisDistributorEvent.EXECUTION_FINISHED,
            value,
        );
    }

    protected async distribute(
        analysis: Analysis,
        nodes: Node[],
        registry: Registry,
        context: ComponentHandlerContext<AnalysisDistributorEventMap, AnalysisDistributorCommand.EXECUTE>,
        onProgress?: (progress: Progress) => void,
    ): Promise<void> {
        let tags : string[];

        try {
            tags = await this.tagImage(
                analysis,
                nodes,
                registry,
            );
        } catch (e) {
            this.logger?.error({
                message: 'Tagging images failed',
                command: AnalysisDistributorCommand.EXECUTE,
                analysisId: analysis.id,
                [LogFlag.REF_ID]: analysis.id,
            });

            throw e;
        }

        // -----------------------------------------------------------------------------------

        try {
            await this.pushImages(
                analysis,
                tags,
                {
                    push: { authconfig: buildDockerAuthConfigFromRegistry(registry) },
                    stream: {
                        onPushing: async (progress) => {
                            onProgress?.(progress);
                            await context.handle(
                                AnalysisDistributorEvent.EXECUTION_PROGRESS,
                                {
                                    progress,
                                    id: analysis.id,
                                },
                            );
                        },
                    },
                },
            );
        } catch (e) {
            this.logger?.error({
                message: isDockerOperationAborted(e) ?
                    formatDockerOperationAbort('Pushing images', this.dockerOperationTimeout) :
                    'Pushing images failed',
                command: AnalysisDistributorCommand.EXECUTE,
                analysisId: analysis.id,
                [LogFlag.REF_ID]: analysis.id,
            });

            throw e;
        }
    }

    protected async tagImage(
        analysis: Analysis,
        nodes: Node[],
        registry: Registry,
    ) : Promise<string[]> {
        this.logger?.info({
            message: 'Tagging images',
            command: AnalysisDistributorCommand.EXECUTE,
            analysisId: analysis.id,
            [LogFlag.REF_ID]: analysis.id,
        });

        const image = this.docker
            .getImage(this.buildImageTag(analysis));

        await image.inspect();

        const tags : string[] = [];

        for (const node of nodes) {
            // A node's registry project is optional and can be detached
            // (SET NULL) when the project is deleted, so the relation may be
            // absent even though the node is otherwise runnable.
            if (!node.registryProject) {
                throw BuilderError.registryProjectNotFound(
                    `The node ${node.name} has no registry project.`,
                );
            }

            const nodeImageURL = buildDockerImageURL({
                hostname: registry.host,
                projectName: node.registryProject.externalName,
                repositoryName: analysis.id,
                tagOrDigest: REGISTRY_ARTIFACT_TAG_LATEST,
            });

            tags.push(nodeImageURL);
        }

        try {
            for (const tag of tags) {
                await image.tag({
                    repo: tag,
                    tag: REGISTRY_ARTIFACT_TAG_LATEST,
                });
            }
        } catch (e) {
            await cleanupDockerImages(this.docker, tags);

            throw e;
        }

        this.logger?.info({
            message: 'Tagged images',
            command: AnalysisDistributorCommand.EXECUTE,
            analysisId: analysis.id,
            [LogFlag.REF_ID]: analysis.id,
        });

        return tags;
    }

    protected async pushImages(
        analysis: Analysis,
        tags: string[],
        options: { push: PushImageInput, stream: ModemStreamWaitOptions },
    ) {
        this.logger?.info({
            message: 'Pushing images',
            command: AnalysisDistributorCommand.EXECUTE,
            analysisId: analysis.id,
            [LogFlag.REF_ID]: analysis.id,
        });

        const calcForIndex = (value: number, index: number) => {
            const current = (index + 1) * value;

            if (current === 0) {
                return 0;
            }

            return Math.floor(current / tags.length);
        };

        // one deadline for all pushes together, not one per tag
        const deadline = AbortSignal.timeout(this.dockerOperationTimeout);
        const signal = options.stream.signal ?
            AbortSignal.any([options.stream.signal, deadline]) :
            deadline;

        try {
            for (const [i, tag] of tags.entries()) {
                // onPushingTotal: progress across all layers of the image, not per layer
                await pushImage(this.docker, tag, options.push, {
                    signal,
                    onPushingTotal: async (process) => {
                        if (!options.stream.onPushing) {
                            return;
                        }

                        await options.stream.onPushing({
                            percent: calcForIndex(process.percent, i),
                            current: calcForIndex(process.current, i),
                            total: calcForIndex(process.total, i),
                        });
                    },
                });
            }
        } finally {
            await cleanupDockerImages(this.docker, tags);
        }

        this.logger?.info({
            message: 'Pushed images',
            command: AnalysisDistributorCommand.EXECUTE,
            analysisId: analysis.id,
            [LogFlag.REF_ID]: analysis.id,
        });
    }

    protected buildImageTag(analysis: Analysis): string {
        return `${analysis.id}:${REGISTRY_ARTIFACT_TAG_LATEST}`;
    }
}
