/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ProcessStatus } from '../constants.ts';

export const ProcessStatusRank: Record<`${ProcessStatus}`, number> = {
    [ProcessStatus.FAILED]: -1,
    [ProcessStatus.STARTING]: 0,
    [ProcessStatus.STARTED]: 1,
    [ProcessStatus.STOPPING]: 2,
    [ProcessStatus.STOPPED]: 3,
    [ProcessStatus.EXECUTING]: 4,
    [ProcessStatus.EXECUTED]: 5,
};

/** Ordered by rank. */
const ACTIVE_PROCESS_STATUSES: `${ProcessStatus}`[] = [
    ProcessStatus.STARTING,
    ProcessStatus.STARTED,
    ProcessStatus.STOPPING,
    ProcessStatus.EXECUTING,
];

/**
 * Status of a whole from the statuses of its parts, `null` being a part that has not started:
 * failed if any failed, else the lowest ranked active one, else stopped if any stopped.
 * It is executed only when every part is; until then executed parts count as executing.
 */
export function aggregateProcessStatus(
    statuses: (`${ProcessStatus}` | null)[],
): `${ProcessStatus}` | null {
    if (statuses.includes(ProcessStatus.FAILED)) {
        return ProcessStatus.FAILED;
    }

    const active = ACTIVE_PROCESS_STATUSES.find((status) => statuses.includes(status));

    if (active) {
        return active;
    }

    if (statuses.includes(ProcessStatus.STOPPED)) {
        return ProcessStatus.STOPPED;
    }

    if (!statuses.includes(ProcessStatus.EXECUTED)) {
        return null;
    }

    const allExecuted = statuses.every((status) => status === ProcessStatus.EXECUTED);

    return allExecuted ?
        ProcessStatus.EXECUTED :
        ProcessStatus.EXECUTING;
}
