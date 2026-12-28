/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BadRequestError } from '@privateaim/errors';
import type { ICondition, IFilter, IQuery } from '@rapiq/core';
import {
    Filters,
    Query,
    isBucketUnit,
    isFilter,
    isFilters,
} from '@rapiq/core';
import { STATS_MAX_BUCKETS } from './constants.ts';
import type { StatsWindow, StatsWindowOptions } from './types.ts';

const DAY_IN_MS = 86_400_000;

const DATE_COLUMN = 'createdAt';

const LOWER_BOUND_OPERATORS = ['gte', 'gt'];
const EXCLUSIVE_UPPER_BOUND_OPERATORS = ['lt'];
const UPPER_BOUND_OPERATORS = ['lte', ...EXCLUSIVE_UPPER_BOUND_OPERATORS];

/**
 * The top-level AND conjuncts of a filter tree: nested `and` groups are
 * flattened, anything else (an `or`, a `not`) is one conjunct.
 */
function readConjuncts(condition: ICondition): ICondition[] {
    if (isFilters(condition, 'and')) {
        return condition.value.flatMap((child) => readConjuncts(child));
    }

    return [condition];
}

function isBound(condition: ICondition, operators: string[]): condition is IFilter {
    return isFilter(condition) &&
        condition.field === DATE_COLUMN &&
        operators.includes(condition.operator);
}

function readBounds(conjuncts: ICondition[], operators: string[]): number[] {
    return conjuncts
        .filter((condition) => isBound(condition, operators))
        .map(({ value }) => (value instanceof Date ? value.getTime() : Date.parse(String(value))))
        .filter((time) => !Number.isNaN(time));
}

function snap(input: Date, unit: StatsWindow['unit']): Date {
    const date = new Date(input);

    date.setUTCMinutes(0, 0, 0);

    if (unit !== 'hour') {
        date.setUTCHours(0);
    }

    if (unit === 'month') {
        date.setUTCDate(1);
    }

    return date;
}

function advance(input: Date, unit: StatsWindow['unit']): Date {
    const date = new Date(input);

    if (unit === 'hour') {
        date.setUTCHours(date.getUTCHours() + 1);
    } else if (unit === 'day') {
        date.setUTCDate(date.getUTCDate() + 1);
    } else {
        date.setUTCMonth(date.getUTCMonth() + 1);
    }

    return date;
}

/**
 * Whether a window starts before the retention does. Hours are held to the
 * instant. Days are held to the start of its day, so a window of exactly the
 * retention is accepted; months are too, since the first bucket of a month
 * held to its own start would silently miss the swept days.
 */
function isPastRetention(
    from: Date,
    unit: StatsWindow['unit'],
    { now, retentionDays = 0 }: StatsWindowOptions,
): boolean {
    if (retentionDays <= 0) {
        return false;
    }

    const horizon = new Date(now.getTime() - (retentionDays * DAY_IN_MS));

    return from < (unit === 'hour' ? horizon : snap(horizon, 'day'));
}

/**
 * Whether a grouped query counts over time. Without a bucket it counts by the
 * current value of its groups and has no window.
 */
export function isBucketedQuery(query: IQuery): boolean {
    return !!query.groups?.value.some((group) => group.lowering?.fn === 'bucket');
}

/**
 * The window of a decoded grouped query: the first group buckets `createdAt`,
 * a top-level lower bound on it exists, the window spans at most
 * `STATS_MAX_BUCKETS` buckets and stays inside the retention. Each refusal
 * names its rule.
 */
export function resolveStatsWindow(query: IQuery, options: StatsWindowOptions): StatsWindow {
    const [group] = query.groups?.value ?? [];
    const unit = group?.lowering?.args[0];

    if (
        group?.lowering?.fn !== 'bucket' ||
        group.lowering.field !== DATE_COLUMN ||
        !isBucketUnit(unit)
    ) {
        throw new BadRequestError(`The first group must be bucket(${DATE_COLUMN}, hour|day|month).`);
    }

    const conjuncts = readConjuncts(query.filters);
    const lowerBounds = readBounds(conjuncts, LOWER_BOUND_OPERATORS);

    if (lowerBounds.length === 0) {
        throw new BadRequestError(`The filter must carry a lower bound on ${DATE_COLUMN}.`);
    }

    const upperBounds = readBounds(conjuncts, UPPER_BOUND_OPERATORS);

    const from = snap(new Date(Math.max(...lowerBounds)), unit);
    const to = upperBounds.length > 0 ?
        new Date(Math.min(...upperBounds)) :
        options.now;

    // an `lte` on a bucket start admits that bucket too, unless an `lt` ends there
    const isInclusive = upperBounds.length > 0 &&
        !readBounds(conjuncts, EXCLUSIVE_UPPER_BOUND_OPERATORS).includes(to.getTime());

    let buckets = 0;

    for (
        let start = from;
        start < to || (isInclusive && start.getTime() === to.getTime());
        start = advance(start, unit)
    ) {
        buckets++;

        if (buckets > STATS_MAX_BUCKETS) {
            throw new BadRequestError(`The window spans more than ${STATS_MAX_BUCKETS} buckets.`);
        }
    }

    if (isPastRetention(from, unit, options)) {
        throw new BadRequestError(`The window reaches back past the ${options.name} retention of ${options.retentionDays} days.`);
    }

    return {
        unit,
        from: from.toISOString(),
        to: to.toISOString(),
        upperBound: upperBounds.length > 0,
    };
}

/**
 * A grouped query split into its window (the top-level ranges on `createdAt`)
 * and the query without it, groups and aggregates kept. A range nested in an
 * `or` is not part of the window.
 */
export function splitWindowConditions(query: IQuery): { query: Query, window: ICondition[] } {
    const operators = [...LOWER_BOUND_OPERATORS, ...UPPER_BOUND_OPERATORS];
    const conjuncts = readConjuncts(query.filters);

    return {
        query: new Query({
            filters: new Filters('and', conjuncts.filter((condition) => !isBound(condition, operators))),
            groups: query.groups,
            aggregates: query.aggregates,
        }),
        window: conjuncts.filter((condition) => isBound(condition, operators)),
    };
}

/**
 * The record query behind a grouped one: what is left counts rows.
 */
export function readRecordQuery(query: IQuery): Query {
    return new Query({ filters: query.filters });
}
