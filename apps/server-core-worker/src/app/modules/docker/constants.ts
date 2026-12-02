/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { TypedToken } from 'eldin';
import type { Client } from 'docken';

export const DockerInjectionKey: TypedToken<Client> = new TypedToken<Client>('Docker');

/**
 * Milliseconds between two pings while the start waits for the docker daemon.
 */
export const DOCKER_DAEMON_PING_INTERVAL_MS = 1000;
