/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IQuery, Schema } from '@rapiq/core';
import { Field, isObject } from '@rapiq/core';

/**
 * A field added only so a relation reach check can read it; removed from the
 * rows again before they are answered (`trimReachCheckFields`).
 */
export class ReachCheckField extends Field {}

export function readDefaultFieldNames(schema: Schema<any>): string[] | undefined {
    if (schema.fields.hasDefaults()) {
        return schema.fields.default;
    }

    if (!schema.fields.allowedIsUndefined) {
        return schema.fields.allowed;
    }

    return undefined;
}

function trimPath(value: unknown, segments: string[], column: string): void {
    if (Array.isArray(value)) {
        for (const item of value) {
            trimPath(item, segments, column);
        }

        return;
    }

    if (!isObject(value)) {
        return;
    }

    if (segments.length === 0) {
        Reflect.deleteProperty(value, column);

        return;
    }

    const [head, ...rest] = segments;

    trimPath((value as Record<string, any>)[head!], rest, column);
}

/**
 * Remove every column a reach check loaded beyond the requested projection.
 */
export function trimReachCheckFields(rows: Record<string, any>[], query: IQuery): void {
    if (!query.fields) {
        return;
    }

    for (const field of query.fields.value) {
        if (!(field instanceof ReachCheckField)) {
            continue;
        }

        const segments = field.name.split('.');
        const column = segments.pop()!;

        trimPath(rows, segments, column);
    }
}
