/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IContainer } from 'eldin';
import {
    MasterImageBuilderComponentDispatcher,
    MasterImageSynchronizerComponentDispatcher,
} from '@privateaim/server-core-worker-kit';
import { AuthupClientInjectionKey, MessageBusInjectionKey, createStatsCache } from '@privateaim/server-kit';
import {
    AnalysisBucketFileService,
    AnalysisBucketService,
    AnalysisNodeService,
    AnalysisService,
    MasterImageGroupService,
    MasterImageService,
    NodeComponentService,
    NodeService,
    ProjectNodeService,
    ProjectService,
    RegistryProjectService,
    RegistryService,
    createAnalysisNodeStatsService,
    createAnalysisStatsService,
    createNodeComponentStatsService,
    createNodeStatsService,
    createProjectNodeStatsService,
    createProjectStatsService,
} from '../../../core/index.ts';
import { NodeController } from '../../../adapters/http/controllers/entities/node/module.ts';
import { NodeComponentController } from '../../../adapters/http/controllers/entities/node-component/module.ts';
import { NodeStatusController } from '../../../adapters/http/controllers/entities/node-status/module.ts';
import { RegistryController } from '../../../adapters/http/controllers/entities/registry/module.ts';
import { MasterImageController } from '../../../adapters/http/controllers/entities/master-image/module.ts';
import { MasterImageGroupController } from '../../../adapters/http/controllers/entities/master-image-group/module.ts';
import { ProjectController } from '../../../adapters/http/controllers/entities/project/module.ts';
import { RegistryProjectController } from '../../../adapters/http/controllers/entities/registry-project/module.ts';
import { AnalysisController } from '../../../adapters/http/controllers/entities/analysis/module.ts';
import { AnalysisBucketController } from '../../../adapters/http/controllers/entities/analysis-bucket/module.ts';
import { AnalysisBucketFileController } from '../../../adapters/http/controllers/entities/analysis-bucket-file/module.ts';
import { ProjectNodeController } from '../../../adapters/http/controllers/entities/project-node/module.ts';
import { AnalysisNodeController } from '../../../adapters/http/controllers/entities/analysis-node/module.ts';
import { AnalysisClientPermissionController } from '../../../adapters/http/controllers/entities/analysis-client-permission/module.ts';
import { AuthupClientPermissionStore } from '../database/analysis-client-permission.ts';
import { AnalysisBucketAccess } from '../../../core/services/analysis-bucket-access/index.ts';
import { AuthupCapabilityTokenIssuer } from '../../../adapters/authup/capability-token-issuer.ts';
import { StorageCapabilityService } from '../../../core/services/storage-capability/index.ts';
import { AnalysisClientPermissionService } from '../../../core/services/analysis-client-permission/index.ts';
import { AnalysisReachService } from '../../../core/services/analysis-reach/index.ts';
import { AnalysisClientCredentialController } from '../../../adapters/http/controllers/entities/analysis-client-credential/module.ts';
import { NodeClientCredentialController } from '../../../adapters/http/controllers/entities/node-client-credential/module.ts';
import { NodeRegistryCredentialController } from '../../../adapters/http/controllers/entities/node-registry-credential/module.ts';
import {
    AnalysisClientCredentialService,
    NodeClientCredentialService,
} from '../../../core/services/client-credential/index.ts';
import { NodeRegistryCredentialService } from '../../../core/services/registry-credential/index.ts';
import { AuthupClientCredentialStore } from '../database/authup-client-credential-store.ts';
import { ServiceController } from '../../../adapters/http/controllers/workflows/service/index.ts';
import { DatabaseInjectionKey } from '../database/constants.ts';
import { AnalysisInjectionKey } from '../analysis/constants.ts';
import { ComponentsInjectionKey } from '../components/constants.ts';
import { ConfigInjectionKey } from '../config/constants.ts';

export function createControllers(container: IContainer): Record<string, any>[] {
    // Resolve repositories from container
    const nodeRepository = container.resolve(DatabaseInjectionKey.NodeRepository);
    const nodeComponentRepository = container.resolve(DatabaseInjectionKey.NodeComponentRepository);
    const registryRepository = container.resolve(DatabaseInjectionKey.RegistryRepository);
    const masterImageRepository = container.resolve(DatabaseInjectionKey.MasterImageRepository);
    const masterImageGroupRepository = container.resolve(DatabaseInjectionKey.MasterImageGroupRepository);
    const projectRepository = container.resolve(DatabaseInjectionKey.ProjectRepository);
    const registryProjectRepository = container.resolve(DatabaseInjectionKey.RegistryProjectRepository);
    const analysisRepository = container.resolve(DatabaseInjectionKey.AnalysisRepository);
    const analysisBucketRepository = container.resolve(DatabaseInjectionKey.AnalysisBucketRepository);
    const analysisBucketFileRepository = container.resolve(DatabaseInjectionKey.AnalysisBucketFileRepository);
    const projectNodeRepository = container.resolve(DatabaseInjectionKey.ProjectNodeRepository);
    const analysisNodeRepository = container.resolve(DatabaseInjectionKey.AnalysisNodeRepository);
    const registryManager = container.resolve(DatabaseInjectionKey.RegistryManager);

    // Create services
    const nodeService = new NodeService({ repository: nodeRepository, registryManager });
    const nodeComponentService = new NodeComponentService({ repository: nodeComponentRepository });
    const nodeStatusService = container.resolve(DatabaseInjectionKey.NodeStatusService);
    const dispatcherResult = container.tryResolve(ComponentsInjectionKey.RegistryComponentDispatcher);
    const registryService = new RegistryService({
        repository: registryRepository,
        registryProjectRepository,
        registryDispatcher: dispatcherResult.success ? dispatcherResult.data : undefined,
    });
    const config = container.resolve(ConfigInjectionKey);
    const messageBus = container.resolve(MessageBusInjectionKey);
    const masterImageService = new MasterImageService({
        repository: masterImageRepository,
        synchronizerDispatcher: new MasterImageSynchronizerComponentDispatcher({ messageBus }),
        builderDispatcher: new MasterImageBuilderComponentDispatcher({ messageBus }),
        masterImagesConfig: {
            owner: config.masterImagesOwner,
            repository: config.masterImagesRepository,
            branch: config.masterImagesBranch,
        },
    });
    const masterImageGroupService = new MasterImageGroupService({ repository: masterImageGroupRepository });
    const projectService = new ProjectService({ repository: projectRepository });
    const registryProjectService = new RegistryProjectService({
        repository: registryProjectRepository,
        registryManager,
        nodeRepository,
    });
    const analysisReachService = new AnalysisReachService({
        analysisNodeRepository,
        analysisRepository,
        nodeRepository,
    });
    const analysisService = new AnalysisService({
        repository: analysisRepository,
        projectRepository,
        projectNodeRepository,
        analysisNodeRepository,
        builder: container.resolve(AnalysisInjectionKey.Builder),
        configurator: container.resolve(AnalysisInjectionKey.Configurator),
        distributor: container.resolve(AnalysisInjectionKey.Distributor),
        storageManager: container.resolve(AnalysisInjectionKey.StorageManager),
        recalculator: container.resolve(AnalysisInjectionKey.AnalysisRecalculator),
        nodeRecalculator: container.resolve(AnalysisInjectionKey.NodeRecalculator),
        reach: analysisReachService,
        skipAnalysisApproval: container.resolve(ConfigInjectionKey).skipAnalysisApproval,
    });
    const analysisBucketService = new AnalysisBucketService({
        repository: analysisBucketRepository,
        analysisRepository,
        reach: analysisReachService,
    });
    const analysisBucketAccess = new AnalysisBucketAccess({
        reach: analysisReachService,
        analysisRepository,
        analysisNodeRepository,
    });
    const analysisBucketFileService = new AnalysisBucketFileService({
        repository: analysisBucketFileRepository,
        recalculator: container.resolve(AnalysisInjectionKey.FileRecalculator),
        reach: analysisReachService,
        analysisBucketAccess,
        analysisRepository,
        analysisBucketRepository,
    });
    const projectNodeService = new ProjectNodeService({
        repository: projectNodeRepository,
        projectRepository,
        skipProjectApproval: config.skipProjectApproval,
    });
    const analysisNodeService = new AnalysisNodeService({
        repository: analysisNodeRepository,
        analysisRepository,
        projectNodeRepository,
        recalculator: container.resolve(AnalysisInjectionKey.NodeRecalculator),
        reach: analysisReachService,
        skipAnalysisApproval: config.skipAnalysisApproval,
    });
    const nodeRegistryCredentialService = new NodeRegistryCredentialService({
        repository: nodeRepository,
        registryRepository,
        registryProjectRepository,
    });

    // Capability tokens are exchanged at Authup, so the mint route needs its URL.
    const storageCapabilityService = config.authupURL ?
        new StorageCapabilityService({
            issuer: new AuthupCapabilityTokenIssuer({
                baseURL: config.authupURL,
                clientId: config.clientId,
                clientSecret: config.clientSecret,
                realm: config.realm,
            }),
            analysisBucketAccess,
            analysisRepository,
            analysisBucketRepository,
            analysisBucketFileRepository,
        }) :
        undefined;

    const statsCache = createStatsCache(container);

    // Create controller instances
    const controllers: Record<string, any>[] = [
        new NodeController({
            service: nodeService,
            statsService: createNodeStatsService({ repository: nodeRepository, cache: statsCache }),
        }),
        new NodeRegistryCredentialController({ service: nodeRegistryCredentialService }),
        new NodeComponentController({
            service: nodeComponentService,
            statsService: createNodeComponentStatsService({ repository: nodeComponentRepository, cache: statsCache }),
        }),
        new NodeStatusController({ service: nodeStatusService }),
        new RegistryController({ service: registryService }),
        new MasterImageController({ service: masterImageService }),
        new MasterImageGroupController({ service: masterImageGroupService }),
        new ProjectController({
            service: projectService,
            statsService: createProjectStatsService({ repository: projectRepository, cache: statsCache }),
        }),
        new RegistryProjectController({ service: registryProjectService }),
        new AnalysisController({
            service: analysisService,
            statsService: createAnalysisStatsService({
                repository: analysisRepository,
                reach: analysisReachService,
                cache: statsCache,
            }),
            storageCapabilityService,
        }),
        new AnalysisBucketController({ service: analysisBucketService }),
        new AnalysisBucketFileController({ service: analysisBucketFileService }),
        new ProjectNodeController({
            service: projectNodeService,
            statsService: createProjectNodeStatsService({ repository: projectNodeRepository, cache: statsCache }),
        }),
        new AnalysisNodeController({
            service: analysisNodeService,
            statsService: createAnalysisNodeStatsService({
                repository: analysisNodeRepository,
                reach: analysisReachService,
                cache: statsCache,
            }),
        }),
    ];

    if (dispatcherResult.success) {
        controllers.push(new ServiceController({
            registryService,
            registryDispatcher: dispatcherResult.data,
        }));
    }

    // The analysis-client capability surface manages Authup client-permissions
    // directly, so it is only mounted when an Authup client is available.
    const authupResult = container.tryResolve(AuthupClientInjectionKey);

    if (authupResult.success) {
        const analysisClientPermissionService = new AnalysisClientPermissionService({
            store: new AuthupClientPermissionStore(authupResult.data),
            analysisRepository,
        });

        controllers.push(new AnalysisClientPermissionController({ service: analysisClientPermissionService }));

        const clientCredentialStore = new AuthupClientCredentialStore(authupResult.data);

        const analysisClientCredentialService = new AnalysisClientCredentialService({
            repository: analysisRepository,
            nodeRepository,
            analysisNodeRepository,
            credentialStore: clientCredentialStore,
        });

        controllers.push(new AnalysisClientCredentialController({ service: analysisClientCredentialService }));

        const nodeClientCredentialService = new NodeClientCredentialService({
            repository: nodeRepository,
            credentialStore: clientCredentialStore,
        });

        controllers.push(new NodeClientCredentialController({ service: nodeClientCredentialService }));
    }

    return controllers;
}
