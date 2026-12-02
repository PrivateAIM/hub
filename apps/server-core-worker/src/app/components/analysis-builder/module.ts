/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { AnalysisBuilderEventMap } from '@privateaim/server-core-worker-kit';
import {
    AnalysisBuilderCommand,
} from '@privateaim/server-core-worker-kit';
import { Component } from 'hubwire';
import type { Logger } from '@privateaim/server-kit';
import type { ICoreClient as CoreClient } from '@privateaim/core-http-kit';
import type { IStorageClient as StorageClient } from '@privateaim/storage-kit';
import type { Client as DockerClient } from 'docken';

import { AnalysisBuilderCheckHandler, AnalysisBuilderExecuteHandler } from './handlers';

export class AnalysisBuilderComponent extends Component<AnalysisBuilderEventMap> {
    constructor(ctx: {
        coreClient: CoreClient;
        storageClient: StorageClient;
        docker: DockerClient;
        logger?: Logger;
        /**
         * Milliseconds a docker image build or push may take in total.
         */
        dockerOperationTimeout?: number;
    }) {
        super();

        this.mount(AnalysisBuilderCommand.CHECK, new AnalysisBuilderCheckHandler({
            coreClient: ctx.coreClient,
            docker: ctx.docker,
            logger: ctx.logger,
        }));
        this.mount(AnalysisBuilderCommand.EXECUTE, new AnalysisBuilderExecuteHandler({
            coreClient: ctx.coreClient,
            storageClient: ctx.storageClient,
            docker: ctx.docker,
            logger: ctx.logger,
            dockerOperationTimeout: ctx.dockerOperationTimeout,
        }));
    }

    async start() {
        await this.initialize();
    }
}
