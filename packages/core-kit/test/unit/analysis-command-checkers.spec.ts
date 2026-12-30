/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import { ProcessStatus } from '@privateaim/kit';
import type { Analysis } from '../../src/domains/analysis/types';
import type { MasterImage } from '../../src/domains/master-image/types';
import type { Project } from '../../src/domains/project/types';
import type { Registry } from '../../src/domains/registry/types';
import { AnalysisError } from '../../src/domains/analysis/error';
import { AnalysisBuilderCommandChecker } from '../../src/domains/analysis/helpers/builder';
import { AnalysisConfiguratorCommandChecker } from '../../src/domains/analysis/helpers/configurator';
import { AnalysisDistributorCommandChecker } from '../../src/domains/analysis/helpers/distributor';

function createBaseAnalysis(overrides?: Partial<Analysis>): Analysis {
    return {
        id: 'test-id',
        name: null,
        displayName: null,
        description: null,
        nodes: 0,
        nodesApproved: 0,
        configurationLocked: false,
        configurationEntrypointValid: true,
        configurationImageValid: true,
        configurationNodeDefaultValid: true,
        configurationNodeAggregatorValid: true,
        configurationNodesValid: true,
        buildStatus: null,
        distributionNodesValid: true,
        buildProgress: null,
        buildHash: null,
        buildOs: null,
        buildSize: null,
        distributionStatus: null,
        distributionProgress: null,
        executionStatus: null,
        executionProgress: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        registry: {} as Registry,
        registryId: 'registry-id',
        clientId: null,
        realmId: 'realm-id',
        userId: 'user-id',
        projectId: 'project-id',
        project: {} as Project,
        imageCommandArguments: null,
        masterImageId: null,
        masterImage: {} as MasterImage,
        ...overrides,
    };
}

const {
    STARTING,
    STARTED,
    STOPPING,
    STOPPED,
    EXECUTING,
    EXECUTED,
    FAILED,
} = ProcessStatus;

describe('AnalysisConfiguratorCommandChecker', () => {
    describe('canLock', () => {
        it('should allow locking when all preconditions are met', () => {
            expect(() => AnalysisConfiguratorCommandChecker.canLock(createBaseAnalysis())).not.toThrow();
        });

        it.each<[Partial<Analysis>, AnalysisError]>([
            [{ configurationLocked: true, buildStatus: STARTING }, AnalysisError.configurationLocked()],
            [{ buildStatus: STARTING }, AnalysisError.buildInitialized()],
            [{ configurationNodeDefaultValid: false }, AnalysisError.defaultNodeRequired()],
            [{ configurationNodeAggregatorValid: false }, AnalysisError.aggregatorNodeRequired()],
            [{ configurationEntrypointValid: false }, AnalysisError.entrypointRequired()],
            [{ configurationImageValid: false }, AnalysisError.imageAssignmentRequired()],
        ])('should refuse %j', (overrides, error) => {
            expect(() => AnalysisConfiguratorCommandChecker.canLock(createBaseAnalysis(overrides))).toThrow(error.message);
        });
    });

    describe('canUnlock', () => {
        it('should throw when not locked', () => {
            const entity = createBaseAnalysis({ configurationLocked: false });

            expect(() => AnalysisConfiguratorCommandChecker.canUnlock(entity)).toThrow(AnalysisError);
        });

        it.each([null, FAILED, STOPPED, STOPPING])('should allow unlocking in build status %s', (buildStatus) => {
            const entity = createBaseAnalysis({ configurationLocked: true, buildStatus });

            expect(() => AnalysisConfiguratorCommandChecker.canUnlock(entity)).not.toThrow();
        });

        it.each([STARTING, STARTED, EXECUTING, EXECUTED])('should throw in build status %s', (buildStatus) => {
            const entity = createBaseAnalysis({ configurationLocked: true, buildStatus });

            expect(() => AnalysisConfiguratorCommandChecker.canUnlock(entity)).toThrow(AnalysisError);
        });
    });
});

describe('AnalysisBuilderCommandChecker', () => {
    describe('canStart', () => {
        it('should throw when config not locked', () => {
            const entity = createBaseAnalysis({ configurationLocked: false });

            expect(() => AnalysisBuilderCommandChecker.canStart(entity)).toThrow(AnalysisError);
        });

        it('should allow when nodes not approved (approval gates distribution)', () => {
            const entity = createBaseAnalysis({ configurationLocked: true, distributionNodesValid: false });

            expect(() => AnalysisBuilderCommandChecker.canStart(entity)).not.toThrow();
        });

        it.each([null, FAILED, STOPPED])('should allow in build status %s', (buildStatus) => {
            const entity = createBaseAnalysis({ configurationLocked: true, buildStatus });

            expect(() => AnalysisBuilderCommandChecker.canStart(entity)).not.toThrow();
        });

        it.each([STARTING, STARTED, EXECUTING, EXECUTED, STOPPING])('should throw in build status %s', (buildStatus) => {
            const entity = createBaseAnalysis({ configurationLocked: true, buildStatus });

            expect(() => AnalysisBuilderCommandChecker.canStart(entity)).toThrow(AnalysisError);
        });
    });

    describe('canCheck', () => {
        it.each<Partial<Analysis>>([
            { configurationLocked: false, buildStatus: STARTING },
            { configurationLocked: true, buildStatus: null },
        ])('should refuse %j', (overrides) => {
            expect(() => AnalysisBuilderCommandChecker.canCheck(createBaseAnalysis(overrides))).toThrow(AnalysisError);
        });

        // EXECUTED included: a check reconciles the state after data loss
        it.each(Object.values(ProcessStatus))('should allow in build status %s', (buildStatus) => {
            const entity = createBaseAnalysis({ configurationLocked: true, buildStatus });

            expect(() => AnalysisBuilderCommandChecker.canCheck(entity)).not.toThrow();
        });
    });
});

describe('AnalysisDistributorCommandChecker', () => {
    describe('canStart', () => {
        it('should throw when nodes not approved', () => {
            const entity = createBaseAnalysis({ buildStatus: EXECUTED, distributionNodesValid: false });

            expect(() => AnalysisDistributorCommandChecker.canStart(entity))
                .toThrow(AnalysisError.nodesApprovalRequired().message);
        });

        it.each([null, STARTED])('should throw in build status %s', (buildStatus) => {
            expect(() => AnalysisDistributorCommandChecker.canStart(createBaseAnalysis({ buildStatus }))).toThrow(AnalysisError);
        });

        it.each([null, FAILED, STOPPED])('should allow in distribution status %s', (distributionStatus) => {
            const entity = createBaseAnalysis({ buildStatus: EXECUTED, distributionStatus });

            expect(() => AnalysisDistributorCommandChecker.canStart(entity)).not.toThrow();
        });

        it.each([STARTING, STARTED, EXECUTING, EXECUTED, STOPPING])('should throw in distribution status %s', (distributionStatus) => {
            const entity = createBaseAnalysis({ buildStatus: EXECUTED, distributionStatus });

            expect(() => AnalysisDistributorCommandChecker.canStart(entity)).toThrow(AnalysisError);
        });
    });

    describe('canCheck', () => {
        // EXECUTED included: a check reconciles the state after data loss
        it.each([STARTING, STARTED, FAILED, EXECUTED])('should allow in distribution status %s', (distributionStatus) => {
            const entity = createBaseAnalysis({ buildStatus: EXECUTED, distributionStatus });

            expect(() => AnalysisDistributorCommandChecker.canCheck(entity)).not.toThrow();
        });

        it('should throw when distribution not initialized', () => {
            const entity = createBaseAnalysis({ buildStatus: EXECUTED, distributionStatus: null });

            expect(() => AnalysisDistributorCommandChecker.canCheck(entity)).toThrow(AnalysisError);
        });

        // a distribution status is set, so only the build status can refuse
        it.each([null, STARTING, FAILED, STOPPED])('should throw in build status %s', (buildStatus) => {
            const entity = createBaseAnalysis({ buildStatus, distributionStatus: STARTED });

            expect(() => AnalysisDistributorCommandChecker.canCheck(entity)).toThrow(AnalysisError);
        });
    });
});
