/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IContainer } from 'eldin';
import type { IQueryCache } from '@privateaim/server-db-kit';
import type { DataSource } from 'typeorm';
import {
    AnalysisBucketEntity,
    AnalysisBucketFileEntity,
    AnalysisEntity,
    AnalysisNodeEntity,
    MasterImageEntity,
    MasterImageGroupEntity,
    NodeComponentEntity,
    NodeEntity,
    ProjectEntity,
    ProjectNodeEntity,
    RegistryEntity,
    RegistryProjectEntity,
} from '../../../adapters/database/entities/index.ts';
import { NodeRepositoryAdapter } from './repositories/node/index.ts';
import { NodeComponentRepositoryAdapter } from './repositories/node-component/index.ts';
import { RegistryRepositoryAdapter } from './repositories/registry/index.ts';
import { MasterImageRepositoryAdapter } from './repositories/master-image/index.ts';
import { MasterImageGroupRepositoryAdapter } from './repositories/master-image-group/index.ts';
import { ProjectRepositoryAdapter } from './repositories/project/index.ts';
import { RegistryProjectRepositoryAdapter } from './repositories/registry-project/index.ts';
import { AnalysisRepositoryAdapter } from './repositories/analysis/index.ts';
import { AnalysisBucketRepositoryAdapter } from './repositories/analysis-bucket/index.ts';
import { AnalysisBucketFileRepositoryAdapter } from './repositories/analysis-bucket-file/index.ts';
import { ProjectNodeRepositoryAdapter } from './repositories/project-node/index.ts';
import { AnalysisNodeRepositoryAdapter } from './repositories/analysis-node/index.ts';
import { NodeStatusService } from '../../../core/services/node-status/index.ts';
import { ComponentsInjectionKey } from '../components/constants.ts';
import { RegistryManagerAdapter } from '../registry/index.ts';
import { DatabaseInjectionKey } from './constants.ts';

export function registerRepositories(container: IContainer, dataSource: DataSource, queryCache: IQueryCache): void {
    const nodeRepository = new NodeRepositoryAdapter(dataSource.getRepository(NodeEntity), queryCache);
    const nodeComponentRepository = new NodeComponentRepositoryAdapter(dataSource.getRepository(NodeComponentEntity));

    container.register(DatabaseInjectionKey.NodeRepository, { useValue: nodeRepository });
    container.register(DatabaseInjectionKey.NodeComponentRepository, { useValue: nodeComponentRepository });
    container.register(DatabaseInjectionKey.NodeStatusService, { useValue: new NodeStatusService({ nodeRepository, nodeComponentRepository }) });

    const registryRepository = new RegistryRepositoryAdapter(dataSource.getRepository(RegistryEntity));

    container.register(DatabaseInjectionKey.RegistryRepository, { useValue: registryRepository });

    const masterImageRepository = new MasterImageRepositoryAdapter(dataSource.getRepository(MasterImageEntity));

    container.register(DatabaseInjectionKey.MasterImageRepository, { useValue: masterImageRepository });

    const masterImageGroupRepository = new MasterImageGroupRepositoryAdapter(dataSource.getRepository(MasterImageGroupEntity));

    container.register(DatabaseInjectionKey.MasterImageGroupRepository, { useValue: masterImageGroupRepository });

    const projectRepository = new ProjectRepositoryAdapter(dataSource.getRepository(ProjectEntity));

    container.register(DatabaseInjectionKey.ProjectRepository, { useValue: projectRepository });

    const registryProjectRepository = new RegistryProjectRepositoryAdapter(dataSource.getRepository(RegistryProjectEntity));

    container.register(DatabaseInjectionKey.RegistryProjectRepository, { useValue: registryProjectRepository });

    const analysisRepository = new AnalysisRepositoryAdapter(dataSource.getRepository(AnalysisEntity), queryCache);

    container.register(DatabaseInjectionKey.AnalysisRepository, { useValue: analysisRepository });

    const analysisBucketRepository = new AnalysisBucketRepositoryAdapter(dataSource.getRepository(AnalysisBucketEntity));

    container.register(DatabaseInjectionKey.AnalysisBucketRepository, { useValue: analysisBucketRepository });

    const analysisBucketFileRepository = new AnalysisBucketFileRepositoryAdapter(dataSource.getRepository(AnalysisBucketFileEntity));

    container.register(DatabaseInjectionKey.AnalysisBucketFileRepository, { useValue: analysisBucketFileRepository });

    const projectNodeRepository = new ProjectNodeRepositoryAdapter(dataSource.getRepository(ProjectNodeEntity));

    container.register(DatabaseInjectionKey.ProjectNodeRepository, { useValue: projectNodeRepository });

    const analysisNodeRepository = new AnalysisNodeRepositoryAdapter(dataSource.getRepository(AnalysisNodeEntity));

    container.register(DatabaseInjectionKey.AnalysisNodeRepository, { useValue: analysisNodeRepository });
    container.register(DatabaseInjectionKey.RegistryManager, {
        useValue: new RegistryManagerAdapter({
            dataSource,
            // Resolved lazily: `ComponentsModule` (which registers this) always
            // sets up AFTER `DatabaseModule` — see the comment on
            // `RegistryManagerAdapter`.
            registryComponentDispatcher: () => {
                const result = container.tryResolve(ComponentsInjectionKey.RegistryComponentDispatcher);

                return result.success ? result.data : undefined;
            },
        }),
    });
}
