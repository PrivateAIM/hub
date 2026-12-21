/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { Container } from 'eldin';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import net from 'node:net';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import { ConfigInjectionKey } from '../../../src/app/modules/config/index.ts';
import { readConfig } from '../../../src/app/modules/config/read.ts';
import { DockerInjectionKey, DockerModule } from '../../../src/app/modules/docker/index.ts';

// The module creates its client from the environment, as in production;
// DOCKER_HOST points it at a fake daemon instead of a real one.

async function createContainer(dockerDaemonWaitTimeout: number) : Promise<Container> {
    const container = new Container();

    container.register(ConfigInjectionKey, {
        useValue: await readConfig({
            env: {},
            overrides: {
                authupURL: 'http://authup.test/',
                coreURL: 'http://core.test/',
                storageURL: 'http://storage.test/',
                dockerDaemonWaitTimeout,
            }, 
        }),
    });

    return container;
}

function listen(server: net.Server, port = 0) : Promise<number> {
    return new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, '127.0.0.1', () => resolve((server.address() as AddressInfo).port));
    });
}

// answers the ping like a docker daemon does
function createDaemon() : http.Server {
    return http.createServer((req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('OK');
    });
}

describe('DockerModule', () => {
    const dockerHost = process.env.DOCKER_HOST;
    const servers : net.Server[] = [];

    afterEach(async () => {
        if (typeof dockerHost === 'undefined') {
            delete process.env.DOCKER_HOST;
        } else {
            process.env.DOCKER_HOST = dockerHost;
        }

        await Promise.all(servers.splice(0).map((server) => new Promise((resolve) => {
            server.close(resolve);
        })));
    });

    it('should register the client once the daemon answers', async () => {
        const daemon = createDaemon();

        servers.push(daemon);
        process.env.DOCKER_HOST = `tcp://127.0.0.1:${await listen(daemon)}`;

        const container = await createContainer(5);

        await new DockerModule().setup(container);

        expect(container.tryResolve(DockerInjectionKey).success).toBe(true);
    });

    it('should wait for a daemon that starts after the worker', async () => {
        // reserve a port, free it, and start the daemon on it later
        const reservation = net.createServer();
        const port = await listen(reservation);

        await new Promise((resolve) => {
            reservation.close(resolve); 
        });

        process.env.DOCKER_HOST = `tcp://127.0.0.1:${port}`;

        const container = await createContainer(5);
        const daemon = createDaemon();

        servers.push(daemon);

        const timer = setTimeout(() => listen(daemon, port), 1500);

        try {
            await new DockerModule().setup(container);
        } finally {
            clearTimeout(timer);
        }

        expect(container.tryResolve(DockerInjectionKey).success).toBe(true);
    });

    it('should fail the setup when the daemon stays unreachable', async () => {
        process.env.DOCKER_HOST = 'unix:///nonexistent/docker.sock';

        const container = await createContainer(1);

        await expect(new DockerModule().setup(container))
            .rejects.toThrow(/not reachable within 1 seconds \(DOCKER_DAEMON_WAIT_TIMEOUT\)/);
        expect(container.tryResolve(DockerInjectionKey).success).toBe(false);
    });

    it('should fail the setup when a ping stalls past the deadline', async () => {
        // accepts the connection but never answers
        const sockets : net.Socket[] = [];
        const stalled = net.createServer((socket) => {
            sockets.push(socket); 
        });

        servers.push(stalled);
        process.env.DOCKER_HOST = `tcp://127.0.0.1:${await listen(stalled)}`;

        const container = await createContainer(1);
        const startedAt = Date.now();

        try {
            await expect(new DockerModule().setup(container))
                .rejects.toThrow(/not reachable within 1 seconds/);
        } finally {
            sockets.forEach((socket) => socket.destroy());
        }

        expect(Date.now() - startedAt).toBeLessThan(3000);
        expect(container.tryResolve(DockerInjectionKey).success).toBe(false);
    });
});
