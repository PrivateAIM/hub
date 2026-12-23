/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { eq } from '@rapiq/core';
import type { MasterImage } from '@privateaim/core-kit';
import { MasterImageCommand } from '@privateaim/core-kit';
import { PermissionName, ProcessStatus } from '@privateaim/kit';
import { BadRequestError, EntityNotFoundError } from '@privateaim/errors';
import type { ActorContext } from '@privateaim/server-kit';
import type { EntityRepositoryFindManyResult } from 'repoly';
import { appendQueryConditions, evaluateRecord } from '@authup/access';
import {
    AbstractEntityService,
    findManyScoped,
    scopeReadQuery,
} from '@privateaim/server-kit';
import { decodeQuery, redactUnreachedRelations } from '../../query/index.ts';
import { isProcessStatusInProgress } from '../../services/helpers.ts';
import { masterImageSchema } from './schema.ts';
import type {
    IMasterImageBuilderDispatcher,
    IMasterImageRepository,
    IMasterImageService,
    IMasterImageSynchronizerDispatcher,
} from './types.ts';

/**
 * Master images are a global catalog: any one of these grants reads every
 * image. The grant is checked, but results are not narrowed by realm.
 */
export const MASTER_IMAGE_READ_PERMISSIONS = [
    PermissionName.MASTER_IMAGE_READ,
    PermissionName.MASTER_IMAGE_MANAGE,
];

const MASTER_IMAGE_BUILD_CLAIM_STALE_MS = 15 * 60 * 1000;

type MasterImageServiceContext = {
    repository: IMasterImageRepository;
    synchronizerDispatcher: IMasterImageSynchronizerDispatcher;
    builderDispatcher: IMasterImageBuilderDispatcher;
    masterImagesConfig: {
        owner: string;
        repository: string;
        branch: string;
    };
};

export class MasterImageService extends AbstractEntityService implements IMasterImageService {
    protected repository: IMasterImageRepository;

    protected synchronizerDispatcher: IMasterImageSynchronizerDispatcher;

    protected builderDispatcher: IMasterImageBuilderDispatcher;

    protected masterImagesConfig: {
        owner: string;
        repository: string;
        branch: string
    };

    constructor(ctx: MasterImageServiceContext) {
        super();
        this.repository = ctx.repository;
        this.synchronizerDispatcher = ctx.synchronizerDispatcher;
        this.builderDispatcher = ctx.builderDispatcher;
        this.masterImagesConfig = ctx.masterImagesConfig;
    }

    async getMany(query: Record<string, any>, actor: ActorContext): Promise<EntityRepositoryFindManyResult<MasterImage>> {
        const decoded = await decodeQuery(query, { schema: masterImageSchema, actor });
        const scoped = await scopeReadQuery(
            decoded,
            actor,
            {
                names: MASTER_IMAGE_READ_PERMISSIONS,
                schema: masterImageSchema,
                realm: false,
            },
        );

        const result = await findManyScoped(this.repository, scoped, actor);

        return { ...result, data: await redactUnreachedRelations(result.data, decoded, masterImageSchema, actor) };
    }

    /**
     * Shares the list's scope with an `id` condition appended, so list and
     * record cannot disagree: a row a grant policy excludes is a 404.
     */
    async getOne(id: string, actor: ActorContext, query?: Record<string, any>): Promise<MasterImage> {
        const decoded = await decodeQuery(query, {
            schema: masterImageSchema,
            parameters: ['fields', 'relations'],
            actor,
        });
        const scope = await scopeReadQuery(decoded, actor, {
            names: MASTER_IMAGE_READ_PERMISSIONS,
            schema: masterImageSchema,
            realm: false,
        });

        const { data: [entity] } = await findManyScoped(
            this.repository,
            { ...scope, query: appendQueryConditions(scope.query, eq('id', id)) },
            actor,
        );

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'master-image' });
        }

        await redactUnreachedRelations([entity], decoded, masterImageSchema, actor);

        return entity;
    }

    async executeCommand(
        command: `${MasterImageCommand}`,
        data: Record<string, any>,
        actor: ActorContext,
    ): Promise<MasterImage | undefined> {
        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.MASTER_IMAGE_MANAGE });

        switch (command) {
            case MasterImageCommand.SYNC: {
                await this.synchronizerDispatcher.dispatchExecute({
                    owner: this.masterImagesConfig.owner,
                    repository: this.masterImagesConfig.repository,
                    branch: this.masterImagesConfig.branch,
                });

                return undefined;
            }
            case MasterImageCommand.BUILD: {
                const id = data.id as string;

                if (typeof id !== 'string' || id.length === 0) {
                    throw new BadRequestError('A valid master image id is required.');
                }

                // persist STARTING before dispatching, or a fast worker event
                // could be overwritten by this save.
                const entity = await this.repository.updateLocked(id, (locked) => {
                    // Only one active build may claim the row. An old build
                    // may be taken over because master images have no check command.
                    if (
                        isProcessStatusInProgress(locked.buildStatus) &&
                        Date.now() - new Date(locked.updatedAt).getTime() < MASTER_IMAGE_BUILD_CLAIM_STALE_MS
                    ) {
                        throw new BadRequestError('The master image build is already in progress.');
                    }

                    locked.buildStatus = ProcessStatus.STARTING;
                    // A stale STARTING takeover otherwise saves no change and retains its old claim time.
                    locked.updatedAt = new Date().toISOString();

                    return true;
                });

                if (!entity) {
                    throw new EntityNotFoundError({ entity: 'master-image' });
                }

                // A rejected publish may already have reached a worker. Keep the
                // claim active so its events apply and an immediate retry cannot duplicate it.
                await this.builderDispatcher.dispatchExecute({ id: entity.id });

                return entity;
            }
            default: {
                throw new BadRequestError(`Unknown command: ${command}`);
            }
        }
    }

    async delete(id: string, actor: ActorContext): Promise<MasterImage> {
        await actor.permissionEvaluator.preEvaluate({ name: PermissionName.MASTER_IMAGE_MANAGE });

        const entity = await this.repository.findOneBy({ id });

        if (!entity) {
            throw new EntityNotFoundError({ entity: 'master-image' });
        }

        // a catalog row belongs to no realm: the grant's policies decide on the row alone
        await evaluateRecord(actor.permissionEvaluator, {
            name: PermissionName.MASTER_IMAGE_MANAGE,
            realm: false,
            data: { attributes: entity },
        });

        const entityId = entity.id;

        await this.repository.remove(entity);

        entity.id = entityId;

        return entity;
    }
}
