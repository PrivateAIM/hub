/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { eq } from '@rapiq/core';
import type { Project } from '@privateaim/core-kit';
import {
    PermissionName,
    ValidatorGroup,
    generateName,
} from '@privateaim/kit';
import { BadRequestError, EntityNotFoundError } from '@privateaim/errors';
import type { ActorContext, EntityRepositoryFindManyResult } from '@privateaim/server-kit';
import { AbstractEntityService } from '@privateaim/server-kit';
import {
    appendQueryConditions,
    evaluateRecord,
    evaluateRecordUpdate,
} from '@authup/access';
import { decodeQuery, redactUnreachedRelations } from '../../query/index.ts';
import type { IProjectRepository, IProjectService } from './types.ts';
import { projectSchema } from './schema.ts';
import { ProjectValidator } from '@privateaim/core-kit';

type ProjectServiceContext = {
    repository: IProjectRepository;
};

export class ProjectService extends AbstractEntityService implements IProjectService {
    protected repository: IProjectRepository;

    protected validator: ProjectValidator;

    constructor(ctx: ProjectServiceContext) {
        super();
        this.repository = ctx.repository;
        this.validator = new ProjectValidator();
    }

    async getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<Project>> {
        const decoded = await decodeQuery(query, { schema: projectSchema, actor });
        const result = await this.repository.findMany(decoded);

        return { ...result, data: await redactUnreachedRelations(result.data, decoded, projectSchema, actor) };
    }

    async getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<Project> {
        const decoded = query ?
            await decodeQuery(query, {
                schema: projectSchema,
                parameters: ['fields', 'relations'],
                actor,
            }) :
            undefined;
        const entity = decoded ?
            await this.repository.findMany(appendQueryConditions(decoded, eq('id', id))).then((r) => r.data[0]) :
            await this.repository.findOneById(id);

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'project' });
        }

        if (decoded) {
            await redactUnreachedRelations([entity], decoded, projectSchema, actor);
        }

        return entity;
    }

    async create(data: Partial<Project>, actor: ActorContext): Promise<Project> {
        // The name is a unique, URL-friendly identifier. Generate one up-front
        // when the caller did not provide a (non-empty) name, so it passes
        // validation instead of being rejected as null/empty.
        const input: Partial<Project> = { ...data };

        if (!input.name) {
            input.name = generateName();
        }

        const validated = await this.validator.run(input, { group: ValidatorGroup.CREATE });

        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.PROJECT_CREATE });

        await this.repository.validateJoinColumns(validated);

        if (!validated.realmId) {
            validated.realmId = this.getActorRealmId(actor);
        }

        await evaluateRecord(actor.permissionEvaluator, {
            name: PermissionName.PROJECT_CREATE,
            realm: validated.realmId,
            data: { attributes: validated },
        });

        // No identity falls through to the default branch, like any other kind.
        switch (actor.identity?.type) {
            case 'user': {
                validated.userId = actor.identity.id;

                break;
            }
            case 'client': {
                validated.clientId = actor.identity.id;

                break;
            }
            default: {
                throw new BadRequestError('Only client- or user-accounts are permitted to create a project');
            }
        }

        const entity = this.repository.create(validated);

        await this.repository.checkUniqueness(entity);

        return this.repository.save(entity, { data: actor.metadata });
    }

    async update(id: string, data: Partial<Project>, actor: ActorContext): Promise<Project> {
        const validated = await this.validator.run(data, { group: ValidatorGroup.UPDATE });

        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.PROJECT_UPDATE });

        const entity = await this.repository.findOneBy({ id });

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'project' });
        }

        // Snapshot the stored row: typeorm's merge() writes into `entity`.
        const current = { realm: entity.realmId, data: { attributes: { ...entity } } };
        const merged = this.repository.merge(entity, validated);

        await evaluateRecordUpdate(actor.permissionEvaluator, {
            name: PermissionName.PROJECT_UPDATE,
            current,
            next: { realm: merged.realmId, data: { attributes: merged } },
        });

        await this.repository.checkUniqueness(merged, entity);

        return this.repository.save(merged, { data: actor.metadata });
    }

    async delete(id: string, actor: ActorContext): Promise<Project> {
        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.PROJECT_DELETE });

        const entity = await this.repository.findOneBy({ id });

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'project' });
        }

        await evaluateRecord(actor.permissionEvaluator, {
            name: PermissionName.PROJECT_DELETE,
            realm: entity.realmId,
            data: { attributes: entity },
        });

        if (entity.analyses > 0) {
            throw new BadRequestError('The project still has associated analyses.');
        }

        const entityId = entity.id;

        await this.repository.remove(entity, { data: actor.metadata });

        entity.id = entityId;

        return entity;
    }
}
