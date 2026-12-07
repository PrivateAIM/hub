/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { AnalysisBucketType } from '@privateaim/core-kit';
import { randomUUID } from 'node:crypto';
import type { DataSource } from 'typeorm';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import {
    AnalysisBucketEntity,
    AnalysisBucketFileEntity,
    AnalysisEntity,
    ProjectEntity,
} from '../../../../../src/adapters/database/index.ts';
import { DatabaseInjectionKey } from '../../../../../src/app/modules/database/index.ts';
import type { IAnalysisBucketFileRepository } from '../../../../../src/core/entities/analysis-bucket-file/types.ts';
import { createTestDatabaseApplication } from '../../../../app';

const REALM = randomUUID();

describe('analysis-bucket-file repository existsInBucket', () => {
    const suite = createTestDatabaseApplication();
    let dataSource: DataSource;
    let repository: IAnalysisBucketFileRepository;
    let projectId: string;

    /** Seeds an analysis with one file in a bucket of each given type. */
    async function seedAnalysis(types: AnalysisBucketType[]): Promise<string> {
        const analysisRepository = dataSource.getRepository(AnalysisEntity);
        const analysis = await analysisRepository.save(analysisRepository.create({
            name: `analysis-${randomUUID().slice(0, 8)}`,
            realmId: REALM,
            projectId,
        }));

        const bucketRepository = dataSource.getRepository(AnalysisBucketEntity);
        const fileRepository = dataSource.getRepository(AnalysisBucketFileEntity);

        for (const type of types) {
            const bucket = await bucketRepository.save(bucketRepository.create({
                type,
                bucketId: randomUUID(),
                analysisId: analysis.id,
                realmId: REALM,
            }));

            await fileRepository.save(fileRepository.create({
                path: `${type.toLowerCase()}/state.bin`,
                bucketId: bucket.bucketId,
                bucketFileId: randomUUID(),
                analysisBucketId: bucket.id,
                analysisId: analysis.id,
                realmId: REALM,
            }));
        }

        return analysis.id;
    }

    beforeAll(async () => {
        await suite.setup();
        dataSource = suite.dataSource;
        repository = suite.container.resolve(DatabaseInjectionKey.AnalysisBucketFileRepository);

        const projectRepository = dataSource.getRepository(ProjectEntity);
        const project = await projectRepository.save(projectRepository.create({
            name: `project-${randomUUID().slice(0, 8)}`,
            realmId: REALM,
        }));

        projectId = project.id;
    });

    afterAll(async () => {
        await suite.teardown();
    });

    it('should find a file of the bucket type', async () => {
        const id = await seedAnalysis([AnalysisBucketType.CODE, AnalysisBucketType.TEMP]);

        await expect(repository.existsInBucket(id, AnalysisBucketType.TEMP)).resolves.toBe(true);
    });

    it('should ignore files of other bucket types', async () => {
        const id = await seedAnalysis([AnalysisBucketType.CODE, AnalysisBucketType.RESULT]);

        await expect(repository.existsInBucket(id, AnalysisBucketType.TEMP)).resolves.toBe(false);
    });

    it('should ignore files of other analyses', async () => {
        await seedAnalysis([AnalysisBucketType.TEMP]);

        const id = await seedAnalysis([]);

        await expect(repository.existsInBucket(id, AnalysisBucketType.TEMP)).resolves.toBe(false);
    });
});
