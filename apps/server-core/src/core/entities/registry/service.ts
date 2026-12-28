/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Registry, RegistryProject } from '@privateaim/core-kit';
import { RegistryAPICommand, RegistryValidator  } from '@privateaim/core-kit';
import {
    PermissionName,
    ValidatorGroup,
    getHostNameFromString,
} from '@privateaim/kit';
import { BadRequestError, EntityNotFoundError, PermissionDeniedError } from '@privateaim/errors';
import type { ActorContext } from '@privateaim/server-kit';
import type { EntityRepositoryFindManyResult, IEntityRepository } from 'repoly';
import { appendQueryConditions, hasUnboundedReach } from '@authup/access';
import {
    AbstractEntityService,
    findManyScoped,
    scopeReadQuery,
} from '@privateaim/server-kit';
import type { IQuery } from '@rapiq/core';
import { FieldOperator, eq } from '@rapiq/core';
import type { IRegistryDispatcher } from '../../harbor/types.ts';
import { decodeQuery, redactUnreachedRelations } from '../../query/index.ts';
import { assertGlobalManage } from '../../utils/global-manage.ts';
import { assertRegistryProjectManage, reachesRegistryProjectSecret } from '../registry-project/access.ts';
import { REGISTRY_READ_PERMISSIONS } from './constants.ts';
import { registrySchema } from './schema.ts';
import type { IRegistryRepository, IRegistryService } from './types.ts';

type RegistryServiceContext = {
    repository: IRegistryRepository;
    registryProjectRepository?: IEntityRepository<RegistryProject>;
    registryDispatcher?: IRegistryDispatcher;
};

/**
 * The permission-gated field, as a checked literal. `checkSecretFieldAccess`
 * compares the decoded fields against it, and a stale string there would skip
 * the REGISTRY_MANAGE pre-check entirely rather than fail — so `satisfies` keeps
 * it pinned to the property name.
 */
const SECRET_FIELD = 'accountSecret' satisfies keyof Registry;

/**
 * Registries are a global catalog: any one of these grants reads every
 * registry. The grant is checked, but results are not narrowed by realm.
 * Writes and the secret need a REGISTRY_MANAGE grant reaching every realm;
 * the project commands also accept a grant managing the project.
 */
export class RegistryService extends AbstractEntityService implements IRegistryService {
    protected repository: IRegistryRepository;

    protected registryProjectRepository?: IEntityRepository<RegistryProject>;

    protected registryDispatcher?: IRegistryDispatcher;

    protected validator: RegistryValidator;

    constructor(ctx: RegistryServiceContext) {
        super();
        this.repository = ctx.repository;
        this.registryProjectRepository = ctx.registryProjectRepository;
        this.registryDispatcher = ctx.registryDispatcher;
        this.validator = new RegistryValidator();
    }

    async getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<Registry>> {
        const decoded = await decodeQuery(query, { schema: registrySchema, actor });
        const scoped = await scopeReadQuery(
            decoded,
            actor,
            {
                names: REGISTRY_READ_PERMISSIONS, 
                schema: registrySchema,
                compile: false, 
            },
        );

        await this.checkSecretFieldAccess(decoded, actor);

        const result = await findManyScoped(this.repository, scoped, actor);

        return { ...result, data: await redactUnreachedRelations(result.data, decoded, registrySchema, actor) };
    }

    async getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<Registry> {
        await actor.permissionEvaluator.preEvaluateOneOf({ name: REGISTRY_READ_PERMISSIONS });

        const decoded = query ?
            await decodeQuery(query, {
                schema: registrySchema,
                parameters: ['fields', 'relations'],
                actor,
            }) :
            undefined;

        if (decoded) {
            await this.checkSecretFieldAccess(decoded, actor);
        }

        const entity = decoded ?
            await this.repository.findMany(appendQueryConditions(decoded, eq('id', id))).then((r) => r.data[0]) :
            await this.repository.findOneById(id);

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'registry' });
        }

        if (decoded) {
            await redactUnreachedRelations([entity], decoded, registrySchema, actor);
        }

        return entity;
    }

    /**
     * Checks the decoded query, which is what the repository projects. The raw
     * `?fields=` tokens name the same column in several ways.
     */
    private async checkSecretFieldAccess(query: IQuery, actor: ActorContext): Promise<void> {
        const requestsSecret = query.fields.value.some((field) => field.name === SECRET_FIELD &&
            field.operator !== FieldOperator.EXCLUDE);

        if (requestsSecret) {
            await assertGlobalManage(actor, PermissionName.REGISTRY_MANAGE);
        }
    }

    async create(data: Partial<Registry>, actor: ActorContext): Promise<Registry> {
        const validated = await this.validator.run(data, { group: ValidatorGroup.CREATE });

        await assertGlobalManage(actor, PermissionName.REGISTRY_MANAGE);

        if (validated.host) {
            validated.host = getHostNameFromString(validated.host);
        }

        const entity = this.repository.create(validated);

        return this.repository.save(entity);
    }

    async update(id: string, data: Partial<Registry>, actor: ActorContext): Promise<Registry> {
        const validated = await this.validator.run(data, { group: ValidatorGroup.UPDATE });

        await assertGlobalManage(actor, PermissionName.REGISTRY_MANAGE);

        if (validated.host) {
            validated.host = getHostNameFromString(validated.host);
        }

        const entity = await this.repository.findOneBy({ id });

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'registry' });
        }

        const merged = this.repository.merge(entity, validated);

        return this.repository.save(merged);
    }

    async delete(id: string, actor: ActorContext): Promise<Registry> {
        await assertGlobalManage(actor, PermissionName.REGISTRY_MANAGE);

        const entity = await this.repository.findOneBy({ id });

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'registry' });
        }

        const entityId = entity.id;

        await this.repository.remove(entity);

        entity.id = entityId;

        return entity;
    }

    async executeCommand(
        command: `${RegistryAPICommand}`,
        data: { id: string; secret?: string },
        actor: ActorContext,
    ): Promise<void> {
        const isProjectCommand = command === RegistryAPICommand.PROJECT_LINK ||
            command === RegistryAPICommand.PROJECT_UNLINK;

        if (isProjectCommand) {
            await actor.permissionEvaluator.preEvaluateOneOf({ name: [PermissionName.REGISTRY_MANAGE, PermissionName.REGISTRY_PROJECT_MANAGE] });
        } else {
            await assertGlobalManage(actor, PermissionName.REGISTRY_MANAGE);
        }

        if (!this.registryDispatcher) {
            throw new BadRequestError('Registry dispatcher is not available.');
        }

        switch (command) {
            case RegistryAPICommand.SETUP:
            case RegistryAPICommand.CLEANUP:
            case RegistryAPICommand.DELETE: {
                const entity = await this.repository.findOneWithSecret(data.id);

                if (!entity) {
                    throw new EntityNotFoundError({ entity: 'registry' });
                }

                const commandMap: Record<string, string> = {
                    [RegistryAPICommand.SETUP]: 'SETUP',
                    [RegistryAPICommand.CLEANUP]: 'CLEANUP',
                    [RegistryAPICommand.DELETE]: 'DELETE',
                };

                await this.registryDispatcher.dispatch(commandMap[command], { id: entity.id }, {});

                break;
            }
            case RegistryAPICommand.PROJECT_LINK:
            case RegistryAPICommand.PROJECT_UNLINK: {
                if (!this.registryProjectRepository) {
                    throw new BadRequestError('Registry project repository is not available.');
                }

                const entity = await this.registryProjectRepository.findOneBy({ id: data.id });

                if (!entity) {
                    throw new EntityNotFoundError({ entity: 'registry-project' });
                }

                if (!await hasUnboundedReach(actor.permissionEvaluator, PermissionName.REGISTRY_MANAGE)) {
                    await assertRegistryProjectManage(entity, actor);
                }

                // Choosing the secret is knowing it.
                if (
                    command === RegistryAPICommand.PROJECT_LINK &&
                    data.secret &&
                    !await reachesRegistryProjectSecret(entity, actor)
                ) {
                    throw new PermissionDeniedError();
                }

                if (command === RegistryAPICommand.PROJECT_LINK) {
                    await this.registryDispatcher.dispatch(
                        'PROJECT_LINK',
                        { id: entity.id, secret: data.secret },
                        {},
                    );
                } else {
                    await this.registryDispatcher.dispatch(
                        'PROJECT_UNLINK',
                        {
                            id: entity.id,
                            registryId: entity.registryId,
                            externalName: entity.externalName,
                            accountId: entity.accountId,
                        },
                        {},
                    );
                }

                break;
            }
            default: {
                throw new BadRequestError(`Unknown command: ${command}`);
            }
        }
    }
}
