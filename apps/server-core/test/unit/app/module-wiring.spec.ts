/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import { DatabaseInjectionKey } from '../../../src/app/modules/database/index.ts';
import { AnalysisInjectionKey } from '../../../src/app/modules/analysis/index.ts';
import { AnalysisBuilder } from '../../../src/core/services/analysis-builder/module.ts';
import { AnalysisConfigurator } from '../../../src/core/services/analysis-configurator/module.ts';
import { AnalysisDistributor } from '../../../src/core/services/analysis-distributor/module.ts';
import { AnalysisStorageManager } from '../../../src/core/services/analysis-storage-manager/module.ts';
import { NodeStatusService } from '../../../src/core/services/node-status/index.ts';
import { createTestDatabaseApplication } from '../../app';

describe('DI module wiring', () => {
    const suite = createTestDatabaseApplication();

    beforeAll(async () => {
        await suite.setup();
    });

    afterAll(async () => {
        await suite.teardown();
    });

    it('should resolve every repository, recalculator and the registry manager', () => {
        const keys = [
            DatabaseInjectionKey.NodeRepository,
            DatabaseInjectionKey.RegistryRepository,
            DatabaseInjectionKey.MasterImageRepository,
            DatabaseInjectionKey.MasterImageGroupRepository,
            DatabaseInjectionKey.ProjectRepository,
            DatabaseInjectionKey.RegistryProjectRepository,
            DatabaseInjectionKey.AnalysisRepository,
            DatabaseInjectionKey.AnalysisBucketRepository,
            DatabaseInjectionKey.AnalysisBucketFileRepository,
            DatabaseInjectionKey.ProjectNodeRepository,
            DatabaseInjectionKey.AnalysisNodeRepository,
            DatabaseInjectionKey.RegistryManager,
            AnalysisInjectionKey.AnalysisRecalculator,
            AnalysisInjectionKey.NodeRecalculator,
            AnalysisInjectionKey.FileRecalculator,
        ];

        for (const key of keys) {
            const result = suite.container.tryResolve<unknown>(key);

            expect(result.success, `Failed to resolve ${String(key.id)}`).toBe(true);
        }
    });

    it('should resolve the analysis pipeline services', () => {
        expect(suite.container.resolve(AnalysisInjectionKey.Builder)).toBeInstanceOf(AnalysisBuilder);
        expect(suite.container.resolve(AnalysisInjectionKey.Configurator)).toBeInstanceOf(AnalysisConfigurator);
        expect(suite.container.resolve(AnalysisInjectionKey.Distributor)).toBeInstanceOf(AnalysisDistributor);
        expect(suite.container.resolve(AnalysisInjectionKey.StorageManager)).toBeInstanceOf(AnalysisStorageManager);
    });

    // one shared instance: report routes + offline sweep
    it('should resolve NodeStatusService', () => {
        const service = suite.container.resolve(DatabaseInjectionKey.NodeStatusService);

        expect(service).toBeInstanceOf(NodeStatusService);
        expect(suite.container.resolve(DatabaseInjectionKey.NodeStatusService)).toBe(service);
    });
});
