/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { NodeType, ProjectNodeApprovalStatus } from '@privateaim/core-kit';
import type { ICondition } from '@rapiq/core';
import { eq } from '@rapiq/core';
import { buildSearchCondition } from '../../../utils';
import type { ProjectNodeFilterValues } from './types';

export const PROJECT_NODE_STATUS_OPTIONS: {
    value: string,
    label: string,
    status: ProjectNodeApprovalStatus | null
}[] = [
    {
        value: 'approved',
        label: 'Approved',
        status: ProjectNodeApprovalStatus.APPROVED,
    },
    {
        value: 'pending',
        label: 'Pending',
        status: null,
    },
    {
        value: 'rejected',
        label: 'Rejected',
        status: ProjectNodeApprovalStatus.REJECTED,
    },
];

export const PROJECT_NODE_TYPE_OPTIONS: { value: `${NodeType}`, label: string }[] = [
    { value: NodeType.DEFAULT, label: 'Default' },
    { value: NodeType.AGGREGATOR, label: 'Aggregator' },
];

/**
 * The conditions of the filter panel of a project's nodes, from the values in
 * the URL. A value the panel does not offer is ignored.
 */
export function buildProjectNodeFilters(values: ProjectNodeFilterValues) : ICondition[] {
    const conditions: (ICondition | undefined)[] = [
        buildSearchCondition(values.q ?? '', '', ['node.name']),
    ];

    const status = PROJECT_NODE_STATUS_OPTIONS.find((option) => option.value === values.status);

    if (status) {
        conditions.push(eq('approvalStatus', status.status));
    }

    const type = PROJECT_NODE_TYPE_OPTIONS.find((option) => option.value === values.type);

    if (type) {
        conditions.push(eq('node.type', type.value));
    }

    return conditions.filter((condition) => !!condition);
}
