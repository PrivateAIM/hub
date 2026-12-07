/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { eq } from '@rapiq/core';
import type { Analysis } from '@privateaim/core-kit';
import {
    AnalysisCommand,
    AnalysisNodeApprovalStatus,
    AnalysisValidator,
    NodeType,
    ProjectNodeApprovalStatus,
    getAnalysisCommandPermissionName,
} from '@privateaim/core-kit';
import {
    PermissionName,
    ValidatorGroup,
    generateName,
} from '@privateaim/kit';
import { isPropertySet } from '@authup/kit';
import { BadRequestError, EntityNotFoundError, PermissionDeniedError } from '@privateaim/errors';
import type { ActorContext, EntityRepositoryFindManyResult } from '@privateaim/server-kit';
import { AbstractEntityService } from '@privateaim/server-kit';
import {
    appendQueryConditions,
    evaluateRecord,
    evaluateRecordUpdate,
} from '@authup/access';
import type { IProjectRepository } from '../project/types.ts';
import type { IProjectNodeRepository } from '../project-node/types.ts';
import type { IAnalysisNodeMetadataRecalculator, IAnalysisNodeRepository } from '../analysis-node/types.ts';
import type { AnalysisBuilder } from '../../services/analysis-builder/index.ts';
import type { AnalysisConfigurator } from '../../services/analysis-configurator/index.ts';
import type { AnalysisDistributor } from '../../services/analysis-distributor/index.ts';
import type { AnalysisStorageManager } from '../../services/analysis-storage-manager/index.ts';
import type { AnalysisReachTarget, IAnalysisReachService } from '../../services/analysis-reach/index.ts';
import { decodeQuery, redactUnreachedRelations } from '../../query/index.ts';
import { analysisSchema } from './schema.ts';
import type { IAnalysisMetadataRecalculator, IAnalysisRepository, IAnalysisService } from './types.ts';

type AnalysisServiceContext = {
    repository: IAnalysisRepository;
    projectRepository: IProjectRepository;
    projectNodeRepository: IProjectNodeRepository;
    analysisNodeRepository: IAnalysisNodeRepository;
    builder: AnalysisBuilder;
    configurator: AnalysisConfigurator;
    distributor: AnalysisDistributor;
    storageManager: AnalysisStorageManager;
    recalculator: IAnalysisMetadataRecalculator;
    nodeRecalculator: IAnalysisNodeMetadataRecalculator;
    reach: IAnalysisReachService;
    skipAnalysisApproval?: boolean;
};

const REACH_TARGET: AnalysisReachTarget = {
    analysisPath: '',
    analysisIdAttributeName: 'id',
};

export class AnalysisService extends AbstractEntityService implements IAnalysisService {
    protected repository: IAnalysisRepository;

    protected projectRepository: IProjectRepository;

    protected projectNodeRepository: IProjectNodeRepository;

    protected analysisNodeRepository: IAnalysisNodeRepository;

    protected builder: AnalysisBuilder;

    protected configurator: AnalysisConfigurator;

    protected distributor: AnalysisDistributor;

    protected storageManager: AnalysisStorageManager;

    protected recalculator: IAnalysisMetadataRecalculator;

    protected nodeRecalculator: IAnalysisNodeMetadataRecalculator;

    protected reach: IAnalysisReachService;

    protected skipAnalysisApproval: boolean;

    protected validator: AnalysisValidator;

    constructor(ctx: AnalysisServiceContext) {
        super();
        this.repository = ctx.repository;
        this.projectRepository = ctx.projectRepository;
        this.projectNodeRepository = ctx.projectNodeRepository;
        this.analysisNodeRepository = ctx.analysisNodeRepository;
        this.builder = ctx.builder;
        this.configurator = ctx.configurator;
        this.distributor = ctx.distributor;
        this.storageManager = ctx.storageManager;
        this.recalculator = ctx.recalculator;
        this.nodeRecalculator = ctx.nodeRecalculator;
        this.reach = ctx.reach;
        this.skipAnalysisApproval = ctx.skipAnalysisApproval ?? false;
        this.validator = new AnalysisValidator();
    }

    async getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<Analysis>> {
        const decoded = await decodeQuery(query, { schema: analysisSchema, actor });
        const reach = await this.reach.resolve(actor, REACH_TARGET);

        const result = await this.reach.findMany(this.repository, decoded, reach);

        return { ...result, data: await redactUnreachedRelations(result.data, decoded, analysisSchema, actor) };
    }

    /**
     * Reads through the same reach as {@link getMany}, so an analysis out of
     * reach answers 404 exactly like a missing one.
     */
    async getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<Analysis> {
        const decoded = await decodeQuery(query, {
            schema: analysisSchema,
            parameters: ['fields', 'relations'],
            actor,
        });
        const reach = await this.reach.resolve(actor, REACH_TARGET);

        const { data: [entity] } = await this.reach.findMany(
            this.repository,
            appendQueryConditions(decoded, eq('id', id)),
            reach,
        );

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'analysis' });
        }

        await redactUnreachedRelations([entity], decoded, analysisSchema, actor);

        return entity;
    }

    async create(data: Partial<Analysis>, actor: ActorContext): Promise<Analysis> {
        // The name is a URL-friendly identifier and required at the database
        // level. Generate one up-front when the caller did not provide a
        // (non-empty) name, so it passes validation instead of being rejected
        // as null/empty before generation could happen.
        const input: Partial<Analysis> = { ...data };

        if (!input.name) {
            input.name = generateName();
        }

        const validated = await this.validator.run(input, { group: ValidatorGroup.CREATE });

        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.ANALYSIS_CREATE });

        await this.repository.validateJoinColumns(validated);

        if (!validated.masterImageId) {
            validated.masterImageId = validated.project.masterImageId;
        }

        validated.realmId = validated.project.realmId;

        if (!actor.identity || actor.identity.type !== 'user') {
            throw new PermissionDeniedError('Only user accounts are permitted to create an analysis.');
        }

        const entity = this.repository.create({ ...validated });

        entity.userId = actor.identity.id;

        // The attribute bag is keyed by this entity's PROPERTY names, which are
        // camelCase since #1806 — while the attribute policies that match on them
        // live in Authup's database. Harmless today (introspection yields
        // policy-free grants, so this bag is never read), but a deployed policy
        // still matching `realm_id`/`configuration_locked` silently stops
        // matching once attribute policies are enabled, and a denylist-shaped one
        // then fails OPEN. See docs/src/guide/development/migration-camelcase.md
        // -> "Authup attribute policies".
        await evaluateRecord(actor.permissionEvaluator, {
            name: PermissionName.ANALYSIS_CREATE,
            realm: entity.realmId,
            data: { attributes: entity },
        });

        await this.repository.save(entity, { data: actor.metadata });

        // Derive the count from the actual rows instead of incrementing a stored
        // counter — the latter drifts out of sync (e.g. when a later step below
        // throws, or on concurrent creates) and can end up negative on delete.
        // This runs before the steps that may throw so the count stays accurate
        // even if the build/storage check fails after the analysis is persisted.
        entity.project.analyses = await this.repository.countByProject(entity.projectId);
        await this.projectRepository.save(entity.project, { data: actor.metadata });

        await this.assignProjectNodes(entity, actor);

        await this.recalculator.recalcDebounced(entity.id);

        await this.storageManager.check(entity);

        return entity;
    }

    /**
     * Assign the approved nodes of the analysis' project to the freshly created analysis.
     *
     * Only project nodes whose project membership is approved are assigned — nodes still
     * pending project approval are skipped. The resulting analysis-node still carries its
     * own per-analysis approval decision, mirroring {@see AnalysisNodeService.create}:
     * aggregator nodes (and all nodes when approval is skipped) are auto-approved,
     * otherwise the node starts pending. The node-derived analysis metadata is
     * recalculated once at the end instead of per node.
     */
    protected async assignProjectNodes(analysis: Analysis, actor: ActorContext): Promise<void> {
        const projectNodes = await this.projectNodeRepository.findManyWithNodeByProject(analysis.projectId);
        const approvedProjectNodes = projectNodes.filter(
            (projectNode) => projectNode.approvalStatus === ProjectNodeApprovalStatus.APPROVED,
        );

        if (approvedProjectNodes.length === 0) {
            return;
        }

        for (const projectNode of approvedProjectNodes) {
            const entity = this.analysisNodeRepository.create({
                analysisId: analysis.id,
                analysisRealmId: analysis.realmId,
                nodeId: projectNode.nodeId,
                nodeRealmId: projectNode.nodeRealmId,
            });

            if (
                this.skipAnalysisApproval ||
                projectNode.node.type === NodeType.AGGREGATOR
            ) {
                entity.approvalStatus = AnalysisNodeApprovalStatus.APPROVED;
            }

            await this.analysisNodeRepository.save(entity, { data: actor.metadata });
        }

        await this.nodeRecalculator.recalc(analysis.id);
    }

    async update(id: string, data: Partial<Analysis>, actor: ActorContext): Promise<Analysis> {
        const validated = await this.validator.run(data, { group: ValidatorGroup.UPDATE });

        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.ANALYSIS_UPDATE });

        await this.repository.validateJoinColumns(validated);

        const entity = await this.repository.findOneBy({ id });

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'analysis' });
        }

        if (isPropertySet(validated, 'masterImageId')) {
            if (validated.masterImageId !== entity.masterImageId) {
                validated.imageCommandArguments = null;
            }
        }

        // The stored row and the target state (merged into a copy: the row
        // itself is written through the lock below).
        const next = this.repository.merge({ ...entity }, validated);

        await evaluateRecordUpdate(actor.permissionEvaluator, {
            name: PermissionName.ANALYSIS_UPDATE,
            current: { realm: entity.realmId, data: { attributes: entity } },
            next: { realm: next.realmId, data: { attributes: next } },
        });

        // merged into the locked row, not the copy read above: save() diffs
        // against the database, so that copy's build/distribution status
        // would be written back over a transition committed meanwhile.
        const saved = await this.repository.updateLocked(id, (locked) => {
            // on the locked row: a distribution start may have assigned one meanwhile
            if (
                locked.registryId &&
                validated.registryId &&
                locked.registryId !== validated.registryId
            ) {
                throw new BadRequestError('The registry can not be changed after it is specified.');
            }

            Object.assign(locked, validated);

            return true;
        }, { data: actor.metadata });

        if (!saved) {
            throw new EntityNotFoundError({ entity: 'analysis' });
        }

        await this.recalculator.recalcDebounced(saved.id);

        return saved;
    }

    async delete(id: string, actor: ActorContext): Promise<Analysis> {
        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.ANALYSIS_DELETE });

        const entity = await this.repository.findOneWithProject(id);

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'analysis' });
        }

        await evaluateRecord(actor.permissionEvaluator, {
            name: PermissionName.ANALYSIS_DELETE,
            realm: entity.realmId,
            data: { attributes: entity },
        });

        const { project } = entity;
        const entityId = entity.id;

        await this.storageManager.remove(entity);

        await this.repository.remove(entity, { data: actor.metadata });

        entity.id = entityId;

        // Recompute from the actual rows rather than decrementing a stored counter,
        // which can drift below zero once it is out of sync.
        project.analyses = await this.repository.countByProject(project.id);
        await this.projectRepository.save(project, { data: actor.metadata });

        entity.project = project;

        return entity;
    }

    async executeCommand(id: string, command: `${AnalysisCommand}`, actor: ActorContext): Promise<Analysis> {
        if (!Object.values(AnalysisCommand).includes(command as AnalysisCommand)) {
            throw new BadRequestError('Invalid command.');
        }

        const permissionName = getAnalysisCommandPermissionName(command);

        await actor.permissionEvaluator.preEvaluate({ name: permissionName });

        let entity = await this.repository.findOneById(id);

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'analysis' });
        }

        await evaluateRecord(actor.permissionEvaluator, {
            name: permissionName,
            realm: entity.realmId,
            data: { attributes: entity },
        });

        const persistCtx = { data: actor.metadata };

        switch (command) {
            case AnalysisCommand.BUILD_CHECK:
                entity = await this.builder.check(entity);

                break;
            case AnalysisCommand.BUILD_START:
                entity = await this.builder.start(entity, {
                    ignoreApproval: this.skipAnalysisApproval,
                    persistCtx,
                });

                break;
            case AnalysisCommand.CONFIGURATION_LOCK:
                entity = await this.configurator.lock(entity, {
                    ignoreApproval: this.skipAnalysisApproval,
                    persistCtx,
                });

                break;
            case AnalysisCommand.CONFIGURATION_UNLOCK:
                entity = await this.configurator.unlock(entity, {
                    ignoreApproval: this.skipAnalysisApproval,
                    persistCtx,
                });

                break;
            case AnalysisCommand.DISTRIBUTION_CHECK:
                entity = await this.distributor.check(entity);

                break;
            case AnalysisCommand.DISTRIBUTION_START:
                entity = await this.distributor.start(entity, persistCtx);

                break;
            case AnalysisCommand.STORAGE_CHECK:
                entity = await this.storageManager.check(entity);

                break;
        }

        return entity;
    }
}
