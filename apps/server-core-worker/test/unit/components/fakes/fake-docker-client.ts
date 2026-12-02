/*
 * Copyright (c) 2026.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import { FakeDockerStream } from './fake-docker-stream';

export type FakeDockerImageCall = {
    name: string,
    operation: 'build' | 'distribution' | 'inspect' | 'tag' | 'push' | 'remove',
    authconfig?: unknown,
    platform?: string
};

export type FakeDockerClientOptions = {
    /** Rejects `.distribution()` — used to fake a missing/unreachable registry image. */
    distributionError?: unknown,
    /** Rejects `.inspect()` — used to fake a missing/unreachable local image. */
    inspectError?: unknown,
    /** Resolved by `.inspect()` when no `inspectError` is set. */
    inspectInfo?: Record<string, any>,
    /** Rejects `.push()` — used to fake an unreachable registry. */
    pushError?: unknown,
    /**
     * `.push()` and `buildImage()` return a stream that never finishes —
     * used to fake a hung build or push that only a deadline ends.
     */
    hang?: boolean
};

/**
 * The slice of the `docken` client the worker components use:
 * `getImage(name)` returning `{ distribution({ authconfig }), inspect(), tag(), push(), remove() }`,
 * `buildImage(context, { t, platform })`, plus the `modem` docken's `waitForStream`
 * follows (a build/push stream that finishes at once, unless `hang` is set).
 *
 * Records every lookup so a spec can assert WHICH image URL was probed — that
 * URL is assembled from registry host + registry project + analysis id, and is
 * the part most likely to regress silently.
 */
export class FakeDockerClient {
    public readonly calls : FakeDockerImageCall[] = [];

    public readonly streams : FakeDockerStream[] = [];

    protected options : FakeDockerClientOptions;

    constructor(options: FakeDockerClientOptions = {}) {
        this.options = options;
    }

    getImage(name: string) {
        return {
            distribution: async (options: { authconfig: unknown }) => {
                this.calls.push({
                    name, 
                    operation: 'distribution', 
                    authconfig: options.authconfig, 
                });

                if (this.options.distributionError) {
                    throw this.options.distributionError;
                }

                return {};
            },
            inspect: async () => {
                this.calls.push({ name, operation: 'inspect' });

                if (this.options.inspectError) {
                    throw this.options.inspectError;
                }

                return this.options.inspectInfo;
            },
            tag: async () => {
                this.calls.push({ name, operation: 'tag' });
            },
            push: async () => {
                this.calls.push({ name, operation: 'push' });

                if (this.options.pushError) {
                    throw this.options.pushError;
                }

                return this.createStream();
            },
            remove: async () => {
                this.calls.push({ name, operation: 'remove' });
            },
        };
    }

    async buildImage(context: unknown, options: { t: string, platform?: string }) {
        this.calls.push({
            name: options.t,
            operation: 'build',
            platform: options.platform,
        });

        // consume the build context, as the daemon would
        if (context && typeof context === 'object' && 'resume' in context && typeof context.resume === 'function') {
            context.resume();
        }

        return this.createStream();
    }

    readonly modem = {
        followProgress: (stream: unknown, onFinished: (error: unknown, output: unknown[]) => void) => {
            if (stream instanceof FakeDockerStream && stream.hang) {
                return;
            }

            onFinished(null, []);
        },
    };

    protected createStream() : FakeDockerStream {
        const stream = new FakeDockerStream(!!this.options.hang);

        this.streams.push(stream);

        return stream;
    }

    removed() : string[] {
        return this.calls
            .filter((call) => call.operation === 'remove')
            .map((call) => call.name);
    }
}
