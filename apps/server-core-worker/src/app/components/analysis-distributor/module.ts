/*
 * Copyright (c) 2025.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { Component } from 'hubwire';
import type { Logger } from '@privateaim/server-kit';
import type { AnalysisDistributorEventMap } from '@privateaim/server-core-worker-kit';
import {
    AnalysisDistributorCommand,
} from '@privateaim/server-core-worker-kit';
import type { ICoreClient as CoreClient } from '@privateaim/core-http-kit';
import type { Client as DockerClient } from 'docken';
import { AnalysisDistributorCheckHandler, AnalysisDistributorExecuteHandler } from './handlers';

export class AnalysisDistributorComponent extends Component<AnalysisDistributorEventMap> {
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

        this.mount(AnalysisDistributorCommand.CHECK, new AnalysisDistributorCheckHandler({
            coreClient: ctx.coreClient,
            docker: ctx.docker,
            logger: ctx.logger,
        }));
        this.mount(AnalysisDistributorCommand.EXECUTE, new AnalysisDistributorExecuteHandler({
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
