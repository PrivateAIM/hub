/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/**
 * How often a running build/distribution re-emits its last progress.
 * server-core judges an in-progress process stale once its analysis row is
 * untouched for 15 minutes (`ANALYSIS_PROCESS_STALE_THRESHOLD_MS` in
 * server-core), so this must stay well below that.
 */
export const ANALYSIS_PROCESS_HEARTBEAT_INTERVAL_MS = 5 * 60 * 1000;

/**
 * The heartbeat stops once no real progress arrived for this long, so a hung
 * docker stream is judged stale instead of being kept fresh forever. Stale is
 * not recovered by itself: with one worker the CHECK waits behind the hung
 * EXECUTE on the same prefetch-1 queue, so it takes a worker restart, a second
 * replica, or RabbitMQ's consumer_timeout ending the hung delivery.
 *
 * ponytail: a single docker step (build layer, push) silent for longer than
 * this is treated as hung, even if it would have finished.
 */
export const ANALYSIS_PROCESS_HEARTBEAT_MAX_SILENCE_MS = 2 * 60 * 60 * 1000;

/**
 * Total time a docker image build or push may take (1 hour) when no
 * `DOCKER_OPERATION_TIMEOUT` is configured. A deadline, not an inactivity
 * timer: progress does not extend it.
 */
export const DOCKER_OPERATION_TIMEOUT_MS = 60 * 60 * 1000;

/**
 * Node socket error codes of a request that never reached its target
 * (refused, reset — "socket hang up" —, timed out, DNS not (yet) resolvable).
 */
export const TRANSIENT_ERROR_CODES = [
    'ECONNREFUSED',
    'ECONNRESET',
    'ETIMEDOUT',
    'EPIPE',
    'EAI_AGAIN',
    'ENOTFOUND',
];
