/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { RegistryProject } from '@privateaim/core-kit';
import {
    PermissionName,
    ValidatorGroup,
    isPropertySet,
} from '@privateaim/kit';
import { BadRequestError, EntityNotFoundError, PermissionDeniedError } from '@privateaim/errors';
import type { ActorContext, ReadScope } from '@privateaim/server-kit';
import type { EntityRepositoryFindManyResult } from 'repoly';
import {
    AbstractEntityService,
    findManyScoped,
    scopeReadQuery,
} from '@privateaim/server-kit';
import {
    appendQueryConditions,
    evaluateRecord,
    evaluateRecordUpdate,
    hasUnboundedReach,
    isPermissionError,
    reachesRecord,
} from '@authup/access';
import type { IQuery } from '@rapiq/core';
import { eq } from '@rapiq/core';
import { decodeQuery, redactUnreachedRelations } from '../../query/index.ts';
import { assertGlobalManage } from '../../utils/global-manage.ts';
import { REGISTRY_PROJECT_READ_PERMISSIONS } from './constants.ts';
import type { INodeRepository, IRegistryManager } from '../node/types.ts';
import type { IRegistryProjectRepository, IRegistryProjectService } from './types.ts';
import { registryProjectSchema } from './schema.ts';
import { RegistryProjectType, RegistryProjectValidator } from '@privateaim/core-kit';

type RegistryProjectServiceContext = {
    repository: IRegistryProjectRepository;
    registryManager?: IRegistryManager;
    nodeRepository?: Pick<INodeRepository, 'findOneByClientBinding'>;
};

/**
 * The permission-gated field, as a checked literal — see the twin in
 * core/entities/registry/service.ts. A stale string makes `hasSecretField()`
 * return false and skips the REGISTRY_MANAGE gate instead of failing.
 */
const SECRET_FIELD = 'accountSecret' satisfies keyof RegistryProject;

export class RegistryProjectService extends AbstractEntityService implements IRegistryProjectService {
    protected repository: IRegistryProjectRepository;

    protected registryManager?: IRegistryManager;

    protected nodeRepository?: Pick<INodeRepository, 'findOneByClientBinding'>;

    protected validator: RegistryProjectValidator;

    constructor(ctx: RegistryProjectServiceContext) {
        super();
        this.repository = ctx.repository;
        this.registryManager = ctx.registryManager;
        this.nodeRepository = ctx.nodeRepository;
        this.validator = new RegistryProjectValidator();
    }

    async getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<RegistryProject>> {
        const decoded = await decodeQuery(query, { schema: registryProjectSchema, actor });
        const scope = await this.scopeRead(decoded, actor);
        const result = await findManyScoped(this.repository, scope, actor);

        const hasSecrets = result.data.some((e) => this.hasSecretField(e));

        if (hasSecrets) {
            await this.checkSecretFieldAccess(result.data, actor);
        }

        return { ...result, data: await redactUnreachedRelations(result.data, decoded, registryProjectSchema, actor) };
    }

    async getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<RegistryProject> {
        const decoded = await decodeQuery(query, {
            schema: registryProjectSchema,
            parameters: ['fields', 'relations'],
            actor,
        });
        const scope = await this.scopeRead(decoded, actor);

        const { data: [entity] } = await findManyScoped(
            this.repository,
            { ...scope, query: appendQueryConditions(scope.query, eq('id', id)) },
            actor,
        );

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'registry-project' });
        }

        if (this.hasSecretField(entity)) {
            await this.checkSecretFieldAccess([entity], actor);
        }

        await redactUnreachedRelations([entity], decoded, registryProjectSchema, actor);

        return entity;
    }

    /**
     * Shared by list and record reads: check the read grant and narrow the
     * query to its reach. A node's own client without that grant may still
     * read exactly its own project; if it does hold the grant, the grant wins.
     */
    private async scopeRead(query: IQuery, actor: ActorContext): Promise<ReadScope> {
        try {
            return await scopeReadQuery(query, actor, { names: REGISTRY_PROJECT_READ_PERMISSIONS, schema: registryProjectSchema });
        } catch (e) {
            if (!isPermissionError(e)) {
                throw e;
            }

            const ownProjectId = await this.findOwnNodeProjectId(actor);

            if (!ownProjectId) {
                throw e;
            }

            return {
                query: appendQueryConditions(query, eq('id', ownProjectId)),
                post: false,
                names: REGISTRY_PROJECT_READ_PERMISSIONS,
            };
        }
    }

    /**
     * The registry project of the node whose client is calling, if any. Bound
     * in the client's own realm only: `node.clientId` is writable by node
     * managers and not unique, so another realm must not claim a client.
     */
    private async findOwnNodeProjectId(actor: ActorContext): Promise<string | undefined> {
        if (!actor.identity || actor.identity.type !== 'client' || !actor.identity.realmId || !this.nodeRepository) {
            return undefined;
        }

        const node = await this.nodeRepository.findOneByClientBinding(actor.identity.id, actor.identity.realmId);

        return node?.registryProjectId ?? undefined;
    }

    private hasSecretField(entity: RegistryProject): boolean {
        return isPropertySet(entity, SECRET_FIELD) &&
            !!entity.accountSecret;
    }

    private async checkSecretFieldAccess(entities: RegistryProject[], actor: ActorContext): Promise<void> {
        if (await this.holdsRegistryManage(entities, actor)) {
            return;
        }

        // Without REGISTRY_MANAGE, a node's client may only see its own project's secret.
        // A caller without one has no own id, which must not match a row whose
        // projection left out its `id`.
        const ownProjectId = await this.findOwnNodeProjectId(actor);

        const isOwnProject = !!ownProjectId && entities.every((e) => e.id === ownProjectId);

        if (isOwnProject) {
            return;
        }

        throw new PermissionDeniedError();
    }

    /**
     * Whether a REGISTRY_MANAGE grant reaches every secret-bearing project, by
     * its realm and against the row — not just whether one is held, or an
     * `own` grant would reveal the secrets of every realm the caller can read.
     * A project of no realm is shared by every realm, so its secret needs a grant
     * reaching every realm. Only a permission denial reads as "not held"; any
     * other failure propagates.
     */
    private async holdsRegistryManage(entities: RegistryProject[], actor: ActorContext): Promise<boolean> {
        for (const entity of entities) {
            if (!this.hasSecretField(entity)) {
                continue;
            }

            // A sparse fieldset (`?fields=id,accountSecret`) may not load the
            // realm, and an undefined record realm is refused outright.
            const realmId = typeof entity.realmId === 'undefined' && entity.id ?
                (await this.repository.findOneById(entity.id))?.realmId :
                entity.realmId;

            if (typeof realmId === 'undefined') {
                return false;
            }

            const reached = realmId === null ?
                await hasUnboundedReach(actor.permissionEvaluator, PermissionName.REGISTRY_MANAGE) :
                await reachesRecord(actor.permissionEvaluator, {
                    name: PermissionName.REGISTRY_MANAGE,
                    realm: realmId,
                    data: { attributes: { ...entity, realmId } },
                });

            if (!reached) {
                return false;
            }
        }

        return true;
    }

    /**
     * A project of no realm (incoming, outgoing, master images) is shared by
     * every realm, so managing it needs a grant reaching every realm.
     */
    private async assertManage(entity: RegistryProject, actor: ActorContext): Promise<void> {
        if ((entity.realmId ?? null) === null) {
            await assertGlobalManage(actor, PermissionName.REGISTRY_PROJECT_MANAGE);

            return;
        }

        await evaluateRecord(actor.permissionEvaluator, {
            name: PermissionName.REGISTRY_PROJECT_MANAGE,
            realm: entity.realmId,
            data: { attributes: entity },
        });
    }

    async create(data: Partial<RegistryProject>, actor: ActorContext): Promise<RegistryProject> {
        const validated = await this.validator.run(data, { group: ValidatorGroup.CREATE });

        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.REGISTRY_PROJECT_MANAGE });

        await this.repository.validateRelations(validated);

        const entity = this.repository.create(validated);

        // A project created here carries no realm (the validator mounts none).
        await this.assertManage(entity, actor);

        const persist = () => this.repository.save(entity);
        const saved = this.registryManager ?
            await this.registryManager.withRegistryLock(entity.registryId, persist) :
            await persist();

        if (this.registryManager) {
            await this.registryManager.linkProject(saved.id);
        }

        return saved;
    }

    async update(id: string, data: Partial<RegistryProject>, actor: ActorContext): Promise<RegistryProject> {
        const validated = await this.validator.run(data, { group: ValidatorGroup.UPDATE });

        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.REGISTRY_PROJECT_MANAGE });

        const entity = await this.repository.findOneBy({ id });

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'registry-project' });
        }

        const persist = async () => {
            // Re-read under the migration lock: the initial lookup only locates the registry.
            const project = await this.repository.findOneBy({ id });

            if (!project) {
                throw new EntityNotFoundError({ entity: 'registry-project' });
            }

            const previousExternalName = project.externalName;

            if (project.realmId === null) {
                await assertGlobalManage(actor, PermissionName.REGISTRY_PROJECT_MANAGE);
            }

            const current = { realm: project.realmId, data: { attributes: { ...project } } };
            const merged = this.repository.merge(project, validated);
            const targetExternalName = merged.externalName;

            await evaluateRecordUpdate(actor.permissionEvaluator, {
                name: PermissionName.REGISTRY_PROJECT_MANAGE,
                current,
                next: { realm: merged.realmId, data: { attributes: { ...merged } } },
            });

            if (previousExternalName !== targetExternalName && merged.type === RegistryProjectType.MASTER_IMAGES) {
                throw new BadRequestError({ message: 'The master images registry project cannot be renamed.' });
            }

            // The active source stays usable until the asynchronous migration completes.
            merged.externalName = previousExternalName;

            const saved = await this.repository.save(merged);

            return { saved, targetExternalName };
        };
        const { saved, targetExternalName } = this.registryManager ?
            await this.registryManager.withRegistryLock(entity.registryId, persist) :
            await persist();

        // A local dispatcher may itself acquire the migration lock.
        if (this.registryManager) {
            if (saved.externalName !== targetExternalName) {
                await this.registryManager.relinkProject(saved, targetExternalName);
            } else {
                await this.registryManager.linkProject(saved.id);
            }
        }

        return saved;
    }

    async delete(id: string, actor: ActorContext): Promise<RegistryProject> {
        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.REGISTRY_PROJECT_MANAGE });

        const entity = await this.repository.findOneBy({ id });

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'registry-project' });
        }

        await this.assertManage(entity, actor);

        const entityId = entity.id;

        await this.repository.remove(entity);

        entity.id = entityId;

        if (this.registryManager) {
            await this.registryManager.unlinkProject(entity);
        }

        return entity;
    }
}
