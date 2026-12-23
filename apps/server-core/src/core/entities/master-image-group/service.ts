/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { eq } from '@rapiq/core';
import type { MasterImageGroup } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { EntityNotFoundError } from '@privateaim/errors';
import type { ActorContext } from '@privateaim/server-kit';
import type { EntityRepositoryFindManyResult } from 'repoly';
import { appendQueryConditions, evaluateRecord } from '@authup/access';
import {
    AbstractEntityService,
    findManyScoped,
    scopeReadQuery,
} from '@privateaim/server-kit';
import { decodeQuery, redactUnreachedRelations } from '../../query/index.ts';
import { masterImageGroupSchema } from './schema.ts';
import type { IMasterImageGroupRepository, IMasterImageGroupService } from './types.ts';

/**
 * Master image groups are a global catalog: any one of these grants reads
 * every group. The grant is checked, but results are not narrowed by realm.
 */
export const MASTER_IMAGE_GROUP_READ_PERMISSIONS = [
    PermissionName.MASTER_IMAGE_GROUP_READ,
    PermissionName.MASTER_IMAGE_GROUP_MANAGE,
];

type MasterImageGroupServiceContext = {
    repository: IMasterImageGroupRepository;
};

export class MasterImageGroupService extends AbstractEntityService implements IMasterImageGroupService {
    protected repository: IMasterImageGroupRepository;

    constructor(ctx: MasterImageGroupServiceContext) {
        super();
        this.repository = ctx.repository;
    }

    async getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<MasterImageGroup>> {
        const decoded = await decodeQuery(query, { schema: masterImageGroupSchema, actor });
        const scoped = await scopeReadQuery(
            decoded,
            actor,
            {
                names: MASTER_IMAGE_GROUP_READ_PERMISSIONS,
                schema: masterImageGroupSchema,
                realm: false,
            },
        );

        const result = await findManyScoped(this.repository, scoped, actor);

        return { ...result, data: await redactUnreachedRelations(result.data, decoded, masterImageGroupSchema, actor) };
    }

    /**
     * Shares the list's scope with an `id` condition appended, so list and
     * record cannot disagree: a row a grant policy excludes is a 404.
     */
    async getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<MasterImageGroup> {
        const decoded = await decodeQuery(query, {
            schema: masterImageGroupSchema,
            parameters: ['fields', 'relations'],
            actor,
        });
        const scope = await scopeReadQuery(decoded, actor, {
            names: MASTER_IMAGE_GROUP_READ_PERMISSIONS,
            schema: masterImageGroupSchema,
            realm: false,
        });

        const { data: [entity] } = await findManyScoped(
            this.repository,
            { ...scope, query: appendQueryConditions(scope.query, eq('id', id)) },
            actor,
        );

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'master-image-group' });
        }

        await redactUnreachedRelations([entity], decoded, masterImageGroupSchema, actor);

        return entity;
    }

    async delete(id: string, actor: ActorContext): Promise<MasterImageGroup> {
        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.MASTER_IMAGE_GROUP_MANAGE });

        const entity = await this.repository.findOneBy({ id });

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'master-image-group' });
        }

        // a catalog row belongs to no realm: the grant's policies decide on the row alone
        await evaluateRecord(actor.permissionEvaluator, {
            name: PermissionName.MASTER_IMAGE_GROUP_MANAGE,
            realm: false,
            data: { attributes: entity },
        });

        const entityId = entity.id;

        await this.repository.remove(entity);

        entity.id = entityId;

        return entity;
    }
}
