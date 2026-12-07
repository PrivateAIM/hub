/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Analysis, AnalysisBucket, Registry } from '@privateaim/core-kit';
import { FakeMessageBus } from '@hubwire/test';
import {
    LoggerInjectionKey,
    MessageBusInjectionKey,
    RemoteMessageBusInjectionKey,
} from '@privateaim/server-kit';
import { FakeEntityRepository } from '@privateaim/server-test-kit';
import { Container } from 'eldin';
import { DataSource } from 'typeorm';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { IdleNodeStatusService } from './fake-node-status-service.ts';
import { AnalysisBuilder } from '../../../../../src/core/services/analysis-builder/module.ts';
import { AnalysisDistributor } from '../../../../../src/core/services/analysis-distributor/module.ts';
import { AnalysisStorageManager } from '../../../../../src/core/services/analysis-storage-manager/module.ts';
import { AnalysisInjectionKey } from '../../../../../src/app/modules/analysis/constants.ts';
import { ComponentsModule } from '../../../../../src/app/modules/components/module.ts';
import { ConfigInjectionKey } from '../../../../../src/app/modules/config/constants.ts';
import { DatabaseInjectionKey } from '../../../../../src/app/modules/database/constants.ts';
import { FakeLogger } from '../../aggregators/fake-logger.ts';
import { FakeAnalysisRepository } from '../../../core/entities/analysis/fake-repository.ts';
import { FakeAnalysisMetadataRecalculator } from '../../../core/entities/analysis/fake-metadata-recalculator.ts';
import { FakeAnalysisNodeRepository } from '../../../core/entities/analysis-node/fake-repository.ts';
import { FakeAnalysisNodeMetadataRecalculator } from '../../../core/entities/analysis-node/fake-metadata-recalculator.ts';
import { FakeAnalysisBucketFileRepository } from '../../../core/entities/analysis-bucket-file/fake-repository.ts';
import { FakeAnalysisFileMetadataRecalculator } from '../../../core/entities/analysis-bucket-file/fake-metadata-recalculator.ts';
import { FakeAnalysisBuilderDispatcher } from '../../../core/services/helpers/fake-builder-dispatcher.ts';
import { FakeAnalysisDistributorDispatcher } from '../../../core/services/helpers/fake-distributor-dispatcher.ts';
import { FakeBucketDispatcher } from '../../../core/services/helpers/fake-bucket-dispatcher.ts';

class RecordingAnalysisNodeRepository extends FakeAnalysisNodeRepository {
    staleQueries = 0;

    async findStaleAnalyses(before: Date) {
        this.staleQueries++;

        return super.findStaleAnalyses(before);
    }
}

describe('ComponentsModule analysis TEMP sweep', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it.each([
        {
            remote: true,
            days: 7,
            swept: true,
        },
        {
            remote: true,
            days: 0,
            swept: false,
        },
        {
            remote: false,
            days: 7,
            swept: false,
        },
    ])('should sweep only with a remote bus and days > 0 (remote: $remote, days: $days)', async ({
        remote,
        days,
        swept,
    }) => {
        const repository = new FakeAnalysisRepository();
        const analysisNodeRepository = new RecordingAnalysisNodeRepository();
        const dependencies = {
            repository,
            analysisNodeRepository,
            analysisRecalculator: new FakeAnalysisMetadataRecalculator(repository),
            nodeRecalculator: new FakeAnalysisNodeMetadataRecalculator(repository),
            fileRecalculator: new FakeAnalysisFileMetadataRecalculator(repository),
        };
        const messageBus = new FakeMessageBus();
        const container = new Container();

        container.register(ConfigInjectionKey, {
            useValue: {
                env: 'test',
                port: 0,
                realm: 'test',
                clientId: 'test',
                clientSecret: 'test',
                publicURL: 'http://hub.example/',
                masterImagesOwner: 'test',
                masterImagesRepository: 'test',
                masterImagesBranch: 'test',
                skipProjectApproval: false,
                skipAnalysisApproval: false,
                analysisTempSweepDays: days,
                // Every second, so a fake-timer advance triggers a pass.
                analysisTempSweepSchedule: '* * * * * *',
            },
        });
        container.register(LoggerInjectionKey, { useValue: new FakeLogger() });
        container.register(MessageBusInjectionKey, { useValue: messageBus });
        // better-sqlite3 runs the lock without a connection, so an uninitialized data source suffices.
        container.register(DatabaseInjectionKey.DataSource, { useValue: new DataSource({ type: 'better-sqlite3', database: ':memory:' }) });
        container.register(DatabaseInjectionKey.AnalysisRepository, { useValue: repository });
        container.register(DatabaseInjectionKey.AnalysisNodeRepository, { useValue: analysisNodeRepository });
        container.register(DatabaseInjectionKey.AnalysisBucketFileRepository, { useValue: new FakeAnalysisBucketFileRepository() });
        container.register(DatabaseInjectionKey.NodeStatusService, { useValue: new IdleNodeStatusService() });
        container.register(AnalysisInjectionKey.NodeRecalculator, { useValue: dependencies.nodeRecalculator });
        container.register(AnalysisInjectionKey.StorageManager, {
            useValue: new AnalysisStorageManager({
                repository: new FakeEntityRepository<Analysis>(),
                bucketRepository: new FakeEntityRepository<AnalysisBucket>(),
                dispatcher: new FakeBucketDispatcher(),
            }),
        });
        container.register(AnalysisInjectionKey.Builder, {
            useValue: new AnalysisBuilder({
                ...dependencies,
                dispatcher: new FakeAnalysisBuilderDispatcher(),
            }),
        });
        container.register(AnalysisInjectionKey.Distributor, {
            useValue: new AnalysisDistributor({
                ...dependencies,
                registryRepository: new FakeEntityRepository<Registry>(),
                dispatcher: new FakeAnalysisDistributorDispatcher(),
            }),
        });

        if (remote) {
            container.register(RemoteMessageBusInjectionKey, { useValue: messageBus });
        }

        const module = new ComponentsModule();

        try {
            await module.setup(container);
            await vi.advanceTimersByTimeAsync(1_000);
        } finally {
            await module.teardown();
        }

        expect(analysisNodeRepository.staleQueries).toBe(swept ? 1 : 0);
    });
});
