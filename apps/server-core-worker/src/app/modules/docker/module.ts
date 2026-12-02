/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IContainer } from 'eldin';
import type { IModule } from 'orkos';
import { createClient, waitForDaemon } from 'docken';
import { ConfigInjectionKey } from '../config/constants.ts';
import { DOCKER_DAEMON_PING_INTERVAL_MS, DockerInjectionKey } from './constants.ts';

export class DockerModule implements IModule {
    readonly name = 'docker';

    readonly dependencies: string[] = ['config'];

    async setup(container: IContainer): Promise<void> {
        const config = container.resolve(ConfigInjectionKey);
        const client = createClient();

        // Creating the client sends nothing: wait for the daemon before the
        // components start consuming, so a daemon starting slightly after the
        // worker does not spend delivery attempts. The retries pace the pings,
        // the signal bounds a ping that stalls; exhausting either fails the start.
        const timeout = config.dockerDaemonWaitTimeout * 1000;

        try {
            await waitForDaemon(client, {
                retries: Math.ceil(timeout / DOCKER_DAEMON_PING_INTERVAL_MS),
                interval: DOCKER_DAEMON_PING_INTERVAL_MS,
                signal: AbortSignal.timeout(timeout),
            });
        } catch (e) {
            throw new Error(
                `The docker daemon was not reachable within ${config.dockerDaemonWaitTimeout} seconds (DOCKER_DAEMON_WAIT_TIMEOUT).`,
                { cause: e },
            );
        }

        container.register(DockerInjectionKey, { useValue: client });
    }
}
