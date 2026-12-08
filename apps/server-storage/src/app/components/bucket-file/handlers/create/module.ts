/*
 * Copyright (c) 2025.
 *  Author Peter Placzek (tada5hi)
 *  For the full copyright and license information,
 *  view the LICENSE file that was distributed with this source code.
 */

import type { Logger } from '@privateaim/server-kit';
import type { ComponentHandler, ComponentHandlerContext } from 'hubwire';
import type {
    BucketFileCommand,
    BucketFileComponentEventMap,
    BucketFileCreateCommandPayload,
} from '@privateaim/server-storage-kit';
import {
    BucketCommand,
    BucketFileEvent,
} from '@privateaim/server-storage-kit';
import { BucketValidator, DomainType  } from '@privateaim/storage-kit';
import { LogFlag } from '@privateaim/telemetry-kit';
import crypto from 'node:crypto';
import path from 'node:path';
import { Transform } from 'node:stream';
import { finished } from 'node:stream/promises';
import { useDataSource } from 'typeorm-extension';
import type { IStorageAdapter } from '../../../../../core/storage/types.ts';
import { BucketEntity, BucketFileEntity } from '../../../../../adapters/database/index.ts';
import { normalizeBucketFilePath, toBucketName } from '../../../../../core/utils/index.ts';

export class BucketFileCreateHandler implements ComponentHandler<
    BucketFileComponentEventMap,
    BucketFileCommand.CREATE
> {
    protected validator : BucketValidator;

    protected storage: IStorageAdapter;

    protected logger: Logger | undefined;

    constructor(ctx: { storage: IStorageAdapter; logger?: Logger }) {
        this.validator = new BucketValidator();
        this.storage = ctx.storage;
        this.logger = ctx.logger;
    }

    async handle(
        value: BucketFileCreateCommandPayload,
        context: ComponentHandlerContext<BucketFileComponentEventMap, BucketFileCommand.CREATE>,
    ): Promise<void> {
        try {
            // todo: check if image exists, otherwise local queue task
            await this.process(value, context);
        } catch (e) {
            // Drain the source stream so the upstream parser (Busboy) can move
            // on: a destroyed Busboy file stream is never read again, and the
            // parser then waits on it forever. Only a client abort destroys it.
            // A failure during the copy is drained in process().
            if (!value.data.destroyed) {
                value.data.resume();
            }

            this.logger?.error({
                message: e,
                command: BucketCommand.CREATE,
                [LogFlag.REF_ID]: value.meta.id,
                [LogFlag.REF_TYPE]: DomainType.BUCKET_FILE,
            });

            await context.handle(
                BucketFileEvent.CREATION_FAILED,
                {
                    id: value.meta.id,
                    error: e,
                },
            );
        }
    }

    protected async process(
        value: BucketFileCreateCommandPayload,
        context: ComponentHandlerContext<BucketFileComponentEventMap, BucketFileCommand.CREATE>,
    ): Promise<void> {
        const { data, meta } = value;
        const { bucket: bucketRelation, ...input } = meta;

        // name and directory come from the normalized path, never from the
        // caller.
        const filePath = normalizeBucketFilePath(input.path ?? '');
        const metaForEvent = {
            ...input,
            path: filePath,
            name: path.posix.basename(filePath),
            directory: path.posix.dirname(filePath),
        };

        await context.handle(
            BucketFileEvent.CREATION_STARTED,
            metaForEvent,
        );

        const dataSource = await useDataSource();

        let bucket : BucketEntity;

        if (bucketRelation) {
            bucket = bucketRelation;
        } else {
            const bucketRepository = dataSource.getRepository(BucketEntity);

            bucket = await bucketRepository.findOneByOrFail({ id: meta.bucketId });
        }

        // Random storage key — the (bucketId, path) DB unique constraint enforces
        // logical de-duplication, so the object key just needs to be unique per row.
        const hash = crypto.randomBytes(32).toString('hex');

        // count bytes while streaming into storage
        let size = 0;
        const counter = new Transform({
            transform(chunk: Buffer, _enc, cb) {
                size += chunk.length;
                cb(null, chunk);
            },
        });

        // Teardown runs one way only: a source error (client abort) destroys
        // counter and fails the storage write, but a storage failure never
        // destroys the source. pipeline() would, and Busboy never reads a
        // destroyed file stream again, so the request would hang (#2124).
        // The source is unpiped and drained instead.
        const uploadPromise = this.storage.putObject(
            toBucketName(bucket.id),
            hash,
            counter,
        ).catch((err) => {
            if (!counter.destroyed) {
                counter.destroy(err);
            }

            throw err;
        });

        // finished(), not an 'error' listener: it also reports a source the
        // client aborted before this point, which pipe() would wait on forever.
        finished(data)
            .catch((err) => {
                if (!counter.destroyed) {
                    counter.destroy(err);
                }
            });

        // This drain is load-bearing, not the one in handle(): that one can
        // run before pipe() unpipes on the counter error, which pauses the
        // source again. finished() settles after that unpipe.
        const copyPromise = finished(counter, { readable: false })
            .catch((err) => {
                data.unpipe(counter);

                if (!data.destroyed) {
                    data.resume();
                }

                throw err;
            });

        data.pipe(counter);

        await Promise.all([
            uploadPromise,
            copyPromise,
        ]);

        const repository = dataSource.getRepository(BucketFileEntity);
        const entity = repository.create({
            ...metaForEvent,
            hash,
            size,
        });

        await repository.save(entity);

        await context.handle(
            BucketFileEvent.CREATION_FINISHED,
            { ...entity },
        );
    }
}
