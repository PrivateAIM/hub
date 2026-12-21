/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createValidator } from '@validup/zod';
import type { Schema, SchemaEnvReader } from 'confinity';
import { readEnvBoolStrict } from 'confinity';
import zod from 'zod';
import { EnvironmentName } from '../constants';
import { canonicalizeTrustProxy } from './trust-proxy';
import type { BaseServerConfig } from './types';

/**
 * Read `TRUST_PROXY` (see `canonicalizeTrustProxy`). A blank value leaves
 * the key unset.
 */
export const readEnvTrustProxy: SchemaEnvReader = (raw) => {
    if (raw.trim().length === 0) {
        return undefined;
    }

    return canonicalizeTrustProxy(raw);
};

/**
 * The confinity entries every service declares alike, to compose into its
 * own schema (`defineConfig({ schema: { ...BaseServerConfigSchema, ... } })`).
 */
export const BaseServerConfigSchema = {
    env: {
        validator: createValidator(zod.enum([
            EnvironmentName.TEST,
            EnvironmentName.DEVELOPMENT,
            EnvironmentName.PRODUCTION,
        ])),
        description: 'The runtime environment: test, development or production.',
        default: EnvironmentName.DEVELOPMENT,
        env: 'NODE_ENV',
        rejectEmpty: true,
    },
    port: {
        validator: createValidator(zod.number().int().nonnegative().max(65535)),
        description: 'The port the HTTP server listens on.',
        default: 3000,
        env: 'PORT',
    },
    realm: {
        validator: createValidator(zod.string().min(1)),
        description: 'The Authup realm of the service client.',
        default: 'master',
        env: 'REALM',
        rejectEmpty: true,
    },
    clientId: {
        validator: createValidator(zod.string().min(1)),
        description: 'The Authup client the service authenticates as.',
        default: 'system',
        env: 'CLIENT_ID',
        rejectEmpty: true,
    },
    clientSecret: {
        validator: createValidator(zod.string().min(1)),
        description: 'The secret of the service client.',
        default: 'start123',
        env: 'CLIENT_SECRET',
        rejectEmpty: true,
    },
    trustProxy: {
        validator: createValidator(zod.union([
            zod.boolean(),
            zod.number().int().nonnegative(),
            zod.array(zod.string().min(1)),
        ])),
        description: 'The X-Forwarded-For hops to trust: a boolean, a hop count or an allowlist.',
        default: undefined,
        env: 'TRUST_PROXY',
        readEnv: readEnvTrustProxy,
    },
    shutdownDelay: {
        validator: createValidator(zod.number().int().nonnegative().max(3600)),
        description: 'Seconds the listener keeps serving after SIGTERM / SIGINT while /readyz answers 503.',
        default: 0,
        env: 'SHUTDOWN_DELAY',
    },
    authupDecisionPoint: {
        validator: createValidator(zod.boolean()),
        description: 'Ask Authup\'s AuthZEN endpoint about a permission the service cannot evaluate locally, instead of denying it.',
        default: false,
        env: 'AUTHUP_DECISION_POINT',
        readEnv: readEnvBoolStrict,
    },
} satisfies Pick<
    Schema<BaseServerConfig>,
    'env' | 'port' | 'realm' | 'clientId' | 'clientSecret' | 'trustProxy' | 'shutdownDelay' | 'authupDecisionPoint'
>;
