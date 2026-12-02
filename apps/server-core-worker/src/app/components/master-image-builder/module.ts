/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { MasterImageBuilderEventMap } from '@privateaim/server-core-worker-kit';
import {
    MasterImageBuilderCommand,
} from '@privateaim/server-core-worker-kit';
import { Component } from 'hubwire';
import type { Logger } from '@privateaim/server-kit';
import type { ICoreClient as CoreClient } from '@privateaim/core-http-kit';
import type { Client as DockerClient } from 'docken';

import { MasterImageBuilderExecuteHandler } from './handlers';

export class MasterImageBuilderComponent extends Component<MasterImageBuilderEventMap> {
    constructor(ctx: {
        coreClient: CoreClient;
        docker: DockerClient;
        logger?: Logger;
        /**
         * Milliseconds a docker image build or push may take in total.
         */
        dockerOperationTimeout?: number;
    }) {
        super();

        this.mount(MasterImageBuilderCommand.EXECUTE, new MasterImageBuilderExecuteHandler({
            coreClient: ctx.coreClient,
            docker: ctx.docker,
            logger: ctx.logger,
            dockerOperationTimeout: ctx.dockerOperationTimeout,
        }));
    }

    async start() {
        await this.initialize();
    }
}
