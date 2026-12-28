/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ErrorCode, isHubError } from '@privateaim/errors';
import type { ICondition } from '@rapiq/core';
import {
    and,
    defineQuery,
    eq,
    gt,
    gte,
    lt,
    lte,
    or,
} from '@rapiq/core';
import { describe, expect, it } from 'vitest';
import {
    readRecordQuery,
    resolveStatsWindow,
    splitWindowConditions,
} from '../../../../src';
import type { StatsBucketUnit } from '../../../../src';

const NOW = new Date('2026-09-23T10:30:00.000Z');
const HOUR_IN_MS = 3_600_000;
const DAY_IN_MS = 86_400_000;

type Unit = StatsBucketUnit;

function bucket(unit: string, field = 'createdAt') {
    return { name: 'bucket', params: [field, unit] };
}

function build(filters: ICondition | undefined, groups: (string | ReturnType<typeof bucket>)[]) {
    return defineQuery<any>({
        ...(filters ? { filters } : {}),
        groups,
        aggregates: ['count'],
    });
}

function resolve(filter: ICondition | undefined, unit: Unit, retentionDays?: number) {
    return resolveStatsWindow(build(filter, [bucket(unit)]), {
        name: 'event', 
        now: NOW, 
        retentionDays: retentionDays ?? 0, 
    });
}

function ago(ms: number): string {
    return new Date(NOW.getTime() - ms).toISOString();
}

function expectRefusal(fn: () => unknown, message: string) {
    try {
        fn();
    } catch (e) {
        expect(isHubError(e) && { code: e.code, message: e.message }).toEqual({ code: ErrorCode.BAD_REQUEST, message });

        return;
    }

    throw new Error('expected a refusal');
}

const RULE_BUCKET = 'The first group must be bucket(createdAt, hour|day|month).';
const RULE_LOWER_BOUND = 'The filter must carry a lower bound on createdAt.';
const RULE_CEILING = 'The window spans more than 744 buckets.';
const RULE_RETENTION = 'The window reaches back past the event retention of 7 days.';

describe('resolveStatsWindow', () => {
    it('should refuse a query whose first group is not a bucket of createdAt', () => {
        const lower = gte('createdAt', ago(DAY_IN_MS));

        for (const groups of [[], ['scope'], ['scope', bucket('day')], [bucket('day', 'updatedAt')]]) {
            expectRefusal(
                () => resolveStatsWindow(build(lower, groups), {
                    name: 'event', 
                    now: NOW, 
                    retentionDays: 0, 
                }),
                RULE_BUCKET,
            );
        }
    });

    it('should refuse a query without a top-level lower bound', () => {
        expectRefusal(() => resolve(undefined, 'day'), RULE_LOWER_BOUND);
        expectRefusal(() => resolve(lt('createdAt', ago(0)), 'day'), RULE_LOWER_BOUND);
        expectRefusal(
            () => resolve(or(gte('createdAt', ago(DAY_IN_MS)), eq('name', 'x')), 'day'),
            RULE_LOWER_BOUND,
        );
    });

    it('should find a lower bound in a nested and', () => {
        const window = resolve(and(eq('realmId', 'x'), and(gt('createdAt', '2026-09-20T05:00:00.000Z'))), 'day');

        expect(window.from).toEqual('2026-09-20T00:00:00.000Z');
    });

    it('should take the narrowest of several bounds', () => {
        const window = resolve(and(
            gte('createdAt', '2026-09-01T00:00:00.000Z'),
            gte('createdAt', '2026-09-10T00:00:00.000Z'),
            lt('createdAt', '2026-09-20T00:00:00.000Z'),
            lte('createdAt', '2026-09-15T00:00:00.000Z'),
        ), 'day');

        expect(window.from).toEqual('2026-09-10T00:00:00.000Z');
        expect(window.to).toEqual('2026-09-15T00:00:00.000Z');
    });

    it.each([
        ['hour', '2026-08-24T13:00:00.000Z'],
        ['day', '2026-08-24T00:00:00.000Z'],
        ['month', '2026-08-01T00:00:00.000Z'],
    ] as const)('should snap the lower bound to the %s', (unit, from) => {
        const window = resolve(and(
            gte('createdAt', '2026-08-24T13:45:12.345Z'),
            lt('createdAt', '2026-09-01T00:00:00.000Z'),
        ), unit);

        expect(window.unit).toEqual(unit);
        expect(window.from).toEqual(from);
    });

    it('should end an open window at the read instant', () => {
        expect(resolve(gte('createdAt', ago(DAY_IN_MS)), 'day')).toEqual({
            unit: 'day',
            from: '2026-09-22T00:00:00.000Z',
            to: NOW.toISOString(),
            upperBound: false,
        });
    });

    it('should end the window at an explicit upper bound', () => {
        const window = resolve(and(
            gte('createdAt', '2026-09-01T00:00:00.000Z'),
            lt('createdAt', '2026-09-08T00:00:00.000Z'),
        ), 'day');

        expect(window.to).toEqual('2026-09-08T00:00:00.000Z');
        expect(window.upperBound).toBe(true);
    });

    it.each([
        ['hour', HOUR_IN_MS],
        ['day', DAY_IN_MS],
    ] as const)('should accept 744 %s buckets and refuse 745', (unit, width) => {
        const to = new Date('2026-09-23T00:00:00.000Z');
        const span = (count: number) => and(
            gte('createdAt', new Date(to.getTime() - (count * width)).toISOString()),
            lt('createdAt', to.toISOString()),
        );

        expect(resolve(span(744), unit).unit).toEqual(unit);
        expectRefusal(() => resolve(span(745), unit), RULE_CEILING);
    });

    it('should count the bucket an inclusive upper bound opens', () => {
        const to = new Date('2026-09-23T00:00:00.000Z');
        const span = (count: number, ...upper: ICondition[]) => and(
            gte('createdAt', new Date(to.getTime() - (count * HOUR_IN_MS)).toISOString()),
            ...upper,
        );
        const inclusive = lte('createdAt', to.toISOString());
        const exclusive = lt('createdAt', to.toISOString());

        expect(resolve(span(743, inclusive), 'hour').unit).toEqual('hour');
        expectRefusal(() => resolve(span(744, inclusive), 'hour'), RULE_CEILING);
        // the exclusive bound at the same instant wins
        expect(resolve(span(744, inclusive, exclusive), 'hour').unit).toEqual('hour');
    });

    it('should refuse an hour window past the retention', () => {
        expect(resolve(gte('createdAt', ago((7 * DAY_IN_MS) - HOUR_IN_MS)), 'hour', 7).unit).toEqual('hour');
        expectRefusal(() => resolve(gte('createdAt', ago((7 * DAY_IN_MS) + HOUR_IN_MS)), 'hour', 7), RULE_RETENTION);
    });

    it('should accept day buckets back to the day the retention starts on', () => {
        // 7 days back is 2026-09-16T10:30Z
        expect(resolve(gte('createdAt', ago(7 * DAY_IN_MS)), 'day', 7).from).toEqual('2026-09-16T00:00:00.000Z');
        expectRefusal(() => resolve(gte('createdAt', '2026-09-15T23:59:59.999Z'), 'day', 7), RULE_RETENTION);
    });

    it('should refuse a month window starting before the day the retention starts on', () => {
        // the lower bound lies inside the retention, its month does not
        expectRefusal(() => resolve(gte('createdAt', ago(DAY_IN_MS)), 'month', 7), RULE_RETENTION);
        expect(resolve(gte('createdAt', ago(DAY_IN_MS)), 'month', 30).from).toEqual('2026-09-01T00:00:00.000Z');
    });

    it('should never refuse on a retention of 0', () => {
        expect(resolve(gte('createdAt', ago(30 * DAY_IN_MS)), 'hour', 0).unit).toEqual('hour');
        expect(resolve(gte('createdAt', ago(700 * DAY_IN_MS)), 'day', 0).unit).toEqual('day');
        expect(resolve(gte('createdAt', '1990-01-01T00:00:00.000Z'), 'month', 0).unit).toEqual('month');
    });
});

describe('splitWindowConditions', () => {
    it('should split the top-level ranges on createdAt off the query', () => {
        const lower = gte('createdAt', ago(DAY_IN_MS));
        const upper = lt('createdAt', NOW.toISOString());
        const { query, window } = splitWindowConditions(
            build(and(lower, and(eq('realmId', 'x'), upper)), [bucket('day')]),
        );

        expect(window).toEqual([lower, upper]);
        expect(query.filters.value).toEqual([eq('realmId', 'x')]);
        expect(query.groups.value).toHaveLength(1);
        expect(query.aggregates.value).toHaveLength(1);
    });

    it('should keep a range inside an or', () => {
        const condition = or(gte('createdAt', ago(DAY_IN_MS)), eq('name', 'x'));
        const { query, window } = splitWindowConditions(build(condition, []));

        expect(window).toEqual([]);
        expect(query.filters.value).toEqual([condition]);
    });
});

describe('readRecordQuery', () => {
    it('should drop the groups and the aggregates and keep the filters', () => {
        const grouped = build(eq('realmId', 'x'), [bucket('day')]);
        const record = readRecordQuery(grouped);

        expect(record.filters).toEqual(grouped.filters);
        expect(record.groups.value).toHaveLength(0);
        expect(record.aggregates.value).toHaveLength(0);
    });
});
