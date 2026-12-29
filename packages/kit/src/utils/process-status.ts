/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ProcessStatus } from '../constants.ts';

/** Statuses of a part still in progress; the first one any part has decides the status of the whole. */
const ACTIVE_PROCESS_STATUSES: `${ProcessStatus}`[] = [
    ProcessStatus.STARTING,
    ProcessStatus.STARTED,
    ProcessStatus.STOPPING,
    ProcessStatus.EXECUTING,
];

/**
 * Status of a whole from the statuses of its parts, `null` being a part that has not started:
 * failed if any failed, else starting, started, stopping or executing (the first of these that any
 * part has), else stopped if any stopped.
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
