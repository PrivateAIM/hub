/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import { readConfig } from '../../../../../src/app/modules/config/read.ts';

describe('readConfig', () => {
    it('should accept capability tokens of the service client by default', async () => {
        expect((await readConfig({ env: {} })).capabilityClientId).toBe('system');
        expect((await readConfig({ env: { CLIENT_ID: 'storage' } })).capabilityClientId).toBe('storage');
        expect((await readConfig({ env: { CLIENT_ID: 'storage', CAPABILITY_CLIENT_ID: 'core' } })).capabilityClientId).toBe('core');
    });

    it('should apply the defaults', async () => {
        expect(await readConfig({ env: {} })).toMatchObject({
            port: 3000,
            publicURL: 'http://localhost:3000',
            shutdownDelay: 0,
        });
    });

    it('should not read STORAGE_PATH', async () => {
        expect((await readConfig({ env: { STORAGE_PATH: '/data' } })).storagePath).toBeUndefined();
    });
});
